from contextlib import asynccontextmanager
from pathlib import Path
import os
from threading import Lock
from typing import Literal
from fastapi import FastAPI, Request
from pydantic import BaseModel, ConfigDict, Field
from .model import train, predict

class Profile(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    tenure: int = Field(ge=0, le=72)
    MonthlyCharges: float = Field(ge=0, le=150)
    SeniorCitizen: Literal[0, 1]
    Contract: Literal["Month-to-month", "One year", "Two year"]
    InternetService: Literal["DSL", "Fiber optic", "No"]
    OnlineSecurity: Literal["Yes", "No", "No internet service"]
    TechSupport: Literal["Yes", "No", "No internet service"]
    PaperlessBilling: Literal["Yes", "No"]
    PaymentMethod: Literal["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"]
    Partner: Literal["Yes", "No"]
    Dependents: Literal["Yes", "No"]

_model_lock = Lock()

def initialize(app: FastAPI):
    if getattr(app.state, 'models', None) is not None:
        return
    with _model_lock:
        if getattr(app.state, 'models', None) is not None:
            return
        _load_state(app)

def _load_state(app: FastAPI):
    root = Path(__file__).resolve().parents[1]
    filename = "WA_Fn-UseC_-Telco-Customer-Churn.csv"
    default = root / filename
    if not default.exists():
        default = root / "public" / filename
    import pandas as pd
    dataset = Path(os.environ.get("CHURN_DATASET", str(default)))
    models, metrics = train(dataset)
    app.state.customers = pd.read_csv(dataset)
    app.state.metrics = metrics
    app.state.models = models

@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize(app)
    yield

app = FastAPI(title="RetainIQ inference", lifespan=lifespan)

@app.middleware("http")
async def route_and_initialize(request: Request, call_next):
    # Vercel may preserve the public URL or deliver the rewritten function URL.
    from starlette.concurrency import run_in_threadpool
    path = request.scope["path"]
    routes = {"health", "metrics", "predict", "explain", "scenario", "analytics"}
    endpoint = path.removeprefix("/ml-api/") if path.startswith("/ml-api/") else None
    if path in {"/api/ml", "/api/ml.py"}:
        endpoint = request.query_params.get("__route")
    if endpoint in routes:
        request.scope["path"] = "/" + endpoint
        request.scope["raw_path"] = request.scope["path"].encode()
    if request.scope["path"].lstrip("/") in routes:
        await run_in_threadpool(initialize, request.app)
    return await call_next(request)

@app.get("/health")
def health(request: Request):
    return {"ready": bool(request.app.state.models)}

@app.get("/metrics")
def metrics(request: Request):
    return {"split": "stratified 80/20, seed 42", "models": request.app.state.metrics}

@app.post("/predict")
def inference(profile: Profile, request: Request):
    return {"probabilities": predict(request.app.state.models, profile.model_dump()), "threshold": 0.5}


class Scenario(BaseModel):
    model_config = ConfigDict(extra="forbid")
    baseline: Profile
    alternative: Profile

@app.post("/explain")
def explain(profile: Profile, request: Request):
    import pandas as pd
    from .model import FEATURES
    model = request.app.state.models["logistic"]
    pre = model.named_steps["preprocess"]
    classifier = model.named_steps["classifier"]
    frame = pd.DataFrame([profile.model_dump()], columns=FEATURES)
    transformed = pre.transform(frame)[0]
    contributions = transformed * classifier.coef_[0]
    return {
        "intercept": float(classifier.intercept_[0]),
        "log_odds": float(classifier.decision_function(pre.transform(frame))[0]),
        "probability": float(model.predict_proba(frame)[0, 1]),
        "contributions": [
            {"feature": str(name), "log_odds": float(value)}
            for name, value in zip(pre.get_feature_names_out(), contributions)
        ],
        "interpretation": "Additive model log-odds contributions, not causal effects."
    }

@app.post("/scenario")
def scenario(comparison: Scenario, request: Request):
    models = request.app.state.models
    baseline = predict(models, comparison.baseline.model_dump())
    alternative = predict(models, comparison.alternative.model_dump())
    return {
        "baseline": baseline, "alternative": alternative,
        "delta": {name: alternative[name] - value for name, value in baseline.items()},
        "interpretation": "Model sensitivity comparison, not a causal estimate or guaranteed outcome."
    }


@app.get("/analytics")
def analytics(
    request: Request,
    contract: Literal["Month-to-month", "One year", "Two year"] | None = None,
    internet: Literal["DSL", "Fiber optic", "No"] | None = None,
    churn: Literal["Yes", "No"] | None = None,
):
    """Descriptive statistics for observed dataset rows, not predictions."""
    data = request.app.state.customers
    selected = data
    for column, value in [("Contract", contract), ("InternetService", internet), ("Churn", churn)]:
        if value is not None:
            selected = selected[selected[column] == value]

    def summarize(frame):
        count = len(frame)
        churned = int(frame["Churn"].eq("Yes").sum())
        return {
            "customers": count,
            "churned": churned,
            "observed_churn_rate": churned / count if count else None,
        }

    segments = {}
    for column in ["Contract", "InternetService", "PaymentMethod"]:
        segments[column] = [
            {"segment": str(name), **summarize(group)}
            for name, group in selected.groupby(column, dropna=False)
        ]
    return {
        "dataset_customers": len(data),
        "summary": summarize(selected),
        "segments": segments,
        "interpretation": "Observed historical dataset statistics, not predicted risk or causal effects.",
    }
