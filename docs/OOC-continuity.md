# ATLAS 3.18 · Moon Studio

[Member archive](https://atlas-crossroads.diperegames.workers.dev/play#ooc) · [Reader shelf](https://atlas-crossroads.diperegames.workers.dev/play#shelf) · [Account](https://atlas-crossroads.diperegames.workers.dev/)

## Member accounts

Sign in with GitHub first, then link Google from Account. The same approved member ID loads the same private campaigns and archives through either provider. No email matching. Google is configured for testing. Disconnecting Google ends all sessions for that member. The OOC profile is a source label, never an authentication method. Check your active OOC profile before opening any original link.

## Import an authorized export

1. In OOC continuity, verify the source profile and member. Use **Example format** for the exact JSON structure. A single run, an array of runs, or an object with member, profile and runs is accepted. Each run needs title, exact episode or character chat URL, chronological messages, memories and a progress string. Use player, gm or ooc roles. Memory kinds are Long-term, Recent, Relationships and Goals. Leave unavailable fields empty. Other provider formats may require conversion.
2. Select multiple files or a combined export. Review the counts, then choose **Queue verified runs**. Source and member values must match. The importer keeps separate URLs independent, skips repeats, and never refreshes saved snapshots in place. Review any rejected files separately. Up to 256 MB per selected batch, under 7.9 MB per queued run, 10,000 messages, 10,000 memories and 20,000 characters per record.
3. Keep the same browser profile until the queue is empty. Staged records are encrypted in IndexedDB. Opening the member studio after login or reconnecting resumes pending uploads. Other devices see successfully uploaded records. Do not clear browser storage while uploads are pending.
4. Choose **Continue with GM** to open the saved campaign or create one from the archive. Review the original scene and proposed memories. Enter verified numeric values before using Local GM. The archive is separate from the 100 active campaign slots. No retroactive XP or duplicate turns.

The optional Companion 1.4 opens the batch tool in ATLAS. Unpack ATLAS-Companion.zip and load its folder using Chromium’s extensions page. Reload the extension after updating its files. The browser studio works without installing the extension. This release replaces automatic page scrolling with import of permitted exports. Never upload private exports to a source repository. OOC links alone do not supply history. The importer does not make background requests to OOC, use login cookies or buy credits.

## Reader and audience

Shelf contains original demos and a private preview of the selected timeline’s Play + Publish cards. It never includes private scenes, drafts, player transcripts, unapproved cards or GM-only material. The audience lock applies to one ATLAS campaign across branches. Setting a title to general disables mature theme options. An 18+ label does not enable intimacy. Current ages of 21 or older, adult presentation and ongoing free consent remain required for non-graphic intimacy. No automatic classification or publication. Set and check the permanent rating in OOC independently.

Open Audience tests in OOC continuity, Settings or Test Lab. The local 10,000-case exercise checks viewer age, participant ages, consent and eligibility. Keyword counts cover only imported player messages. Counts overlap and do not infer age or consent. The account ledger tracks self-reported test costs up to 5,000 per audience and cannot spend or reserve OOC credits.

## Operator

Apply server/continuity.sql to the member DB. Keep APP_WRAP_KEY and SAVE_KEY unchanged. Bundle server/worker.mjs for the browser platform with esbuild, format esm. The Worker enhances the studio313 shell at runtime. Keep all source exports and provider credentials out of git.

Google web callback is https://atlas-crossroads.diperegames.workers.dev/google/callback. Use the one-time encrypted owner registration form or Worker secrets GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Google subject binding requires a current GitHub member session.

## ATLAS 3.16 · GM limits and receipt checks

[Published OOC content rules](https://help.ooc.ai/content-creation-policy) · [ATLAS settings](https://atlas-crossroads.diperegames.workers.dev/play#settings)

General and unrated campaigns use low-intensity GM instructions. A locked adult rating enables separate opt-ins. The default packet keeps intimacy off. An eligible participant can use **Copy GM packet for this scene** after checking both ages, adult presentation, consent, capacity, freedom to refuse and lack of coercion. Subsequent packets return to the default. ATLAS keeps the original messages intact. Review the entire packet before sending it to anyone.

Review the text, cover, scenes and endings before story export. New 18+ public story links are blocked because the public reader does not verify age. Existing links remain unchanged. Review or revoke old links from the story link manager. These checks cannot certify OOC compliance or substitute for OOC’s own verification.

The paid-test calculator records a user-reported balance difference in one audience ledger. It does not access OOC. Enter a single test interval without purchases, promotional credits or other play. Do not also count that test in the manual cumulative totals. Budget limits are local accounting controls and cannot prevent spending inside OOC. The synthetic test matrix measures ATLAS behavior only.

## GM response style

In Settings, expand GM limits to change the current timeline. Auto uses the median character count of original OOC replies after at least five answered actions. It groups consecutive GM blocks for one action. Up to 850 characters selects short dialogue, 1,600 or more selects a developed scene, and other cases use standard pacing. These are ATLAS defaults. They do not establish OOC moderation limits. Pacing has no effect on ratings, age checks, consent or credit balances.

## Manual reply log in Opera

1. Extract ATLAS-Companion.zip. In Opera Extensions, enable developer mode and load the extracted folder, or replace your unpacked copy and reload it. Confirm version 1.4.0 and allow the context menu.
2. In your imported OOC episode or character chat, open ATLAS Settings and wait for Manual OOC tests. Use the extension popup to pair this timeline. Leave Settings open. Pairing lasts one hour.
3. Check the OOC profile yourself. Record the balance before one action. Select the response on that same episode or chat, then right-click and choose Send reply to ATLAS for review. An exclamation badge means check your pairing, matching URL and empty reply field. Pasting directly into the log also works.
4. Check the text and title rating. Choose the outcome, enter both balances and confirm. Save once. A free turn has equal balances. The first receipt sets this log’s rating. No rating is inferred from dialogue. The extension cannot authenticate an OOC profile or stop OOC charges.
5. The encrypted log shows the latest 25 examples per timeline. Account totals include prior manually entered costs. Do not re-enter them. The review suggests General limits for a General source or two or more refusals or redirects in that window. Five answered replies enable a length-based pacing suggestion. Apply explicitly in this timeline. A General override disables mature themes, oppression and intimacy in the GM packet. Remove the override in GM limits to return to existing settings. No permissions are automatically granted.

The log stores private examples separately from story history. Responses never become GM commands. Before self-hosting this version, apply the additive server/continuity.sql schema.
