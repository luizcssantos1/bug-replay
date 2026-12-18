# BugReplay

**English** · [Português (Brasil)](README.pt-BR.md)

![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue) ![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E) [![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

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

## Quality and roadmap
No automated test or coverage baseline has been verified. Planned: unit tests, browser E2E tests, release automation and a real demonstration.

## License
[MIT](LICENSE)
