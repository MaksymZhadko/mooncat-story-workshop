# ATLAS Studio 3.8 · World turns

[Member campaign library](https://atlas-crossroads.diperegames.workers.dev/play#library) · [Public studio](https://maksymzhadko.github.io/mooncat-story-workshop/atlas/#world) · [Original World studio guide](ATLAS_3_7.md)

## First run

1. Choose **My campaigns → World library** on the campaign you want to play. Check the timeline name above the records. Start the local GM if the campaign does not yet have a game clock.
2. Select a story or original examples, then choose **Add missing cards**. A saved card participates in the next turn. You can also build one at a time in World studio. Guided demo campaigns include a collection by default. Clear the checkbox at review to start without the six additional records.
3. Gather a herb, register a device, tend a companion, apply a condition, meditate or start an encounter. Each button displays a confirmation before the GM commits the action. Opening the library alone cannot create inventory or enemies.
4. Use the GM controls or cast a learned skill. The next successful turn updates the linked records. In **World studio → Turn analysis**, filter by record and expand its inputs and results. **Live matrix** opens the saved state, calculations and ledger under **Rules matrix → Campaign data**.
5. Use **Export checkpoint** to back up the whole campaign. **Export turn rules** gives you the reference sheets. The separate **Export campaign matrix** contains your private data and cannot restore a game.

## How a turn works

The GM resolves movement, inventory, skill payments, XP, opponent responses, elapsed minutes and existing conditions first. The world then uses that outcome, including exact damage, before saving one revision. If validation or storage fails, the application rolls back the change. Rejected actions, cooldowns, drafts, free-form chat and viewing sheets do not advance the clock. Free-form narration is reviewed separately. A zero-minute GM action checks the records without inventing elapsed time.

| System | Update | Player or GM decision |
| --- | --- | --- |
| Actors | Protagonist HP, stamina, XP and physical check modifier follow the GM. Low stamina reduces physical checks. | Choose the actor on the Dice tab. Other actors retain their own stats. |
| Beasts | Care changes trust. Willing companions grow on travel and combat. At midnight they need daily rations rounded up for size. Shortfalls reduce trust and condition. | Check willingness and access, assign a food item using **Care for companion** and supply an evolution catalyst. If multiple companions share supplies, older cards feed first. Evolution stays a proposal. |
| Monsters | Actual HP, counterattack damage and estimated hits update in battle. A withdrawal preserves HP. The GM awards victory XP once. | Start or resume a linked encounter. For a different creature use a new card. |
| Herbs | Gathering takes ten minutes, reduces the current patch and adds whole usable items. Each midnight adds regrowth up to capacity. The linked inventory reflects feeding, trade and use. | Set the collection size. The GM cannot spend future growth. Inventory healing needs a separate use. |
| Poisons and other conditions | Remaining minutes, cleansing and expiry follow the GM. Poison costs 2 HP per whole game-hour boundary through expiry. A short exposure can end before the first tick. | Apply the fictional condition. Only one active effect of a given type can run. A prepared card does no damage. |
| Devices | Equipped weapons trigger on strikes, armor on counters, accessories on rest. Activation spends stored EU and one wear point. Empty or broken gear disengages. | Register and equip a device, spend a charge manually, or pay gold to restore it. One registered item stack shares its charge meter. |
| Realms | Earn up to 20 progress from XP per action, plus 10 for training, 2 for a cast or 5 for meditation. Rest and meditation stabilize the core. Damage and casting cause strain. | Full readiness, stability, access, a confirmed trial and a gain are required to advance. Only the named next stage can unlock. To continue, set that stage as current and review the next target and trial. |
| Mythology | Local visits, rites and midnights away change memory, reach and tension. | Observe rites at the named site. Belief never grants power automatically. |
| Dice | A recorded check keeps its margin and result as turns pass. | Roll or enter witnessed values. No automatic reroll. |

## Reading the matrix

The member edition includes 86 reference sheets and 1,498 formula cells. Eleven new sheets contain 53 turn calculations and a guide to update order. The public edition includes the same turn rules alongside its starter matrix. A reference sheet uses example values. For an actual campaign, open **Turn calculations** to find the record ID, formula address, inputs and result. Matrix scenarios are temporary and independent from the live rules.

The library stores per-card state on a timeline. Linked items use item IDs, and each world action cites its card. Existing Studio v3 backups load without a migration request. Older cards begin tracking on their next GM turn. Previously unlinked items or encounters are never matched by a guessed name. Clone a timeline to test a different outcome. Signed-in saves use the existing account-scoped cloud sync. Public saves stay in the same browser.

## Testing

Run `npm test` and `npm run check`. Chrome runs desktop, mobile, account separation and offline recovery tests. With the private author files, run `node tools/verify-member.cjs MATRIX_JSON LIBRARY_JSON` to check the merged formula results, links, guided stories and simulated turns. The release does not require a new database table or changes to identity or encryption keys.
