# BugReplay

**[Manual operacional / Operations handbook](docs/OPERATIONS.md)** — contas, responsabilidades, processos, execução, validação e recuperação.

**English** · [Português (Brasil)](README.pt-BR.md)

![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue) ![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E) [![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Build and release](https://github.com/luizcssantos1/bug-replay/actions/workflows/release.yml/badge.svg?branch=main)](https://github.com/luizcssantos1/bug-replay/actions/workflows/release.yml)

Open-source Chromium extension for collecting network and console evidence without opening DevTools. Experimental v0.2.0.

## Why BugReplay?
Capture debugging evidence during a QA session and turn it into a reproducible bug report without keeping DevTools open.

## Features
- Explicit start/stop and an HTTP(S) origin allowlist.
- Fetch/XHR requests, console diagnostics and exceptions through Chrome DevTools Protocol.
- Request/response details: headers, payload, preview, response and timing.
- Copy cURL, copy report and export JSON.
- Session storage with configurable 5/15/30/60-minute retention.
- Local-only capture, no external upload or telemetry.
- REC toolbar badge, counters and URL/method and status filters.

## Install
1. Download the installable ZIP from [Releases](https://github.com/luizcssantos1/bug-replay/releases) or the bug-replay artifact from a [successful build](https://github.com/luizcssantos1/bug-replay/actions/workflows/release.yml). If using the artifact, extract the inner ZIP as well.
2. Extract it and open `chrome://extensions/` or `brave://extensions/`.
3. Enable Developer mode, select Load unpacked and choose the folder containing `manifest.json`.

## Usage
Open the extension on an authorized test tab, configure allowed origins and retention, and start capturing. Reproduce the issue, stop capturing and inspect or export the evidence.

## Manual testing with a local lab

1. Download the installable **bug-replay** artifact from the [build workflow](https://github.com/luizcssantos1/bug-replay/actions/workflows/release.yml), extract and load the folder containing manifest.json in Brave/Chrome (Chromium 118+).
2. Clone the repository or download [lab/server.mjs](lab/server.mjs). With Node.js 22, run `npm run lab` at the repository root or `node server.mjs` in the file's folder.
3. Open http://127.0.0.1:8765 in a normal tab. Open BugReplay, confirm the exact origin and consent, and click Start. The toolbar badge should show REC.
4. Click GET 200, POST 201, GET 400, GET 500, Slow response, XHR 200, Console error and JavaScript exception on the lab page.
5. Reopen the popup. Check counters, filter by URL/method or success/error, open Details, inspect Payload, Response and Timing. Try Copy cURL, Copy report and Export JSON.
6. Click Stop and confirm new requests are not captured. Use Clear to delete the session.

The lab binds only to 127.0.0.1, uses synthetic data and requires no external services. Capture continues after closing the popup, but is bound to the original tab and authorized origins. Navigation to an unauthorized origin stops capture. If the service worker is interrupted, reopen the popup and restart capture. Avoid opening DevTools during capture because it may detach the debugger. Filters only change the view, not the exported evidence. The popup shows up to 100 matching requests.

### Publishing

In [Build and release BugReplay](https://github.com/luizcssantos1/bug-replay/actions/workflows/release.yml), select Run workflow on main with publish enabled to create a prerelease. Alternatively, push a vX.Y.Z tag matching manifest.json and package.json, pointing to a commit on main. Ordinary main pushes build the ZIP without publishing a release. Disable publish to generate an artifact only.

Publishing requires tests, coverage quality gate, manifest validation and ZIP integrity checks. The published asset is bug-replay-vX.Y.Z.zip, available in [Releases](https://github.com/luizcssantos1/bug-replay/releases). Increment both versions before publishing again; existing releases are not overwritten. The lab remains in the source repository.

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

Measured baseline from [CI #16](https://github.com/luizcssantos1/bug-replay/actions/runs/50223450143), 2026-12-18:

| Metric | Result | Required minimum |
| --- | ---: | ---: |
| Tests | 51/51 | All |
| Lines | 100% | 80% |
| Statements | 100% | 80% |
| Functions | 95.83% | 75% |
| Branches | 79.38% | 60% |

The ci.yml workflow validates feature branches and PRs, with optional manual execution. The release.yml workflow reuses CI for main pushes, version tags and manual build/release runs. Both require syntax checks, tests and the coverage gate. Failures block extension packaging. JUnit, HTML, LCOV and JSON coverage reports are uploaded in the unit-test-reports artifact for 14 days. The installable ZIP is uploaded as the bug-replay artifact after checks pass. Tests use mocked Chromium APIs, jsdom and synthetic data; they do not replace real Chrome/Brave validation or security audits.

## Roadmap
Real-browser E2E tests, real-browser validation of prereleases, expanded branch coverage and a real demonstration.

## License
[MIT](LICENSE)
