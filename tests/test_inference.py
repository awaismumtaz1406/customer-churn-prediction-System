from fastapi.testclient import TestClient
from ml.api import app

PROFILE = dict(tenure=12, MonthlyCharges=75.5, SeniorCitizen=0,
               Contract="Month-to-month", InternetService="Fiber optic",
               OnlineSecurity="No", TechSupport="No", PaperlessBilling="Yes",
               PaymentMethod="Electronic check", Partner="No", Dependents="No")

def test_inference():
    with TestClient(app) as client:
        assert client.get("/health").json()["ready"]
        metrics = client.get("/metrics").json()["models"]
        assert set(metrics) == {"logistic", "knn"}
        result = client.post("/predict", json=PROFILE)
        assert result.status_code == 200
        probabilities = result.json()["probabilities"]
        assert set(probabilities) == set(metrics)
        assert all(0 <= p <= 1 for p in probabilities.values())
        assert client.post("/predict", json={**PROFILE, "tenure": -1}).status_code == 422
        assert client.post("/predict", json={**PROFILE, "Contract": "invalid"}).status_code == 422
