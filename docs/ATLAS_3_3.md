# ATLAS 3.3 · Crossroads

The storage and deployment details below describe the 3.3 release. For current member saves, see [ATLAS 3.4](ATLAS_3_4.md).

[Play the public demos](https://maksymzhadko.github.io/mooncat-story-workshop/atlas/#lab) · [Sign in and request the member edition](https://atlas-crossroads.diperegames.workers.dev/)

## Try a story

Open **Test Lab** and pick a title. Edit the demo character in **Party**, choose an approach under **Play** and use **Order** to rearrange the playlist. The opening costs ten minutes and awards ten XP. Add an optional material for +2. A missed check brings the first threat forward and costs ten extra minutes. The next two choices award 15 and 25 XP. Only the first check uses dice. The automatic demo finishes after three choices. Open **GM prep** to run a longer session.

**Export this run** creates a Studio v3 backup with the decisions, game clock, next prompt and balances. **Copy to Studio** adds a new campaign and keeps the other campaigns separate. A copy continues through the regular Story room and Local GM tools. **Export all starters** creates fresh campaigns in the current play order. Export before refreshing to keep a copy. **Export playlist** stores order only.

## Test the rules

**Test matrix** applies the chosen d20 result and modifiers to 54 checks. The chance is the fraction of rolls that meet the target. The sample rules use a DC of 12. Search for a title, ability, action or worksheet. Results include spoilers and can be saved as JSON. If the full matrix is available the same query searches its saved values and formula text. Spreadsheet formulas are displayed as supplied. This tool does not recalculate a spreadsheet. The public demos work without any private files.

Eight manga and eight manhwa were selected from the project catalog by genre rank. A party dungeon and cyberpunk scenario complete the set. All stories use original characters and situations. **Wiki** lists individual sources. The first-person prompts, decisions, prices and consequences are examples, separate from existing stories. Public GM notes are hidden for play convenience. Anyone with the file can read them.

## Access and account boundaries

The published static site has a link to a separate Cloudflare Worker. GitHub authenticates members there. The Worker checks the stable GitHub user ID and access decision before every member download. A signed-in user chooses **Request access**. Only the configured owner can grant access. The dashboard offers approval, denial and revocation. A revocation invalidates existing server sessions. Downloaded copies remain with their recipient. Accounts confer no GitHub repository or editing rights.

The member studio includes a copy of the rules matrix. Campaigns remain in browser storage, separated by origin and member ID. To move a campaign, export it from its original edition, then import once on the destination. On a shared device use a separate browser profile, close private pages and sign out. Browser storage and downloaded files remain on the device after sign-out. Never put private backups, workbook data, customer records, provider tokens or secrets into this repository.

## Operators

The access Worker lives in server/worker.mjs. Apply server/schema.sql to a dedicated D1 binding named DB. The separate APP_WRAP_KEY secret is 32 random bytes encoded in base64. Preserve it across deployments. One-time setup under /setup accepts registration only for the owner account. Only the public identity flow is used. The server encrypts the registered client secret and drops the app private key, webhook secret and user tokens. State, PKCE, origin and form checks protect the login and review flow. The session cookie expires in eight hours. Sign-in purges expired sessions. Private D1 releases consist of gzip-compressed, base64-encoded studio and matrix data. The public workflow deploys site/ only. Use the project owner's private bundle for release data.

Run npm test and npm run check with Node 22.13 or newer. Browser tests require Chrome or CHROME_BIN. The Worker tests run against an in-memory database with a simulated GitHub API. They never contact real accounts or authorize reviewers.
