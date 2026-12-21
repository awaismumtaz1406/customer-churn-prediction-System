"""Browser acceptance against an actual API, not mocked responses."""
import os
import json
from urllib.error import HTTPError, URLError
import time
from urllib.request import Request, urlopen
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("SMOKE_URL", "http://localhost:3000").rstrip("/")
headers = {}
if os.environ.get('VERCEL_AUTOMATION_BYPASS_SECRET'):
    headers['x-vercel-protection-bypass'] = os.environ['VERCEL_AUTOMATION_BYPASS_SECRET']
last = "no response"
for attempt in range(90):
    try:
        with urlopen(Request(BASE + "/ml-api/health", headers=headers), timeout=10) as response:
            try:
                payload = json.loads(response.read())
                if isinstance(payload, dict) and payload.get("ready") is True:
                    break
                last = "HTTP 200: health JSON not ready"
            except ValueError:
                last = "HTTP 200: response is not JSON"
    except HTTPError as exc:
        last = f"HTTP {exc.code}"
        if exc.code in (401, 403):
            raise RuntimeError(
                f"Preview access rejected ({last}); bypass secret configured: {bool(headers)}"
            ) from None
    except (URLError, TimeoutError, OSError) as exc:
        last = type(exc).__name__
    if attempt % 10 == 0:
        print(f"API readiness attempt {attempt + 1}: {last}", flush=True)
    time.sleep(2)
else:
    raise RuntimeError(f"API did not become ready: {last}; bypass secret configured: {bool(headers)}")

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    page = browser.new_page(extra_http_headers=headers, viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.goto(BASE)
    expect(page.get_by_role("heading", name="Retention overview")).to_be_visible()
    page.get_by_role("button", name="Load trained metrics").click()
    expect(page.get_by_text("Stratified 80/20 holdout", exact=False)).to_be_visible(timeout=60000)
    page.get_by_role("button", name="Prediction lab").click()
    page.get_by_role("button", name="Predict churn").click()
    expect(page.get_by_text("Trained model response for submitted profile")).to_be_visible(timeout=60000)
    expect(page.get_by_role("slider", name="Decision threshold")).to_be_visible()
    page.get_by_role("button", name="Explain current profile").click()
    expect(page.get_by_text("Largest absolute contributions", exact=False)).to_be_visible(timeout=60000)
    page.get_by_role("button", name="Save baseline").click()
    page.get_by_label("Contract type", exact=True).select_option("Two year")
    expect(page.get_by_text("Profile edited.", exact=False)).to_be_visible()
    page.get_by_role("button", name="Compare with baseline").click()
    expect(page.get_by_text("percentage points", exact=False).first).to_be_visible(timeout=60000)
    page.get_by_role("button", name="Customers").click()
    page.get_by_role("button", name="Load analytics").click()
    expect(page.get_by_text("7,043 of 7,043 customers", exact=False)).to_be_visible(timeout=60000)
    page.get_by_label("Contract", exact=True).select_option("Two year")
    page.get_by_role("button", name="Load analytics").click()
    expect(page.get_by_text("Historical observations for the submitted filters.")).to_be_visible(timeout=60000)
    page.get_by_role("button", name="Risk explorer").click()
    expect(page.get_by_role("heading", name="Risk explorer")).to_be_visible()
    page.get_by_role("button", name="Model performance").click()
    expect(page.get_by_role("heading", name="Model performance", exact=True)).to_be_visible()
    page.set_viewport_size({"width": 390, "height": 844})
    for name in ["Overview", "Customers", "Risk explorer", "Prediction lab", "Model performance"]:
        page.get_by_role("button", name=name, exact=True).click()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"), f"Horizontal overflow: {name}"
    assert not errors, errors
    browser.close()
print("RetainIQ browser smoke passed")
