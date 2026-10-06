"""
Customer Churn Prediction System
End-to-End Machine Learning Pipeline
Student: Ahmad | Roll No: 2025-DS-272
Dataset: Telco Customer Churn (Kaggle)
"""

import os
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report,
)

# -------------------------------------------------------------
# STEP 1: LOAD DATA
# -------------------------------------------------------------
csv_paths = [
    "WA_Fn-UseC_-Telco-Customer-Churn.csv",
    os.path.join("public", "WA_Fn-UseC_-Telco-Customer-Churn.csv"),
]
data_path = next((p for p in csv_paths if os.path.exists(p)), None)

if data_path is None:
    raise FileNotFoundError("WA_Fn-UseC_-Telco-Customer-Churn.csv not found.")

df = pd.read_csv(data_path)
print(f"Dataset shape: {df.shape}")

# -------------------------------------------------------------
# STEP 2: PREPROCESSING & MISSING VALUES
# -------------------------------------------------------------
# Drop customerID
if "customerID" in df.columns:
    df.drop("customerID", axis=1, inplace=True)

# Coerce TotalCharges to numeric (handles blanks) and fill with median
df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce")
median_tc = df["TotalCharges"].median()
df["TotalCharges"].fillna(median_tc, inplace=True)

# Binary Label Encoding
binary_cols = ["gender", "Partner", "Dependents", "PhoneService", "PaperlessBilling", "Churn"]
for col in binary_cols:
    if col in df.columns:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col])

# One-hot encoding for multi-class columns
df = pd.get_dummies(df, drop_first=True)
print(f"Encoded feature space: {df.shape[1]} columns")

# -------------------------------------------------------------
# STEP 3: TRAIN / TEST SPLIT & SCALING
# -------------------------------------------------------------
X = df.drop("Churn", axis=1)
y = df["Churn"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# -------------------------------------------------------------
# STEP 4: MODEL TRAINING
# -------------------------------------------------------------
# Model 1: Logistic Regression
lr = LogisticRegression(max_iter=1000, random_state=42)
lr.fit(X_train_scaled, y_train)

# Model 2: K-Nearest Neighbors (k=11)
knn = KNeighborsClassifier(n_neighbors=11)
knn.fit(X_train_scaled, y_train)

# -------------------------------------------------------------
# STEP 5: EVALUATION
# -------------------------------------------------------------
def evaluate(model, name):
    train_acc = accuracy_score(y_train, model.predict(X_train_scaled))
    preds = model.predict(X_test_scaled)
    acc = accuracy_score(y_test, preds)
    prec = precision_score(y_test, preds)
    rec = recall_score(y_test, preds)
    f1 = f1_score(y_test, preds)
    cm = confusion_matrix(y_test, preds)
    gap = (train_acc - acc) * 100

    print(f"=== {name} ===")
    print(f"Train Accuracy: {train_acc * 100:.2f}%")
    print(f"Test Accuracy:  {acc * 100:.2f}% (Gap: {gap:.2f}%)")
    print(f"Precision:      {prec * 100:.2f}%")
    print(f"Recall:         {rec * 100:.2f}%")
    print(f"F1-Score:       {f1 * 100:.2f}%")
    print("Confusion Matrix:\n", cm)
    return {
        "train_acc": train_acc,
        "acc": acc,
        "prec": prec,
        "rec": rec,
        "f1": f1,
        "cm": cm,
    }

lr_metrics = evaluate(lr, "Logistic Regression")
knn_metrics = evaluate(knn, "K-Nearest Neighbors (k=11)")

print("\nPipeline executed successfully!")
