# Verification

Verified November 28, 2026, using synthetic sample data. No production Firebase writes were made.

## Passed

- Name correction follow-up: 14 logic/store tests and the ten-design, 40-viewport browser suite passed. Existing local previews using the mistaken default now migrate to Miri without changing toys or custom names; all ten gallery screenshots were refreshed.

- 13 pure Node tests: validation, complete toy lifecycle, rating history, retry receipts, safe sample removal, protected favorites, resting periods, unique suggestions, stale review plans, configurable targets and future-only calendar reminders.
- All ten designs in 40 desktop/mobile viewport combinations, including the `/toys/` GitHub Pages path. Add, edit, rating, location changes, settings, reminder download, persistence and preserving real additions when removing samples passed.
- Desktop and phone screenshots inspected for composition, overflow and overlapping controls. Published gallery screenshots are generated from the working app.
- Chrome interaction tests: drawer outside-click/Escape/touch-swipe dismissal, selected physical review moves, deleting a rating, JSON export/restore, escaped toy names, public shell/SDK caching, offline design navigation, local creation and cold reload, readable Firebase setup page.
- Actual Firebase JavaScript SDK with a local Firestore emulator and synthetic anonymous identities: empty shared creation, invitation join, two-device toy/rating synchronization, reload, failed offline form preservation and reconnect retry.
- Firestore emulator rules rejected unauthenticated and outsider reads, outsider writes, collection enumeration, stale board revisions, forged membership additions, expired invitations and revoked invitations.

## Boundaries

- Browser mobile emulation, not testing on physical Android/iOS hardware.
- Anonymous Auth identities were synthetic in emulator tests; a real project's Anonymous provider, authorized domains, quotas and deployed rules still need owner setup and a two-device smoke test.
- Shared editing intentionally requires a connection. Offline local editing is supported; no shared offline-write queue is claimed.
- Calendar download content is tested, not import behavior in every calendar app. Imported events are fixed recurring reminders, not a live subscription.
- Service-worker offline behavior is tested. Interrupted real-world deploys and every mobile background/update lifecycle are not exhaustively simulated.
- No accessibility certification or formal penetration test is claimed.

## Reproduction

Run `node --test tests/core.test.js`. Browser suites require Playwright, Chrome and the local server (`node tools/serve.cjs`). `tests/firebase.cjs` additionally requires the Java/Firestore emulator paths currently declared at its top. These test-only paths can be adjusted to another machine; they are not app runtime dependencies. Set `TOYS_TEST_URL` to test a different local base URL.
