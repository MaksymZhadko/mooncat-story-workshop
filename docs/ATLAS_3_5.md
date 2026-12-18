# ATLAS Studio 3.5 · Rules tools

[Energy laboratory](https://atlas-crossroads.diperegames.workers.dev/play#energy) · [Skills, talents & triggers](https://atlas-crossroads.diperegames.workers.dev/play#progression) · [Rules matrix](https://atlas-crossroads.diperegames.workers.dev/play#rules)

Sign in to the approved member edition to use the full workbook. The [public Studio](https://maksymzhadko.github.io/mooncat-story-workshop/atlas/#rules) has the same calculators, a nine-sheet starter and local JSON import. Member campaign saves still follow the [3.4 account and sync model](ATLAS_3_4.md).

## Build a technique

Use an example or type your own form, element, method, vessel and destination. Enter Qi and Mana plus one optional source from Divine, Spirit, Ambient, Demonic, Psychic, Bloodline and Arcane. An aura uses energy from these pools. It has no separate supply.

The six retention factors run from 0 to 1. A single source skips mixing. None skips elemental retention. To estimate that retention, enter affinity, mastery and environment, then apply their product. An aura needs a positive upkeep and a whole number of ticks. Trace the losses and split the post-upkeep budget among up to ten disciplines.

Try **Workbook aura**. It requests 30 Qi and 20 Mana. Control, form, method, mix and delivery retain 27.702 EU. Three ticks at 2 EU leave 21.702 EU for effects. A 22 EU split exceeds the budget and blocks the build.

**Queue & pools** checks all builds together. Reusing a vessel name shares its capacity. Sandbox pool recovery is capped before prior reservations are deducted. Campaign costs use the recorded available balances on the selected timeline. Record those balances with evidence first. Review the world and actor access, required techniques, prerequisites and any source mixing. A confirmation spends the entire batch and writes a ledger entry. The GM determines the outcome. The ledger can load an old build as a fresh proposal.

## Review growth

- **Trigger check** covers 15 families and 20 professions. Enter an event and its source. The checklist tests evidence count, access, prerequisites, cooldown, review and duplicate records. Eligible proposals go to Goals. They grant no automatic mastery.
- **Skill book** shares the local GM timeline. Learn, train, switch and activate skills. Starting a local GM requires confirmed starting values. Activation during combat may draw a counterattack.
- **Practice** estimates mastery, output, cooldown and maintenance. It leaves the timeline unchanged.
- **XP awards** multiply base XP by challenge, contribution and novelty. The reviewed award rounds down once to whole XP. Each event counts once per track on its timeline. Character XP affects the local GM level. Skill XP feeds that skill’s practice ledger. The separate growth curve is a workbook preview.
- **Records** collects evidence, awards, training and transformation history.

## Explore a rule

Search all worksheets or just the selected one. The reader summarizes rules and the table preserves row numbers, column letters and headers. Filter repeated fields such as category or status. Use **Formula rows** to restrict matches and **Show formulas** to see the expressions. Open a row to see every field. Formula Index entries link to their source rows.

Choose **Try inputs**, change values and apply a temporary scenario. Changes propagate across supported linked formulas. Review edited rows, export the scenario as JSON or reset all edits. Searches and filters use the original snapshot. Export results saves the current matches with their values and cell addresses. Original headers are available through **Sheet info** or table view.

The calculator supports the operators and 19 functions used by the supplied ATLAS matrix. It does not run macros or fetch external data. Unsupported calculations display as unavailable. Imported files should use Studio matrix JSON. The full reference contains 65 sheets, 834 coverage records, 253 power concepts, 200 world references and 1,391 formula cells. Historical counts inside the archived Overview sheet predate the final citation sheet.

Calculator drafts, queued builds and temporary worksheet scenarios stay in the tab. Export any scenario you want to keep. Confirmed ledger entries, recorded candidates, learned skills, XP awards and balances use normal campaign storage. No existing save requires conversion.

## Deployment

Build the member bundle with tools/build-member.cjs and private inputs outside the public repository. Store the checked payload as studio35. Preserve studio34 for rollback, the existing matrix, both D1 bindings and both secrets. Deploy the Worker and matching core modules together. Run npm test and npm run check with Node 22.13 or later and Chrome.
