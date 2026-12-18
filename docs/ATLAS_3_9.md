# ATLAS Studio 3.9 · Automatic world cards

[My campaigns](https://atlas-crossroads.diperegames.workers.dev/play#library) · [World studio](https://atlas-crossroads.diperegames.workers.dev/play#world) · [Energy laboratory](https://atlas-crossroads.diperegames.workers.dev/play#energy) · [Rules matrix](https://atlas-crossroads.diperegames.workers.dev/play#rules) · [Public preview](https://maksymzhadko.github.io/mooncat-story-workshop/atlas/#world)

## Open a campaign

1. Sign in to the member studio. Let **My campaigns** reach **Synced** before switching devices. For a browser-only story, open the public preview in its original browser.
2. Select **World library** on a campaign. The eight coverage buttons take you straight to the appropriate card. Each timeline checks for an actor, myth, beast, monster, herb, affliction, device and realm. The Dice tab suggests a check and waits for a roll.
3. Open a card, review its inputs and save edits. Choose **Local GM & turns** to confirm starting values if this campaign has no clock. A successful turn updates linked cards. **Turn analysis** shows inputs and outcomes. The [3.8 guide](ATLAS_3_8.md) covers the turn rules.
4. For additional designs, choose **Browse all categories**. Use the category, setting and search controls to find a preset. **Open in editor** creates a draft. Save it when you are ready. Existing cards can be edited with **Saved on this timeline**.

## How matching works

An explicit story or book reference takes priority. A recognized campaign title or the recorded origin of a demo can identify an older story when the reference is blank. The 18 playable stories use their authored settings. The 200 member book titles use their indexed genres and linked ideas, with a distinct variant for each reference. Story and book codes are separate. No power or item carries over from a reference.

A custom title or unindexed book uses a repeatable variant of the selected genre. Unrecognized genres use a fantasy starting point. The public preview includes the 18 playable stories and the original preset library. The full book index belongs to the signed-in edition. These are original game templates. They do not establish events, character history, ancestry, relationships or official book lore.

New campaigns, Test Lab copies, imported checkpoints and older saves all get the same coverage check. The check runs on this account's browser as each workspace loads and syncs. It covers sibling timelines independently. Reopening the same save does not create copies. Existing records satisfy their category even after renaming. A change to the book or genre can refresh unused automatic templates. Once you edit a card or take a GM turn, its saved data takes priority. The optional story collection control lets you deliberately add more named records.

Automatic setup does not alter HP, XP, balances, inventory, clocks, encounters, rolls, notes or past events. It never joins saves by title or reads another account. A clean cache upgrade yields to a newer remote revision. Genuine competing edits retain the existing conflict-copy behavior. The limit is 500 saved cards per timeline and 8 MiB per member campaign. When storage is full, preserve the existing records and export a backup.

## Reference library

The 2,880 searchable presets combine 24 original settings with ten variants. Each of the 12 categories includes 240 entries. Each entry has an ID and editable parameters. Variants change factors such as regrowth, difficulty, risk, capacity, anatomy and upkeep. The shared reference list has no campaign data. Only selected or matched records enter a campaign.

| Category | Where it opens |
| --- | --- |
| Actors, beasts, monsters, herbs, poisons and curses, devices, realms, mythology | The corresponding World studio editor |
| Dice checks | An unrolled attempt in Dice |
| Species and vessels | Energy laboratory → Species & vessels |
| Energy units | The selected pool under Sandbox pools |

## Test a vessel

Open **Energy laboratory → Species & vessels**. Choose both presets or edit the names and factors. Fractions run from 0 to 1. Species and vessel choices are game design inputs. They never silently rewrite a character.

- The species limit multiplies channels, EU per channel, frame, affinity, adaptation and the fraction remaining after strain.
- The vessel limit multiplies capacity, integrity and compatibility.
- The safe ceiling is the lower limit. Occupied space and the safety reserve reduce the available capacity.
- Combined load includes the proposed request. The preview warns at 90% and blocks overload. A zero ceiling is unavailable.
- The default test has 180 EU of species capacity and 150 EU of vessel capacity. With 10 occupied, 10 reserved and 100 requested, the load is 120 / 150, or 80%. Another 30 EU fits.

**Save species & vessel** saves one calculator setup per timeline. **Apply limit to current build** retains the current energy mix. **Use request in builder** starts with one source. The builder and linked skill validate the exact capacity and total request again. Multiple queued uses of a vessel share a limit. Approving a build stores a snapshot. Changes to a sandbox preset do not retroactively alter a learned skill. Link it again to change its approved limit. Only the GM or a confirmed queue spend debits actual pools.

## Matrix and checks

The full edition includes 89 worksheets and 1,514 formulas. Search for **Species limits**, **Vessel load** or **Library index**. The index links to editable presets. Saved calculator values appear under **Rules matrix → Campaign data → Saved vessel load** once the GM is initialized. The Build Queue sheet includes the species, total load ratio and remaining space for bound builds. Worksheet scenarios are independent from confirmed skill rules.

Run `npm test` and `npm run check` with Node 22.13 or later. The browser tests require Chrome. With the two private inputs, run `node tools/verify-member.cjs RULES_JSON STORY_LIBRARY_JSON` to validate the calculations, simulate each indexed world and exercise the original story paths. Store the private member bundle under `studio39` and retain the prior release. No changes to account permissions, encryption keys or save tables are required.
