# ATLAS Studio 3.0

Independent local-first story studio at the separate `/atlas/` route. Existing Workshop, Studio, Organizer and Progress routes are preserved. No private session archive, workbook or campaign save is published with this shell.

## Use

Open the GitHub Pages site and append `atlas/`. Choose New story or import an ATLAS Studio v3 JSON backup. Imported older runtime saves are not silently reclassified as current canon. Use the six-option /atlas launcher for reconstruction guidance. Import the user's supplied `ATLAS_Rules_Data.json` once through Rules matrix to browse the existing 65 worksheets and 1,391 formula cells. The personal standalone HTML embeds the same matrix and original Excel download; keep that package private.

## Working functions

Campaign creation; branch-isolated records and energy; sourced memory tabs and user notes; player attempts distinct from GM drafts; explicit scene acceptance; correction proposals; current-checkpoint branching; JSON imports/exports; shared Qi/Mana vessel accounting; aura upkeep; evidence-trigger and XP previews; matrix search and original formula display; mobile navigation; explicit content-boundary settings.

No automatic AI story generation, OOC account connection, cloud sync, full Excel recalculation, inventory parser or universal power adjudicator is connected. Copy GM packet supports manual GM/chat exchange. Never embed API secrets in this public site.

## Adult themes

Optional mature themes and non-erotic oppression/captivity/slavery settings. Optional consensual non-graphic romance and fade-to-black intimacy require known current participant ages 21+, adult presentation, capacity, free ongoing consent and ability to stop. Coercion, ownership claims or compulsion affecting a scene block eligibility. No explicit-sex generation, sexualized minors or age alteration. Preferences are not age verification, automatic content moderation or a provider-safety bypass. OOC's exact allowances are not replicated.

## Storage

Browser keys: `atlas.studio.v3` and `atlas.studio.rules.v3`. The initial workspace is empty. Importing never uploads a backup. Export private backups before switching devices or clearing site data. Local storage is not encryption or authentication. Revision checking rejects a changed revision from another tab; simultaneous browser writes are not a server-grade transactional database. A private backup cannot overwrite an existing campaign ID through import; this prevents silent history merging.

## Sources and interface scope

Official references consulted December 15, 2026:
- https://help.ooc.ai/ : notes, memory categories and settings.
- https://help.ooc.ai/guide/user/tutorial/story : story-creation workflow.
- https://help.ooc.ai/content-creation-policy : general/adult classification and restrictions.
- https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages : static hosting.

The authenticated OOC interface was not accessible and was not visually audited. This is an independent design inspired by documented workflows, not a pixel-identical clone or copied OOC artwork/code. The user's ATLAS loader, GM contract and source-coverage files informed continuity rules; private source records are not included here.

## Validation

32 core tests passed locally. 28 offline Chromium DOM checks passed, including campaign and branch handling, GM acceptance, allocations, structured backup round trips, matrix import/search, text escaping, eligibility gates and mobile overflow checks. The final multi-file public build repeated all 28 checks successfully. No script errors were observed.

The browser environment blocked network and file navigation under administrator policy. DOM tests used offline `set_content` rendering and a test-only in-memory Storage harness; native origin persistence and deployed-browser interactions are not certified. No harness is shipped in the app. Two package checks verify source-file hashes and absence of embedded personal data. These are bounded checks, not proof of exhaustive correctness or security certification.

## Maintenance

Plain HTML, CSS and classic JavaScript; no build dependency or remote runtime CDN. Core math is in `core.js`, shared state and initial views in `app.js`, remaining views in `views.js`, and events in `events.js`. Tests run through the repository's existing Node test command. Update the release hash test when deliberately changing source, after rerunning behavioral tests. Existing GitHub Pages workflow deploys the site directory on relevant main-branch pushes.
