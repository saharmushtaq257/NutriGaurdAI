"""NutriGuard AI - dietary-diversity risk model (product-aligned).

Why this model exists
---------------------
The website screens for LOW DIETARY DIVERSITY and food-affordability risk.
Predicting a blood biomarker (e.g. ferritin) from a 24h recall is noisy and
weakly related to what the questionnaire actually asks. So this pipeline
builds the label directly from food records and predicts it from the same
household signals the questionnaire collects.

Label
-----
Dietary diversity score (0-8) = number of distinct WWEIA food groups present
in the day-1 individual food file (DR1IFF_D):
    1 dairy, 2 meat/poultry/fish, 3 eggs, 4 legumes, 5 nuts/seeds,
    6 grains, 7 fruit, 8 vegetables
"Low dietary diversity" = score <= 4.

Features (all available from the questionnaire)
-----------------------------------------------
age, sex_female, income_ratio, household_size, education, food_security(0-3),
meals_per_day (distinct NHANES eating occasions, clipped to 1-6)

Usage
-----
    python nutriguard_diversity_pipeline.py --download
    python nutriguard_diversity_pipeline.py --train
Outputs: outputs_diversity/{metrics.json, nutriguard_diversity.joblib, ...}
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
FILES = ["DEMO_D", "DR1IFF_D", "FSQ_D"]

GROUP_NAMES = {
    1: "dairy", 2: "meat_fish", 3: "eggs", 4: "legumes",
    5: "nuts_seeds", 6: "grains", 7: "fruit", 8: "vegetables",
}

FEATURES = ["age", "sex_female", "income_ratio", "household_size", "education", "food_security", "meals_per_day"]

FEATURE_LABELS = {
    "age": "Age",
    "sex_female": "Female sex",
    "income_ratio": "Income relative to the poverty line",
    "household_size": "Household size",
    "education": "Education level",
    "food_security": "Food insecurity score",
    "meals_per_day": "Meal occasions per day",
}

DISCLAIMER = "Screening estimate only. Not a medical diagnosis. Consult a healthcare professional."


def download(data_dir):
    Path(data_dir).mkdir(parents=True, exist_ok=True)
    for name in FILES:
        dest = Path(data_dir) / (name + ".xpt")
        if dest.exists():
            print("cached", name)
            continue
        req = urllib.request.Request(BASE_URL + name + ".xpt", headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=180) as r, open(dest, "wb") as f:
            f.write(r.read())
        print("downloaded", name, dest.stat().st_size // 1024, "KB")


def read(data_dir, name):
    p = Path(data_dir) / (name + ".xpt")
    return pd.read_sas(p, format="xport", encoding="utf-8") if p.exists() else None


def build(data_dir):
    log = []
    demo = read(data_dir, "DEMO_D")
    iff = read(data_dir, "DR1IFF_D")
    fsq = read(data_dir, "FSQ_D")
    if demo is None or iff is None:
        raise SystemExit("Missing DEMO_D or DR1IFF_D. Run --download.")

    demo = demo.drop_duplicates(subset="SEQN")
    df = demo[["SEQN", "RIDAGEYR", "RIAGENDR", "INDFMPIR", "DMDHHSIZ", "DMDEDUC2"]].rename(columns={
        "RIDAGEYR": "age", "RIAGENDR": "sex_raw", "INDFMPIR": "income_ratio",
        "DMDHHSIZ": "household_size", "DMDEDUC2": "education",
    })
    df["sex_female"] = (df["sex_raw"] == 2).astype(int)
    df["education"] = df["education"].where(~df["education"].isin([7, 9]))
    log.append("DEMO_D: " + str(len(df)))

    # ---- meal occasions per day (DR1_030Z: breakfast/lunch/dinner/snack) ----
    # Computed from all recall lines before the food-group filter so snacks count too.
    meals = iff.assign(meal=pd.to_numeric(iff.get("DR1_030Z"), errors="coerce")).dropna(subset=["meal"])
    meals = meals.groupby("SEQN")["meal"].nunique().clip(1, 6).rename("meals_per_day")
    df = df.merge(meals, on="SEQN", how="left")
    log.append("meal occasions joined: " + str(int(df["meals_per_day"].notna().sum())))

    # ---- diversity score from individual foods ----
    iff = iff.drop_duplicates(subset=["SEQN", "DR1ILINE"])
    iff["grp"] = (iff["DR1IFDCD"].astype("int64") // 10_000_000).astype(int)
    iff = iff[iff["grp"].isin(GROUP_NAMES)]
    per = iff.groupby("SEQN")["grp"].nunique().rename("diversity_score")
    df = df.merge(per, on="SEQN", how="inner")
    log.append("after food-record join: " + str(len(df)))
    log.append("diversity distribution: " + str(df["diversity_score"].value_counts().sort_index().to_dict()))

    # ---- food security score (0-3) ----
    if fsq is not None:
        fsq = fsq.drop_duplicates(subset="SEQN")
        col = next((c for c in ("FSDAD", "FSDHH", "FSDCH") if c in fsq.columns), None)
        if col:
            fsq["food_security"] = (pd.to_numeric(fsq[col], errors="coerce") - 1).clip(0, 3)
            df = df.merge(fsq[["SEQN", "food_security"]], on="SEQN", how="left")
            log.append("food security from " + col + ": " + str(df["food_security"].value_counts(dropna=False).to_dict()))
    if "food_security" not in df:
        df["food_security"] = 0.0

    # ---- cleaning ----
    n = len(df)
    df = df[df["age"] >= 15]
    log.append("age >= 15 removed " + str(n - len(df)))
    df = df[df["diversity_score"] > 0]
    df["income_ratio"] = df["income_ratio"].clip(0, 5)
    df["food_security"] = df["food_security"].fillna(0)
    df["meals_per_day"] = df["meals_per_day"].fillna(3).clip(1, 6)

    df["y"] = (df["diversity_score"] <= 4).astype(int)
    log.append("label positive rate (score<=4): " + str(round(float(df["y"].mean()), 3)))
    return df.reset_index(drop=True), log


def metrics(y, p, thr):
    pred = (p >= thr).astype(int)
    return {
        "threshold": round(float(thr), 3),
        "precision": round(precision_score(y, pred, zero_division=0), 3),
        "recall": round(recall_score(y, pred, zero_division=0), 3),
        "f1": round(f1_score(y, pred, zero_division=0), 3),
        "pr_auc": round(average_precision_score(y, p), 3),
        "roc_auc": round(roc_auc_score(y, p), 3),
        "confusion_matrix": confusion_matrix(y, pred).tolist(),
    }


def best_threshold(y, p):
    grid = [t for t in np.arange(0.05, 0.96, 0.01) if (p >= t).mean() <= 0.6] or [0.5]
    scores = [fbeta_score(y, (p >= t).astype(int), beta=2, zero_division=0) for t in grid]
    return float(grid[int(np.argmax(scores))])


def train(df, out_dir, seed=42):
    d = df.dropna(subset=["y"]).copy()
    feats = [c for c in FEATURES if c in d.columns]
    Xtr, Xte, ytr, yte = train_test_split(d[feats], d["y"], test_size=0.2, stratify=d["y"], random_state=seed)

    inc_med = Xtr["income_ratio"].median()
    rule = ((Xte["income_ratio"] < 1.3) | (Xte["food_security"] >= 2)).astype(int)
    res = {"rule_baseline": {
        "precision": round(precision_score(yte, rule, zero_division=0), 3),
        "recall": round(recall_score(yte, rule, zero_division=0), 3),
        "f1": round(f1_score(yte, rule, zero_division=0), 3),
        "confusion_matrix": confusion_matrix(yte, rule).tolist(),
        "note": f"income<1.3 (median {inc_med:.2f}) OR food_security>=2",
    }}

    models = {
        "logistic_regression": Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler()),
                                         ("clf", LogisticRegression(max_iter=3000, class_weight="balanced"))]),
        "random_forest": Pipeline([("imp", SimpleImputer(strategy="median")),
                                   ("clf", RandomForestClassifier(n_estimators=400, min_samples_leaf=8,
                                                                  class_weight="balanced_subsample",
                                                                  random_state=seed, n_jobs=-1))]),
    }
    cv = StratifiedKFold(5, shuffle=True, random_state=seed)
    fitted = {}
    for name, pipe in models.items():
        p_cv = cross_val_predict(pipe, Xtr, ytr, cv=cv, method="predict_proba")[:, 1]
        thr = best_threshold(ytr, p_cv)
        pipe.fit(Xtr, ytr)
        res[name] = metrics(yte, pipe.predict_proba(Xte)[:, 1], thr)
        fitted[name] = pipe

    # pick by cross-validated ROC-AUC to avoid a lucky single split
    cv_auc = {}
    for name, pipe in models.items():
        p_cv = cross_val_predict(pipe, Xtr, ytr, cv=cv, method="predict_proba")[:, 1]
        cv_auc[name] = roc_auc_score(ytr, p_cv)
    best = max(cv_auc, key=cv_auc.get)
    res["info"] = {
        "n_total": int(len(d)), "n_train": int(len(Xtr)), "n_test": int(len(Xte)),
        "positive_rate": round(float(d["y"].mean()), 3),
        "cv_roc_auc": {k: round(v, 3) for k, v in cv_auc.items()},
        "best_model": best,
        "features": feats,
        "label": "low dietary diversity (<=4 of 8 food groups)",
        "data_source": "NHANES 2005-06 DR1IFF/DEMO/FSQ",
    }

    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    (out / "metrics.json").write_text(json.dumps(res, indent=2))
    joblib.dump({
        "model": fitted[best], "explainer": fitted["logistic_regression"], "features": feats,
        "threshold": res[best]["threshold"], "target": "low_dietary_diversity",
        "data_source": "NHANES 2005-06", "label_definition": "diversity_score <= 4 of 8",
    }, out / "nutriguard_diversity.joblib")
    return res, best


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data-dir", default="nhanes_raw")
    ap.add_argument("--out-dir", default="outputs_diversity")
    ap.add_argument("--download", action="store_true")
    ap.add_argument("--train", action="store_true")
    a = ap.parse_args()

    if a.download:
        download(a.data_dir)
    if not a.train and not a.download:
        ap.print_help()
        return

    df, log = build(a.data_dir)
    print("\n".join(log))
    res, best = train(df, a.out_dir)
    print(json.dumps(res, indent=2))
    Path(a.out_dir).mkdir(parents=True, exist_ok=True)
    (Path(a.out_dir) / "cleaning_report.txt").write_text("\n".join(log))
    df.to_csv(Path(a.out_dir) / "clean_dataset_diversity.csv", index=False)
    print("Saved to", a.out_dir, "| best:", best)


if __name__ == "__main__":
    main()
