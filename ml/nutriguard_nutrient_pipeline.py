"""NutriGuard AI - nutrient-specific dietary intake adequacy models.

This pipeline follows the objective in PROJECT_README.txt:
- Labels come from DIETARY INTAKE only (NHANES total nutrient files), never
  blood tests or biomarkers.
- Features come from questionnaire-compatible sources: demographics, food
  groups/frequency/portion from individual food recalls, meal occasions, food
  security and supplement use where available.
- One logistic-regression model is trained per nutrient.

Cycles
------
- 2005-06 (suffix D): iron, folate, B12, vitamin C, vitamin A, vitamin B6.
- 2007-08 (suffix E): vitamin D. NHANES 2005-06 total files do not contain
  vitamin D intake, so the E cycle is used only for that nutrient.

Usage
-----
    python nutriguard_nutrient_pipeline.py --download
    python nutriguard_nutrient_pipeline.py --train

Outputs: outputs_nutrients/nutriguard_nutrients.joblib and metrics.json
"""

import argparse
import json
import urllib.request
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (average_precision_score, fbeta_score, precision_score,
                             recall_score, roc_auc_score, confusion_matrix, f1_score)
from sklearn.model_selection import StratifiedKFold, cross_val_predict, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

BASE_URL = "https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/{year}/DataFiles/{name}.xpt"

CYCLES = {
    "d": {
        "year": "2005",
        "files": ["DEMO_D", "DR1IFF_D", "DR2IFF_D", "DR1TOT_D", "DR2TOT_D", "FSQ_D", "DSQ1_D"],
        "nutrients": {
            "iron_mg": {
                "label": "Iron", "unit": "mg/day", "basis": "EAR adult (sex-specific)",
                "cols": ("DR1TIRON", "DR2TIRON"),
                "ref": {"male": 10, "female": 11},
            },
            "folate_mcg": {
                "label": "Folate", "unit": "mcg DFE/day", "basis": "EAR adult",
                "cols": ("DR1TFOLA", "DR2TFOLA"), "ref": 320,
            },
            "b12_mcg": {
                "label": "Vitamin B12", "unit": "mcg/day", "basis": "EAR adult",
                "cols": ("DR1TVB12", "DR2TVB12"), "ref": 2.0,
            },
            "vitc_mg": {
                "label": "Vitamin C", "unit": "mg/day", "basis": "EAR adult (sex-specific)",
                "cols": ("DR1TVC", "DR2TVC"),
                "ref": {"male": 75, "female": 60},
            },
            "vita_rae": {
                "label": "Vitamin A", "unit": "mcg RAE/day", "basis": "EAR adult (sex-specific)",
                "cols": ("DR1TVARA", "DR2TVARA"),
                "ref": {"male": 625, "female": 500},
            },
            "b6_mg": {
                "label": "Vitamin B6", "unit": "mg/day", "basis": "EAR adult",
                "cols": ("DR1TVB6", "DR2TVB6"), "ref": 1.1,
            },
        },
    },
    "e": {
        "year": "2007",
        "files": ["DEMO_E", "DR1IFF_E", "DR2IFF_E", "DR1TOT_E", "DR2TOT_E", "FSQ_E"],
        "nutrients": {
            "vitd_mcg": {
                "label": "Vitamin D", "unit": "mcg/day", "basis": "RDA/AI; no EAR established",
                "cols": ("DR1TVD", "DR2TVD"), "ref": 10,
                "note": "Dietary sources only; sunlight and supplements are not included in the label.",
            },
            "calcium_mg": {
                "label": "Calcium", "unit": "mg/day", "basis": "EAR adult 19-50 (approximate)",
                "cols": ("DR1TCALC", "DR2TCALC"), "ref": 800,
            },
        },
    },
}

FG_COLS = ["fg_dairy", "fg_meat", "fg_legumes", "fg_nuts", "fg_grains", "fg_fruit", "fg_vegetables"]
FEATURES = (
    ["age", "sex_female", "education", "income_ratio", "household_size", "meals_per_day",
     "portion_g", "supplement_use", "food_security", "food_group_count"]
    + [f"{c}_days" for c in FG_COLS]
)

# Every nutrient spec across cycles, keyed by nutrient id. Used by the external
# validation pass, which needs the intake columns of *both* cycles in one frame.
ALL_NUTRIENTS = {}
for _cycle in CYCLES.values():
    ALL_NUTRIENTS.update(_cycle["nutrients"])

DISCLAIMER = (
    "Dietary intake screening estimate only. Not a diagnosis, not a blood test and not "
    "a prediction of nutrient levels in the body."
)


def download(data_dir):
    Path(data_dir).mkdir(parents=True, exist_ok=True)
    for cycle in CYCLES.values():
        for name in cycle["files"]:
            dest = Path(data_dir) / (name + ".xpt")
            if dest.exists():
                print("cached", name)
                continue
            url = BASE_URL.format(year=cycle["year"], name=name)
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=180) as response, open(dest, "wb") as out:
                out.write(response.read())
            print("downloaded", name, dest.stat().st_size // 1024, "KB")


def read(data_dir, name):
    path = Path(data_dir) / (name + ".xpt")
    return pd.read_sas(path, format="xport", encoding="utf-8") if path.exists() else None


def _food_features(iff, day):
    """Broad WWEIA groups, days eaten, meal occasions and portion grams for one recall."""
    code_col = f"DR{day}IFDCD"
    line_col = f"DR{day}ILINE"
    meal_col = f"DR{day}_030Z"
    gram_col = f"DR{day}IGRMS"
    empty = pd.DataFrame(columns=FG_COLS + [f"meals_day{day}", f"portion_day{day}"])
    if iff is None or code_col not in iff.columns:
        return empty

    foods = iff.drop_duplicates(subset=["SEQN", line_col]).copy()
    foods["grp"] = (pd.to_numeric(foods[code_col], errors="coerce").astype("Int64") // 10_000_000)
    mapping = {
        "fg_dairy": [1],
        "fg_meat": [2, 3],
        "fg_legumes": [4],
        "fg_nuts": [5],
        "fg_grains": [6],
        "fg_fruit": [7],
        "fg_vegetables": [8],
    }
    for col, codes in mapping.items():
        foods[col] = foods["grp"].isin(codes).astype(int)

    flags = foods.groupby("SEQN")[FG_COLS].max()
    meals = (foods.assign(meal=pd.to_numeric(foods.get(meal_col), errors="coerce"))
             .dropna(subset=["meal"]).groupby("SEQN")["meal"].nunique().clip(1, 6)
             .rename(f"meals_day{day}"))
    portion = (foods.assign(grams=pd.to_numeric(foods.get(gram_col), errors="coerce"))
               .dropna(subset=["grams"]).groupby("SEQN")["grams"].mean()
               .rename(f"portion_day{day}"))
    return pd.concat([flags, meals, portion], axis=1).reset_index()


def _reference(spec, sex_female):
    ref = spec["ref"]
    if isinstance(ref, dict):
        return ref["female"] if sex_female else ref["male"]
    return ref


def build_cycle(data_dir, cycle_key, nutrients=None):
    """Build one modelling table for a NHANES cycle.

    ``nutrients`` defaults to the cycle's own targets. The external-validation
    pass passes every nutrient spec instead, so one frame carries both cycles'
    intake columns and labels can be rebuilt for a held-out cohort.
    """
    cycle = CYCLES[cycle_key]
    nutrients = nutrients or cycle["nutrients"]
    log = []
    demo = read(data_dir, "DEMO_" + cycle_key.upper())
    if demo is None:
        raise SystemExit(f"Missing DEMO_{cycle_key.upper()}. Run --download.")

    demo = demo.drop_duplicates(subset="SEQN")
    df = demo[["SEQN", "RIDAGEYR", "RIAGENDR", "INDFMPIR", "DMDHHSIZ", "DMDEDUC2"]].rename(columns={
        "RIDAGEYR": "age", "RIAGENDR": "sex_raw", "INDFMPIR": "income_ratio",
        "DMDHHSIZ": "household_size", "DMDEDUC2": "education",
    })
    df["sex_female"] = (df["sex_raw"] == 2).astype(int)
    df["education"] = df["education"].where(~df["education"].isin([7, 9]))
    log.append(f"DEMO {cycle_key}: {len(df)}")

    # Two reliable recalls are required for a stable intake label.
    for day in (1, 2):
        tot = read(data_dir, f"DR{day}TOT_{cycle_key.upper()}")
        if tot is None:
            raise SystemExit(f"Missing DR{day}TOT_{cycle_key.upper()}. Run --download.")
        status_col = f"DR{day}DRSTZ"
        if status_col in tot.columns:
            n = len(tot)
            tot = tot[tot[status_col] == 1]
            log.append(f"DR{day}TOT reliable recalls: {len(tot)} of {n}")
        cols = []
        for spec in nutrients.values():
            for col in spec["cols"]:
                if col in tot.columns:
                    cols.append(col)
        cols = ["SEQN"] + sorted(set(cols))
        df = df.merge(tot[cols], on="SEQN", how="inner")

    for day in (1, 2):
        iff = read(data_dir, f"DR{day}IFF_{cycle_key.upper()}")
        df = df.merge(_food_features(iff, day), on="SEQN", how="left")
        log.append(f"food features from recall {day}: {len(df)}")

    # Food security (secondary context, from the NHANES FSQ module).
    fsq = read(data_dir, "FSQ_" + cycle_key.upper())
    if fsq is not None:
        fsq = fsq.drop_duplicates(subset="SEQN")
        col = next((c for c in ("FSDAD", "FSDHH", "FSDCH") if c in fsq.columns), None)
        if col:
            fsq["food_security"] = (pd.to_numeric(fsq[col], errors="coerce") - 1).clip(0, 3)
            df = df.merge(fsq[["SEQN", "food_security"]], on="SEQN", how="left")
    if "food_security" not in df:
        df["food_security"] = 0.0

    # Supplement use is available in the 2005-06 DSQ files. The 2007-08 cycle
    # does not ship matching DSQ files, so the feature is set to 0 there and
    # the model card says so.
    dsq = read(data_dir, "DSQ1_D") if cycle_key == "d" else None
    if dsq is not None:
        dsq = dsq.drop_duplicates(subset="SEQN")
        count = pd.to_numeric(dsq.get("DSDCOUNT"), errors="coerce").fillna(0)
        dsq = dsq.assign(supplement_use=(count > 0).astype(int))
        df = df.merge(dsq[["SEQN", "supplement_use"]], on="SEQN", how="left")
    if "supplement_use" not in df:
        df["supplement_use"] = 0

    # Cleaning and questionnaire-compatible feature derivation.
    n0 = len(df)
    df = df[(df["age"] >= 19) & (df["age"] <= 80)]
    log.append(f"adults 19-80: {len(df)} of {n0}")
    df["income_ratio"] = df["income_ratio"].clip(0, 5)
    df["food_security"] = df["food_security"].fillna(0)
    df["supplement_use"] = df["supplement_use"].fillna(0)
    df["meals_per_day"] = (df.get("meals_day1") + df.get("meals_day2")) / 2
    df["meals_per_day"] = df["meals_per_day"].fillna(3).clip(1, 6)
    df["portion_g"] = (df.get("portion_day1") + df.get("portion_day2")) / 2
    df["portion_g"] = df["portion_g"].fillna(220).clip(30, 1000)
    for col in FG_COLS:
        df[f"{col}_days"] = (df.get(f"{col}_x", 0).fillna(0) + df.get(f"{col}_y", 0).fillna(0)).clip(0, 2)
        if f"{col}_x" in df:
            df = df.drop(columns=[f"{col}_x", f"{col}_y"])
    df["food_group_count"] = sum((df[f"{c}_days"] > 0).astype(int) for c in FG_COLS)

    # Labels from dietary intake only.
    for key, spec in nutrients.items():
        c1, c2 = spec["cols"]
        if c1 not in df.columns or c2 not in df.columns:
            log.append(f"{key}: intake columns not present in this cycle (skipped)")
            continue
        intake = df[[c1, c2]].apply(pd.to_numeric, errors="coerce").mean(axis=1)
        ref = df["sex_female"].map(lambda f: _reference(spec, bool(f)))
        df[f"avg_{key}"] = intake
        df[f"y_{key}"] = (intake < ref).astype(int)
        log.append(f"{key}: positive rate {df[f'y_{key}'].mean():.3f}")

    return df.reset_index(drop=True), log


def best_threshold(y, p, min_precision=0.35):
    grid = list(np.arange(0.05, 0.96, 0.01))
    candidates = [
        t for t in grid
        if precision_score(y, (p >= t).astype(int), zero_division=0) >= min_precision
    ] or grid
    scores = [fbeta_score(y, (p >= t).astype(int), beta=2, zero_division=0) for t in candidates]
    return float(candidates[int(np.argmax(scores))])


def _metrics(y, p, thr):
    pred = (p >= thr).astype(int)
    return {
        "threshold": round(float(thr), 3),
        "precision": round(float(precision_score(y, pred, zero_division=0)), 3),
        "recall": round(float(recall_score(y, pred, zero_division=0)), 3),
        "f1": round(float(f1_score(y, pred, zero_division=0)), 3),
        "pr_auc": round(float(average_precision_score(y, p)), 3),
        "roc_auc": round(float(roc_auc_score(y, p)), 3),
        "confusion_matrix": confusion_matrix(y, pred).tolist(),
    }


def train(df, cycle_key):
    """Train one model per nutrient in this cycle."""
    cycle = CYCLES[cycle_key]
    results = {}
    for key, spec in cycle["nutrients"].items():
        usable = [c for c in FEATURES if c in df.columns]
        d = df.dropna(subset=[f"y_{key}"]).copy()
        d[usable] = d[usable].apply(pd.to_numeric, errors="coerce")
        Xtr, Xte, ytr, yte = train_test_split(
            d[usable], d[f"y_{key}"], test_size=0.2,
            stratify=d[f"y_{key}"], random_state=42,
        )
        pipe = Pipeline([
            ("impute", SimpleImputer(strategy="median")),
            ("scale", StandardScaler()),
            ("model", LogisticRegression(class_weight="balanced", max_iter=2000, C=0.5)),
        ])
        cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
        oof = cross_val_predict(pipe, Xtr, ytr, cv=cv, method="predict_proba")[:, 1]
        thr = best_threshold(ytr, oof)
        pipe.fit(Xtr, ytr)
        prob = pipe.predict_proba(Xte)[:, 1]
        m = _metrics(yte, prob, thr)
        m.update({
            "n": int(len(d)), "n_train": int(len(Xtr)), "n_test": int(len(Xte)),
            "positive_rate": round(float(d[f"y_{key}"].mean()), 3),
            "cycle": f"NHANES {cycle['year']}–{int(cycle['year']) + 1}",
            "label": spec["label"], "basis": spec["basis"],
        })
        results[key] = {
            "model": pipe, "threshold": thr, "features": usable,
            "reference": spec["ref"], "label": spec["label"], "unit": spec["unit"],
            "basis": spec["basis"], "cycle": cycle_key, "metrics": m,
            "note": spec.get("note", ""),
        }
        print(f"{key}: thr={thr:.2f} precision={m['precision']} recall={m['recall']} "
              f"F1={m['f1']} ROC-AUC={m['roc_auc']} (n={m['n']})")
    return results


def train_all(data_dir, out_dir):
    bundle = {
        "version": "1.0",
        "task": "Nutrient-specific dietary intake adequacy screening",
        "features": FEATURES,
        "disclaimer": DISCLAIMER,
        "nutrients": {},
        "metrics": {},
    }
    for cycle_key in CYCLES:
        df, log = build_cycle(data_dir, cycle_key)
        print(f"\n--- NHANES {CYCLES[cycle_key]['year']} ({cycle_key}) ---")
        for line in log:
            print(" ", line)
        bundle["nutrients"].update(train(df, cycle_key))
    bundle["metrics"] = {k: v["metrics"] for k, v in bundle["nutrients"].items()}
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    joblib.dump(bundle, out / "nutriguard_nutrients.joblib")
    with open(out / "metrics.json", "w", encoding="utf-8") as f:
        json.dump(bundle["metrics"], f, indent=2)
    print(f"\nSaved {out / 'nutriguard_nutrients.joblib'}")


def validate_all(data_dir, out_dir, bundle_path=None):
    """Temporal external validation: frozen model trained on one NHANES cycle,
    scored on the other cycle's participants (never used in training).

    Internal metrics answer "does it generalise to held-out people from the same
    survey?" This answers "does it generalise to a later, independently collected
    survey round?" — no retraining, no threshold changes, no re-splitting.
    """
    bundle_path = Path(bundle_path or Path(out_dir) / "nutriguard_nutrients.joblib")
    bundle = joblib.load(bundle_path)
    report = {
        "protocol": (
            "Frozen pipelines and thresholds from ml/outputs_nutrients/"
            "nutriguard_nutrients.joblib, applied without retraining to the other "
            "NHANES cycle. Labels rebuilt from that cycle's two 24-hour recalls "
            "against the same EAR / adult reference. No participant overlap."
        ),
        "results": {},
    }

    for target_key in CYCLES:
        label = f"NHANES {CYCLES[target_key]['year']}–{int(CYCLES[target_key]['year']) + 1}"
        df, log = build_cycle(data_dir, target_key, nutrients=ALL_NUTRIENTS)
        print(f"\n--- validation cohort: {label} ({target_key}) — {len(df)} adults ---")
        for key, spec in bundle["nutrients"].items():
            if spec["cycle"] == target_key:
                continue  # same cycle = internal validation, already in metrics.json
            ycol = f"y_{key}"
            if ycol not in df.columns:
                print(f"  {key}: no intake column in {label} — cannot validate")
                continue
            d = df.dropna(subset=[ycol])
            missing = [c for c in spec["features"] if c not in d.columns]
            if missing or d.empty:
                print(f"  {key}: missing features {missing} — skipped")
                continue

            y = d[ycol].astype(int).to_numpy()
            p = spec["model"].predict_proba(d[spec["features"]])[:, 1]
            m = _metrics(y, p, spec["threshold"])
            m.update({
                "n": int(len(d)),
                "positive_rate": round(float(y.mean()), 3),
                "source_cycle": spec["metrics"]["cycle"],
                "validation_cycle": label,
                "threshold": round(float(spec["threshold"]), 3),
                "label": spec["label"],
            })
            report["results"].setdefault(key, []).append(m)
            print(f"  {key}: n={m['n']} ROC-AUC={m['roc_auc']} recall={m['recall']} "
                  f"precision={m['precision']} F1={m['f1']}")

    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    with open(out / "external_validation.json", "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    print(f"\nSaved {out / 'external_validation.json'}")
    return report


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data-dir", default=str(Path(__file__).parent / "nhanes_raw"))
    parser.add_argument("--out-dir", default=str(Path(__file__).parent / "outputs_nutrients"))
    parser.add_argument("--download", action="store_true")
    parser.add_argument("--train", action="store_true")
    parser.add_argument("--validate", action="store_true")
    args = parser.parse_args()
    if args.download:
        download(args.data_dir)
    if args.train:
        train_all(args.data_dir, args.out_dir)
    if args.validate:
        validate_all(args.data_dir, args.out_dir)
    if not (args.download or args.train or args.validate):
        parser.print_help()


if __name__ == "__main__":
    main()
