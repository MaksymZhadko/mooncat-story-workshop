# ATLAS 3.4 · Campaign autosave

[My campaigns](https://atlas-crossroads.diperegames.workers.dev/play#library) · [Account and sign-in](https://atlas-crossroads.diperegames.workers.dev/) · [Public Test Lab](https://maksymzhadko.github.io/mooncat-story-workshop/atlas/#lab)

## Continue on another device

1. Sign in with GitHub. New members request access and wait for owner approval.
2. Open **My campaigns** on your original device and browser first. Confirm the displayed GitHub username. ATLAS imports older member campaigns tied to this GitHub ID automatically. Wait for **Synced**.
3. On the next device, sign in with the same account. Choose **My campaigns**, then **Open story**. **Sync now** checks for changes immediately. Each campaign card shows the cloud revision and the time of its last change.

Submitted turns, messages, character details, branches, memories, equipment, balances, status, rules outcomes and campaign boundaries save with the campaign. Notes autosave as you type. Unsent messages and unfinished forms stay in the open tab. Test Lab runs become campaigns through **Copy to Studio**. Rule files, patch tracking, filters and the demo playlist stay separate.

## Bring an older save

The public GitHub Pages edition and offline HTML keep their own local saves. On that device, open **My campaigns** and use **Export** on the campaign you want. In the member edition, check the username, choose **Import backup**, and confirm the upload. Import accepts Studio v3 backups and rejects duplicate IDs. The separate workshop and unverified OOC sessions still require reconciliation. Keep exported JSON private. It contains readable text.

## Disconnections and conflicts

Changes queue on the device while an already open member tab is offline. Keep it open if device storage is unavailable. The first page load and reauthentication need a connection. An online tab checks again on changes, reconnect, resume and periodically. Sign back in with the same account and browser to retry pending uploads. Avoid clearing site data while anything is pending. An encrypted cache can still be lost when a browser clears local data or exits private mode.

When two devices change the same campaign independently, the cloud version keeps its ID. ATLAS also saves the device edit as a separate campaign with **conflict** in its title and a new ID. Compare the copies before continuing. Campaigns with just the same title never merge. A rejected upload leaves the local edit pending. Export the affected campaign if the status shows an error. Limits are 100 campaigns and 8 MiB per cloud write including its JSON envelope. Large collections should be backed up individually. Cloud sync keeps current versions. Export checkpoints for long-term archives.

## Privacy and operations

The Worker verifies approval, the session cookie, the request origin and a per-session proof. It takes the account ID from the server session. The application scopes queries to that ID, even for the project owner. Revocation ends the member's sessions. It leaves stored campaigns intact. Sign out from **Account** on shared computers and close other tabs. Use separate browser profiles for additional protection. Sessions last eight hours.

GitHub provides identity. The repository contains application code and synthetic tests only. Cloudflare D1 holds compressed campaign content encrypted with AES-GCM. IndexedDB holds encrypted cache records. The Worker derives separate account and purpose keys and can decrypt cloud content. This is server-managed encryption. The service can see the member ID, campaign IDs, checksums, sizes, revisions and timestamps. A local export is unencrypted.

For operators upgrading 3.3, preserve the existing identity database **DB**, the registered GitHub app and the **APP_WRAP_KEY** secret. Apply server/saves.sql to a separate D1 database bound as **SAVES**. Set **SAVE_KEY** once to 32 cryptographically random bytes encoded in base64 through the secret manager. Preserve both secrets across deployments. Replacing SAVE_KEY without a migration makes existing campaigns and caches unreadable. Never commit keys, member data, or private release files.

Build the private member payload outside the public website. Supply the operator's approved rules data and story library. Store the resulting gzip/base64 value in the existing releases table under studio34 after checking its length and integrity. Keep studio and matrix intact. Deploy server/worker.mjs as an ES module with server/saves.mjs, site/atlas/engine.js and site/atlas/core.js at their source paths. The static Pages workflow publishes only site/. It has no database credentials.

```sh
node tools/build-member.cjs private/ATLAS_Rules_Data.json private/ATLAS_Story_Library.json > private/studio34.b64
npm test
npm run check
```

Tests use simulated GitHub accounts and in-memory SQLite. Browser tests require Chrome, optionally configured with CHROME_BIN. They exercise shared-device account changes, migration, offline recovery, a fresh browser profile and logout without touching member data.
