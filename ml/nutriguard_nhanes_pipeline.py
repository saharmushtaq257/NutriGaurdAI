"""NutriGuard AI - NHANES 2005-06 data + model pipeline.

Usage (run from this ml/ folder):
    python nutriguard_nhanes_pipeline.py --download
    python nutriguard_nhanes_pipeline.py --inspect
    python nutriguard_nhanes_pipeline.py --target iron
    python nutriguard_nhanes_pipeline.py --target composite

Outputs are written to ./outputs and are consumed by backend/app/services/engine.py.

IMPORTANT: verify column names with --inspect before trusting the build. If a
column is missing, edit MARKERS / INTAKE at the top of this file.
"""

import argparse
import json
import urllib.request
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (average_precision_score, confusion_matrix, f1_score,
                             fbeta_score, precision_score, recall_score, roc_auc_score)
from sklearn.model_selection import StratifiedKFold, cross_val_predict, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

BASE_URL = "https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2005/DataFiles/"
FILES = ["DEMO_D", "DR1TOT_D", "FERTIN_D", "FETIB_D", "VID_D", "B12_D",
         "FOLATE_D", "VITAEC_D", "VIT_B6_D"]
LAB_FILES = ["FERTIN_D", "FETIB_D", "VID_D", "B12_D", "FOLATE_D", "VITAEC_D", "VIT_B6_D"]

DEMO_COLS = {"RIAGENDR": "sex_raw", "RIDAGEYR": "age", "DMDEDUC2": "education",
             "INDFMPIR": "income_ratio", "DMDHHSIZ": "household_size", "RIDEXPRG": "pregnant"}

INTAKE = {"DR1TKCAL": "kcal", "DR1TPROT": "protein_g", "DR1TCARB": "carb_g", "DR1TSUGR": "sugar_g",
          "DR1TFIBE": "fiber_g", "DR1TTFAT": "fat_g", "DR1TIRON": "iron_mg", "DR1TFOLA": "folate_mcg",
          "DR1TVB12": "b12_mcg", "DR1TVB6": "b6_mg", "DR1TVC": "vitc_mg", "DR1TVARA": "vita_rae",
          "DR1TATOC": "vite_mg", "DR1TCALC": "calcium_mg", "DR1TZINC": "zinc_mg", "DR1TVD": "vitd_mcg"}

REF = {"protein_g": 46, "fiber_g": 25, "iron_mg": 10, "folate_mcg": 400, "b12_mcg": 2.4,
       "b6_mg": 1.3, "vitc_mg": 75, "vita_rae": 700, "vite_mg": 15, "calcium_mg": 1000, "zinc_mg": 8}

MARKERS = {
    "iron_low":   {"cands": ["LBXFER"],           "low": 15,  "note": "ferritin < 15 ng/mL (WHO)"},
    "vitd_low":   {"cands": ["LBXVID"],           "low": 30,  "note": "25-OH vitamin D < 30 nmol/L"},
    "b12_low":    {"cands": ["LBXB12"],           "low": 200, "note": "serum B12 < 200 pg/mL"},
    "folate_low": {"cands": ["LBDFOL", "LBXFOL"], "low": 3,   "note": "serum folate < 3 ng/mL"},
    "b6_low":     {"cands": ["LBXB6", "LBDB6"],   "low": 20,  "note": "plasma PLP < 20 nmol/L"},
    "vita_low":   {"cands": ["LBXVIA"],           "low": 20,  "note": "retinol < 20 ug/dL"},
    "vite_low":   {"cands": ["LBXVIE"],           "low": 500, "note": "alpha-tocopherol < 500 ug/dL"},
}
MIN_MARKERS_FOR_COMPOSITE = 3

BASE_FEATURES = ["age", "sex_female", "income_ratio", "household_size", "education"] + list(INTAKE.values()) + \
                ["iron_density", "fiber_density", "protein_density", "mar"]

FEATURE_LABELS = {
    "age": "Age", "sex_female": "Female sex", "income_ratio": "Household income relative to poverty line",
    "household_size": "Household size", "education": "Education level", "kcal": "Energy intake",
    "protein_g": "Protein intake", "fiber_g": "Fiber intake", "iron_mg": "Iron intake",
    "folate_mcg": "Folate intake", "b12_mcg": "Vitamin B12 intake", "b6_mg": "Vitamin B6 intake",
    "vitc_mg": "Vitamin C intake", "vita_rae": "Vitamin A intake", "vite_mg": "Vitamin E intake",
    "calcium_mg": "Calcium intake", "zinc_mg": "Zinc intake", "vitd_mcg": "Vitamin D intake",
    "iron_density": "Iron per 1000 kcal", "fiber_density": "Fiber per 1000 kcal",
    "protein_density": "Protein per 1000 kcal", "mar": "Overall nutrient adequacy",
}

DISCLAIMER = "Screening estimate only. Not a medical diagnosis. Please consult a healthcare professional."


def download(data_dir):
    Path(data_dir).mkdir(parents=True, exist_ok=True)
    for name in FILES:
        dest = Path(data_dir) / (name + ".xpt")
        if dest.exists():
            print("cached", name)
            continue
        req = urllib.request.Request(BASE_URL + name + ".xpt", headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=120) as r, open(dest, "wb") as f:
            f.write(r.read())
        print("downloaded", name)


def load_frames(data_dir):
    frames = {}
    for name in FILES:
        p = Path(data_dir) / (name + ".xpt")
        if p.exists():
            frames[name] = pd.read_sas(p, format="xport", encoding="utf-8")
        else:
            print("WARNING: " + str(p) + " not found")
    return frames


def add_derived(df):
    df = df.copy()
    if "kcal" in df:
        k = df["kcal"].replace(0, np.nan) / 1000
        for src, dst in [("iron_mg", "iron_density"), ("fiber_g", "fiber_density"), ("protein_g", "protein_density")]:
            if src in df:
                df[dst] = df[src] / k
    ratios = [(df[c] / r).clip(upper=1) for c, r in REF.items() if c in df]
    if ratios:
        df["mar"] = pd.concat(ratios, axis=1).mean(axis=1)
    return df


def build_dataset(frames, age_min=12, drop_pregnant=True):
    log = []
    fr = {}
    for k, f in frames.items():
        n = len(f)
        f = f.drop_duplicates(subset="SEQN")
        if len(f) < n:
            log.append(k + ": dropped " + str(n - len(f)) + " duplicate SEQN rows")
        fr[k] = f

    demo = fr["DEMO_D"]
    df = demo[["SEQN"] + [c for c in DEMO_COLS if c in demo.columns]].rename(columns=DEMO_COLS)
    log.append("DEMO_D participants: " + str(len(df)))
    if "education" in df:
        df["education"] = df["education"].where(~df["education"].isin([7, 9]))
    df["sex_female"] = (df["sex_raw"] == 2).astype(int)

    dr = fr["DR1TOT_D"]
    if "DR1DRSTZ" in dr:
        n = len(dr)
        dr = dr[dr["DR1DRSTZ"] == 1]
        log.append("DR1TOT_D: dropped " + str(n - len(dr)) + " unreliable/incomplete recalls")
    cols = [c for c in INTAKE if c in dr.columns]
    missing = [c for c in INTAKE if c not in dr.columns]
    if missing:
        log.append("WARNING intake columns not found (skipped): " + str(missing))
    dr = dr[["SEQN"] + cols].rename(columns=INTAKE)
    df = df.merge(dr, on="SEQN", how="inner")
    log.append("after joining dietary recall: " + str(len(df)))

    for k in LAB_FILES:
        if k in fr:
            lab = fr[k][[c for c in fr[k].columns if c == "SEQN" or c not in df.columns]]
            df = df.merge(lab, on="SEQN", how="left")

    for c in INTAKE.values():
        if c in df:
            df.loc[df[c] < 0, c] = np.nan

    n = len(df)
    df = df[df["age"] >= age_min]
    log.append("age >= " + str(age_min) + ": removed " + str(n - len(df)))
    if "kcal" in df:
        n = len(df)
        df = df[df["kcal"].between(500, 5000)]
        log.append("implausible energy intake: removed " + str(n - len(df)))
    if drop_pregnant and "pregnant" in df:
        n = len(df)
        df = df[df["pregnant"] != 1]
        log.append("pregnant at exam: removed " + str(n - len(df)))

    df = add_derived(df)

    found = []
    for name, spec in MARKERS.items():
        col = next((c for c in spec["cands"] if c in df.columns), None)
        if col is None:
            log.append("WARNING marker " + name + ": none of " + str(spec["cands"]) + " found, skipped")
            continue
        s = df[col]
        df[name] = (s < spec["low"]).astype(float).where(s.notna())
        found.append(name)
        log.append(name + " (" + spec["note"] + "): measured=" + str(int(s.notna().sum())) + ", low=" + str(int(df[name].sum())))
    if found:
        m = df[found]
        df["n_markers_measured"] = m.notna().sum(axis=1)
        df["n_markers_low"] = m.sum(axis=1)
        df["composite_low"] = (df["n_markers_low"] >= 1).astype(float).where(df["n_markers_measured"] >= MIN_MARKERS_FOR_COMPOSITE)
    return df.reset_index(drop=True), log


def make_target(df, target):
    df = df.copy()
    key = "iron_low" if target == "iron" else "composite_low"
    df["y"] = df[key]
    return df


def _metrics(y, p, thr):
    pred = (p >= thr).astype(int)
    return {"threshold": round(float(thr), 3),
            "precision": round(precision_score(y, pred, zero_division=0), 3),
            "recall": round(recall_score(y, pred, zero_division=0), 3),
            "f1": round(f1_score(y, pred, zero_division=0), 3),
            "pr_auc": round(average_precision_score(y, p), 3),
            "roc_auc": round(roc_auc_score(y, p), 3),
            "confusion_matrix": confusion_matrix(y, pred).tolist()}


def _best_threshold(y, p):
    grid = [t for t in np.arange(0.05, 0.96, 0.01) if (p >= t).mean() <= 0.6] or [0.5]
    scores = [fbeta_score(y, (p >= t).astype(int), beta=2, zero_division=0) for t in grid]
    return float(grid[int(np.argmax(scores))])


def train_and_evaluate(df, features, seed=42):
    d = df.dropna(subset=["y"]).copy()
    d["y"] = d["y"].astype(int)
    Xtr, Xte, ytr, yte = train_test_split(d[features], d["y"], test_size=0.2, stratify=d["y"], random_state=seed)

    mar_med = Xtr["mar"].median()
    rule = ((Xte["income_ratio"] < 1.3) & (Xte["mar"] < mar_med)).astype(int)
    results = {"rule_baseline": {"precision": round(precision_score(yte, rule, zero_division=0), 3),
                                 "recall": round(recall_score(yte, rule, zero_division=0), 3),
                                 "f1": round(f1_score(yte, rule, zero_division=0), 3),
                                 "confusion_matrix": confusion_matrix(yte, rule).tolist()}}

    models = {
        "logistic_regression": Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler()),
                                         ("clf", LogisticRegression(max_iter=2000, class_weight="balanced"))]),
        "random_forest": Pipeline([("imp", SimpleImputer(strategy="median")),
                                   ("clf", RandomForestClassifier(n_estimators=300, min_samples_leaf=5,
                                                                  class_weight="balanced_subsample",
                                                                  random_state=seed, n_jobs=-1))]),
    }
    cv = StratifiedKFold(5, shuffle=True, random_state=seed)
    fitted = {}
    for name, pipe in models.items():
        p_cv = cross_val_predict(pipe, Xtr, ytr, cv=cv, method="predict_proba")[:, 1]
        thr = _best_threshold(ytr, p_cv)
        pipe.fit(Xtr, ytr)
        results[name] = _metrics(yte, pipe.predict_proba(Xte)[:, 1], thr)
        fitted[name] = pipe

    best = max(fitted, key=lambda n: results[n]["pr_auc"])
    info = {"n_total": int(len(d)), "n_train": int(len(Xtr)), "n_test": int(len(Xte)),
            "positive_rate": round(float(d["y"].mean()), 3), "best_model": best}
    return results, fitted, best, info


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data-dir", default="nhanes_raw")
    ap.add_argument("--out-dir", default="outputs")
    ap.add_argument("--target", choices=["iron", "composite"], default="iron")
    ap.add_argument("--download", action="store_true")
    ap.add_argument("--inspect", action="store_true")
    a = ap.parse_args()

    if a.download:
        download(a.data_dir)
    frames = load_frames(a.data_dir)
    if not frames:
        raise SystemExit("No data files found. Run with --download first.")
    if a.inspect:
        for k, f in frames.items():
            print("\n" + k + ": " + str(len(f)) + " rows\n  " + str(list(f.columns)))
        return

    out = Path(a.out_dir)
    out.mkdir(parents=True, exist_ok=True)
    df, log = build_dataset(frames)
    df.to_csv(out / "clean_dataset_full.csv", index=False)
    (out / "cleaning_report.txt").write_text("\n".join(log))
    print("\n".join(log))

    key = "iron_low" if a.target == "iron" else "composite_low"
    if key not in df:
        raise SystemExit("Label column " + key + " could not be built - run --inspect and fix MARKERS.")
    df = make_target(df, a.target)
    features = [c for c in BASE_FEATURES if c in df.columns and df[c].notna().any()]
    df[["SEQN"] + features + ["y"]].dropna(subset=["y"]).to_csv(out / "clean_dataset_model.csv", index=False)

    results, fitted, best, info = train_and_evaluate(df, features)
    results["info"] = info
    (out / "metrics.json").write_text(json.dumps(results, indent=2))
    print(json.dumps(results, indent=2))

    joblib.dump({"model": fitted[best], "explainer": fitted["logistic_regression"], "features": features,
                 "threshold": results[best]["threshold"], "target": a.target,
                 "data_source": "NHANES 2005-06"}, out / "nutriguard_model.joblib")
    print("\nSaved model + datasets + metrics to " + str(out) + "/")


if __name__ == "__main__":
    main()
