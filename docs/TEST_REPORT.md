# Verification report — Adhkari v0.4.0-rc.1

Date:2026-11-28. Baseline: supplied independent Adhkari v0.3.0-rc.1 source kit. This report covers the updated package, not a remote repository deployment.

## Automated verification

- **65/65 Node tests passed**, with zero failures/skips. The suite includes the original counter, scheduling, worker, offline-audio and MV3 packaging coverage, plus evidence metadata, direct-source mapping, daily counter scope/migration, disclosure state, language switching and mouse-drag interaction.
- **21/21 Python installer tests passed** in temporary filesystems. These exercise read-only check, all-or-nothing conflict preflight, CRLF-only equivalence, original-byte backups, idempotence/resume, rollback, symlink/ancestor refusal, and preservation of unrelated Git/install-guide files.
- The actual generated preview JavaScript passed syntax checking and mock-runtime checks for reference rendering, counting, daily navigation and accurate simulated reminder feedback.
- Runtime ZIP creation checks CRC, manifest-at-root, referenced popup/worker/icons and excludes tests/docs/development-only artwork. SHA-256 accompanies the archive.
- Supplied icons and all three WAV cues remain identical to the previous source kit. No new permissions or remote dependencies were added.

## What these results mean

The DOM harness executes the actual UI code with simulated Chrome APIs. It does not paint pixels, synthesize operating-system notifications, run a native extension service worker or measure real browser scrolling. Data tests verify intended references and counts in code; they are not an independent authentication of hadith.

The local Chromium launcher points to a missing executable (`/usr/lib/chromium/chromium`). Consequently no new browser-rendered screenshot, actual mouse-wheel/keyboard layout check, native offscreen audio acceptance, or installed-extension acceptance is reported for this revision. The user's successful v0.2.0 acceptance remains historical evidence for that earlier version only.

## Manual acceptance remaining

Use [ACCEPTANCE.md](ACCEPTANCE.md) after Reload on the user's browser: long Quran cards and expanded source panels must remain reachable without a visible scrollbar, blank-area dragging must leave text selection intact, the daily count must survive reopening, and native reminder sound must be checked with the popup closed.

Source review decisions, disagreement notes and links are documented in [CONTENT_REVIEW.md](CONTENT_REVIEW.md). This is a source-mapped review release, not a claim of unanimous scholarly grading.
