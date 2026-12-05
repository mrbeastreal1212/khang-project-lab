"""Evaluate a price regression against a training-median baseline on the supplied CSV."""
import argparse
import csv
import json
import math
import statistics
from pathlib import Path

import numpy as np


CATEGORIES = ("Brand", "Model", "Fuel Type", "Transmission", "Condition")
NUMBERS = ("Year", "Engine Size", "Mileage")


def load_data(path):
    with Path(path).open(encoding="utf-8-sig", newline="") as source:
        reader = csv.DictReader(source)
        required = {*CATEGORIES, *NUMBERS, "Price", "Car ID"}
        missing = required.difference(reader.fieldnames or [])
        if missing:
            raise ValueError(f"Missing columns: {sorted(missing)}")
        rows = list(reader)
    seen = set()
    for row in rows:
        identifier = row["Car ID"].strip()
        if not identifier or identifier in seen:
            raise ValueError("Missing or repeated Car ID")
        seen.add(identifier)
        if any(not row[key].strip() for key in CATEGORIES):
            raise ValueError("Missing categorical feature")
        if any(not math.isfinite(float(row[key])) for key in (*NUMBERS, "Price")):
            raise ValueError("Expected finite numbers")
    if len(rows) < 5:
        raise ValueError("Need at least five rows")
    return rows


def design(rows, levels, mean, scale):
    numbers = np.array([[float(row[key]) for key in NUMBERS] for row in rows])
    categories = [[row[key] == value for key, value in levels] for row in rows]
    return np.column_stack((np.ones(len(rows)), (numbers - mean) / scale, categories))


def evaluate(rows, seed=42):
    # A fixed random split assesses interpolation, not future resale prices.
    perm = np.random.default_rng(seed).permutation(len(rows))
    boundary = len(rows) * 4 // 5
    train, test = ([rows[i] for i in part] for part in (perm[:boundary], perm[boundary:]))
    levels = [(key, value) for key in CATEGORIES for value in sorted({r[key] for r in train})]
    numeric = np.array([[float(row[key]) for key in NUMBERS] for row in train])
    mean, scale = numeric.mean(axis=0), numeric.std(axis=0)
    scale[scale == 0] = 1
    x = design(train, levels, mean, scale)
    y = np.array([float(row["Price"]) for row in train])
    # Unit ridge penalty on features; leave intercept unpenalized.
    penalty = np.eye(x.shape[1])
    penalty[0, 0] = 0
    weights = np.linalg.solve(x.T @ x + penalty, x.T @ y)
    prices = np.array([float(row["Price"]) for row in test])
    prediction = design(test, levels, mean, scale) @ weights
    center = statistics.median(y)
    return {"seed": seed, "training_rows": len(train), "held_out_rows": len(test),
            "mae_ridge": float(np.abs(prices - prediction).mean()),
            "rmse_ridge": float(np.sqrt(np.square(prices - prediction).mean())),
            "mae_train_median": float(np.abs(prices - center).mean())}


CANDIDATES = {"median": None, "ridge-5000": 5000, "ridge-100": 100,
              "ridge-1": 1, "piecewise-ridge-100": 100}


def fit_candidate(rows, candidate):
    numeric = np.array([[float(row[key]) for key in NUMBERS] for row in rows])
    y = np.array([float(row["Price"]) for row in rows])
    mean, scale = numeric.mean(axis=0), numeric.std(axis=0)
    scale[scale == 0] = 1
    categories = {key: sorted({r[key] for r in rows}) for key in CATEGORIES}
    levels = [(key, v) for key in CATEGORIES for v in categories[key]]
    matrix = design(rows, levels, mean, scale)
    # Add hinges at each training quartile to capture changes in numeric slopes.
    knots = []
    if candidate.startswith("piecewise"):
        z = (numeric - mean) / scale
        for j in range(len(NUMBERS)):
            for k in np.unique(np.quantile(z[:, j], [0.25, 0.50, 0.75])):
                knots.append([j, float(k)])
                matrix = np.column_stack((matrix, np.maximum(z[:, j] - k, 0)))
    if candidate == "median":
        weights = np.zeros(matrix.shape[1])
        weights[0] = np.median(y)
    else:
        penalty = np.eye(matrix.shape[1]) * CANDIDATES[candidate]
        penalty[0, 0] = 0
        weights = np.linalg.solve(matrix.T @ matrix + penalty, matrix.T @ y)
    return {"schema": "car-price-v1", "estimator": candidate,
            "numberKeys": list(NUMBERS), "categoryKeys": list(CATEGORIES),
            "minimum": numeric.min(axis=0).tolist(), "maximum": numeric.max(axis=0).tolist(),
            "mean": mean.tolist(), "scale": scale.tolist(), "categories": categories,
            "brandModels": {brand: sorted({r["Model"] for r in rows if r["Brand"] == brand}) for brand in categories["Brand"]},
            "knots": knots, "weights": weights.tolist()}


def predict_rows(model, rows):
    levels = [(key, v) for key in CATEGORIES for v in model["categories"][key]]
    matrix = design(rows, levels, np.array(model["mean"]), np.array(model["scale"]))
    for j, k in model["knots"]:
        matrix = np.column_stack((matrix, np.maximum(matrix[:, 1+j] - k, 0)))
    return matrix @ np.array(model["weights"])


def select_model(rows, seed=42):
    if len(rows) < 30:
        raise ValueError("At least 30 rows are required for five-fold selection")
    order = np.random.default_rng(seed).permutation(len(rows))
    train_indices, test_indices = np.split(order, [len(rows) * 4 // 5])
    folds = np.array_split(train_indices, 5)
    scores = {name: [] for name in CANDIDATES}
    for i, fold in enumerate(folds):
        train = [rows[j] for k, f in enumerate(folds) if k != i for j in f]
        validate = [rows[j] for j in fold]
        truth = np.array([float(row["Price"]) for row in validate])
        for name in CANDIDATES:
            pred = predict_rows(fit_candidate(train, name), validate)
            scores[name].append(float(np.abs(pred - truth).mean()))
    avg = {name: float(np.average(values, weights=[len(f) for f in folds])) for name, values in scores.items()}
    winner = min(avg, key=avg.get)
    train, test = ([rows[j] for j in indices] for indices in (train_indices, test_indices))
    model = fit_candidate(train, winner)
    actual = np.array([float(row["Price"]) for row in test])
    residual = predict_rows(model, test) - actual
    baseline = predict_rows(fit_candidate(train, "median"), test) - actual
    differences = np.abs(residual) - np.abs(baseline)
    rng = np.random.default_rng(seed + 1)
    bootstrap = [np.mean(rng.choice(differences, size=len(test), replace=True)) for _ in range(2000)]
    report = {"seed": seed, "train": len(train), "test": len(test), "fold_mae": scores,
              "cv_mae": avg, "selected": winner, "heldout_mae": float(np.abs(residual).mean()),
              "heldout_rmse": float(np.sqrt(np.mean(residual**2))),
              "heldout_median_mae": float(np.abs(baseline).mean()),
              "paired_mae_difference_ci95": np.quantile(bootstrap, [0.025, 0.975]).tolist()}
    return model, report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path)
    parser.add_argument("--export", type=Path, help="Save the fitted private model for browser inference")
    parser.add_argument("--report", type=Path, help="Save train-only CV scores and final evaluation")
    args = parser.parse_args()
    rows = load_data(args.csv)
    if args.export or args.report:
        model, result = select_model(rows)
        if args.export:
            args.export.write_text(json.dumps(model, ensure_ascii=False), encoding="utf-8")
        if args.report:
            args.report.write_text(json.dumps(result, indent=2), encoding="utf-8")
    else:
        result = evaluate(rows)
    print(json.dumps(result, indent=2))
