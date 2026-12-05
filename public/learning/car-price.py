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


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", type=Path)
    args = parser.parse_args()
    print(json.dumps(evaluate(load_data(args.csv)), indent=2))
