"""RetainIQ models; legacy research script is preserved separately."""
from pathlib import Path
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score

NUMERIC = ["tenure", "MonthlyCharges", "SeniorCitizen"]
CATEGORICAL = ["Contract", "InternetService", "OnlineSecurity", "TechSupport",
               "PaperlessBilling", "PaymentMethod", "Partner", "Dependents"]
FEATURES = NUMERIC + CATEGORICAL

def train(path: Path):
    data = pd.read_csv(path)
    x = data[FEATURES].copy()
    y = data["Churn"].map({"Yes": 1, "No": 0})
    if y.isna().any():
        raise ValueError("Unexpected churn label")
    x_train, x_test, y_train, y_test = train_test_split(
        x, y, test_size=.2, random_state=42, stratify=y)
    models, metrics = {}, {}
    for name, estimator in [
        ("logistic", LogisticRegression(max_iter=1000, random_state=42)),
        ("knn", KNeighborsClassifier(n_neighbors=11)),
    ]:
        preprocessing = ColumnTransformer([
            ("numeric", Pipeline([("impute", SimpleImputer(strategy="median")),
                                  ("scale", StandardScaler())]), NUMERIC),
            ("categorical", Pipeline([("impute", SimpleImputer(strategy="most_frequent")),
                                      ("encode", OneHotEncoder(handle_unknown="ignore", sparse_output=False))]), CATEGORICAL),
        ])
        model = Pipeline([("preprocess", preprocessing), ("classifier", estimator)])
        model.fit(x_train, y_train)
        pred = model.predict(x_test)
        prob = model.predict_proba(x_test)[:, 1]
        models[name] = model
        metrics[name] = dict(accuracy=accuracy_score(y_test, pred),
                             precision=precision_score(y_test, pred, zero_division=0),
                             recall=recall_score(y_test, pred, zero_division=0),
                             f1=f1_score(y_test, pred, zero_division=0),
                             roc_auc=roc_auc_score(y_test, prob))
    return models, metrics

def predict(models, profile):
    frame = pd.DataFrame([profile], columns=FEATURES)
    return {name: float(model.predict_proba(frame)[0, 1])
            for name, model in models.items()}
