# Verification

From fe/web run `npm run lint` and `npm run build`. From workspace run `python scripts/verify-workspace.py`. Browser checks use local main FE5183/API8093, Chrome9460 reserved for root; other agent owns Edge9461 until its guide audit finishes. Do not share a browser helper's owned process across independent concurrent jobs.

Capture support at1440/1024/768/390/360 and all four process states. Verify search accent/case, combined topic, clear, quick chips, URL history, article identities, FAQ keyboard, motion preferences, failure/retry, image/font load and no overflow. Compare unchanged-route style fingerprints against baseline; guest/editor/business data must not be mutated for support examples. Report measured local performance separately from real-user CWV.
