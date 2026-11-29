# Toys Implementation Contract

Standalone buildless vanilla HTML/CSS/ES modules. GitHub Pages root defaults to design1; designs.html links ten fully functioning staging apps. No framework, server, real Firebase config or existing-app dependency. Icons vendored from Lucide with license. Generated toy-atlas is a 4x3 photographic illustration grid used through CSS background positions, not family photographs. Brand is an editable three-cube SVG with rendered phone PNGs.

## Files

- shared/core.js: pure state validation, command reducer, samples, scheduling suggestions, plan validation and .ics output.
- shared/store.js: durable local storage with cross-tab lock/listener; optional lazy Firebase anonymous membership, invitations, cached reads and revision-checked online writes.
- shared/app.js: all shared interactions, forms, drawer, settings, render modes and guarded software updates.
- shared/designs.js and shared/styles.css: ten layout definitions and responsive/palette rules. Different layouts, not just recolored copies.
- tools/build.mjs: generated root/staging HTML, manifests and review gallery. tools/icons.cjs: sharp icon rasterization. tools/serve.cjs: port5206, root and /toys/ paths.
- firestore.rules: standalone member-only device/household rules, no public read/write bypass.
- config.js: null by default. Never copy Lists/Huck project config. Owner must configure and publish rules separately.

## Data

State v1: revision, toys, settings, events, lastReview, receipts. Toys: id/name/category/location/picture/photoURL/pinned/archived/rev/sample, dated added/updated/out/stored times and ratings. Rating: stable id, score1/2/3 or null for Not played, optional reason, timestamp. Locations have stable IDs living/bedroom/closet/storage with editable labels. Category names are configurable; settings retain categories referenced by active toys. Names/images are editable; only name/category/location are required user inputs.

Sample inventory initializes only an absent local key, never an existing empty one. It is shared by all ten styles on the same origin. Sample removal filters only sample:true and their move events. Archives retain ratings. Review records selected physical moves atomically; Keep everything updates lastReview only. Last rating uses newest non-null score; neutral observations remain in history. Current target controls persist through settings commands. Always available and protectLoved/rest/includeStorage remain soft suggestion constraints, never restrictions on manual toy edits.

Suggestions fill room vacancies, then replace up to swapCount eligible outgoing toys, and can put away excess unprotected toys. Fill/reduction operations are not counted as replacement swaps. Pins and optionally last-loved toys are protected. Candidate ranking combines time away, category gaps, enjoyment/unrated variety and a deep-storage effort penalty. Recently stored toys must satisfy restDays, unless user explicitly replaces a candidate. No toy may appear twice in one generated or submitted plan. Every submitted toy uses expectedRev/location checks, even after a remote update.

Local cache key toys-local-inventory-v1; appearance toys-appearance. Local mutations use a Web Lock when available, read the latest persisted state, reduce/validate, write storage, then emit. Failed writes retain the current form and prior stored state. No local data is automatically uploaded. JSON restore only replaces local inventory after confirmation. Limit records/payload to a family-sized document: <=300 toys including archive, <=300 observations per toy, <=1000 recent move events, <=100 command receipts, <=750KB serialized state. No lossy automatic inventory cleanup. Photo URLs HTTPS only; remote image requests use no-referrer and fall back to illustrations. No image uploads/Storage backend.

## Optional Firebase

Lazy SDK13.3.0 under app name toys. Anonymous identities persist in the browser. toySpaces/{uuid} records ownerUid, members, title, last joinToken and createdAt. /data/state contains payload JSON, revision, updatedAt. toyInvites/{64hex} records spaceId, expiresAt and createdBy. Invites expire after seven days and are not put in repository/files/calendar export. Anyone holding a live invite can add only themselves; rules deny parent reads before joining and all parent/invite lists. Join uses blind arrayUnion update authorized by invite rules. Existing members can reuse an invite without changing members; owner cannot be replaced by invite. Only members may read/write the state or create/revoke an invitation. Invites cannot be updated. Owner can manage members in console; no joined-device management UI yet. Expiry/revocation does not eject existing members.

New cloud state is empty unless Copy current local toys was explicitly checked. Local data remains separate. Cloud pointers are project/UID-bound; cached state keys include project/UID/space. Listener metadata changes update Cached/Synced status. Cloud writes require online access and use Firestore transactions with expected global revision plus per-toy revision checks and recent command-ID idempotence. There is no offline shared-write outbox. Errors retain form text. Do not advertise background uploads, account recovery, or independently verified live Firebase configuration. If all anonymous identities are lost, owner assistance/backup recovery is needed. No automatic 30-day anonymous cleanup.

## UI and Verification

Native dialogs have sticky close headers, scrolling forms, explicit Save/Cancel, no title autofocus. Drawer closes with X/outside/Escape/left swipe and respects motion settings. Settings offer six palette choices, transitions, picture/rating toggles, grouping, target counts, category target, swap count, review/rest days, latest-loved and deep-storage choices, child/room/category names. Appearance remains local; inventory settings can sync. Search/category/location/sort are local views and never mutate toy records.

Review .ics uses a fixed DAILY interval at browser-local10AM, a stable public URL without invitation hash and a15-minute display alarm. Calendar import/notifications belong to the calendar app, and events do not update after Toy reviews/settings. Shell-only service worker excludes private/backend responses. Downloaded worker updates activate/reload only when no editable form, focused input or active save needs protection. First install does not force a reload.

Tests: core.test.js pure behavior; ui.cjs ten-design phone/desktop workflow/layout/screenshots; firebase.cjs actual SDK and local demo rules for sharing/privacy. Additional offline/interaction checks should cover import/export, focused drafts, drawer gestures and shell caching. All test data synthetic. No real family data or Firebase configuration is presently connected. See VERIFICATION.md for actual completed results.
