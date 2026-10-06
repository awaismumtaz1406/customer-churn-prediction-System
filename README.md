# 📡 Customer Churn Prediction System
### End-to-End Machine Learning Pipeline

**Student:** Ahmad  
**Roll No:** 2025-DS-272  
**Dataset:** Telco Customer Churn (Kaggle)

---

## 🎯 Problem Statement

Predict whether a telecom customer will **churn (leave)** based on their account history, services, and billing information using classification models.

---

## 📁 Project Files

```
churn_project/
├── churn_prediction.py          ← Main Python script (full ML pipeline)
├── WA_Fn-UseC_-Telco-Customer-Churn.csv  ← Dataset (place here)
├── eda_plots.png                ← EDA visualizations (auto-generated)
├── evaluation_results.png       ← Model evaluation plots (auto-generated)
└── README.md                    ← This file
```

---

## 🚀 How to Run

1. **Install dependencies:**
   ```bash
   pip install pandas numpy matplotlib seaborn scikit-learn
   ```

2. **Place the dataset CSV** in the same folder as the script.

3. **Run the script:**
   ```bash
   python churn_prediction.py
   ```

4. **Output files** will be generated automatically:
   - `eda_plots.png`
   - `evaluation_results.png`

---

## 🔄 Pipeline Steps

| Step | Description |
|------|-------------|
| 1️⃣ Load Data | Read CSV using Pandas |
| 2️⃣ EDA | Visualize distributions, correlations |
| 3️⃣ Missing Values | Fill `TotalCharges` with median |
| 4️⃣ Label Encoding | Binary columns (Yes/No → 1/0) |
| 5️⃣ One-Hot Encoding | Multi-class categorical columns |
| 6️⃣ Feature Scaling | StandardScaler on all features |
| 7️⃣ Train Models | Logistic Regression + KNN |
| 8️⃣ Evaluate | Accuracy, Precision, Recall, F1, Confusion Matrix |
| 9️⃣ Analysis | Overfitting vs Underfitting check |

---

## 📊 Models Used

### 1. Logistic Regression
- Linear model for binary classification
- Works well with scaled features
- `max_iter=1000`, `random_state=42`

### 2. K-Nearest Neighbors (KNN)
- Instance-based learning
- Classifies based on nearest neighbors
- `k=11` chosen after tuning (see K-tuning plot)

---

## 📈 Evaluation Metrics

| Metric | Formula | Meaning |
|--------|---------|---------|
| **Accuracy** | Correct / Total | Overall correctness |
| **Precision** | TP / (TP + FP) | When we predict churn, how often right? |
| **Recall** | TP / (TP + FN) | Of all actual churns, how many caught? |
| **F1-Score** | 2 × (P × R) / (P + R) | Balance of Precision & Recall |

> **Note:** For churn detection, **Recall** is most important — missing a churner is costly!

---

## 🧠 Overfitting vs Underfitting

| Condition | Train Acc | Test Acc | Fix |
|-----------|-----------|----------|-----|
| **Underfitting** | Low | Low | More features, complex model |
| **Overfitting** | High | Low | Regularization, more data |
| **Good Fit ✅** | High | ≈ High | No action needed |

---

## 💼 Portfolio Value

> *"Built a complete churn prediction ML pipeline with EDA, preprocessing (missing values, encoding, scaling), classification models (Logistic Regression + KNN), and comprehensive evaluation using Accuracy, Precision, Recall, F1-Score, and Confusion Matrices."*

---

## 📦 Dataset Source

**Kaggle:** [Telco Customer Churn](https://www.kaggle.com/datasets/blastchar/telco-customer-churn)  
File: `WA_Fn-UseC_-Telco-Customer-Churn.csv`
