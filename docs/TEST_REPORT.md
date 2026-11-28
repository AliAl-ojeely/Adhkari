# Verification — Adhkari v0.3.0-rc.1

## Executed in the preparation environment

- Independent Node.js suite: **53/53 passed**, zero failures.
- Node.js: v22.16.0.
- Chromium: Chromium 144.0.7559.96 built on Debian GNU/Linux 13 (trixie).
- Rendered the actual project's HTML/CSS/JavaScript with Playwright in Chromium. Extension APIs and audio are simulated; no live network was used.
- Verified the three-tap sequence, completed counter, expanded Ayat al-Kursi card, and lack of horizontal overflow at the tested width.
- The previous starter IDs/counts are retained; two new catalogue tests verify variants, repeat targets and source-number mapping. These tests do not authenticate hadith or certify Quran transcription.

## Prior owner acceptance (Windows)

The owner reported all seven manual acceptance checks passed for this extension on v0.2.0. Those results are historical evidence, not a new native browser test in this environment.

## Limitations / next gate

An attempt to load both unpacked extensions in this environment did not expose their service workers; installed-extension checks, real notification permission dialogs and physical audio output were therefore not re-tested here. Screenshots are real browser renderings with simulated extension APIs.
- Expanded v0.3.0-rc.1 requires another manual acceptance run and independent review of the textual content.
