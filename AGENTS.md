# Toys Project Instructions

Read README.md, AI_README.md and FIREBASE_SETUP.md before changing behavior.

- Canonical checkout is /Users/talg/Desktop/Websites For Fun/Toys. Remote https://github.com/talrme/toys.git. Standalone app, never part of Lists or Huck.
- User explicitly requested ten fully functioning, very different first-round staging sites. Retain staging/1 through staging/10 and designs.html until the user chooses a direction. Shared behavior, different layouts; do not silently consolidate them yet.
- Phone-first, compact, settings-rich. Preserve the sliding/dismissible/swipeable hamburger, visible editable targets, deeper settings, rating history and evidence-aware Our approach page. Avoid adding mandatory toy fields. No marketing landing page in place of the app.
- Samples stay flagged and local. Additions persist; Remove samples must retain user-added toys/ratings. Never silently seed a shared inventory or clear existing local/shared data.
- No visible sign-in. Optional Firebase uses anonymous device auth, membership and random expiring invites, not public rules. Do not copy Huck's public permissions or Lists credentials. config.js starts null until owner supplies public config and publishes rules. Git push does not publish rules.
- Never commit real backups, invitation links, anonymous UID membership snapshots, private photos or service-account credentials. Test only local synthetic inventories and demo-* emulators; do not make real cloud writes without explicit authorization.
- Pinned toys are protected from suggested removal; targets never block manual changes. Latest-loved protection/rest/deep-storage options are adjustable. Not played is neutral. Keep historical ratings on archive/move; never turn one low rating into automatic deletion/donation.
- Validate imported data and HTTPS photo URLs, escape all user-visible strings. Reject stale shared revisions and preserve drafts after failed saves. Local writes persist before acknowledgement; shared mode requires a connection and has no offline write outbox.
- Calendar export is a fixed recurring .ics event, not live synchronization or web push. Explain that accurately.
- Edit shared/ and tools/build.mjs, regenerate HTML/manifests. Use lucide icons for commands; the editable custom three-cube SVG is the app brand. Phone icons generated with sharp. assets/previews are intentional published review screenshots.
- Update README/AI_README/Our approach for behavioral changes. Add focused core/browser/security tests, inspect phone/desktop screenshots across ten designs, bump module/shell versions after publication and verify offline cache/update guards. Do not claim physical-device testing without it.
