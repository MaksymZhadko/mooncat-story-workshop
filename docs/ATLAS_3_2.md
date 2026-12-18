# ATLAS Studio 3.2

Open [ATLAS Studio](https://maksymzhadko.github.io/mooncat-story-workshop/atlas/). Create a story or open a campaign and select **Local GM & turns**. Choose **Continuity** to review older records without starting a simulation.

## First session

1. Export a checkpoint from Story room. You can branch a timeline to test alternate rules.
2. Review the proposed HP, stamina, calendar, lifetime XP, gold and initial faction. Enter the location and evidence for your starting values. Confirmation enables the simulation on this branch. Existing Qi and Mana stay in the energy laboratory.
3. Register a weapon under Inventory, equip it, and configure an opponent under Combat. Attacks cost four stamina. Brace restores eight and blocks six extra damage. Withdraw ends combat. The local GM appends a first-person result and event on each successful action. Story room still handles free text through manual GM review. No model service, account or API key is involved.
4. Open World to trade or improve relations. Register goods at quantity zero if they are only for sale. Supply is a shared market capacity. Each midnight adjusts treasury and stock. Neutral factions become allied at +30 trust or hostile at −30. Weekly trust decays toward neutral, and insolvent factions lose trust daily. Prices depend on trust and supply. Time passes only through submitted actions. Custom calendars have equal-length months and 24-hour days.
5. Use Skills for earned abilities. Training grants 15 XP and one rank up to 10. At rank 2 and 30 total XP, switching mode costs 10 stamina and 15 minutes. Active actions cost eight stamina with a three-minute cooldown. Passive effects use rank, attack, armor, current health or rest. Combat victories award XP automatically. Enter a unique reference for each additional approved XP award. The separate skill evaluator and XP calculator remain previews.
6. Continuity searches the selected branch. Compare a Studio backup with identical campaign and branch IDs. The review is limited to memories. Same IDs with changed records and competing facts with the same source appear as conflicts. Import one record as disputed or proposed, skip it, or append a sourced correction to the local record. The live memory set omits superseded facts. Original messages remain available for audit. This cannot infer semantic contradictions, adjudicate a transcript or merge divergent resources.

## Persistence and scope

The v3 backup envelope now supports optional per-branch game state. A fork copies rules, active encounters and the award ledger. Existing records without a rules profile remain unchanged until setup. The deterministic resolver validates a cloned state, and the app writes the result with the event, message and branch revision. Insufficient resources, invalid submissions and stale revisions block the action. Local storage can fill up. Export a checkpoint after important play and before clearing browser data. There is no cloud synchronization. Earlier versions lack the new branch-copy logic, so use 3.2 for branching once enabled.

The patch center includes the public Studio 3.1 tools and six new release notes. It has its own JSON backup. Its workflow is independent of campaigns. Personal workbooks, archives and campaign data remain off the public repository.

Run npm test and npm run check. Chrome smoke tests use a fresh, temporary profile and a synthetic campaign. They skip when a working Chrome executable is unavailable. Set CHROME_BIN to select an installed browser.
