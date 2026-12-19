/* Fictional encounter design. Effect points and turns belong to the Wiki sandbox.
   World fields are editable starting values in each destination's own units. */
(function(root){
'use strict';
const card=(title,brief,use,tags,[power,resist,duration,stacks],world)=>
 [title,brief,use,tags,{power,resist,duration,stacks,world:{name:title,...world}}];

function body(title,brief,use,tags,ratings,build,stat,other){
 const [power,resist]=ratings;
 return card(title,brief,use,tags,ratings,{
  lineage:title,role:'Traveler',build,marks:brief,motive:use,
  [stat]:12+Math.floor(power/4),[other]:9+Math.floor(resist/5)
 });
}
function plant(title,brief,use,tags,ratings,habitat,appearance,season,heal=0){
 const [power,resist,duration,stacks]=ratings;
 return card(title,brief,use,tags,ratings,{
  habitat,appearance,lore:brief+' '+use,season,stock:6+duration,capacity:12+duration*2,
  renew:stacks,gather:4,quality:1-resist/100,value:power,heal
 });
}
function burden(type,title,brief,use,tags,ratings,tell,counter){
 const [power,resist,duration,stacks]=ratings;
 return card(title,brief,use,tags,ratings,{
  type,tell,counter,severity:Math.min(100,power*stacks),resist:resist/100,ward:0,
  recovery:0,worsen:0,duration:duration*10,identified:0,compatible:0
 });
}
const toxin=(...args)=>burden('Poison',...args);
const malady=(...args)=>burden('Disease',...args);
const hex=(...args)=>burden('Curse',...args);
function mend(title,brief,use,tags,ratings,flower,habitat){
 const [power,resist]=ratings;
 return plant(title,brief,use,tags,ratings,habitat,flower,'Local flowering season',
  Math.max(1,Math.round(power*(1-resist/100))));
}
function remedy(title,brief,use,tags,ratings,source,target){
 return plant(title,brief,use,tags,ratings,'A patch of '+source,'A seal bears the sign of '+target,'First clear moon');
}
function grace(title,brief,use,tags,ratings,deity,rite){
 const [power,resist]=ratings;
 return card(title,brief,use,tags,ratings,{
  deity,domain:title,origin:brief,rite,taboo:use,hook:use,
  dissent:'The keepers disagree on whether the rite predates the blessing.',
  faith:'Keepers of '+title,site:'Shrine of '+deity,afterlife:'The tradition leaves the afterlife unstated.',
  followers:Math.min(95,30+power),memory:100-resist,challenge:resist,witness:0,authority:0
 });
}
const data={
 constitution:[
  body('Iron Body','Conditioned skin disperses impacts across the whole frame.','Guard a narrow pass. A binding technique can still pin the joints.','murim martial defense armor',[22,25,3,1],'Dense and grounded','endurance','strength'),
  body('Jade Bone Frame','Spirit-tempered bones support weapons beyond ordinary weight limits.','Lift a siege bow, then spend an action finding stable footing.','wuxia cultivation strength archery',[24,30,2,1],'Tall with green knuckle ridges','strength','harmony'),
  body('Open Meridians','Wide channels accept several small Qi streams at once.','Maintain two light stances together. A heavy third flow risks overload.','murim qi circulation capacity',[12,20,4,2],'Fine silver channel lines','harmony','focus'),
  body('Sealed Meridians','Blocked channels store pressure behind a series of locks.','Break one lock for a burst. The same channel stays closed until rest.','wuxia training awakening seal',[35,45,1,1],'Ring marks around the wrists','will','endurance'),
  body('Dual Dantian','Two reservoirs keep incompatible energies apart.','Store frost and flame separately. Switching the active core costs a beat.','cultivation yin yang qi core',[15,20,3,2],'Two distinct pulses of light','focus','spirit'),
  body('Heavenly Yin Body','The body takes in lunar Qi when exposed to moonlight.','Train through the night. A roof cuts off replenishment.','cultivation ice moon yin',[18,25,6,1],'Cool silver glow','spirit','focus'),
  body('Solar Yang Body','Daylight feeds a reserve of radiant force.','Break a frost barrier before sunset. Spent heat leaves a visible trail.','cultivation sun fire yang',[20,15,4,1],'Warm gold aura','strength','spirit'),
  body('Five Element Root','A balanced spirit root can attune to five elemental schools.','Match the local terrain. Only one affinity can lead a cast.','xianxia affinity magic elements',[12,30,5,1],'Five colors around the pupils','harmony','intellect'),
  body('Sword Heart','A practiced sword sequence steadies attention under pressure.','Hold focus through a feint. Losing the rhythm ends the bonus.','murim sword duel focus',[19,10,3,1],'Upright with a still blade hand','focus','agility'),
  body('Dragon Bloodline','A dormant draconic trait produces scales during a surge.','Cross a furnace room. The scales make ordinary disguises fail.','fantasy ancestry fire resistance',[32,25,3,1],'Scales at the collar','endurance','spirit'),
  body('Spirit Sight','A second field of vision picks out invisible soul traces.','Follow a fading apparition. Crowded shrines flood the field with echoes.','supernatural ghosts perception',[16,20,5,1],'Iridescent eyes','perception','spirit'),
  body('Beast Kin Senses','Animal features sharpen tracking and direction finding.','Trail a missing scout. Loud festival drums interrupt fine detail.','fantasy tracking beastkin senses',[14,15,6,1],'Mobile ears and a long tail','perception','agility'),
  body('Moonbound Shifter','A second form emerges during a chosen lunar phase.','Use the faster shape to cross a ravine. Fitted armor stays behind.','werebeast transformation moon',[27,25,4,1],'Variable height and stance','agility','strength'),
  body('Troll Regeneration','A living reserve rebuilds lost vitality between exchanges.','Spend one stored ration charge for each recovery tick.','monster evolution sustain hunger',[8,20,6,1],'Heavy with a changing hide','endurance','will'),
  body('Hollow Vessel','An empty inner chamber dampens incoming magic.','Cross a spell trap. Friendly enchantments lose strength too.','dark fantasy null magic resistance',[30,15,2,1],'A dim outline through glass','will','harmony'),
  body('Undead Frame','An animating seal takes the place of ordinary stamina.','March through a blizzard while the seal holds. Sacred wards strain it.','necromancy undead survival',[16,20,8,1],'Rune-bound bones','will','spirit'),
  body('Living Construct','A crafted body draws motion from replaceable power cells.','Carry a heavy load. Reserve a cell for the return trip.','steampunk golem machine charge',[22,25,5,1],'Articulated metal plates','strength','endurance'),
  body('Mana Circuit Lattice','Runes along the limbs guide spells into prepared shapes.','Reduce waste on a familiar spell. Rewriting a circuit takes downtime.','academy mage retention runes',[14,10,5,2],'Branching luminous marks','intellect','focus'),
  body('Awakened Hunter','A gate mark heightens reflexes near dungeon thresholds.','Read the first attack at the entrance. The bonus fades outside the gate.','manhwa dungeon hunter system',[18,20,2,1],'A numbered iris ring','agility','perception'),
  body('Soul Anchor','A fixed spiritual mark resists forced changes of form.','Stand inside a distortion field. Voluntary shifting also takes longer.','rebirth possession soul defense',[28,25,3,1],'An unchanging shadow','will','spirit'),
  body('Deepwater Adaptation','A second breath gauge unlocks submerged movement.','Search the flooded vault. Dry zones slowly empty the extra gauge.','survival aquatic exploration',[18,20,8,1],'Finlike crests','endurance','perception'),
  body('Crystal Symbiosis','A crystal companion converts spare mana into a shell.','Bank unused EU between fights. A shattered shell must regrow.','fantasy symbiote mana barrier',[10,20,4,3],'Quartz plates on the forearms','harmony','endurance'),
  body('Neural Interface','An implanted link maps digital signals onto reflexes.','Pilot a drone by sight. Signal noise reduces precision.','cyberpunk implants hacking pilot',[21,30,4,1],'Glass ports near the temples','intellect','agility'),
  body('Low Gravity Adaptation','Long limbs favor movement in orbital habitats.','Leap between docking arms. Heavy gravity raises the stamina cost.','science fiction space movement',[15,25,5,1],'Long-limbed and light','agility','endurance')
 ],
 herb:[
  plant('Moon Dew Lily','A lunar flower stores a single pulse of healing light.','Save a bloom for the wounded escort or trade it before dawn.','fantasy healing moon rare',[12,10,1,1],'Tidal pools','Pearl petals reflect two moons','High tide',11),
  plant('Dragon Vein Root','A branching root traces underground Qi currents.','Locate a hidden training ground. Uprooting the marker obscures the route.','murim qi ley lines cultivation',[18,20,4,1],'Mountain faults','Tiny gold veins glow underground','Spring thaw'),
  plant('Phoenix Bloom','A fire flower returns once after a magical blaze.','Mark a recovery point. The second bloom consumes the patch.','rebirth fire revival rare',[36,30,1,1],'Cinder terraces','A crimson bud unfolds from a black shell','Ashfall',24),
  plant('Frost Lotus','A cold flower stabilizes volatile elemental charges.','Preserve a captured fire mote for the crossing. A hot room melts the petals.','xianxia ice alchemy seal',[14,20,5,1],'Frozen shrine pools','Clear petals chime in wind','Deep winter'),
  plant('Spirit Ginseng','A wandering spirit root remembers old footpaths.','Ask for a route through a ruined sect. Its oldest directions may be obsolete.','murim spirit relic guidance',[20,15,3,1],'Abandoned courtyards','A small root leaves silver footprints','First mist'),
  plant('Cloudstep Reed','Hollow stalks store a gust that softens one landing.','Drop from a balcony. A second fall needs a fresh charge.','wuxia movement wind fall',[25,10,1,1],'Floating islands','Seed heads point down','Wind season'),
  plant('Star Moss','A living star map slowly turns to match the sky.','Navigate a cave when the moon is hidden. Moving the mat resets its bearing.','survival navigation dungeon',[9,10,8,1],'Cavern ceilings','Blue dots trace constellations','Long night'),
  plant('Lantern Cap','A luminous fungus lights passages without ordinary flame.','Explore silent crypts. Patrols can see its glow around corners.','dungeon light mushroom stealth',[11,15,7,1],'Vault stairs','Amber rings pulse in sequence','Rainfall'),
  plant('Echo Fern','A curled frond records one nearby sound.','Recover the knock at a sealed door. A louder sound overwrites it.','mystery sound puzzle memory',[16,30,2,1],'Bell towers','Coiled leaves twitch at speech','Quiet moon'),
  plant('Ghost Orchid','A spectral flower reveals the edges of invisible objects.','Outline a hidden bridge. The outline gives no clue about its strength.','ghost illusion reveal investigation',[18,15,3,1],'Forgotten graves','A translucent stem casts a solid shadow','Spirit festival'),
  plant('Bloodleaf','A red leaf brightens as party HP drops.','Spot a hidden ally in danger. Decoy life signatures also trigger it.','rpg healer sensing party',[8,20,4,2],'Battlefield gardens','Scarlet veins move like clock hands','Red moon',5),
  plant('Dawn Bell','A tiny bell flower rings at the end of magical sleep.','Time a quiet retreat before the guards stir. The bell also alerts familiars.','dream sleep alarm stealth',[15,25,2,1],'Watch gardens','Golden cups face east','Sunrise'),
  plant('Silver Thread Vine','A metallic creeper binds loose fragments of a spell.','Repair a cracked ward for one passage. A second impact frays the vine.','crafting enchantment ward binding',[12,20,3,2],'Old city walls','Silver tendrils knot into stars','Autumn'),
  plant('Skywell Fruit','A floating fruit holds a reserve of travel water points.','Stretch supplies through a dry sector. Heavy packs crush the fruit.','survival desert thirst supplies',[16,10,2,1],'Desert arches','Blue globes hover over sand','Storm season'),
  plant('Sun Ember Grass','Radiant blades retain daytime warmth.','Protect a camp from cold penalties. Each hour consumes a glow charge.','survival temperature cold camp',[9,20,6,1],'South slopes','Copper blades stand upright at dusk','Clear summer'),
  plant('Ironbark Sapling','A woody shoot produces plates for temporary shields.','Patch a damaged guard. Each added layer slows climbing.','crafting armor defense wood',[10,10,3,2],'Stone groves','Square plates form around pale buds','Dry fall'),
  plant('Dream Poppy','A dream flower holds the last image from a sleeping shrine.','Compare two visions for a clue. The image has no reliable timestamp.','fantasy dream divination mystery',[18,30,2,1],'Sleep temples','A closed eye marks each petal','New moon'),
  plant('Mana Clover','A common meadow plant holds spare magic in individual leaves.','Count the lit leaves before spending a reserve. Excess EU spills away.','academy mana storage energy',[5,20,2,4],'Practice fields','One leaf lights per charge','Exam season'),
  plant('Beastwhistle Grass','A whistling seed imitates a local creature call.','Signal a lost mount. Rival packs may answer first.','tamer companion sound tracking',[14,25,3,1],'Herd trails','Hollow pods face the wind','Migration'),
  plant('Shade Ivy','Thick dark leaves blur outlines near a wall.','Hide a caravan cache. Moving objects break the illusion.','rogue shadow concealment camping',[13,20,5,1],'Ruined gates','Leaves turn away from torchlight','Eclipse'),
  plant('Mirror Kelp','Underwater strands reflect the nearest active enchantment.','Find a submerged rune. Several overlapping spells distort the image.','aquatic exploration detection',[15,35,4,1],'Sunken markets','Glass ribbons bend toward magic','Low tide'),
  plant('Thunder Plum','A storm fruit carries a fading spark of elemental power.','Wake a stalled golem. A second spark can overload its core.','elemental lightning device construct',[22,30,1,1],'Sky orchards','Violet arcs link pairs of fruit','Thunder season'),
  plant('Circuit Lichen','A luminous colony marks active power conduits.','Trace a maintenance route. A blackout erases the trail.','cyberpunk city technology exploration',[10,10,6,1],'Transit tunnels','Green grids follow metal seams','Grid uptime'),
  plant('Void Cotton','A drifting seed absorbs a short burst of portal noise.','Conceal a gate opening. The seed turns black after one use.','science fiction portal stealth resonance',[24,25,1,1],'Orbital gardens','Weightless white fibers form circles','Alignment')
 ],
 poison:[
  toxin('Spider Venom','Each web crossing adds a slow stack.','Free a trapped ally before the third stack locks their movement.','dungeon arachnid slow',[8,20,3,2],'White threads trail from boots','Silk Release'),
  toxin('Meridian Block','Foreign Qi seals one active channel.','A blade user can switch to a purely physical stance while the seal lasts.','murim internal arts qi',[18,30,4,1],'One meridian goes dark','Channel Key'),
  toxin('Mana Leech','A parasitic mote skims EU from each cast.','Use fewer casts while a ward holds. The leech cannot touch stored crystals.','mage drain magic',[6,15,5,2],'Blue sparks drift away','Empty Cup Seal'),
  toxin('Basilisk Dust','A petrification gauge rises with each turn spent facing the idol.','Move behind cover before the gauge fills.','fantasy stone petrify',[19,20,4,1],'Stone flecks cover the shadow','Stonebreaker Chime'),
  toxin('Dream Mist','A sleep cloud delays the next available action.','Assign a fresh watch before crossing the dream gate.','dungeon sleep delay',[22,25,2,1],'Sleep icons circle the helm','Morning Call'),
  toxin('Frostbite Venom','A phantom chill raises the stamina cost of rapid movement.','Take the covered route to avoid stacking the slow.','ice survival stamina',[11,20,4,2],'Bootprints frost over','Summer Mantle'),
  toxin('Mirror Venom','False targets appear alongside real opponents.','Mark a target by sound before spending a rare attack.','illusion confusion vision',[16,25,3,1],'One opponent casts three shadows','True Reflection'),
  toxin('Corrosion Slime','A slime mark reduces equipment protection each turn.','Switch to a spare guard before a heavy blow.','monster armor durability acid',[9,10,4,2],'Green numbers slide across the shield','Forge Wash'),
  toxin('Nightshade Veil','A shadow veil shortens sight range.','Follow a bell line through the vault.','dark fantasy blind shadow',[14,30,4,1],'The torch halo contracts','Lantern Cap beacon'),
  toxin('Silence Fang','A phantom bite blocks spoken spell components.','A prepared hand sign can still trigger a ward.','mage silence casting',[20,20,2,1],'Speech appears as blank runes','A tuning crystal'),
  toxin('Thunder Sting','Static charges delay a queued technique.','Let a low-cost action absorb the delay.','lightning shock interrupt',[13,15,2,2],'A blue spark circles the action icon','A grounded storm rune'),
  toxin('Berserker Haze','A rage gauge increases the cost of defending.','Spend the next action on cover or accept the risk of a counterattack.','battle frenzy defense',[17,20,3,1],'The guard icon flashes red','A calm stance'),
  toxin('Rot Wisp','A spectral mote steadily removes HP from one marked unit.','Spend a ward charge now or save it for the boss.','undead damage over time',[7,15,6,1],'A gray flame follows the mark','A hearth spirit'),
  toxin('Demon Ink','A spreading sigil makes recovery spells less efficient.','Shield the marked ally until the last stroke fades.','demonic healing penalty',[12,25,4,2],'Black letters wind around a halo','An unsigned temple seal'),
  toxin('Gravity Sap','An enchanted residue increases carried weight.','Leave surplus loot in a cache before climbing.','tower gravity encumbrance',[22,20,5,1],'Pack straps drag shadows downward','A Cloudstep Reed charm'),
  toxin('Swarm Mark','A luminous trail increases the chance of another encounter.','Choose a short route through nesting territory.','beast tracking threat',[9,20,6,2],'Small lights trace the route','A scentless familiar'),
  toxin('Time Thorn','A stolen beat extends cooldown counters.','Reserve one skill until the final thorn falls.','regression time cooldown',[11,15,3,1],'A clock hand repeats one second','A synchronized hourglass'),
  toxin('Wraith Chill','A spirit toxin reduces the strength of summoned allies.','Recall a companion before its bond shield collapses.','summoner spirit necromancy',[17,30,4,1],'The summon turns translucent','A familiar answering its name'),
  toxin('Blink Spores','Portal motes scatter the landing point of movement skills.','Use a marked path instead of risking a blind jump.','gate teleport displacement',[15,25,2,1],'The path marker jitters','An anchored waypoint'),
  toxin('Fortune Bane','A cursed token suppresses bonus loot rolls.','Delay opening an optional chest until the effect fades.','litrpg luck loot',[14,20,3,1],'The luck die loses its color','A fair exchange at a shrine'),
  toxin('Nanite Rust','Rogue repair motes lower powered armor efficiency.','Operate the suit manually to conserve charge.','cyberpunk machine armor',[10,20,5,2],'Orange pixels crawl along the seams','A maintenance spirit'),
  toxin('Signal Fog','Digital interference corrupts distance markers.','Confirm range by line of sight before committing a long shot.','science fiction hud accuracy',[18,35,3,1],'The range display splits in two','A spare rangefinder'),
  toxin('Hunger Slime','A dungeon ooze imposes an extra ration cost each rest.','Seek a safe exit before the next camp phase.','survival hunger dungeon',[8,20,6,1],'A second mouth appears on the pack','A sealed food chest'),
  toxin('Ashwyrm Breath','Hot ash marks flare again each time fire magic is used.','Switch elements to avoid renewing the flare.','dragon fire stack elemental',[12,30,4,3],'Red scales flicker over armor','A Frost Lotus ward')
 ],
 disease:[
  malady('Mana Fever','Overflow from a damaged core leaks into the spell queue.','Leave one spell slot free to hold excess mana.','academy mage overload',[14,20,5,1],'Runes shimmer between casts','Core Vent'),
  malady('Qi Deviation','An interrupted breakthrough sends energy against its usual flow.','Pause realm training or risk losing stability on the next trial.','murim cultivation instability',[20,30,6,1],'A spirit wheel spins backward','Returning Current'),
  malady('Crystal Blight','Crystal growth increases armor weight at each checkpoint.','Plan a route with fewer checkpoints before carrying treasure.','fantasy crystal armor burden',[11,25,6,2],'Transparent shards rise from a cloak','Resonant Shed'),
  malady('Dream Sickness','Each magical rest repeats the same unfinished dream.','Resolve the dream puzzle to restore full rest rewards.','horror sleep nightmare',[19,20,4,1],'The same paper moon appears at dawn','Dream Exit'),
  malady('Soul Fracture','A returning soul temporarily loses access to one memory skill.','Ask a witness for a clue without filling in unknown history.','rebirth memory soul',[24,30,5,1],'A name fades from a spirit tablet','Memory Knot'),
  malady('Portal Drift','Repeated gate crossings lower orientation.','Walk the last segment while distance markers recover.','isekai teleport travel',[9,20,5,3],'The compass points outside its dial','Home Beacon'),
  malady('Circuit Decay','A synthetic body gradually loses access to optional modules.','Reserve power for movement before the next shutdown.','cyberpunk android hardware',[16,25,5,1],'Status lamps blink out in sequence','Spare Pattern'),
  malady('Dungeon Fatigue','A tower debuff reduces stamina recovered on occupied floors.','Trade time for a return to a cleared floor.','tower survival rest',[12,20,8,1],'The stamina border turns gray','Quiet Camp'),
  malady('Dragon Scale Bloom','Dormant scales grow over equipment sockets.','Choose which accessory to unbind before the slots close.','dragon bloodline mutation',[18,30,6,1],'A scale overlaps a rune slot','A molting chamber'),
  malady('Mist Lung','An enchanted fog cuts the number of movement points available in mist.','Stay on high paths until the fog parts.','swamp survival mist',[13,25,4,1],'Clouds form inside a helmet icon','An air elemental guide'),
  malady('Sunless Wilt','Shadow exposure dims a plant companion’s active traits.','Escort the companion to the nearest sunlit courtyard.','beast plant spirit light',[12,15,5,2],'Petals lose their colors','A solar mirror'),
  malady('Moon Madness','A moon mark amplifies illusions during night scenes.','Compare the reflected path with a daytime map.','horror moon illusion',[15,25,5,1],'A second moon appears in mirrors','A moonless sanctuary'),
  malady('Rift Static','Unstable reality adds noise to communication spells.','Arrange simple visual signals before splitting the party.','portal rift communication',[14,20,4,1],'Words acquire a metallic echo','A stable relay crystal'),
  malady('Hollowing','A fading avatar loses a temporary bonus after each defeat.','Recover a name token before taking another major risk.','dark fantasy death loop',[12,20,8,2],'The portrait loses a layer of ink','A remembered oath'),
  malady('World Tree Rot','A sick ley line reduces the renewal of nearby magical patches.','Divide travel supplies among camps before the next season.','nature ecology harvest',[15,30,9,2],'Leaf symbols turn upside down','A living seed from another grove'),
  malady('Undead Hunger','An unquiet spirit consumes bond energy during long rests.','Shorten the watch or reserve an offering token.','undead companion survival',[8,10,7,2],'A pale counter drains beside the bond','A farewell rite'),
  malady('Astral Vertigo','A projected spirit arrives one tile away from its intended anchor.','Choose a broad landing platform.','astral projection movement',[13,30,3,1],'The body marker drifts','A fixed constellation'),
  malady('Arcane Silence','A persistent magical hush locks the highest vocal technique.','Prepare a written seal for the next trial.','academy spell seal',[18,25,5,1],'The highest rune goes blank','A choir of familiars'),
  malady('Beast Regression','An evolving beast loses access to its newest form.','Build a route the original form can traverse.','tamer evolution bond',[22,35,5,1],'The crest shows an earlier stage','A trusted companion call'),
  malady('Clockwork Stutter','A gear spirit misses every third command.','Keep a manual release ready during the gate puzzle.','steampunk automaton timing',[17,20,6,1],'A brass indicator skips one tooth','A matched pendulum'),
  malady('Echo Plague','A mirrored room copies the last debuff onto its statues.','Leave statues untouched until their marks expire.','dungeon puzzle reflection',[11,30,5,2],'Statues echo a status icon','A silent room'),
  malady('Void Erosion','A deep space anomaly consumes hull ward charges at intervals.','Turn back while the return path still fits the shield budget.','space expedition shields',[16,25,7,1],'The outer shield flickers','A friendly gravity well'),
  malady('Chronal Desync','A returning traveler acts on the previous turn’s map.','Use fixed landmarks when platforms shift.','regression time puzzle',[13,20,4,1],'Markers lag behind the party','A shared countdown'),
  malady('Winter Sleep','A hibernation tag lowers initiative in snowy terrain.','Move the lookout to a heated post before the ambush.','survival cold initiative',[14,15,6,1],'Frost gathers on the turn order','A Sun Ember Grass brazier')
 ],
 healing:[
  mend('First Light','A quick restoration spends a small charge for immediate HP.','Use it between enemy turns to keep a scout in the fight.','priest light quick heal',[12,10,1,1],'Small sunrise discs','Gate gardens'),
  mend('Regrowth','A nature spell restores a little HP on each tick.','Start early. A short battle may end before the last tick.','druid regeneration nature',[6,10,5,1],'A new ring each turn','Green ruins'),
  mend('Chain Heal','A restorative spark jumps between nearby allies.','Stay within range to reach the third ally.','party bounce healer',[8,20,1,3],'Three linked bells','Storm meadows'),
  mend('Healing Circle','A fixed patch restores anyone standing inside it.','Hold the position or lose the effect on retreat.','area priest zone',[7,15,4,2],'A perfect ring of buds','Temple lawns'),
  mend('Greater Heal','A long chant releases one large recovery pulse.','Ask a guardian to cover the casting turn.','holy channel burst',[40,15,1,1],'One white blossom','Cathedral steps'),
  mend('Healing Rain','Gentle magic covers the field for several turns.','Lure allies into the open. Roofs block the rain.','water party area',[4,10,4,4],'Petals that catch clouds','Cloud terraces'),
  mend('Lifesteal','Dealing damage returns a share of HP to the attacker.','An attack that misses returns nothing.','dark fantasy drain combat',[10,25,1,1],'Paired crimson cups','Duel gardens'),
  mend('Life Link','Two willing allies share a fixed recovery pool.','Split the available points between them. No extra HP is created.','spirit bond support',[10,20,3,2],'Twin leaves on one stem','Twin shrines'),
  mend('Prayer of Renewal','A short prayer places a recovery charge on an ally.','The next hit triggers the charge and ends the prayer.','cleric reactive blessing',[18,15,1,1],'A folded halo','Watch chapels'),
  mend('Inner Circulation','A martial artist turns unused Qi into steady self-recovery.','Holding a stance prevents a full sprint.','murim qi meditation',[8,20,4,1],'Spiraling leaf veins','Sect yards'),
  mend('Healing Palm','A focused touch spends Qi to restore one nearby ally.','Close the distance before spending the action.','wuxia support contact',[17,15,1,1],'A gold palm print','Training groves'),
  mend('Soul Stitch','A spirit weaver repairs small tears in a summoned form.','Spend a bond charge before the summon vanishes.','soul summon repair',[9,20,3,1],'Silver threads cross the stem','Spirit gates'),
  mend('Sanctuary Rest','A safe camp adds a recovery bonus to a completed rest.','An interrupted watch cancels the final pulse.','survival sleep shelter',[7,10,3,2],'Leaves form a roof','Safe clearings'),
  mend('Campfire Stew','A party meal grants temporary recovery ticks.','Spend a ration token per participant.','cooking survival party',[5,10,4,3],'Steam-shaped petals','Roadside gardens'),
  mend('Healing Potion','A carried vial trades an inventory charge for HP.','Only the selected character receives the burst.','alchemy consumable inventory',[20,10,1,1],'Vial-shaped fruit','Alchemist plots'),
  mend('Emergency Revival','A phoenix token offers one return at low HP.','Check the campaign death rule before consuming the token.','revival rebirth limit',[15,20,1,1],'A feathered bud','Ash gardens'),
  mend('Restoration Song','A sustained melody releases a pulse at each refrain.','Silence cuts the song short.','bard party sound',[6,15,4,3],'A humming stalk','Concert gardens'),
  mend('Guardian Familiar','A bonded familiar spends its own energy to mend a wound marker.','Reserve enough energy for its return journey.','tamer spirit companion',[8,20,3,1],'Winglike leaves','Familiar nests'),
  mend('Overheal Barrier','Excess recovery becomes a short-lived shield.','Only points above the HP cap become protection.','shield overflow ward',[15,10,2,1],'A second petal shell','Ward towers'),
  mend('Time Reversal','A time mark offers recovery up to a recorded HP value.','Check the last verified value. Earlier decisions stay in the record.','regression time rewind',[28,30,1,1],'A backward spiral','Clock gardens'),
  mend('Repair Drone','A support drone spends battery points on frame repair.','Its charge is shared by every unit in range.','science fiction robot support',[9,20,4,1],'Rotor-shaped leaves','Orbital farms'),
  mend('Nanite Patch','A consumable repair swarm fills cracks in synthetic plating.','Repair stops when the charge counter empties.','cyberpunk implant armor',[11,25,3,1],'Hexagonal buds','Transit labs'),
  mend('Reconstruction Pod','A stationary pod restores a damaged avatar over several turns.','The occupant cannot scout while the pod runs.','science fiction recovery base',[13,15,6,1],'A clear floating pod','Station nurseries'),
  mend('Dungeon Fountain','A fixed fountain restores HP once per floor.','Drink now or reserve the charge for the return path.','tower checkpoint recovery',[32,15,1,1],'Water circles the bloom','Rest chambers')
 ],
 cure:[
  remedy('Silk Release','A thread charm unravels a spider slow mark.','Spend a charge on the most restricted ally first.','cleanse spider web slow',[18,10,1,1],'Silver Thread Vine','Spider Venom'),
  remedy('Channel Key','A sect token opens a blocked Qi channel.','Match the key to the sealed meridian before activation.','murim cleanse qi seal',[22,15,1,1],'Dragon Vein Root','Meridian Block'),
  remedy('Empty Cup Seal','An empty reservoir draws out a mana parasite.','The marked vessel stays empty for the next turn.','magic cleanse leech',[20,20,2,1],'Mana Clover','Mana Leech'),
  remedy('Stonebreaker Chime','A tuned bell loosens a petrification mark.','Use one ring per stone layer before the timer ends.','stone petrify sound',[16,10,2,2],'Echo Fern','Basilisk Dust'),
  remedy('Morning Call','A sunrise signal clears magical sleep.','Ring it in sight of the sleeper. Nearby sentries hear it too.','waking sleep mist',[24,15,1,1],'Dawn Bell','Dream Mist'),
  remedy('Summer Mantle','A stored summer glow lifts a phantom chill.','The mantle loses one charge per frost stack.','warmth ice slow',[15,20,1,2],'Sun Ember Grass','Frostbite Venom'),
  remedy('True Reflection','A clear mirror singles out the original target.','A cracked surface can reveal only one decoy per turn.','illusion reveal double',[14,10,2,1],'Mirror Kelp','Mirror Venom'),
  remedy('Forge Wash','An enchanted forge basin strips corrosion marks.','The item still needs a separate durability repair.','equipment slime cleanse',[17,20,2,1],'Ironbark Sapling','Corrosion Slime'),
  remedy('Core Vent','A rune vents unstable mana through an empty spell slot.','Reserve the slot until the final pulse.','mana mage overload',[13,15,3,1],'Frost Lotus','Mana Fever'),
  remedy('Returning Current','A circular formation realigns a reversed Qi wheel.','The caster must complete the circle before moving.','murim deviation cultivation',[20,20,3,1],'Spirit Ginseng','Qi Deviation'),
  remedy('Resonant Shed','A matched vibration removes crystal growth from equipment.','Tune each armor piece separately.','crystal armor burden',[14,15,2,2],'Thunder Plum','Crystal Blight'),
  remedy('Dream Exit','A marked dream doorway ends a looping rest encounter.','Leave before the paper moon rises again.','sleep nightmare loop',[23,20,1,1],'Dream Poppy','Dream Sickness'),
  remedy('Memory Knot','An attested memory anchors a damaged soul thread.','Use only an event already present in the campaign record.','soul memory anchor',[19,15,2,1],'Ghost Orchid','Soul Fracture'),
  remedy('Home Beacon','A familiar landmark restores portal bearings.','Carry the correct destination marker through the gate.','portal direction travel',[15,10,2,1],'Star Moss','Portal Drift'),
  remedy('Spare Pattern','A clean blueprint restores an inactive module outline.','A mismatched chassis rejects the pattern.','cyberpunk machine repair',[17,20,2,1],'Circuit Lichen','Circuit Decay'),
  remedy('Quiet Camp','A protected clearing removes the tower rest penalty.','The camp needs one uninterrupted watch.','tower fatigue rest',[12,10,3,1],'Shade Ivy','Dungeon Fatigue'),
  remedy('Oath Release','A witness formally closes a magical contract.','The release requires agreement from the parties named in the vow.','oath curse contract',[30,20,1,1],'Moon Dew Lily','Broken Oath'),
  remedy('Name Return','A recorded name restores a missing identity marker.','Find a witness who can confirm the spelling.','identity curse memory',[25,15,1,1],'Bloodleaf','Stolen Name'),
  remedy('Dawn Crossing','A symbolic sunrise frees a shadow bound to a tile.','Move the light source rather than the trapped figure.','shadow bind curse',[18,10,1,1],'Lantern Cap','Shadow Bind'),
  remedy('Bell of Silence','A quiet bell absorbs an echoing speech geas.','The bell can hold only one repeated phrase.','voice echo curse',[17,20,2,1],'Beastwhistle Grass','Echo Geas'),
  remedy('Wayfarer Pass','A recognized travel token breaks a loop at a boundary.','Use the pass at the original crossing.','travel loop curse',[24,20,1,1],'Cloudstep Reed','Endless Road'),
  remedy('Second Spring','A seasonal rite renews a withered patch.','The ritual restores growth potential. It creates no harvested items.','nature curse harvest',[14,10,3,1],'Skywell Fruit','Barren Soil'),
  remedy('Phoenix Pardon','An ash seal removes a pending death mark.','The pardon must arrive before the countdown ends.','death timer curse',[32,25,1,1],'Phoenix Bloom','Doom Mark'),
  remedy('Gate Stitch','A stable portal seam closes an unwanted summoning tether.','Confirm the original anchor before closing the seam.','gate portal tether',[22,20,2,1],'Void Cotton','Rift Tether')
 ],
 curse:[
  hex('Broken Oath','An unmet magical agreement weakens oath-bound skills.','Find the original witness. A replacement promise cannot erase the first.','contract knight vow',[21,20,6,1],'A line crosses the heraldic seal','Oath Release'),
  hex('Stolen Name','A written name vanishes from magical records.','Carry physical proof of identity to the city gate.','fairy memory identity',[19,15,7,1],'A blank space replaces a signature','Name Return'),
  hex('Shadow Bind','A shadow stays attached to a fixed tile.','Reach an object with a tool while movement remains locked.','ninja restraint shadow',[16,20,3,1],'A black thread joins two tiles','Dawn Crossing'),
  hex('Echo Geas','A spoken phrase repeats at the next silent moment.','Use signs during stealth scenes or risk alerting guards.','voice speech stealth',[14,15,4,1],'Faint letters hover in the air','Bell of Silence'),
  hex('Endless Road','A path returns travelers to its first milestone.','Mark a crossing and compare the markings on the next circuit.','isekai travel maze',[22,25,5,1],'The same chipped sign appears twice','Wayfarer Pass'),
  hex('Barren Soil','An old feud suppresses growth on marked land.','Protect remaining stock while the keepers restore the field.','kingdom farming nature',[12,20,8,2],'Every furrow ends in gray dust','Second Spring'),
  hex('Doom Mark','A countdown threatens defeat when the final seal opens.','Choose between reaching a shrine and finishing the encounter early.','dark fantasy timer death',[32,30,5,1],'One of five black petals falls','Phoenix Pardon'),
  hex('Rift Tether','A broken gate repeatedly pulls a traveler toward its anchor.','Find the matching gate before crossing dangerous ground.','summoning portal displacement',[20,25,4,1],'A violet thread points through walls','Gate Stitch'),
  hex('Bloodline Debt','An inherited crest diverts a share of rewards to an old creditor.','Inspect the family ledger before accepting a large bounty.','noble inheritance gold',[10,15,8,1],'A second crest appears on coins','A receipt bearing the old seal'),
  hex('Cursed Blade','A weapon refuses to leave its equipment slot.','A stronger sword must stay in storage until the bond lifts.','equipment sword binding',[18,25,6,1],'The sheath locks when another weapon nears','The maker’s final inscription'),
  hex('Evil Eye','A watcher’s mark lowers fortune during opposed rolls.','Break the watcher’s sightline before risking a rare token.','luck omen gaze',[13,15,3,1],'A red eye opens on the die','An opaque mirror charm'),
  hex('Forbidden Technique','A stolen technique drains extra EU on each repetition.','Alternate with an ordinary move while seeking the original instructor.','murim forbidden arts recoil',[8,20,4,3],'Ink spreads over a manual','Permission from the school keeper'),
  hex('False Reflection','Mirrored surfaces show a delayed copy of the room.','Test a moving pendulum before trusting a mirror clue.','mystery illusion mirror',[14,10,4,1],'A reflection blinks late','A polished moonstone'),
  hex('Puppet Strings','Spectral strings interfere with precise hand movements.','Use a broad stance or ask an ally to operate the lock.','horror control precision',[17,25,3,1],'Strings appear when fingers move','A cut in the puppet’s stage curtain'),
  hex('Thorn Crown','Each powerful spell adds a recoil stack.','Save the final large cast for the last exchange.','magic backlash stack',[8,15,4,3],'A new thorn rises after a cast','An offering of unused mana'),
  hex('Silent Sanctuary','A sacred room suppresses offensive magic inside its walls.','Draw the encounter beyond the threshold or negotiate safe passage.','holy area anti magic',[24,20,5,1],'A ward closes around raised weapons','A guardian’s seal of passage'),
  hex('Winter Heart','A frozen sigil reduces the effect of fire techniques.','Switch to physical attacks during the cold phase.','elemental ice fire',[20,25,4,1],'Flames cast pale blue shadows','A coal from a summer forge'),
  hex('Ghost Procession','Restless shadows follow anyone carrying a burial relic.','Return the relic before attempting a quiet infiltration.','undead haunting relic',[12,15,6,2],'Extra footsteps sound behind the party','A proper place for the relic'),
  hex('Sleeping Castle','An enchanted clock freezes unvisited rooms at midnight.','Survey the west wing before the final bell.','fairy tale time dungeon',[19,20,6,1],'Door handles stop turning in sequence','An uncursed clock hand'),
  hex('Mimic Tax','A false treasure seal consumes the first item placed in a chest.','Inspect the hinges before storing a quest reward.','dungeon trap mimic loot',[15,10,1,1],'The keyhole yawns','A guild appraisal stamp'),
  hex('Second Death','A loop sigil weakens the next revival token.','Check the return point before risking a reset.','regression death loop revival',[26,25,5,1],'A crack appears across a save crystal','A completed loop objective'),
  hex('Wolf Moon','A moon seal locks the current transformation until dawn.','Choose a form that can carry the party’s gear overnight.','werebeast transformation lunar',[21,20,7,1],'A silver outline holds the chosen shape','A moonstone at first light'),
  hex('Blacklisted Avatar','A digital brand closes automated shops to the marked identity.','Seek a human broker while the appeal is pending.','cyberpunk reputation commerce',[16,20,6,1],'Vendor panels display a black seal','A signed clearance token'),
  hex('Gravity Well','An old starship oath pulls unsecured objects to one point.','Secure the cargo before opening the hold.','space gravity salvage',[18,20,3,2],'Tools slide toward an empty berth','A restored navigator’s memorial')
 ],
 blessing:[
  grace('Traveler’s Favor','The first road keeper gave pilgrims a shorter route home.','The shortcut closes when a traveler abandons the group.','travel exploration speed',[15,10,4,1],'The Waystone Keeper','Leave a clear sign for the next party.'),
  grace('Harvest Blessing','A seed spirit grants an extra growth pulse to a tended patch.','Taking the last shoot ends the next season’s bonus.','kingdom agriculture renewal',[12,20,6,1],'Mother of Furrows','Set a seed aside at the harvest feast.'),
  grace('Guardian Halo','A shield saint taught sentries to share a protective barrier.','An ally outside the line loses the shared cover.','priest defense party',[10,15,3,3],'The Gate Saint','Stand together under the old arch.'),
  grace('Healer’s Grace','A spring spirit strengthens a healer’s first recovery spell.','A second cast on the same turn receives no bonus.','cleric holy restoration',[16,20,1,1],'The Spring Warden','Return an empty cup to the fountain.'),
  grace('War Cry','A battle spirit lends courage to allies who hear the rally.','A sealed room blocks the cry.','warrior morale party',[8,15,3,4],'The Brass Lion','Strike the old gong at muster.'),
  grace('Sword Saint’s Favor','A legendary duelist left a focus bonus in a practice hall.','Leaving the marked circle ends the bonus.','murim duel focus blade',[18,20,3,1],'The Unarmed Master','Bow to an empty weapon rack.'),
  grace('Heavenly Insight','A mountain sage grants one clearer look at a cultivation barrier.','The insight reveals a prerequisite. The trial still has to be passed.','xianxia realm breakthrough',[22,20,1,1],'The Cloud Reader','Observe the summit at first light.'),
  grace('Abundant Qi','A valley guardian lends one extra circulation pulse.','Energy above the vessel ceiling is lost.','cultivation meridian recovery',[11,10,4,1],'The Jade Crane','Trace a circle in the training court.'),
  grace('Mana Spring','An old academy fountain grants mana during a quiet rest.','Moving away from the basin interrupts the recovery.','academy spell energy rest',[10,15,4,1],'The Blue Scholar','Read a spell without casting it.'),
  grace('Fortune Star','A wandering star grants a second look at a chance reward.','The first choice expires when the second is revealed.','litrpg luck loot reroll',[16,25,1,1],'The Dice Keeper','Turn a plain coin beneath an open sky.'),
  grace('Hunter’s Mark','A forest patron reveals a quarry’s newest track.','Leaving the marked trail ends the guidance.','hunter tracking forest',[14,20,4,1],'The Antlered Guide','Name the destination at a trail shrine.'),
  grace('Beast Speech','An animal spirit allows a brief exchange of simple signs.','The beast can refuse a request or leave the scene.','tamer companion negotiation',[15,10,3,1],'The First Shepherd','Offer a creature an open path away.'),
  grace('Ocean Breath','A tide keeper lends an extra underwater movement reserve.','Surfacing releases unused points.','sea aquatic exploration survival',[17,15,5,1],'The Coral Diver','Float a shell at the harbor gate.'),
  grace('Feather Fall','A sky patron softens a single descent.','The charge expires on landing, even after a short drop.','wind movement flight',[22,10,1,1],'The Kite Maker','Tie a ribbon to the highest railing.'),
  grace('Forge Blessing','A forge spirit protects an item during one difficult upgrade.','A failed attempt consumes the charge.','crafting smithing upgrade',[24,20,1,1],'The Quiet Hammer','Stamp the maker’s mark on scrap.'),
  grace('Night Watch','A lantern spirit reveals movement just beyond the firelight.','The warning gives direction without identifying the visitor.','survival camp detection night',[11,15,6,1],'The Last Watcher','Pass a lit lantern to the next guard.'),
  grace('Sanctified Ground','A shrine guardian weakens spectral attacks in a small area.','The ward vanishes beyond the boundary stones.','undead holy area barrier',[14,20,4,2],'The White Stag','Walk the shrine perimeter at dusk.'),
  grace('Phoenix Spark','A fire patron keeps one return charge in reserve.','The spark fades after one rescue and follows the world’s death rules.','rebirth revival fire',[32,30,1,1],'The Ember Bird','Return a black feather to the nest.'),
  grace('Scholar’s Memory','A library spirit highlights a previously verified clue.','The spirit cannot supply a missing fact.','academy knowledge memory mystery',[16,10,2,1],'The Index Keeper','Restore a misplaced book to its shelf.'),
  grace('Merchant’s Welcome','A market patron grants a small discount on the first exchange.','Reselling the same goods ends the discount.','trade reputation city',[12,20,1,1],'The Copper Fox','Balance both pans of the market scale.'),
  grace('Hearth Bond','A household spirit shares a rest bonus with invited guests.','The bonus ends when the hosts close the house.','family social rest hospitality',[6,10,4,4],'The Hearth Cat','Set an extra place at the evening table.'),
  grace('Clockmaker’s Pause','A timekeeper briefly slows one visible hazard clock.','The pause cannot undo an event already resolved.','regression time trap',[18,25,2,1],'The Silent Clockmaker','Stop a pocket watch at noon.'),
  grace('Machine Benediction','A station guardian lends reserve power to a failing module.','The spare charge returns to the grid after the emergency.','science fiction machine repair',[15,20,3,1],'The Circuit Shepherd','Light a lamp on the central console.'),
  grace('Star Pilot’s Luck','A sky shrine reveals a stable course through a shifting gate.','The route closes after the first convoy passes.','space navigation portal convoy',[20,20,2,1],'The Far Beacon','Chart a familiar star before departure.')
 ]
};
if(typeof module!=='undefined'&&module.exports)module.exports=data;else root.AtlasWikiCare=data;
})(globalThis);
