# ATLAS 3.20 · Scene cast

[Open Scene cast](https://atlas-crossroads.diperegames.workers.dev/play#ensemble) with a signed-in account. Choose an existing campaign under My campaigns or create a separate Astraing campaign. Select a scene and choose Use scene once. Each tap on an expression then changes the portrait, updates the GM directions and saves automatically to this timeline. Let the status reach Synced before moving to another device.

## Running a scene

The cast browser covers 103 principal actors and 56 scenes. Find a principal actor opens their first scene unless they are already present. A scene remembers its own lead actor and a mood for every participant. Choosing another actor makes them the lead. Reset restores that actor’s opening emotion. Pause cast cues keeps the stored choices and suspends new GM reactions. A timeline fork starts with a separate copy.

The GM packet includes the current scene, voice, facial art, applied direction and one-check values for each participant. The local GM records the lead’s reaction on resolved turns. Social, envoy and faction turns use Speech. Attack, brace, cast, encounter and flee turns use Focus. Other story turns preserve the modifier. NPC reactions use d20 plus the adjusted attribute against 10. Success directs a clear response and a miss adds hesitation. The roll leaves the player’s actions, XP and health alone.

Fear and conflict use sensitivity equal to ten minus courage. Other emotions use empathy. The matrix adds floor((tension + sensitivity − composure) / 6) to intensity and clamps the result to 1–3. A value above one enables the modifier for a single relevant check. Focus and Speech stay between 0 and 10. The portrait and direction remain after the modifier expires.

## Public and private data

The [Astraing library](https://astraing-moon-archive.catela.chatgpt.site/) holds the public art and [expression index](https://astraing-moon-archive.catela.chatgpt.site/expressions.json). Its rehearsal slots last within the current tab. Open in ATLAS transfers catalogue IDs through the link fragment for review. Sign in before opening the link. A link alone never writes a save. The signed-in studio loads static artwork with no referring page and never sends the public shelf a campaign title, account ID or save.

The optional branch field astraing contains version 1, the active scene ID and per-scene actor choices. The existing account-scoped encrypted sync, device cache and conflict rules apply. An older campaign has no such field until a scene is connected. There is no new database table or account pairing. External GMs can receive the copied packet. They do not write back to the save automatically.

## Verification

Run the Node tests in tests/scene-cast.test.cjs and tests/emotion-sync.test.cjs alongside the package and continuity suites. They use synthetic campaigns and an in-memory database. They verify the actual GM packet wrapper, temporary modifiers, invalid inputs, save isolation, identity checks, stale revisions and rollback.
