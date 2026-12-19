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


def test_explanation_and_scenario():
    import math
    with TestClient(app) as client:
        result = client.post("/explain", json=PROFILE)
        assert result.status_code == 200
        explanation = result.json()
        reconstructed = explanation["intercept"] + sum(
            item["log_odds"] for item in explanation["contributions"])
        assert math.isclose(reconstructed, explanation["log_odds"], abs_tol=1e-9)
        assert math.isclose(1 / (1 + math.exp(-reconstructed)), explanation["probability"], abs_tol=1e-9)
        assert "not causal" in explanation["interpretation"]
        response = client.post("/scenario", json={"baseline": PROFILE, "alternative": PROFILE})
        assert response.status_code == 200
        assert all(delta == 0 for delta in response.json()["delta"].values())
        alternative = {**PROFILE, "Contract": "Two year"}
        response = client.post("/scenario", json={"baseline": PROFILE, "alternative": alternative})
        assert response.status_code == 200
        comparison = response.json()
        for name in comparison["delta"]:
            assert math.isclose(comparison["delta"][name], comparison["alternative"][name] - comparison["baseline"][name])
        assert client.post("/scenario", json={"baseline": PROFILE, "alternative": {**PROFILE, "tenure": -1}}).status_code == 422


def test_dataset_analytics():
    with TestClient(app) as client:
        result = client.get("/analytics")
        assert result.status_code == 200
        data = result.json()
        source = app.state.customers
        assert data["dataset_customers"] == len(source)
        assert data["summary"]["customers"] == len(source)
        assert data["summary"]["churned"] == int(source["Churn"].eq("Yes").sum())
        for segments in data["segments"].values():
            assert sum(s["customers"] for s in segments) == len(source)
            assert sum(s["churned"] for s in segments) == data["summary"]["churned"]
        filtered = client.get("/analytics", params={"contract": "Two year", "churn": "Yes"}).json()
        expected = source[(source["Contract"] == "Two year") & (source["Churn"] == "Yes")]
        assert filtered["summary"]["customers"] == len(expected)
        assert filtered["summary"]["churned"] == len(expected)
        assert filtered["summary"]["observed_churn_rate"] == (1.0 if len(expected) else None)
        assert client.get("/analytics", params={"contract": "invalid"}).status_code == 422


def test_vercel_entrypoint_and_rewrites():
    from api.ml import app as deployed_app
    # No lifespan context: serverless invocation initializes lazily.
    client = TestClient(deployed_app)
    assert client.get("/ml-api/health").json()["ready"] is True
    assert client.get("/api/ml", params={"__route": "health"}).json()["ready"] is True
    result = client.post("/api/ml", params={"__route": "predict"}, json=PROFILE)
    assert result.status_code == 200
    assert set(result.json()["probabilities"]) == {"logistic", "knn"}
    filtered = client.get("/api/ml", params={"__route": "analytics", "contract": "Two year"})
    assert filtered.status_code == 200
    assert [s["segment"] for s in filtered.json()["segments"]["Contract"]] == ["Two year"]
    assert client.get("/ml-api/unknown").status_code == 404
