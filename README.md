# Toys

Standalone, phone-first toy rotation for Beary. Ten working first-round design directions, not ten separate databases.

- Review all designs: https://talrme.github.io/toys/designs.html
- Default working app: https://talrme.github.io/toys/
- Local preview: http://127.0.0.1:5206/designs.html
- Repository: https://github.com/talrme/toys

## What Works Now

The app opens with twelve explicitly labeled sample toy sets, saved locally on that device. All ten styles use the same local inventory. Changes in one style are available in the others. Add your own toys, then choose **Remove samples** to remove only the seeded examples; user-added toys and their ratings remain. Samples never repopulate an existing inventory, even if it becomes empty. No cloud project is needed to review or use the local app.

Each toy has a name, category, location, optional picture/photo URL and optional Always available switch. Beary's latest enjoyment rating opens a dated history. Add Loved it / Liked it / Not into it, or a neutral Not played yet observation, with optional context. Ratings can be removed; archiving toys preserves their ratings. A toy set or basket counts as one activity, not every piece.

Visible room/category targets are editable. Settings includes review interval, resting days, swap count, favorite protection, deep-storage eligibility, names/categories, grouping, pictures, ratings, color schemes and transitions. Ten design directions have distinct layouts: Everyday, Little Gallery, Room Planner, The Index, Daybook, Play Studio, After Hours, Room Board, Pocket and The Library.

Review suggests small changes, considering room capacity, category variety, time away, latest rating and rest time. Pinned toys are never suggested for removal; last-loved toys are protected by default. Filling empty spaces is separate from the replacement-swap limit. Targets are suggestions, never restrictions on manual moves. Replace incoming suggestions or uncheck pairs, then confirm moves after physically moving the toys. Keep everything records a check-in without moving anything. History records moves.

The sliding hamburger menu includes Our approach, the evidence caveat, settings, review history, archived toys, calendar export, sharing, backups, Firebase setup and all ten designs. The menu closes with its X, Escape, an outside tap or a leftward touch swipe. Add/edit opens without automatically raising the phone keyboard. Modals scroll and retain forms after save errors.

## Reminders, Storage and Photos

**Calendar reminder** downloads a recurring `.ics` event for a ten-minute check-in at 10 AM in the browser's local timezone, repeating every configured number of days. Import it into your calendar and check its alert settings there. It is a fixed calendar event, not a live subscription: changing/completing a review in Toys does not update an already imported event. Re-importing can create duplicates in some calendars. No push-notification backend or automatic calendar integration is claimed.

Local changes are saved in this browser's localStorage and synchronized across tabs on the same origin. A public shell-only service worker supports opening visited/cached app designs offline. Local inventory remains editable offline. Export JSON backups; clearing browser storage, changing browser/domain or private-browsing expiration can remove local data. Appearance preferences are device-local. Toy illustrations are generated example assets, not photographs of the family's actual possessions. Optional photo links must be HTTPS; no uploads or Firebase Storage setup are required.

## Optional Firebase Sharing

See [FIREBASE_SETUP.md](FIREBASE_SETUP.md) for detailed console steps. `config.js` deliberately starts with `firebase:null`. There is no dependency on Lists or Huck, and neither existing backend is accessed.

Shared mode uses invisible Firebase anonymous device identities, member-only Firestore rules and random seven-day invitations. No Google/email login screen is shown. Anyone with a valid invitation can join; the link is a bearer invitation, not something to post publicly. Expiry/revocation stops new joins, not devices already joined. Parent space IDs alone do not authorize access. New shared inventories start empty unless the user explicitly chooses Copy current local toys. Local and shared inventories are separate.

Shared edits require a connection; cached shared data is readable, and failed shared saves leave forms open for retry. There is no offline shared-write outbox in this first version. Transactions reject stale whole-inventory revisions and retain the form for review instead of silently overwriting another device. A recent command-ID list prevents duplicate retry application. This bounded family-inventory implementation uses one state document, with a 750 KB client cap, 300 toy records including archived toys, 300 observations per toy, 1,000 recent moves and 100 recent command receipts. Large collections need a deliberate per-record migration later. Never replace these rules with public write access.

Anonymous identities are tied to browser storage. Export backups and keep another joined device. If every device loses its identity, the Firebase project owner must assist with recovery or create a new shared inventory from a backup. The app does not offer email/password recovery or joined-device revocation UI; the project owner can manage membership in the Firebase console. Disabling anonymous-account automatic cleanup avoids deleting the identities after 30 days.

## Development

Buildless vanilla JavaScript, suitable for GitHub Pages. Modern Node runs the generator and pure tests:

```sh
node tools/build.mjs
node --test tests/core.test.js
node tools/serve.cjs
```

`tools/build.mjs` owns root/staging HTML, install manifests and the review gallery. Edit shared modules/styles, not generated pages. `tools/icons.cjs` renders the editable three-cube SVG into favicon/install PNGs using sharp. `tests/ui.cjs` uses Playwright and Chrome to exercise ten designs and regenerate intentional gallery screenshots in assets/previews. `tests/firebase.cjs` uses actual Firebase SDK modules, synthetic anonymous identities and a demo-only local Firestore emulator, never production. See [VERIFICATION.md](VERIFICATION.md) for actual results and limits.

The staging designs are intentionally retained for this first review. Choose one later before consolidating. Match future changes to the selected design; no marketing hero replaces the usable app.
