# BugReplay

**English** · [Português (Brasil)](README.pt-BR.md)

![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue) ![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E) [![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![CI](https://github.com/luizcssantos1/bug-replay/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/luizcssantos1/bug-replay/actions/workflows/ci.yml)

Open-source Chromium extension for collecting network and console evidence without opening DevTools. Experimental v0.1.6.

## Why BugReplay?
Capture debugging evidence during a QA session and turn it into a reproducible bug report without keeping DevTools open.

## Features
- Explicit start/stop and an HTTP(S) origin allowlist.
- Fetch/XHR requests, console diagnostics and exceptions through Chrome DevTools Protocol.
- Request/response details: headers, payload, preview, response and timing.
- Copy cURL, copy report and export JSON.
- Session storage with configurable 5/15/30/60-minute retention.
- Local-only capture, no external upload or telemetry.

## Install
1. Download the repository ZIP from Code > Download ZIP, or clone the repository.
2. Extract it and open `chrome://extensions/` or `brave://extensions/`.
3. Enable Developer mode, select Load unpacked and choose the folder containing `manifest.json`.

## Usage
Open the extension on an authorized test tab, configure allowed origins and retention, and start capturing. Reproduce the issue, stop capturing and inspect or export the evidence.

## Architecture and development
Plain JavaScript · Manifest V3 · chrome.debugger/CDP · chrome.storage.session. No npm build is required. Main files: `background.js`, `popup.html`, `popup.js`, `manifest.json`.

## Privacy and limitations
Original captured values are not masked. URLs, headers, payloads and console diagnostics may contain credentials or personal data. Use synthetic test data and review exports before sharing. Clipboard and downloaded files are outside retention. Origin filtering controls retained evidence, not the debugger's underlying visibility. Chrome may omit unavailable data; bodies over 262,144 characters are omitted. The session is limited to 1,000 events and approximately 1.5 million serialized characters.

See [Privacy](PRIVACY.md) and [Security](SECURITY.md). No verified security audit or browser-store approval. Browser policies can restrict debugger access.

## Testing and CI/CD
Use Node.js 22 for the development test suite. The extension still requires no npm compilation.

```sh
npm install
npm test
npm run test:watch
npm run test:coverage
npm run test:ci
```

Measured baseline from [CI #2](https://github.com/luizcssantos1/bug-replay/actions/runs/50222762474), 2026-12-18:

| Metric | Result | Required minimum |
| --- | ---: | ---: |
| Tests | 39/39 | All |
| Lines | 100% | 80% |
| Statements | 100% | 80% |
| Functions | 95.23% | 75% |
| Branches | 77.98% | 60% |

CI validates syntax, runs tests and enforces the coverage gate on pushes, PRs and manual runs. Failures block extension packaging. JUnit, HTML, LCOV and JSON coverage reports are uploaded in the unit-test-reports artifact for 14 days. The installable ZIP is uploaded as the bug-replay artifact after checks pass. Tests use mocked Chromium APIs, jsdom and synthetic data; they do not replace real Chrome/Brave validation or security audits.

## Roadmap
Real-browser E2E tests, published release automation, expanded branch coverage and a real demonstration.

## License
[MIT](LICENSE)
