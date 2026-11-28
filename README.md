<div align="center">
  <img src="icons/icon128.png" width="88" alt="Application icon" />

<h1>أذكاري | Adhkari (v0.3.0-rc.1)</h1>

**أذكارك اليومية، بخصوصية وهدوء.**

![Manifest V3](https://img.shields.io/badge/Manifest-V3-64748b?style=flat-square) ![Version](https://img.shields.io/badge/Version-0.3.0--rc.1-15803d?style=flat-square) ![Local first](https://img.shields.io/badge/Local-first-334155?style=flat-square)

[Privacy](PRIVACY.md) · [Changes](CHANGELOG.md) · [Tests](docs/TEST_REPORT.md)

</div>

An **offline-first Arabic/English Manifest V3 browser extension** for daily morning and evening remembrance with configurable desktop reminders, audible reminders and tactile recitation counters, and transparent source citations.

> **Review candidate (not a public release):** the expanded selection covers 17 of the 24 numbered entries in Chapter 27 of Hisn al-Muslim (75–98), with 18 morning and 18 evening cards. The full chapter and independent scholarly review are not complete. Version 0.2.0 was accepted locally by the owner.

## Local features

- Two reading views: morning and evening, with Arabic-first RTL layout and optional English UI.
- Tap the large **number** after each recitation. A soft tick sounds for intermediate taps and a distinct completion cue sounds only on the final tap. A 3× entry therefore produces **tick → tick → completion**.
- The counter stops at the required count, stays on the completed dhikr, and lets the reader choose **Next**. It never automatically moves to the next entry. The 1× and 100× entries follow the same rules.
- Progress is saved on every accepted tap and resets by the device-local calendar day. Morning and evening progress are separate. Counter updates are serialized in the service worker so two open readers cannot silently overwrite each other.
- Individually adjustable reminder times; enable or disable either reminder. Times are the user's own **device-local clock**, not calculated Fajr/Maghrib prayer times.
- Chromium `chrome.alarms` service worker scheduling, `chrome.notifications`, a 15-minute snooze action, and a full-page reader opened by clicking a notification.
- A locally packaged reminder chime plays even when the extension popup is closed. Counter sounds and reminder sounds have independent toggles, share a volume setting, and are enabled by default at 70% volume.
- **Test sound & reminder** starts the same reminder playback path used by the scheduled alarm. A failed sound start is shown as an error, not a success. Notification and audio playback are independent: a failed banner does not prevent the sound attempt.
- A short missed-notification recovery window (up to 90 minutes after reopening the browser) to avoid piling up stale notifications. Every service-worker start also restores missing alarms while preserving alarms that already exist, including ones waiting to fire.
- All data stays in `chrome.storage.local`. No analytics, API keys, geolocation, host permissions, accounts, fonts/CDNs, or network requests needed for app operation. Following a source citation opens an external website only when the user clicks it.

## Source review

The chapter inventory follows the [author's website](https://binwahaf.com/ar/audio-book-series/897/). The [review ledger](docs/CONTENT_REVIEW.md) lists every numbered entry, source link, count and outstanding review. Older starter IDs and progress remain compatible. No modern translation, commentary or audio recitation is bundled.

## Screenshots

<p align="center">
  <img src="docs/screenshots/counter.png" width="300" alt="Adhkari recitation counter after completion" />
  <img src="docs/screenshots/expanded.png" width="300" alt="Expanded selection showing Ayat al-Kursi" />
</p>

<sub>Rendered from the actual application HTML, CSS and JavaScript in Chromium with simulated extension APIs and audio. Not a native Windows screenshot.</sub>

## Release candidate

This source is prepared for a private **v0.3.0-rc.1** prerelease. Build the installable ZIP using `python scripts/package_release.py`. The last accepted local version is v0.2.0. See [publication rights](ASSET_RIGHTS.md) and [content review](docs/CONTENT_REVIEW.md) before distributing publicly.

## Load locally (Chrome / Brave)

1. Open `chrome://extensions` (Chrome) or `brave://extensions` (Brave).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the folder containing **this `manifest.json`** (`Adhkari`).
4. Pin the extension, then click **أذكاري** to read the expanded selection and adjust reminder times.
5. Expand **التذكير والصوت** and use **اختبار الصوت والتذكير**. You should hear the chime and see a system notification. Then set the morning/evening times you want.

## Test

```powershell
npm test
```

Run from the `Adhkari` folder. Requires Node.js 20+ for automated tests. No `npm install` and no third-party dependencies are needed.

## Limitations to validate manually

- Closing the browser or sleeping the device can delay or suppress both reminders and sounds. This extension is not an operating-system alarm service and does not calculate prayer times.
- Reminder banners are subject to browser/OS notification settings. Device mute, the volume mixer, browser policy, or audio output selection can silence playback even when the media file starts successfully. Use the built-in test on the actual target device.
- The full chapter is **not** included; the review ledger records the remaining entries and source-review requirements.
- UI and scheduling tests do not substitute for cross-browser user acceptance testing.

## Branding assets

This version preserves the icon supplied by the project owner (`icons/source.png`). The packaged PNGs are local assets at 16, 32, 48, 128, and 512 pixels. The original artwork is retained; only asset framing, transparency where applicable, and resizing were performed. The v0.1.1 icon files are preserved byte for byte in this update.

## Audio implementation

The extension retains the original `storage`, `alarms`, and `notifications` permissions and adds only **`offscreen`**. It needs no website permissions. The worker uses a packaged `audio/offscreen.html` document with the `AUDIO_PLAYBACK` reason; the document can play a local WAV without an open popup. Chrome can close this document after 30 seconds of silence, so its existence is checked before every reminder and document creation is serialized. Only targeted extension runtime messages are accepted.

`audio/tick.wav`, `audio/complete.wav`, and `audio/reminder.wav` are original synthesized PCM sounds. `audio/generate_sounds.py` can regenerate them using the Python standard library; regeneration is not needed to install or run the extension. No remote audio, spoken recordings, or audio downloads are used. Settings are saved as serialized partial changes in the worker; changing the interface language in one open view cannot overwrite a reminder time or mute setting changed in another view.

The tests cover persisted/capped counters, midnight reset, concurrent reader updates, sound sequencing, muted settings, offscreen lifecycle and failure reporting. Node runtime tests use fake Chrome APIs. They do not prove the audible output or notification permissions of a Windows device.

Official API references: [Offscreen documents](https://developer.chrome.com/docs/extensions/reference/api/offscreen), [alarms](https://developer.chrome.com/docs/extensions/reference/api/alarms), [notifications](https://developer.chrome.com/docs/extensions/reference/api/notifications).
