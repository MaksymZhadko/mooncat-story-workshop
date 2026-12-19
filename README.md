# Moon Cat Story Workshop
 
[3.13 • OOC profile and title import](docs/ATLAS_3_13.md)
 
[Studio 3.12 • Play, Author and OOC Publish](docs/ATLAS_3_12.md)

[Open Wiki library](https://atlas-crossroads.diperegames.workers.dev/play#wiki) · [Studio 3.11 guide](docs/ATLAS_3_11.md) · [Social life](https://atlas-crossroads.diperegames.workers.dev/play#social) · [Studio 3.10 guide](docs/ATLAS_3_10.md) · [Studio 3.9 guide](docs/ATLAS_3_9.md) · [Studio 3.8 guide](docs/ATLAS_3_8.md) · [World library](https://atlas-crossroads.diperegames.workers.dev/play#library) · [Story builder guide](docs/ATLAS_3_7.md) · [World studio](https://atlas-crossroads.diperegames.workers.dev/play#world) · [GM & skills guide](docs/ATLAS_3_6.md) · [Energy laboratory](https://atlas-crossroads.diperegames.workers.dev/play#energy) · [Skills, talents & triggers](https://atlas-crossroads.diperegames.workers.dev/play#progression) · [Rules matrix](https://atlas-crossroads.diperegames.workers.dev/play#rules)

[My campaigns · ATLAS 3.11](https://atlas-crossroads.diperegames.workers.dev/play#library) · [Cloud save guide](docs/ATLAS_3_4.md)

[Play Crossroads](https://maksymzhadko.github.io/mooncat-story-workshop/atlas/#lab) · [Member accounts](https://atlas-crossroads.diperegames.workers.dev/) · [Release notes and instructions](docs/ATLAS_3_3.md)

[Open public ATLAS Studio 3.11](https://maksymzhadko.github.io/mooncat-story-workshop/atlas/) · [GM, campaign and reconciliation guide](docs/ATLAS_3_2.md)

[Open the live workshop](https://maksymzhadko.github.io/mooncat-story-workshop/)

A local-first workshop for continuity, campaign memories, resources, narrative testing and release preparation. The public site includes fictional playtests. Personal workspaces start empty. Private play history is imported on your device.

## Start now

Open **Rules matrix → Live GM** for a skill preview or **Campaign data** for the current ledger. Use **Edit skill** to set a cost. In the Story room, type `/cast` followed by the skill name to execute it. See the [GM rules](docs/ATLAS_3_6.md) for cooldowns, XP, trigger evidence and defaults.

For cross-device play, open **My campaigns** on your original browser, sign in with GitHub and wait for **Synced**. Use that same approved account on each device. Public and offline Studio campaigns can be exported and imported once in the member edition.

For the separate local workshop, open the published workshop, then choose **New story** or **Import workshop JSON**. If you have the personal download package, import `private/audit.json` locally. The separate personal HTML contains private data and must not be published. Use **Save on this device** explicitly, then **Export private backup** after important edits. Local workshop files stay in the browser. Only approved member Studio campaigns sync. There is no connected AI generation service.

Private packages may include a workbook and audit JSON. Review coverage is stated per session. Blank review fields do not mean a story passed.

Read the generic [workflow](docs/WORKFLOW.md). Personal guides, project instructions and critique belong under `private/` and must stay outside a public repository.

## Publish the tool with GitHub Pages

1. Create or reuse a repository under your own account. Publishing remains a separate step from storing code.
2. Upload **only** `site/`, `tests/`, `.github/`, `.gitignore`, `package.json`, `README.md` and `docs/`. Review the staged file list. Never upload the entire ZIP or `private/`. `.gitignore` does not protect files manually uploaded through GitHub's website, or files already committed.
3. In repository **Settings → Pages**, choose **GitHub Actions** as the publishing source.
4. Run the **Publish workshop shell** workflow manually. It tests and deploys only `site/`. Public hosting was approved; the repository is public and the deployment workflow is installed.
5. Use the Pages URL reported by GitHub. No guessed live URL is supplied here.

The Pages workflow deploys relevant changes pushed to main and also supports manual dispatch. Changing data locally never changes the hosted shell. GitHub Pages is public web hosting in the usual configuration, including many private-repository setups. It is not your private manuscript database. Keep the private backup outside the public repository, optionally in a separate private repository with access you control.

## Tests

`npm test` uses Node's built-in test runner. `npm run check` checks JavaScript syntax. There are no package dependencies and no install step. Tests cover structured time, identity, resource and completion checks; branch isolation; release prerequisites; and exclusion of private material from public exports. They do not read free-form fiction or establish that a whole story is bug-free.

## Reference storage

Use a branch-specific canonical state plus append-only events. Facts keep evidence references, uncertainty and history. A retcon is a separate proposal; adding it does not silently rewrite events. Resource current values derive from opening + gained − spent. Backups are portable versioned JSON, not screenshots.

The app blocks duplicate IDs, supports structured state additions, issue statuses, actual playtest results and release records. It does not automatically reconcile prose or verify rights. Public export permits only approved session ID, title and synopsis after required records are complete. It omits private memories, source links, critiques and event history.

## Rights

No blanket license is granted to imported scenarios, artwork, characters or AI outputs. See the guide's rights section. Your original human-authored additions and third-party source material must be tracked separately. The package contains short editorial summaries rather than raw transcripts.

### ATLAS 3.15 · Moon Studio

[Play](https://atlas-crossroads.diperegames.workers.dev/play#library) · [Create](https://atlas-crossroads.diperegames.workers.dev/play#author) · [Shelf](https://atlas-crossroads.diperegames.workers.dev/play#shelf) · [Batch import and accounts](docs/OOC-continuity.md)

Companion 1.3 opens the encrypted import queue for authorized exports. Earlier instructions for automated chat capture are superseded. OOC profiles are source labels only. Existing Google and GitHub bindings refer to a single approved member.
