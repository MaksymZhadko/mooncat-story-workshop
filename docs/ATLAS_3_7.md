# ATLAS Studio 3.7 · World studio

[Member studio](https://atlas-crossroads.diperegames.workers.dev/play#world) · [Public playtest](https://maksymzhadko.github.io/mooncat-story-workshop/atlas/#world) · [Skill and GM guide](ATLAS_3_6.md)

## Build a story

1. In **World studio → Story builder**, choose an original world or one of 18 playable templates. Select **Load story** to replace this draft. The **World** page in Test Lab also opens the current template.
2. Enter a title, genre, region, starting location, faction and conflict. Add history, tone, a book reference and an optional first-person opening.
3. Describe the protagonist’s appearance, goals and voice. Each template proposes nine attributes using its hero’s ability modifiers. Change them freely. The physical, mental and spiritual averages suggest HP and EU ceilings. Only the starting values you enter become balances.
4. Set the calendar and starting resources. Blank means unknown. Zero means empty. A new faction begins neutral with 50 stock, 500 gold and income of 5 per day.
5. Include or skip a founding myth. Review both accounts of creation, the deity, holy place, keepers, customs, taboos, afterlife and a mystery. Divine intervention still needs evidence.
6. Review the setup and choose **Create new campaign**. This starts a fresh Main timeline, with the hero, optional myth and opening scene. To continue actual Test Lab progress use the existing save transfer.

Use **Save to codex** for world records. A codex entry is a snapshot. Editing it leaves the live protagonist, combat stats and inventory alone. Reopen a card to revise it or save a separate version. The GM packet includes the current timeline’s codex. Only share it with a trusted recipient.

## Energy laboratory

**Sandbox pools** displays Qi, Mana, Divine, Spirit, Ambient, Demonic, Psychic, Bloodline and Arcane. Choose the practice example, a copy of an active campaign, a demo or a member reference. References open without invented balances. The member library includes 200 reference titles across 20 genres, 253 power concepts and 578 links. A concept can describe a mechanism, tradition or power source without defining an energy unit.

Each pool can have its own native label and rate. Changing the label preserves the input numbers and clears the rate. **EU** always uses 1. Other rates are your world rules. A blank rate blocks conversion. Set capacity, opening, reserve and recovery in native units and the requested amount in EU.

With 60 motes, a cap of 70, recovery of 20, a reserve of 15 and a rate of 2.5 EU per mote, 55 motes are free. That gives 137.5 EU. A 20 EU request costs 8 motes, leaving 117.5 EU in the preview.

**Use request in builder** opens a fresh single-source build. Combine Qi, Mana and one additional source per construction. Queue multiple constructions to budget multiple sources and shared vessels. A skill pays when cast. Keep previewing separate from committing a queue, which also spends resources.

**Save sandbox preset** stores the nine balances on the selected timeline under the chosen scenario. Saving again replaces that preset. On an approved member account, committed records and presets use the same encrypted sync as campaign saves. On public Pages, saves stay in that browser. Unsaved previews are temporary. Export JSON for a readable reference. Use campaign checkpoints for restoration.

## Rules and effects

| Worksheet | What the simulation calculates | Campaign connection |
| --- | --- | --- |
| Actor statistics | Body, mind, soul, balance, HP, physical check and potential | Suggested starting HP and optional dice modifier |
| Beast companions | Trust, agreement, resonance, cooperation, food, evolution | Codex record of the relationship |
| Monster encounters | Health, attack, armor, rounds, threat, victory XP | Use current GM stats and confirm an encounter. Victory grants XP |
| Dice checks | Passing odds, higher or lower die, total, threshold | Roll or enter witnessed results, then log a new check |
| Herb gathering | Regrowth, capacity, legal harvest, yield, value and recovery | Register a reviewed harvest as material or healing gear |
| Afflictions | Stacked protection, severity, duration and relief eligibility | Apply poison, disease, curse or injury. Disease lowers attack by one |
| Devices and relics | Wear, power, charge, transfer loss and usable charges | Register the item with its calculated power. Charge estimates stay in the sandbox |
| Realm progression | Readiness, stability, flow, trial odds and prerequisites | Record candidates. The GM determines a breakthrough |
| Myth and worship | Reach, conflict and evidence of intervention | Save multiple traditions and competing accounts |
| Native energy units | Capacity, reserves, exchange and remaining EU | Check the queue and send a request to the builder |

Open **See formulas** or the linked **Worksheet** to inspect the calculations. In the member edition, ten Studio sheets with 54 calculated cells supplement the original 65 sheets with 1,391 formulas. The combined matrix contains 75 sheets and 1,445 formulas. **Export matrix** includes Studio sheets. The original source download is preserved separately. What-if edits in the matrix stay in that preview. **Campaign data** includes codex and sandbox tables when populated.

## Story references

The original traditions and mechanics draw on themes of martial inheritance in [Return of the Blossoming Blade](https://us.webtoons.com/en/action/return-of-the-blossoming-blade/list?title_no=2849), memory across generations in [Frieren](https://www.viz.com/frieren-beyond-journeys-end), companion relationships in [The Weakest Tamer](https://www.crunchyroll.com/series/GQWH0M1XK/the-weakest-tamer-began-a-journey-to-pick-up-trash) and check mechanics in the [D&D Basic Rules](https://www.dndbeyond.com/sources/dnd/basic-rules-2014/using-ability-scores). ATLAS supplies its own settings, characters and numerical models.

## Release verification

Run `npm test` and `npm run check`. Chrome exercises the 390 and 1440 pixel layouts and separate member profiles. The private verification command is `node tools/verify-member.cjs MATRIX_JSON LIBRARY_JSON`. Keep both author files and the generated member bundle out of the public repository.
