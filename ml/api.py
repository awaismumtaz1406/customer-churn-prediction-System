from contextlib import asynccontextmanager
from pathlib import Path
import os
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

@asynccontextmanager
async def lifespan(app: FastAPI):
    root = Path(__file__).resolve().parents[1]
    filename = "WA_Fn-UseC_-Telco-Customer-Churn.csv"
    default = root / filename
    if not default.exists():
        default = root / "public" / filename
    app.state.models, app.state.metrics = train(Path(os.environ.get("CHURN_DATASET", str(default))))
    yield

app = FastAPI(title="RetainIQ inference", lifespan=lifespan)

@app.get("/health")
def health(request: Request):
    return {"ready": bool(request.app.state.models)}

@app.get("/metrics")
def metrics(request: Request):
    return {"split": "stratified 80/20, seed 42", "models": request.app.state.metrics}

@app.post("/predict")
def inference(profile: Profile, request: Request):
    return {"probabilities": predict(request.app.state.models, profile.model_dump()), "threshold": 0.5}
