# OSO Command Center 2.0

The command center is at `progress/`; `organize/` redirects to it. The existing Creator application at `studio/` and original ledger at the site root remain available.

## Build and verify

Use Node 22. No npm package installation is required.

```
npm test
npm run check
```

The pretest hook runs `tools/build.cjs`. That deterministic build applies guarded device-save and deep-link repairs to the retained single-file Creator source, updates navigation, and writes the release identifier. Run the build before serving `site/`. Do not deploy raw sources without building. GitHub Pages builds, tests and checks local links before uploading only `site/`.

## Organization

Ten independent project slots each retain a title, request, canon references, checkpoint, tags, editorial status and ten evidence-backed milestones. Tasks have owners, due dates, states and actual-result evidence. Save task applies all visible task edits together. Prompt templates and bot roles have shared or project-specific scope, archive/restore, duplicate, revision history and explicit manual review. Editing reviewed definitions returns them to Draft.

Seven starter roles cover story architecture, actors, world/lore, narration, continuity audit, playtest recording and prose/prompt editing. They are instruction profiles, not autonomous or connected agents. The compiler rejects unknown variables and cross-project selections; play requires explicit permission and supplied canon/checkpoint. It does not send model requests or grant permissions to another model.

## Storage and migration

The existing `oso-private-progress-encrypted-v1` device key and encrypted envelope are retained. Older ten-story backups migrate without discarding milestone evidence or the original full-backup attachment. Organizer data is an extension. Encrypted files use AES-256-GCM, PBKDF2-SHA-256 (600000 iterations), a new random salt and IV per save, and the original authenticated format label.

An existing encrypted device save opens locked. Encryption uses a snapshot before asynchronous work; the UI blocks overlapping operations. Saves check for conflicting device changes, using Web Locks when available. Imported files stay unsaved until explicitly persisted. Lock clears decrypted UI; it is not guaranteed memory erasure or protection against an unlocked/compromised device.

Creator device storage remains unencrypted. Export its complete JSON and attach it in the command center to include it unchanged inside an encrypted backup. Linking a Creator title ID is metadata, not automatic synchronization. Google Drive upload is manual. Private drafts, transcripts, folder IDs and credentials must never be committed to the public repository.

## Coverage and limits

Repository tests include data validation, legacy migration, encrypted round trips, tamper rejection, scope isolation, prompt revisions, completion gates, guarded saves, inline-script parsing and simulated DOM interaction. DOM simulation is not a real browser or mobile visual test. Software checks do not count as narrative playtests. The progress bar reports creator-recorded milestones, not guaranteed story quality or publication clearance.

The original 19 Creator sections remain available through All tools. Help and source links have a real fallback page. AI generation, live OOC account access, automatic memory extraction, cloud synchronization and automatic publishing are not connected. No story was advanced or approved by this software update.
