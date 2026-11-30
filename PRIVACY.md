# Privacy / Privacidade

BugReplay is an experimental local debugging extension. Capture requires explicit consent and exact authorized HTTP(S) origins. Only use on systems you are authorized to test. Network capture is limited to Fetch/XHR; console levels and exception markers are also recorded. URL paths, JSON keys/values and headers are conservatively redacted; origins and diagnostic values remain visible. Redaction is not guaranteed anonymization. No telemetry or external upload is implemented. Evidence is held in chrome.storage.session, with 5/15/30/60-minute retention and periodic cleanup, and can be cleared after stopping. Clipboard and JSON exports are user initiated and are outside automatic retention. Review exports before sharing. Do not use real personal data until validated.

## Permissions
- debugger: capture network and runtime diagnostics
- activeTab: identify selected tab
- storage: local session evidence
- clipboardWrite: explicit report/cURL copy
- alarms: periodic retention cleanup
