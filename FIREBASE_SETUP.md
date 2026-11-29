# Firebase Setup for Toys

You can review all ten designs and use the local inventory **without doing any of this**. These steps enable sharing between your phones. Do not change the Lists or Huck Firebase projects.

## What You Will Set Up

- One new Firebase project for Toys.
- Anonymous Authentication: the browser gets a protected device identity, with no visible login screen.
- One default Cloud Firestore database with the complete member-only rules provided here.
- One public web-app configuration in `config.js`.
- No Firebase Hosting, Cloud Functions, custom server, email provider or Storage bucket is needed for this version. GitHub Pages hosts the site.

## 1. Create a Separate Project

1. Open https://console.firebase.google.com/ in the Google account you want to own this app.
2. Select **Create a project** / **Add project**.
3. Give it the display name **Toys**. Firebase may suggest a unique project ID such as `toys-abc12`. That exact generated ID is fine; record it.
4. Google Analytics is optional and not used by this app. You can leave it disabled.
5. Finish project creation and open its overview. Confirm you are in the new Toys project, not `lists-95c4f` or `huck-7a55c`.

## 2. Enable Invisible Device Authentication

1. In the left navigation, open **Build -> Authentication**.
2. Select **Get started** if shown.
3. Open **Sign-in method** and choose **Anonymous**.
4. Turn **Enable** on, then Save.
5. Do not enable Google or email/password unless we intentionally add those features later.
6. If Identity Platform offers **automatic cleanup** of anonymous accounts after 30 days, leave it OFF. These anonymous identities represent your actual joined phones, not disposable test users.
7. Under Authentication -> Settings -> Authorized domains, add `talrme.github.io` if needed. Add only the domain, not `https://` or `/toys/`. A custom domain would need its own entry. Anonymous sign-in has no popup, but having the correct app domain avoids later provider-configuration surprises.

## 3. Create Firestore

1. Open **Build -> Firestore Database**.
2. Select **Create database**.
3. Use the default database ID `(default)` and the Standard edition where offered. Do not create a named database; the client uses the default.
4. Select a suitable US region. Choose deliberately: database location is not something this app can move later.
5. Choose **Production mode**, not temporary test-mode public access.
6. Finish creating the database. Do not manually add toy records, collections or sample documents.

## 4. Publish the Exact Toys Rules

1. In Firestore Database, open **Rules**.
2. Open this repository's complete [firestore.rules](firestore.rules) file. On GitHub, choose **Raw** if you need the plain text: https://github.com/talrme/toys/blob/main/firestore.rules
3. Replace the rule editor's contents with that complete rules file. Do not paste a diff, only a fragment, or the Lists/Huck rules.
4. Select **Publish** and wait for the success confirmation. A website push does not publish database rules.
5. Do not change the rules to `allow read, write: if true` to work around a configuration error.

These rules allow a signed anonymous device to create its own inventory. Only joined device IDs can read or edit its state. A random invitation authorizes adding only the joining device; it cannot replace the owner or remove other members. Household and invitation collections cannot be listed. Revoked/expired invitations cannot add new devices. Invitation documents can be fetched by their exact random token, so treat invitation links as sensitive. No existing family backend is involved.

## 5. Register the Web App and Send the Public Config

1. Return to **Project overview**.
2. Select the **Web** icon (`</>`) to add an app. If needed: Project settings (gear icon) -> General -> Your apps -> Add app -> Web.
3. Use the nickname **Toys website**.
4. Leave **Also set up Firebase Hosting** unchecked. GitHub Pages already provides hosting.
5. Register the app.
6. In the SDK/configuration screen, choose **Config** rather than npm instructions if that choice is offered.
7. Find the object beginning `const firebaseConfig = { ... }`.
8. Send me that public `firebaseConfig` object and confirm that Anonymous Authentication and the rules are published. I can then put it in this repository's `config.js` and publish the connection.

The browser config contains fields such as `apiKey`, `authDomain`, `projectId`, `messagingSenderId` and `appId`. These are public web configuration, not an administrator password. **Do not send a service-account JSON file, private key, Google password or billing credentials.** Do not create a service account for this setup.

The resulting config shape is:

```js
export const config = {
  firebase: {
    apiKey: 'YOUR_PUBLIC_WEB_API_KEY',
    authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
    projectId: 'YOUR_PROJECT_ID',
    appId: 'YOUR_WEB_APP_ID',
    messagingSenderId: 'YOUR_SENDER_ID',
  },
  timeZone: 'America/Los_Angeles',
};
```

The published app remains fully local until that configuration is connected. You do not need to paste config into both phones.

## 6. Start Your Shared Inventory

After I confirm the configured website is published:

1. Open Toys on your phone.
2. Open the hamburger menu -> **Devices & sharing**.
3. Choose whether to enable **Copy the current local toys**. Leave it unchecked for an empty real inventory. Turning it on deliberately includes whatever is local, including sample toys still present.
4. Select **Create shared inventory**.
5. Wait until the footer says **Shared inventory · Synced**.
6. Add/edit one of your own toys normally. No sample data is ever added to this shared inventory automatically.

Your previous local inventory is retained separately and can be reopened using Return to local inventory. Export a JSON backup from the menu whenever useful.

## 7. Join Sophie's Phone

1. On the first joined phone, open **Devices & sharing**.
2. Select **Create a 7-day invitation**.
3. Choose **Copy link** and send that complete invitation directly to Sophie.
4. Sophie opens that link in the browser she intends to use for Toys.
5. The app opens the sharing dialog with the invitation filled in. She selects **Join shared inventory**.
6. Once connected, the same inventory and ratings appear on both devices. No Google or email login is required.
7. Invite each additional browser/device separately if desired. A phone's normal browser and another browser can have different identities. Verify the inventory after installing to the home screen, since browser storage behavior can vary.

An invitation is usable for seven days and can be revoked before expiry. Anyone with it can join during that time, so do not post it in a public repository or public screenshot. Revoking/expiring a link does not remove devices already joined. This first version limits a household to 20 device identities.

## 8. Backups, Recovery and Offline Use

1. Menu -> **Export backup** downloads the current inventory, settings, ratings and move history. Keep a copy somewhere you trust. Backups can contain your own names and photo links, so do not commit real backups to the public repository.
2. Menu -> **Restore backup** replaces only a local inventory, after confirmation. It does not overwrite a shared inventory. You can then explicitly create a new shared inventory from that local data if recovering.
3. Local mode works offline after the app shell is cached. Shared mode can show cached data, but shared saves require a connection; failed edits leave the form available for retry.
4. Do not clear site/browser data casually. It can erase local inventory and the invisible device identity. Another joined device can issue a new invitation if one phone loses its identity.
5. If every joined device loses access, the Firebase project owner can help recover membership in Firestore, or you can create a fresh shared inventory from your JSON backup. There is no password-reset flow because there is no user account login.
6. Anonymous users visible in the Authentication console are expected. Do not bulk-delete them: they may be the identities that authorize your phones.

## 9. GitHub Pages

1. Open https://github.com/talrme/toys/settings/pages
2. Under Build and deployment, choose **Deploy from a branch**.
3. Select **main** and **/ (root)**, then Save.
4. Wait for GitHub Pages to finish publishing.
5. Open https://talrme.github.io/toys/designs.html to review all ten working layouts.
6. The root app is https://talrme.github.io/toys/ and the design links are `/staging/1/` through `/staging/10/`.
7. On Android, open the desired version in Chrome -> menu -> Install app / Add to Home screen. The three-cube icon is included. The versions share one app identity so they do not intentionally create ten unrelated installed apps.

## Troubleshooting

| Message | Check |
| --- | --- |
| Firebase is not configured | `config.js` is still intentionally local-only; send the public config. |
| `auth/operation-not-allowed` | Enable Anonymous in Authentication -> Sign-in method. |
| `auth/configuration-not-found` | Authentication has not been initialized, or the web config points to the wrong project. |
| Access denied | Confirm the complete Toys rules were published in the same project and default database as `projectId`. A new browser may need an invitation. |
| Invitation expired/revoked | Ask an already joined device for a fresh link. |
| Shared inventory changed | Another device saved first. Your form stays open; review the latest data and retry. |
| Shared edits need a connection | Reconnect and retry the still-open form. No offline shared-write queue is implemented. |
| Wrong toys after switching | Check the footer: local samples and shared inventories are separate. The ten layouts share whichever inventory is active. |
| No phone reminder appeared | Import the `.ics` file into your calendar and check that calendar's notification settings. Toys does not send push notifications. |

The app does not guarantee zero Firebase costs. Monitor usage and quotas in the Firebase console; anonymous access is still a real cloud service. Rules protect existing inventories, but do not replace quota monitoring or abuse controls such as App Check. No production Firebase setup or publication is claimed until you complete it and we verify the configured app.

Official references: [Anonymous Authentication](https://firebase.google.com/docs/auth/web/anonymous-auth), [Firestore rules](https://firebase.google.com/docs/firestore/security/rules-conditions), [Transactions](https://firebase.google.com/docs/firestore/manage-data/transactions).
