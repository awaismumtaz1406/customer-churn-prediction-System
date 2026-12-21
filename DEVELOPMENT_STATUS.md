# RetainIQ delivery tracker

Verified release milestones: **5/5 (100% of the agreed scope)** as of 2026-12-21.

| Milestone | Status | Evidence |
|---|---|---|
| UI redesign | Verified | Responsive five-workspace navigation and production browser smoke |
| ML inference | Verified | Validated API, train-only preprocessing, real predictions and backend tests |
| Customer analytics | Verified | Live full-dataset aggregates, filtered segments and browser workflow |
| Explainability | Verified | Signed logistic contributions, baseline comparison and threshold control |
| Quality and delivery | Verified | All four CI jobs green, PR #1 merged, production READY and smoke passed |

## Production release

- Merge commit: 96e932a1a7e20a6c7f279105d1c287adce216777.
- Original production URL: https://customer-churn-prediction-system-sage.vercel.app/
- Vercel deployment dpl_8eQnAZRgzY9p7fG6xe1uQPx9jRMn: READY. Production large-function support enabled to accommodate scientific Python dependencies (beta).
- GitHub Actions run 50857774566: frontend lint/build, backend integration, local browser and deployed-browser jobs all succeeded. Deployed-browser log explicitly reports the original production URL and “RetainIQ browser smoke passed”.
- Independent production GET checks returned HTTP 200: health ready=true, metrics, and two-year-contract analytics (1,695 records, 48 observed churns). Full dataset size is 7,043.
- Protected preview automation was skipped without a repository bypass secret; preview authentication remains enabled. The public production browser acceptance was executed and passed.
- Scope: read-only educational/research application, no authentication or database CRUD promised; sample directory distinguished from full aggregate analytics. Legacy attribution preserved. Model estimates and scenario deltas are not causal or guaranteed.

## Historical development checkpoints

## 2026-12-17 CI checkpoint
- Existing PR #1 is open; canonical workflow is `.github/workflows/retainiq-ci.yml`.
- Run 49964033116 failed at npm ci (missing lockfile); lint/build skipped.
- Commit 6d22695effead50ba1ac2b14a23b625a25d35cbd adds npm install fallback until a lockfile can be generated and committed. Duplicate workflow created during discovery was removed.
- Next: inspect new CI runs, fix TypeScript/build issues, generate lockfile, then implement ML API. No merge or deployment; 0/5 verified.

## Inference API checkpoint
- Added ml/api.py with validated profile, startup training, health, metrics and prediction endpoints; pinned direct Python dependencies and integration test.
- CI backend job added in 41f5a2bfa47fe3636d78896826c63263b80ec91c. Test results pending.
- 0/5 fully verified. Next: inspect CI, fix failures, wire frontend to API, implement explanations and scenario comparison. No merge or deployment.

## Frontend integration checkpoint
- CI run 50005619813 passed frontend lint/build and backend pytest (commit 41f5a2bfa47fe3636d78896826c63263b80ec91c).
- Commit cb9d9fe5d9f52787a771f5ee4b6521620c0dc8ea adds trained inference request UI with explicit error handling and legacy labels. New CI pending; API routing/configuration and browser integration still required.
- Branch comparison before change: 14 ahead, 0 behind main. Open PR search returned no results; prior PR #1 status requires direct verification. No merge or deployment. 0/5 fully verified.

## Explainability checkpoint (2026-12-17)
- CI run 50016030333 completed successfully for frontend integration commit cb9d9fe5d9f52787a771f5ee4b6521620c0dc8ea. PR #1 directly verified open; branch was 16 ahead and 0 behind main before changes.
- Commit 35b92c4347737800e6f0d0f57c1c16082b5b3d12 adds /explain (additive logistic log-odds contributions) and /scenario (noncausal probability deltas for both models).
- Commit 43df36eb4f7f3c3a40a30bd4e40e259fa1f4f798 adds reconstruction, scenario and invalid-input tests. CI observation: [{"id":50069922121,"status":"in_progress","conclusion":null}].
- Still 0/5 fully verified. Next: verify new CI, connect explanation/scenario UI, full dataset analytics, API hosting and E2E. No merge or manual deployment.

## Explanation UI checkpoint (2026-12-17)
- CI 50069922121: frontend and backend jobs completed successfully. PR #1 open; branch 19 ahead, 0 behind main before changes.
- Commit 020c2abf902798bad61ae657ee8c6eb10e429c54 connects explanation and scenario endpoints to Prediction Lab, with baseline snapshots, signed log-odds bars, probability deltas, and explicit noncausal labels. New CI observation: [].
- 0/5 fully verified: browser checks, full dataset analytics, API routing and production release outstanding. No merge or manual deployment. Next: verify UI CI, add full dataset analytics and E2E coverage.

## Dataset analytics checkpoint (2026-12-18)
- PR #1 verified open and mergeable, 21 ahead and 0 behind main before changes. CI #34 (50082838132) completed successfully for df87832a845b5c3f404f2b5db8400e9b5f61cc95.
- 016e423c785380c2bbc8764b0d52b4c6531a0e89 adds full dataset aggregate analytics, validated contract/internet/churn filters and segment counts and observed churn rates. No customer identifiers returned.
- 94af2fbd50e7ed5eb7c7e1713fc16d93584589bc adds integration assertions against source data, segment totals and filter validation. CI observation: [].
- 0/5 fully verified. Next: verify analytics CI, connect analytics UI, API routing and browser E2E. No merge or manual deployment.

## Analytics UI checkpoint (2026-12-19)
- PR #1 open and mergeable before changes; CI #40 (50205605771) passed for dacb54be6f86c4876eb5554c74b732bf06118aa9.
- d2fbc0c70adf0fae7c2b64ae598f932e5100751d connects full dataset analytics to Customers with contract, internet and observed churn filters, segment tables, empty-rate handling and explicit API failure state. Bundled directory labeled as sample.
- CI observation for UI commit: []. Browser verification and production API routing outstanding; 0/5 fully verified. No merge or deployment.

## Release candidate checkpoint (2026-12-19)
- Added Vercel Python entrypoint and public API routing, lazy serverless-safe initialization, local proxy, trained-only prediction workflow, threshold control, metrics display and routing tests.
- Release candidate still requires green CI, preview API smoke tests, authorized merge and production verification. Do not mark the milestones verified until evidence is collected.

## 2026-12-19 bundle optimization checkpoint
- CI run 50508827385 succeeded on 1da1da34e76778e0481c5a87f0b56e5957169475; PR #1 open and mergeable. Vercel preview dpl_3HLtZT5h7EZC4sTLQ4sJtCgHE45o reports ERROR.
- Separate test dependencies and exclude frontend artifacts from Python function bundle; preserve CSV and model code. New CI and preview verification pending. Production unchanged. Full milestone acceptance remains pending release verification.

## 2026-12-20 deployment checkpoint
- PR #1 open and mergeable; CI run 50521306281 completed successfully for 1c2604bc84dc03bfdd64216d50c232fb04699a5b. Vercel preview dpl_98hZapSPDLw9Lx7395nWWqXysgwc remains ERROR; previous log checkpoint reported 519.70 MB against 500 MB limit.
- c4962afa6312df6e0306bb30458ed5ae7ffecd53 adds targeted exclusions for installed scientific library test suites. Runtime dependencies and model implementation unchanged. Effectiveness of dependency glob exclusions is not yet verified.
- Next: verify new head CI and preview; smoke test API before merge. Production unchanged; full release acceptance pending.

## 2026-12-20 large function preview checkpoint
- PR #1 open and mergeable at 1645a99a8852aa4936acabb1b79e8e88e3ba2525; CI run 50562439880 completed successfully. Latest Vercel preview dpl_3cZWtjFR77fKkQ6f8w8QghB5yXmc remains ERROR.
- Created VERCEL_SUPPORT_LARGE_FUNCTIONS=1 scoped to Preview and feature/retainiq-redesign only. Vercel documents a 5 GB beta limit with Fluid compute and Active CPU; project-specific eligibility and runtime behavior remain unverified. See https://vercel.com/docs/functions/limitations.
- This commit requests a normal Git-integrated preview; no manual deployment or production configuration change. Verify new head CI, preview build and real API smoke tests before merge. If successful, production configuration must be assessed before release; preview-only opt-in does not apply to main. Full milestone acceptance remains pending.

## 2026-12-20 configuration schema checkpoint
- CI 50588713932 succeeded for 2403196c38f77176803f795ac2c658ea15fbb802; PR #1 open and mergeable. Vercel deployment dpl_AG91UxrzmF8ThdYeykG2JYQAPv8i metadata reports schema validation failure: functions.api/ml.py.excludeFiles exceeds 256 characters. Empty build events are consistent with rejection before build.
- 13234c11d342c8f8eed52dcee8c070eaa32d3719 compresses the glob to 168 characters, retaining dataset inclusion and runtime dependencies. New CI and automatic preview pending verification; bundle size and large-function eligibility remain unverified. No merge or manual deployment.

## 2026-12-20 preview runtime checkpoint
- PR #1 remains open and mergeable at 75a43ec1517b315aa1e4355cd5fbd7ddd3422f69; CI run 50594302084 completed successfully (frontend, backend and browser workflow configured). Vercel preview dpl_GPQYqehocMBUHirsnxTrX7sVXGcn is READY for that SHA.
- Fresh live GET checks returned HTTP 200 for /ml-api/health (ready=true), /ml-api/metrics (stratified 80/20 seed 42, logistic accuracy 0.7977288857, KNN 0.7764371895), and /ml-api/analytics (7043 customers, 1869 churned, observed rate 0.2653698708).
- Live POST prediction/explanation/scenario and deployed browser checks remain outstanding: available authenticated fetch is GET-only; direct runner DNS resolution failed. Production large-function compatibility remains unverified. No merge, manual deployment or production changes. Full milestone acceptance remains pending; next verify deployed POST/browser and production configuration before release.

## 2026-12-21 deployed acceptance checkpoint
- PR #1 open and mergeable at ed6319e before changes. Push CI 50660374587 failed deployed acceptance; PR CI 50660379515 succeeded. Prior readiness failure did not identify the HTTP status.
- 729dac44ca2a61b4c19fb61504e0169e69301b81 adds bounded readiness diagnostics, JSON parsing, immediate authentication failure reporting and secret-presence-only reporting. No checks removed. CI observation: [{"id":50673449508,"status":"queued","conclusion":null}].
- Next: inspect new deployed job diagnostics; verify preview credential provisioning and production bundle compatibility. No merge or manual deployment; full milestone acceptance pending.

## 2026-12-21 preview access checkpoint
- Head 78122da08876ba7a3fe8c1f0b3e5de6090819651: push CI 50673460827 failed deployed-browser; frontend, backend and local browser passed. PR CI 50673465129 passed. PR #1 remains open and mergeable.
- Deployed readiness repeatedly returned HTTP 200 with non-JSON content; runner explicitly reported bypass secret configured: False. This is consistent with a protected preview login redirect, but routing failure is not ruled out. Workflow expects repository Actions secret VERCEL_AUTOMATION_BYPASS_SECRET. Configure authorized preview access without disabling protection, then rerun exact-commit checks. See https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation.
- Production bundle compatibility and deployed acceptance remain unverified. No merge or manual deployment; 0/5 fully accepted.

## Release decision (2026-12-21)
- Current feature PR CI 50679111585 passed frontend lint/build, backend and real local browser acceptance. Latest preview dpl_FByJ7B7fJJPQwATWp1c2uSAdxg2W READY; protected live health returned JSON ready=true.
- User explicitly authorized release to the original production URL. Keep preview authentication enabled; report missing preview automation credentials and verify exact-commit production deployment with public browser/API acceptance on main. Production validation remains pending until completed.
