# ATLAS Studio 3.6 · GM skill turns

[My campaigns](https://atlas-crossroads.diperegames.workers.dev/play#library) · [Live rules](https://atlas-crossroads.diperegames.workers.dev/play#rules) · [Skills](https://atlas-crossroads.diperegames.workers.dev/play#progression) · [Energy laboratory](https://atlas-crossroads.diperegames.workers.dev/play#energy)

## Play a turn

1. Sign in with your approved GitHub account, open a campaign and select a timeline. A new campaign needs its initial Local GM values. For an example, pick a book in Test Lab and choose **Copy to Studio**.
2. In **Skills, talents & triggers → Skill book**, select a learned active skill. Use **Edit skill** to name it, choose a source and set trigger, cost, cooldown and XP rules. Confirm access once. An older skill with no assigned source retains its original stamina-only cost.
3. Record any established balances under **Rules matrix → Live GM**. Use **Calculation** for a preview and **Use** for a turn. The same controls appear in combat, the skill book and **Energy laboratory → Skill costs**.
4. In Story room choose **Use a skill** or send `/cast River ward` as a player attempt, replacing River ward with the exact name. The command executes immediately. Sending `/cast` by itself opens the picker. Ordinary text, pasted GM drafts and OOC notes never spend EU.
5. Check the event and skill receipts in the energy ledger, progression records or Live GM. Wait for **Synced** before moving to a second device. [Account and offline behavior](ATLAS_3_4.md) still applies.

## How the action resolves

A cast needs a conscious actor, an active learned skill, 8 stamina, the appropriate target, a clear cooldown and enough of each named pool. A skill on cooldown cannot be reset by renaming it or editing its cost. Attacks and counters still use the campaign's combat rules. Guard and healing use their existing durations and limits. Passive benefits apply through GM stats. No activation charge or XP is generated for a passive.

The per-effect starting values below are adjustable ATLAS house rules. The source workbook supplies the gates and formulas. It does not assign canon costs to each technique in every book.

| Skill | Rank 1 EU | Cooldown in game minutes | Base use XP |
| --- | ---: | ---: | ---: |
| Strike | 6 | 3 | 5 |
| Ward | 5 | 3 | 4 |
| Fury | 8 | 4 | 6 |
| Remedy | 7 | 3 | 5 |

- Single-source skills default to one extra EU per rank after the first. Physical techniques draw zero EU. New demos use the larger starting pool. Five have no energy pool and start with physical techniques. Depleted sources never switch automatically. Record only established recovery.
- To bind a mixed technique, build it in **Energy laboratory → Builder**. Select **Link build to skill**, confirm the sources, mixing and prerequisites, then save. This replaces the cost with the exact construction at every rank. Qi, Mana and one optional source share a vessel. Losses, aura upkeep and effect allocations come out of that input. Use **Open build** to revise it and relink. Committing a separate queue is a separate expenditure.
- The GM advances one minute after a use. A three-minute cooldown from minute 500 ends at 503, leaving two minutes after the turn. The GM uses simulated time, including waits and combat.
- XP equals base × challenge × contribution × novelty, rounded down. Initial novelty is 1. Each earlier use of this skill on the same game day reduces it by 0.1 of the initial value by default, down to zero. The next day resets that count. Both character and skill receive the resulting XP once on their own tracks. Victory adds a separate character-only bonus. The evidence event cannot be used twice. The character still levels every 100 lifetime XP. Training controls rank.
- Each resolved use adds one piece of evidence for the configured skill ID and trigger family. The default is a technique discovery after three qualifying uses. At threshold, the GM writes one proposed candidate to Goals for review. Changing the name retains evidence and the old records. A proposal grants no new ability.
- The member calculation uses a fresh copy of the workbook inputs scoped to the current campaign, timeline, scene, actor and event. It replaces sample entries, checks the pool, build, effect, skill, trigger and XP cells and stops on disagreement. **Calculation** and the saved receipt show the cells. Temporary worksheet experiments and locally imported reference files have no authority over a cast.
- A successful turn saves balances, cooldown, combat, event, XP, GM message and memories in one validated campaign update. Stale controls and failed actions make no change. A signed-in browser syncs the campaign to its own account. Devices with concurrent conflicting versions keep separate copies.

## Matrix and names

**Worksheets** keeps the original 65-sheet member workbook and its 1,391 formulas. **Live GM** applies saved rules on one timeline. **Campaign data** fills nine read-only tables with the character and timeline, balances, linked builds, effect splits, learned skills, triggers, XP settings, XP awards and cast history. A dash represents data that is unknown or inapplicable. Ledger views include up to 9,999 entries each. Exported matrix JSON is readable, private and intended for analysis. Use a campaign checkpoint for recovery.

**Books & genres** includes all 18 playable demos. The full member catalog also includes 12 genre profiles and 200 reference titles across 20 source genres with 578 links to 253 concepts. **Use as reference** adds the selected label to your campaign after review. References never confer abilities, convert currency or merge timelines. Typed genres work as well. The public site has the 18 demos, a nine-sheet starter and local campaign storage.

Use **Edit names** in Story room or My campaigns to change the campaign, character, current timeline, genre or book label. Campaign-wide edits appear on its branches. Only the selected timeline's label changes. Skill edits affect its timeline. Saved IDs, previous narration, other users and GitHub account names stay unchanged.

## Release checks

Run `npm test` and `npm run check` with Node 22.13 or later and Chrome. A private build also supports `node tools/verify-member.cjs RULES_JSON STORY_LIBRARY_JSON` before bundling. Keep both input files outside the repository. Store the compressed output of `tools/build-member.cjs` under `studio36` in the release database. Keep the previous bundle available for rollback. Deploy the Worker with the matching save, engine and core modules, existing D1 bindings and secrets. No campaign database migration is required.
