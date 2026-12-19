/* Astraing. The only persisted data is a small part of an existing branch.
   Names, formulas and image addresses always come from the public catalogue. */
function createTheatre(){
 'use strict';
 const url='https://astraing-moon-archive.catela.chatgpt.site/';
 const actorRows=[
  ["G001","Virelle Noct","Goddess of moon and shadow","A quiet question followed by an uncomfortably long pause",8,7,9,4,7],
  ["G002","Saira Vey","Goddess of fire","Low and brisk, as though there is a kettle about to boil",5,6,6,8,9],
  ["G003","Maelis Foam","Goddess of tides","A slow rise in pitch that breaks on the last word",6,6,8,6,7],
  ["G004","Iri Thistledown","Goddess of seeds","Soft, unhurried and precise about the names of plants",7,6,7,9,8],
  ["G005","Velis Aum","Goddess of dreams","Invites a response and waits for it without filling the silence",8,6,9,9,6],
  ["G006","Nera Quill","Goddess of ink","Spells out ambiguous names and reads numbers twice",8,7,9,5,8],
  ["G007","Solen Rook","God of sun","Clear enough to carry across a square, even when apologizing",5,7,7,8,9],
  ["G008","Orren Rime","God of winter","Unhurried questions with exact units of time",8,4,9,6,6],
  ["G009","Bel Tor","God of iron","Short practical instructions punctuated by a tap on the nearest surface",7,4,7,7,9],
  ["G010","Arel Storm","God of thunder","A conspiratorial murmur until someone interrupts a witness",5,8,5,8,9],
  ["G011","Cael Ash","God of death","Speaks each name in full and never rushes the reply",7,6,8,9,8],
  ["G012","Tavian Gilt","God of oaths","Courteous legal phrasing, followed by a painfully simple question",7,8,9,7,8],
  ["K001","Mira Venn","Bell mechanic","Explains a problem through a physical demonstration.",7,1,8,5,5],
  ["K002","Asha Reef","Ship captain","Measures time in crossings and watches.",2,5,5,6,7],
  ["K003","Lin Orra","Archivist","Separates a fact from its interpretation before asking a question.",4,5,7,7,6],
  ["K004","Pella Wren","Field herbalist","Uses small gestures and gives directions in the order they matter.",3,3,5,7,7],
  ["K005","Siv Anori","Night oracle","Allows a beat of silence after speaking a private name.",7,4,6,8,7],
  ["K006","Eda Hare","Innkeeper","Takes a moment to repeat the most important detail back.",4,5,6,9,4],
  ["K007","Renn","Forest scout","Uses small gestures and gives directions in the order they matter.",4,1,5,8,7],
  ["K008","Jori Tide","Harbor pilot","Measures time in crossings and watches.",4,3,6,5,6],
  ["K009","Fen Rusk","Master founder","Explains a problem through a physical demonstration.",7,2,8,6,4],
  ["K010","Kit Velo","Night cook","Takes a moment to repeat the most important detail back.",5,4,6,10,5],
  ["K011","Ravel Nox","Court examiner","Separates a fact from its interpretation before asking a question.",4,5,6,7,7],
  ["K012","Osric Dall","Pass warden","Names the danger first and keeps the next instruction short.",4,2,7,6,8],
  ["K013","Tala Reed","Lake interpreter","Measures time in crossings and watches.",3,3,6,5,7],
  ["K014","Yselle Briar","Garden envoy","Separates a fact from its interpretation before asking a question.",4,5,8,7,6],
  ["K015","Mina Lark","Mushroom guide","Uses small gestures and gives directions in the order they matter.",4,2,6,9,7],
  ["K016","Ora Tern","Aurora chartist","Repeats an unusual word or sound before drawing a conclusion.",6,4,7,7,7],
  ["K017","Juna Pike","Sanctuary keeper","Names the danger first and keeps the next instruction short.",4,1,7,6,9],
  ["K018","Elna Pear","Retired judge","Separates a fact from its interpretation before asking a question.",4,6,6,6,5],
  ["K019","Tir Ansel","Sled courier","Names the danger first and keeps the next instruction short.",5,3,8,6,8],
  ["K020","Olin Gale","Bridge heir","Separates a fact from its interpretation before asking a question.",3,6,7,8,5],
  ["K021","Darin Sable","Cipher tutor","Repeats an unusual word or sound before drawing a conclusion.",4,5,6,5,6],
  ["K022","Koro Flint","Quarry foreman","Explains a problem through a physical demonstration.",7,2,7,6,4],
  ["K023","Voss Lilac","Glass alchemist","Explains a problem through a physical demonstration.",7,2,7,6,4],
  ["K024","Birch Low","Grove hermit","Uses small gestures and gives directions in the order they matter.",5,2,7,7,6],
  ["K025","Anya Ver","Temple duelist","Names the danger first and keeps the next instruction short.",3,2,6,7,10],
  ["K026","Mei Ilex","Rune reader","Repeats an unusual word or sound before drawing a conclusion.",5,5,7,6,6],
  ["K027","Kest Tallo","Ward singer","Allows a beat of silence after speaking a private name.",6,4,6,6,8],
  ["K028","Yara Sinn","Vow binder","Separates a fact from its interpretation before asking a question.",5,6,7,7,7],
  ["K029","Iona Crow","Mirror adept","Allows a beat of silence after speaking a private name.",5,4,6,6,6],
  ["K030","Sana Rain","Mist caller","Allows a beat of silence after speaking a private name.",6,4,6,8,8],
  ["K031","Dagan Holt","Guild tracker","Uses small gestures and gives directions in the order they matter.",3,3,5,8,6],
  ["K032","Finn Oar","Reef hunter","Measures time in crossings and watches.",3,4,5,5,7],
  ["K033","Arlo Pyre","Coal ranger","Uses small gestures and gives directions in the order they matter.",4,1,7,9,8],
  ["K034","Wyst Grey","Ice climber","Names the danger first and keeps the next instruction short.",4,3,8,6,10],
  ["K035","Jae Vail","Hound keeper","Uses small gestures and gives directions in the order they matter.",4,3,7,8,8],
  ["K036","Moss Wynn","Kite hunter","Repeats an unusual word or sound before drawing a conclusion.",6,4,8,5,7],
  ["K037","Renna Silk","Gear cutter","Explains a problem through a physical demonstration.",8,1,6,7,5],
  ["K038","Bethan Mott","Toymaker","Explains a problem through a physical demonstration.",7,2,7,7,4],
  ["K039","Lea Soot","Locket smith","Explains a problem through a physical demonstration.",8,2,7,6,4],
  ["K040","Zia Bell","Watch inspector","Repeats an unusual word or sound before drawing a conclusion.",6,3,8,5,6],
  ["K041","Perrin Gold","Hourglass seller","Measures time in crossings and watches.",2,5,7,7,8],
  ["K042","Nell Atter","Weaver","Explains a problem through a physical demonstration.",7,2,8,7,5],
  ["K043","Idris Vine","Surgeon","Takes a moment to repeat the most important detail back.",5,4,6,9,5],
  ["K044","Quin Ryde","Rescue medic","Takes a moment to repeat the most important detail back.",4,5,6,9,6],
  ["K045","Bo Harrow","Apothecary","Takes a moment to repeat the most important detail back.",5,6,7,10,6],
  ["K046","Hale Crisp","Burn healer","Takes a moment to repeat the most important detail back.",4,5,7,9,5],
  ["K047","Rian Dusk","Dream counselor","Allows a beat of silence after speaking a private name.",7,5,6,7,7],
  ["K048","Ames Cork","Ship doctor","Takes a moment to repeat the most important detail back.",4,5,6,8,5],
  ["K049","Vera Slate","Glacier mayor","Separates a fact from its interpretation before asking a question.",4,5,7,7,6],
  ["K050","Eira Thorn","Census clerk","Separates a fact from its interpretation before asking a question.",3,6,8,6,6],
  ["K051","Freya Wick","Fuel minister","Separates a fact from its interpretation before asking a question.",3,6,6,7,6],
  ["K052","Jin Arra","Ice envoy","Separates a fact from its interpretation before asking a question.",3,5,6,7,6],
  ["K053","Rhea Kelm","Council whip","Separates a fact from its interpretation before asking a question.",3,7,6,6,6],
  ["K054","Lumi Crest","Treaty scribe","Separates a fact from its interpretation before asking a question.",4,5,7,7,7],
  ["K055","Ori Buck","Archery tutor","Names the danger first and keeps the next instruction short.",4,2,8,6,8],
  ["K056","Bran Stray","Tree surgeon","Uses small gestures and gives directions in the order they matter.",5,3,7,9,7],
  ["K057","Kip Lock","Poacher","Uses small gestures and gives directions in the order they matter.",5,2,7,9,6],
  ["K058","Talos Oak","Gate keeper","Names the danger first and keeps the next instruction short.",3,2,7,5,10],
  ["K059","Ezra Fenn","Falconer","Uses small gestures and gives directions in the order they matter.",4,2,7,9,7],
  ["K060","Will Grey","Night lookout","Repeats an unusual word or sound before drawing a conclusion.",6,5,8,6,6],
  ["K061","Rue Dart","Sky raider","Measures time in crossings and watches.",3,4,5,7,8],
  ["K062","Amani Sol","Air navigator","Measures time in crossings and watches.",3,5,6,6,7],
  ["K063","Vi Kettle","Rigging chief","Explains a problem through a physical demonstration.",6,3,7,6,5],
  ["K064","Yuki Gale","Signal officer","Repeats an unusual word or sound before drawing a conclusion.",4,3,8,5,7],
  ["K065","Lenna Pearl","Salvager","Measures time in crossings and watches.",3,3,6,7,6],
  ["K066","Petra Dawn","Privateer","Separates a fact from its interpretation before asking a question.",5,5,8,7,6],
  ["K067","Lio Vale","Road poet","Repeats an unusual word or sound before drawing a conclusion.",5,4,8,6,5],
  ["K068","Hari Moon","Pilgrim","Allows a beat of silence after speaking a private name.",5,4,6,7,6],
  ["K069","Tomas Quay","River merchant","Measures time in crossings and watches.",2,5,7,5,6],
  ["K070","Davi Elm","Caravan cook","Takes a moment to repeat the most important detail back.",4,5,6,9,5],
  ["K071","Noe Flint","Lamp tender","Names the danger first and keeps the next instruction short.",4,2,7,6,9],
  ["K072","Emil Frost","Map seller","Repeats an unusual word or sound before drawing a conclusion.",5,4,7,6,6],
  ["K073","Sora Moth","Fox courier","Allows a beat of silence after speaking a private name.",5,3,7,6,7],
  ["K074","Yun Ash","Cat broker","Separates a fact from its interpretation before asking a question.",4,6,7,6,7],
  ["K075","Nami Roe","Fox dancer","Repeats an unusual word or sound before drawing a conclusion.",5,4,7,5,7],
  ["K076","Fia Lune","Cat locksmith","Explains a problem through a physical demonstration.",7,2,8,7,5],
  ["K077","Rin Snow","Fox interpreter","Repeats an unusual word or sound before drawing a conclusion.",4,4,6,6,6],
  ["K078","Kira Dell","Cat baker","Takes a moment to repeat the most important detail back.",3,4,6,8,5],
  ["K079","Cato Ash","Lantern knight","Names the danger first and keeps the next instruction short.",4,2,7,5,9],
  ["K080","Rei West","Harbor knight","Names the danger first and keeps the next instruction short.",5,3,6,7,9],
  ["K081","Kellan Fox","Thorn knight","Names the danger first and keeps the next instruction short.",4,1,8,6,9],
  ["K082","Seth Mare","Bridge knight","Names the danger first and keeps the next instruction short.",4,2,7,7,9],
  ["K083","Ivan Lowe","Frost knight","Names the danger first and keeps the next instruction short.",4,2,7,6,10],
  ["K084","Leon Shade","Cedar knight","Names the danger first and keeps the next instruction short.",5,2,6,5,9],
  ["K085","Ana Grey","Ash monk","Allows a beat of silence after speaking a private name.",5,3,5,6,7],
  ["K086","Iris Low","Tide monk","Allows a beat of silence after speaking a private name.",6,4,5,6,8],
  ["K087","Yve Small","Bee monk","Uses small gestures and gives directions in the order they matter.",3,2,7,8,8],
  ["K088","Bastian Veil","Star wizard","Repeats an unusual word or sound before drawing a conclusion.",4,4,7,6,5],
  ["K089","Ivo Stone","Root wizard","Allows a beat of silence after speaking a private name.",7,4,6,6,8],
  ["K090","Nero Pale","Echo wizard","Allows a beat of silence after speaking a private name.",7,3,6,7,7],
  ["K091","Remus Glass","Frost wizard","Allows a beat of silence after speaking a private name.",6,3,6,8,8]
 ],sceneRows=[
  ["T001","One breath short","Chapter 01",3,{"G001":"E029","K007":"E009"},"A silver cat steps out of my shadow. Virelle Noct says “Astraing,” and suddenly the ground is coming up fast. Shadow catches my coat, Alphas counts my ribs and Dione goes quiet on thirteen. Something growls behind the cedars.","Stop at the growl. Renn is out of sight. The landing cannot be repeated.","Listen against the nearest trunk.","Back away into the strip of daylight."],
  ["T002","The second breath","Chapter 01",2,{"K007":"E007","K055":"E011"},"The air tastes of pennies. Between one growl and the next I hear someone taking a careful breath. Above me an arrow with a blunt red tip rests across a fork in the branches.","Reveal Renn only after contact. Ori’s arrow is a signal marker. Offer an unhurried retreat.","Answer the scout with an open hand.","Follow the brass pollen retreating across the mud."],
  ["T003","The small brass sun","Chapter 01",2,{"K001":"E035","K007":"E012"},"Something like a tooth turns in a puddle by my boot. Each time it catches, the woods fall silent. A woman in goggles holds up a rag with an empty brass-colored patch exactly its size.","Track custody. If untouched, the tooth sheds a trail of pollen. Neither choice identifies the animal.","Ask Mira to lift the tooth with her rag.","Leave it turning and mark the spot for Renn."],
  ["T004","Two little scratches","Chapter 01",3,{"K001":"E017","K055":"E008"},"Inside Mira’s watch lid, a tiny figure hangs above a scratched cedar. I recognize the torn seam on its coat. Ori turns the lid toward the sun and a second mark gleams beside the first.","A tracing preserves evidence. Sighting gives a route. Only the figure’s outline is certain.","Trace the scratches on birch bark.","Ask Ori to sight along the mark toward the ford."],
  ["T005","Lanterns upside down","Chapter 01",3,{"K015":"E009","K056":"E025","K007":"E011"},"At the ford every lantern flame points down. Mina shows me the dry stones. Beneath them a length of copper vibrates under Bran’s fingertips in time with the growl.","Confirm travel before arrival. Moving the wire warns the watch but may frighten the hidden creature.","Follow Mina over the dry stones.","Help Bran lift the copper clear of the roots."],
  ["T006","A trembling bowl","Chapter 02",4,{"K007":"E033","K056":"E014"},"Renn sets a pan of water on the roots. The ripples point to a white fox caught by the throat in a loop of bell wire. The growl rings through my teeth.","Only after investigation. Quote 20 minutes for careful release or one combat round for a cut. Do not charge both.","Unwind the loop slowly and keep the alarm intact.","Cut now and carry the flood warning by hand."],
  ["T007","A signal without sound","Chapter 02",4,{"K055":"E029","K060":"E017","K057":"E023"},"Will holds up two strips of cloth, both soaked red. The old flood code has only one red signal. Kip’s snare map shows a third watch post nobody marked on mine.","If the alarm works, test it first. Otherwise set a flood deadline and mark who actually received warning.","Ask Ori to send two blunt arrows to the post.","Walk the map with Kip to check the channel."],
  ["T008","Breakfast for nobody","Chapter 02",1,{"K006":"E012","K010":"E003","K024":"E006","K045":"E008"},"Eda lays a plate for the empty chair beside me. A shadow cat climbs into it, sniffs the bread and disappears between two ticks of the clock. Kit’s third loaf has risen all the way out of its tin.","Bo can rule out false sleep. Ledger yields a missing hour. Birch can identify a courier trail. Food still costs copper unless offered.","Compare the three dough marks with the inn ledger.","Ask Birch to follow the cat before its trail fades."],
  ["T009","A living name","Chapter 02",3,{"K058":"E009","K084":"E029","K042":"E020"},"Talos has barred the gate with a green branch. On the other side Leon supports a wounded weaver. Her unfinished shroud bears the gatekeeper’s name, and I can see him breathing.","Opening the gate gives shelter. Studying the weave shows the hours of living people can be assigned to the dead.","Vouch for a supervised crossing.","Ask Nell which thread can be cut safely."],
  ["T010","The knot I know","Chapter 02",2,{"K073":"E008","K031":"E012","K059":"E013"},"Sora’s mailbag jumps at my feet. A hawk drops a scrap of wire beside it. The knot turns the way my writing hand turns, and the tracks leading away end in a wet stamp from the harbor.","Ezra can identify the flight path. Never treat handedness as proof. If the fox remains trapped, the bag stays still.","Let Dagan take a print of the stamp.","Ask Sora to carry the wire in a separate pouch."],
  ["T011","The price of docking","Chapter 03",2,{"K002":"E025","K080":"E035"},"Asha Reef drops eleven minutes into a toll cup. A sliver of sunset vanishes from the water. I see the reflection of Rei’s missing sword long after the blade itself has passed under the pier.","The receipt identifies a second vessel. The net catches a blue vial. Keep any recovery conditional on the action.","Copy the captain’s receipt before it dries.","Ask Rei to raise the net under the cup."],
  ["T012","Six crews and one ebb","Chapter 03",3,{"K008":"E011","K086":"E017","G003":"E026"},"Six boats lean on the same last inch of tide. Salt flowers on my buckle as Iris lifts a shrine stone from the water. Jori has time to light just one channel.","Maelis can hold the ebb for one exchange. Record which crews still need help and when the tide turns.","Mark the deep channel for the loaded boats.","Move the shrine lamp to guide the shallow craft."],
  ["T013","Summer in a bottle","Chapter 03",2,{"K030":"E032","K002":"E012","K041":"E034"},"The fog opens like a curtain. A broker offers me a whole summer for my name, while Perrin quietly turns every hourglass on her stall upside down. The sand keeps falling toward the pier.","Never collect a name by implication. A missing clause or a draining channel leads toward customs.","Ask the broker to show the revocation clause.","Follow the sand with Sana before the fog returns."],
  ["T014","The glass that floats","Chapter 03",3,{"K041":"E024","K065":"E029","K048":"E009"},"I see a rope running straight down from Lenna’s clenched hands. Tied beneath the anchor is a case of blue bottles, light enough to raise the whole wreck. The quarantine label predates the first sick sailor.","Perrin knows the glassmaker’s mark. Do not open the case without discussing exposure and ownership.","Ask Ames to preserve the label for a hearing.","Help Lenna secure the case above the tide line."],
  ["T015","Tomorrow’s ink","Chapter 03",3,{"K002":"E026","K032":"E029","K066":"E022"},"Finn spreads a torn net over my knees. In the mesh are two receipts, each charging the same eleven minutes to a different boat. Petra holds up the confiscated mailbag and every seal on it bears tomorrow’s date.","If no copy exists, seek the harbor register. Reveal only the duplicate interval until a witness verifies the fraud.","Compare both serials with Asha’s copy.","Ask Petra to hand the mail to an independent clerk."],
  ["T016","Two words on the seal","Chapter 04",1,{"K003":"E007","K066":"E016"},"Lin Orra sets down a bowl of salt and turns her back. The envelope reads “My love” in my handwriting. “If you read it,” she says, “the sender will forget writing it.”","Let me define the addressee or leave it open. Warn separately before breaking the seal. Preserve the sender’s choice.","Keep it sealed and request Lin’s testimony.","Steam only the wax to examine the fold."],
  ["T017","Hills in the wax","Chapter 04",2,{"K003":"E011","G006":"E008","K032":"E024"},"I see a jagged ridge across the fold. Finn holds the envelope up to a dock lamp and three tiny chimneys appear above it. On the page beneath, erased ink gathers into beads.","Nera’s omen points to the beneficiary field. Keep sealed contents hidden. A steamed fold also gives a mine entrance.","Trace the skyline through the envelope.","Ask Lin to catch a bead on clean paper."],
  ["T018","The other mail route","Chapter 04",2,{"K066":"E029","K069":"E017","K074":"E032"},"A cat noses two bundles of salt on the steps. Yun offers a shipping license with no vessel named. Under the string I see the same broken mountain outline that crossed the letter.","The caravan route is lawful but slower. Testing a suspect license alerts its issuer.","Ask Tomas which caravan bought the salt.","Have Petra check the license against the seized mail."],
  ["T019","The passenger who stayed","Chapter 04",1,{"K069":"E018","K068":"E006","K025":"E029"},"A pilgrim has paid for two seats on the inland cart. Only one is occupied. Beside me Anya lays a practice sword across the vacant place so nobody can sell it again.","The missing rider is a lead, never proof of death. A seat on the cart requires an explicit fare or agreement.","Ask Hari how his twin signed the fare book.","Offer to guard the empty place while Anya questions the driver."],
  ["T020","A staircase in salt","Chapter 04",3,{"K074":"E009","K003":"E012","G005":"E006"},"For a moment we all remember the same staircase. Lin draws it for me in damp salt with her little finger. The top step matches the chimney mark, but the bottom ends under a sleeping worker’s name.","Velis offers a shared image only. Move toward the mountain after an agreed route and supply check.","Ask Yun to check the worker’s public shipping record.","Copy the stair count without disclosing the name."],
  ["T021","A street goes dark","Chapter 05",3,{"K009":"E022","K085":"E020","G002":"E029"},"I hear a hammer and a whole row of windows goes dark. Ana is reading miners’ names to the furnace. At the thirteenth name the fire leans aside like someone holding a door.","Saira shields one crossing. An idle hammer wakes a street but tilts the city. Track that cost before proceeding.","Ask Fen to idle one hammer under supervision.","Follow the drive belt past the open flame."],
  ["T022","The ratchet runs backward","Chapter 05",3,{"K037":"E011","K009":"E017"},"Renna puts a drop of red paint on a ratchet. I watch the same mark come round twice for a single pull of the chain. Fen finds a second stamp under the guard plate.","Copying preserves proof. Disconnection ends the double charge here and trips a maintenance alarm. Resolve the risk first.","Take a rubbing while the drive turns slowly.","Disconnect the spare stamp with Renna’s help."],
  ["T023","A root under the quarry","Chapter 05",4,{"K022":"E014","K033":"E007","K089":"E024"},"Koro lifts one palm and every pick stops. Under my boots something huge draws breath. A root thick as a ship’s mast is curled around the city’s anchor.","Ivo can test whether the root bears weight. The test supplies a design clue, never a completed counterweight.","Ask Koro to cancel the blast and mark the anchor.","Follow Arlo to the side tunnel for a safer cut."],
  ["T024","The marriage of glass","Chapter 05",2,{"K023":"E008","K029":"E026","K039":"E033"},"A wedding tune comes out of a cold locket. In the glass beside it Iona’s reflection is still turning a crank, although her hands lie flat on the bench. Voss slides a black cloth toward me.","The tune marks a lost day. The mirror reveals a second labor contract. Neither person’s memories belong to the party.","Cover the mirror and listen for a change in rhythm.","Ask Lea to identify the tune without opening the locket."],
  ["T025","A left-handed repair","Chapter 05",4,{"G009":"E022","K037":"E029","K001":"E035"},"Rusted nails stand to attention along the bench. Bel Tor traces a notch in the second stamp. “I taught that cut,” he says, and Mira looks down at her tools.","A technique can be taught. Distinguish a matching tool from a guilty hand. Offer the witness engine as an independent check.","Ask Bel to name everyone trained in the cut.","Have Renna reproduce it on a scrap cog."],
  ["T026","The right-hand lens","Chapter 06",2,{"K001":"E014","K023":"E011"},"Mira takes off her goggles. Through the left lens I see myself falling alone. Through the right, a hand reaches out of the sky a heartbeat too late.","Check cooldown and EU first. Alphas locates a timing key. Dione’s echo draws attention to a visible ledger name. No identification by magic.","Test the stopped wheel with Alphas for 6 EU.","Listen for emotional residue with Dione for 8 EU."],
  ["T027","Work after waking","Chapter 06",3,{"K029":"E029","K023":"E009","G005":"E019"},"Iona lifts a cup and her reflection misses it. Behind the glass a line of sleepers climbs the stairs I saw in salt. A chalk tally beside them counts the hours still owed.","Velis can show the staircase again if the earlier vision was missed. Consent is required to alter a contract.","Ask Iona whether to interrupt her own contract.","Measure one full cycle from outside the mirror."],
  ["T028","The tune in the pipes","Chapter 06",2,{"K039":"E033","K046":"E018","K033":"E012"},"I hear a wedding tune rattle through the clean-water line. Hale’s empty basins tremble in three different keys. Arlo sets a coal-black thumb on a valve marked with a snowflake.","Relief work slows the trail but earns a witness. Comparing rhythms gives a northern bearing, without releasing the memory.","Route clean water to the clinic first.","Ask Lea to compare the tune to her locket."],
  ["T029","The last furnace crew","Chapter 06",3,{"K071":"E024","K079":"E029","G002":"E007"},"Noe lights a row of empty lunch pails. By the light inside each one I can read a shift number. Cato counts nine people on the stairs and ten shadows on the wall.","Saira protects the furnace only. Do not strand the crew by silently advancing time. One shadow belongs to a delayed shift.","Check the unmatched shadow against the roll.","Escort the living crew to the lamps before the next strike."],
  ["T030","North on a broken dial","Chapter 06",3,{"K001":"E011","G009":"E017","K079":"E016"},"A brass pointer shivers under my hand. Every time the mountain hammer rests, it points north. Mira turns the dial over and finds the address of an observatory scored inside the rim.","If the key was missed, offer a supervised five-minute recovery at the stopped wheel before departing. Record inventory and supplies.","Fit the timing key if held and copy the bearing.","Request a paper route from the retiring watch."],
  ["T031","The end of a sentence","Chapter 07",3,{"K012":"E017","K050":"E035","G008":"E009"},"Snow rises from my boots. A man on the courthouse steps clears his throat and finishes a sentence he began thirty years ago. “And nobody asked the village.” Eira drops her pen.","Frost outlines a missing sheet. Osric knows when the pass closes. A hearing requires the witness’s agreement.","Ask the man whether he wants a public hearing.","Compare the winter roll with the last caravan list."],
  ["T032","An earring full of names","Chapter 07",2,{"K013":"E020","K051":"E024","G008":"E029"},"I hold my ear near a silver hoop on the ice. Every few breaths a diver’s name sounds inside it. Freya brings the only heater on the pass and asks how much evidence we can afford to melt.","Orren preserves the original hour beneath the lake. A chip can expose a date but never prove the spoken words true.","Keep the ice intact and take down the sequence.","Warm a single marked chip behind a windbreak."],
  ["T033","A map on the lining","Chapter 07",2,{"K016":"E006","K052":"E007","K019":"E032"},"Ora spreads a coat over my knees. Its lining shows a sky that only exists while the northern lights are moving. Tir’s sealed sunrise is already shining through the seams of his bag.","Do not spend the village’s sunrise. A copy locates the observatory. A joint deposit protects the map’s chain of custody.","Copy the stars by the faint light of the bag.","Ask Jin for a neutral room to preserve the coat."],
  ["T034","Three cuts in the ice","Chapter 07",4,{"K053":"E017","K044":"E011","K077":"E014"},"I feel a scratching under the lake before I see the marks. Rin translates them one at a time. “Too heavy. Split up. Soon.” At the far bank Rhea is waving for a vote.","The ice is the immediate danger. Count the actual rescuers and pause before advancing to any hearing.","Follow Quin’s rescue line in pairs.","Signal a delay so the stranded team can cross first."],
  ["T035","A tooth among the pieces","Chapter 07",3,{"K054":"E009","K026":"E008","G012":"E012"},"Lumi catches the melting seal in both palms. I count twelve fragments of wax and one brass tooth. Mei mouths the oath twice, once with a vowel the written version has lost.","The missing vowel changes “may” to “must.” Tavian can recognize a counterfeit but cannot establish who switched it.","Compare the tooth with the landing trace if available.","Ask Mei to read both versions to the clerk."],
  ["T036","No chair for the payer","Chapter 08",3,{"G012":"E029","K054":"E007","K050":"E014"},"Twelve chairs ring a clock. On the floor I find my coat, still wet from the fall. A clerk tells me that the person who pays is always welcome to stand.","Ask whose wet coat this could be if the original was retained. A duplicate is a clue. No instant wardrobe change.","Stand on the coat and demand the accounts.","Offer the floor to a willing witness first."],
  ["T037","The inn between minutes","Chapter 08",2,{"K034":"E011","K072":"E017","K026":"E024"},"Emil lays three maps side by side on a snowdrift. I can see an inn on the oldest one. A watch ticks under the ice where the doorway ought to be.","Recovery yields a stopped watch. Mapping identifies an erased district. Never send an unroped climber across moving ice by default.","Anchor Wyst’s retrieval rope and watch the crevasse.","Trace the inn’s boundary with Mei’s thaw symbols."],
  ["T038","A chair turns around","Chapter 08",3,{"K044":"E018","K077":"E029","G011":"E020"},"An empty chair turns to face the door. Cael Ash reads out the name of a woman buried before the tower was built. I find her thumbprint on yesterday’s levy.","A copied print proves the levy reached a closed account. It does not prove that the family knew.","Ask Quin to check the burial register privately.","Have Rin compare the prints without announcing the name."],
  ["T039","How a roof will fall","Chapter 08",4,{"K049":"E029","K083":"E009","K012":"E014"},"The mayor tips a board of flour over a model village. I watch the white drift bury the clinic in seconds. Ivan’s missing patrol marked a different path with little black stones.","Mark a potential evacuation route only. A northern avalanche map cannot certify the city’s landing zone.","Compare both paths from the sheltered ridge.","Ask Osric to clear the clinic route as a precaution."],
  ["T040","A clock made of weather","Chapter 08",2,{"K091":"E003","K052":"E009","G010":"E026"},"Remus taps a shard of frozen rain and an entire field of grain appears inside it. I can hear a low sound before each flash of light. People in the field are raising hands the court never counted.","The signal identifies the southern district. No vote occurs until a worker answers. Check the route and weather before departure.","Ask Jin to carry a summons to the fields.","Ask Arel to open a hearing where the workers stand."],
  ["T041","The extra pair of hands","Chapter 09",1,{"K078":"E033","K004":"E008","K075":"E024"},"Kira sets down a warm loaf and mends my loose cuff with three neat stitches. At the empty end of the table a second lump of dough is kneading itself. Her daughter left last spring.","Nami can demonstrate the local warning step. Leave the gift unconditional. Do not decide who owns the repeated work.","Ask Kira which morning the extra shift began.","Compare the flour on the board with Pella’s sleepwort."],
  ["T042","A right to the harvest","Chapter 09",2,{"K014":"E017","K078":"E029","G004":"E033"},"I split a seed husk and hear a woman asking for one morning off. Yselle has tied red ribbons around trees the city wants to use as ballast. Each ribbon is the length of a work shift.","Record each voluntary signature. A survey counts for Landfall only after checking terrain and obtaining local permission. Iri can preserve a copy.","Invite workers to sign individual withdrawals.","Help the farmers map a landing field clear of the orchard."],
  ["T043","The beekeeper’s gloves","Chapter 09",3,{"K017":"E007","K081":"E009","K043":"E018"},"A beekeeper waits at the well with the gloves on backward. Under one cuff I see the ink mark of a levy collector. Idris recognizes the handwriting on an order that emptied his clinic overnight.","Only a willing public witness qualifies for the Charter. A confidential statement stays private unless the speaker changes their mind.","Offer a confidential statement under Juna’s protection.","Ask whether the collector will testify in public with Kellan nearby."],
  ["T044","The rest in the hymn","Chapter 09",2,{"K027":"E011","K087":"E002","G004":"E024"},"Kest leaves one beat of the harvest song empty. The bees land. At my feet a field of grain casts the shadow of a tower with a staircase running up its side.","A rest day creates time to collect withdrawals, never automatic signatures. Count a clear pause as a clue to the stairs.","Let Yve set the rest day by the hive’s calendar.","Ask Kest to teach the silent beat to the mill crew."],
  ["T045","The apple step","Chapter 10",1,{"K007":"E001","K035":"E013","K038":"E003"},"Renn sits down to peel an apple. A stair forms under his boots. Jae’s oldest hound sets one paw on the air above it, and I hear a tin bird begin to sing.","A step holds while somebody below rests. Give the player the chance to turn back. The hound need not bear any weight.","Test the next step with Bethan’s toy.","Ask Jae which scent the hound is following."],
  ["T046","An hour of honest work","Chapter 10",2,{"K038":"E008","K043":"E011","K067":"E024"},"The waterwheel spins under a broken shaft. Lio sings me the distance between its teeth. Bethan’s little bird clicks in perfect time until it gets to the missing verse.","Require tools, a load test and permission. Only a working, tested rig grants the counterweight. A repaired mill can free time for a second attempt.","Refit the mill coupling and release a worker for one hour.","Rig an independent counterweight from the spare wheel."],
  ["T047","The names we can call","Chapter 10",2,{"K067":"E006","K070":"E032","K007":"E029"},"Davi has laid two tables on opposite sides of a blockade. I can see the lower steps through the steam. Lio leaves a space in the song for every person who promised to help.","Never invent a debt. Each accepted shift supports one segment. The counterweight can support a missing link if fitted.","Call a named ally whose promise is recorded.","Offer a shared meal and negotiate a fresh rest shift."],
  ["T048","The underside of noon","Chapter 10",4,{"K070":"E017","K007":"E011","G007":"E004"},"A second horizon reddens in the west. From the last stair I can see into the tower, and there is no bell inside. Every roof above me trembles when the hammer moves.","Confirm a complete supported route before arrival. The entire city rings. Offer a return to the landing survey if needed.","Check the load on the last step before climbing.","Ask Solen to show where the city’s shadow touches open ground."],
  ["T049","A thread on my shoulder","Chapter 11",3,{"G001":"E022","K020":"E012","K061":"E029"},"Virelle lifts a red thread from my shoulder. An identical thread runs from every roof below. “I asked you to play,” she says. “I never asked them.”","Virelle made the first bargain during a flood. Establish that the flood ended. Do not assume the player forgives her.","Ask Olin to suspend the bridge toll while people speak.","Hear Rue’s account of the ballast manifest in private."],
  ["T050","A false star over the docks","Chapter 11",4,{"K062":"E011","K005":"E017","K063":"E032","K064":"E009"},"Two distress stars blink in opposite windows. Amani spreads a storm chart over the sill. Beneath me, Vi is already cutting silk banners into rescue slings while Siv whispers a prediction she admits she made up.","Mark an evacuation plan only if exits, transport, destinations and a warning signal are agreed. Distinguish Siv’s rumor from an observed hazard.","Test Yuki’s beacon against the storm chart.","Plan a voluntary evacuation with Vi and Amani."],
  ["T051","The song inside the lock","Chapter 11",3,{"K021":"E008","K047":"E033","K076":"E011","K040":"E012"},"Six clocks strike six different hours. When I turn away from Fia’s box, the latch lifts and a nursery tune floats out. Darin sings a different last note from the one I hear.","The corrected interval can align a timing key. If lost, offer a separate supervised reconstruction. Never treat a dream as sworn testimony.","Compare the tune with Zia’s independent clocks.","Let Rian ask the dreamer whether the music may be shared."],
  ["T052","The width of a tooth","Chapter 11",5,{"K011":"E014","K082":"E029","G010":"E026","G001":"E022"},"The bridge is crowded with people waiting for the accounts. Ravel shows me his own signature on an exemption he swears he never wrote. Seth has put his shield between two drawn blades.","After safe separation and disclosure, the city drops one tooth. Arel calls for witnesses. No vote or pact is settled without the affected parties.","Read only the withdrawals authorized for public use.","Ask Virelle to cast the city’s shadow across the square."],
  ["T053","The last long calculation","Chapter 12",4,{"K018":"E011","K088":"E017","K036":"E029"},"Bastian draws a falling curve across a paper kite. Elna pins the first toll judgment to its tail. I can feel the pull of the bell ropes through the soles of my boots.","Before the final countdown, inventory the survey, evacuation, signatures, witness, timing key and counterweight. Quote the cost of any return journey.","Help Moss clear the spy kite from the brake line.","Have Elna check the first judgment for a right to pause."],
  ["T054","A blank line for refusal","Chapter 12",4,{"K028":"E029","K090":"E004","G012":"E009","K003":"E007"},"Nero catches the sound of the first bell in a glass. I can hear a quiet “until” beneath the ringing. Yara leaves a line blank on the draft charter so the next donor can write an ending.","Check eligibility openly. No fresh witness is presumed. A deadline must be set before entering the belfry.","Ask Lin to witness a revocable charter if she agrees.","Ask Tavian to inspect the proposed mechanical pause."],
  ["T055","Sixty seconds of sky","Chapter 12",5,{"K001":"E011","G001":"E014","G007":"E029","G012":"E017"},"For once Alphas and Dione agree. There is one minute left. Mira grips the brake and Virelle opens her hand. I can fit one rule on the strip of paper above the empty seat.","Always allow another proposal. Still Sky requires a working counterweight and timing key. Resolve in six-second rounds with a visible clock. Mira may hold for one round per decision. No automatic ending.","Order Landfall only with a safe survey and evacuation plan.","Propose the Charter with a willing witness and signed withdrawals."],
  ["T056","The letter at the end","Chapter 12",1,{"K001":"E016","G001":"E006","K003":"E033"},"The vibration in my hands changes. Lin has left room beneath the last entry for a single sentence in my own handwriting. Mira asks me who should hear it first.","Only after an outcome. Describe the actual landing, charter, temporary hold or agreed alternative first. Ask what became of the original letter. Preserve its earlier state and the exact clock before saving.","Write the next due hour and a warning for the people still at risk.","Choose a recipient for a private message and keep its words off the public roll."]
 ],moodRows=[
  ["E001","Calm","Joy",1,0,0,"Unclench one hand. Finish the thought without hurrying."],
  ["E002","Joy","Joy",2,0,1,"Let a smile interrupt a sentence. Share one small detail."],
  ["E003","Delight","Joy",3,-1,1,"Laugh before answering. Look for someone to share it with."],
  ["E004","Awe","Joy",2,-1,0,"Go still. Name the one thing that seems impossible."],
  ["E005","Gratitude","Joy",2,0,1,"Offer a small practical return. Thank the person by name."],
  ["E006","Longing","Joy",1,0,0,"Let the gaze linger on a familiar detail. Leave a wish unfinished."],
  ["E007","Attentive","Attention",1,1,0,"Lean closer and repeat the most important word."],
  ["E008","Curiosity","Attention",2,1,0,"Turn the object or idea around. Ask one precise question."],
  ["E009","Caution","Attention",3,1,-1,"Check the nearest way out and offer a reversible step."],
  ["E010","Confusion","Attention",2,-1,-1,"Stop mid-sentence. Ask which detail to trust."],
  ["E011","Focus","Attention",2,2,-1,"Count softly. Describe exactly one moving part."],
  ["E012","Suspicion","Attention",1,1,-1,"Keep a little distance. Ask for independent evidence."],
  ["E013","Startle","Fear",1,-1,-1,"Break off at the sound. Find its direction before speaking."],
  ["E014","Fear","Fear",2,-1,-1,"Take a half step back. Ask for a moment to think."],
  ["E015","Panic","Fear",3,-2,-2,"Give a fragment, a breath, then a clear request for help."],
  ["E016","Relief","Fear",2,0,1,"Exhale and lower the shoulders. Check who made it through."],
  ["E017","Anxiety","Fear",2,-1,-1,"Recheck a small detail. Ask how much time remains."],
  ["E018","Fatigue","Fear",1,-1,-1,"Pause to lean on something solid. Shorten the answer."],
  ["E019","Sadness","Loss",1,-1,-1,"Lower the voice. Notice what is missing."],
  ["E020","Grief","Loss",2,-2,-1,"Repeat a remembered phrase. Allow the silence to last."],
  ["E021","Loneliness","Loss",3,0,-1,"Make room beside the chair. Offer company indirectly."],
  ["E022","Regret","Loss",2,0,0,"Name one past decision and propose a small repair."],
  ["E023","Shame","Loss",2,-1,-1,"Look away before speaking. Keep a boundary around the cause."],
  ["E024","Hope","Loss",1,0,1,"Look for a single workable opening. Ask who might help."],
  ["E025","Irritation","Conflict",1,-1,-1,"Tap a finger. State the smallest thing that needs to change."],
  ["E026","Anger","Conflict",2,-1,-1,"Hold the gaze. Name the crossed boundary without a threat."],
  ["E027","Fury","Conflict",3,-2,-2,"Stop and step clear. Speak in clipped, deliberate phrases."],
  ["E028","Disgust","Conflict",2,-1,-1,"Draw back and name the offending detail. Offer an alternative."],
  ["E029","Resolve","Conflict",2,1,0,"Stand squarely. State one achievable next step."],
  ["E030","Pride","Conflict",1,0,1,"Show the result. Give credit where it was earned."],
  ["E031","Serenity","Rest",1,1,0,"Match the rhythm of the room. Speak after one full breath."],
  ["E032","Confidence","Rest",2,0,1,"Set down the plan in a clear, even voice."],
  ["E033","Tenderness","Rest",3,0,1,"Soften the voice. Offer help and wait for an answer."],
  ["E034","Embarrassment","Rest",2,-1,-1,"Glance away. Recover with a small, self-aware joke."],
  ["E035","Surprise","Rest",2,-1,0,"Blink twice. Test the unexpected fact aloud."],
  ["E036","Drowsiness","Rest",1,-2,-1,"Lose a word in a yawn. Ask someone to take the next watch."]
 ];
 const actors=Object.fromEntries(actorRows.map(([id,name,role,voice,focus,speech,composure,empathy,courage])=>[id,{id,name,role,voice,focus,speech,composure,empathy,courage}]));
 const scenes=Object.fromEntries(sceneRows.map(([id,name,chapter,tension,defaults,summary,guide,left,right])=>[id,{id,name,chapter,tension,defaults,summary,guide,left,right}]));
 const moods=Object.fromEntries(moodRows.map(([id,name,family,intensity,focus,speech,direction],i)=>[id,{id,name,family,intensity,focus,speech,direction,i}]));
 const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k),plain=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
 const shape=(o,keys)=>plain(o)&&Object.keys(o).length===keys.length&&keys.every(k=>own(o,k));
 const guard=ok=>{if(!ok)throw Error('Invalid Astraing scene, cast or emotion. Reload the current campaign.')};
 function validate(d){
  if(d===undefined)return;
  guard(shape(d,['version','active','scenes'])&&d.version===1&&plain(d.scenes)&&(d.active===null||own(d.scenes,d.active)));
  for(const [id,row] of Object.entries(d.scenes)){
   guard(own(scenes,id)&&shape(row,['lead','actors'])&&shape(row.actors,Object.keys(scenes[id].defaults))&&own(row.actors,row.lead));
   for(const x of Object.values(row.actors))guard(shape(x,['mood','used'])&&own(moods,x.mood)&&typeof x.used==='boolean');
  }
 }
 function enter(b,id){
  guard(own(scenes,id));validate(b.astraing);
  const d=b.astraing??={version:1,active:null,scenes:{}};
  d.active=id;
  if(!own(d.scenes,id)){
   const defaults=scenes[id].defaults;
   d.scenes[id]={lead:Object.keys(defaults)[0],actors:Object.fromEntries(Object.entries(defaults).map(([k,mood])=>[k,{mood,used:false}]))};
  }
  return d.scenes[id];
 }
 function current(b){
  if(!b?.astraing?.active)return null;
  validate(b.astraing);return b.astraing.scenes[b.astraing.active];
 }
 function choose(b,id,a,m){
  const row=current(b);
  guard(row&&b.astraing.active===id&&own(row.actors,a)&&(m===undefined||own(moods,m)));
  row.lead=a;
  if(m!==undefined&&row.actors[a].mood!==m)row.actors[a]={mood:m,used:false};
 }
 const clamp=(v,lo=0,hi=10)=>Math.max(lo,Math.min(hi,v));
 function resolve(actor,mood,tension,used=false){
  const a=actors[actor],m=moods[mood];
  guard(own(actors,actor)&&own(moods,mood)&&Number.isInteger(tension)&&tension>=0&&tension<=5);
  const sensitivity=['Fear','Conflict'].includes(m.family)?10-a.courage:a.empathy;
  const strength=clamp(m.intensity+Math.floor((tension+sensitivity-a.composure)/6),1,3);
  return {strength,focus:clamp(a.focus+(!used&&strength>1?m.focus:0)),speech:clamp(a.speech+(!used&&strength>1?m.speech:0))};
 }
 function cue(b,id){
  const row=current(b);guard(row&&own(row.actors,id));
  const {mood,used}=row.actors[id],scene=scenes[b.astraing.active];
  return {actor:id,mood,used,...resolve(id,mood,scene.tension,used)};
 }
 function packet(b){
  const row=current(b);if(!row)return '';
  const scene=scenes[b.astraing.active];
  return ['Astraing · '+scene.id+' / '+scene.name+' · tension '+scene.tension+'/5',
   'Scene reference, subject to established campaign events · '+scene.summary,
   'Private direction · '+scene.guide,
   'If still relevant, offer '+scene.left+' / '+scene.right+' or a free action. Never repeat a completed event.',
   'Use each actor’s own voice. Respect who is onstage. Never choose an action for the player. Check bonuses apply once to the named NPC only.',
   ...Object.keys(row.actors).map(id=>{
    const z=cue(b,id),a=actors[id],e=moods[z.mood];
    return (id===row.lead?'Lead · ':'')+a.name+' ('+id+') · '+e.name+' '+z.strength+'/3. '+e.direction+' '+a.voice+' · Focus '+z.focus+', Speech '+z.speech+(z.used?' (spent, base values)':' (next check)')+' · '+url+'faces/'+id+'/'+z.mood+'.webp';
   })].join('\n');
 }
 function check(b,id,kind,die,dc){
  guard(['focus','speech'].includes(kind)&&Number.isInteger(die)&&die>=1&&die<=20&&Number.isInteger(dc)&&dc>=1&&dc<=30);
  const z=cue(b,id),total=die+z[kind],base=actors[id][kind];
  current(b).actors[id].used=true;
  return {...z,kind,die,dc,total,delta:z[kind]-base,pass:total>=dc};
 }
 function describe(r){
  return actors[r.actor].name+' · '+moods[r.mood].name+' · '+r.kind+' '+r.die+' + '+r[r.kind]+' = '+r.total+' vs '+r.dc+' · '+(r.pass?'success':'miss')+(r.delta?' (mood '+(r.delta>0?'+':'')+r.delta+')':'');
 }
 // GM reactions are about the lead NPC, never a second roll against the player.
 function record(b,from,firstMessage,roll){
  const row=current(b);if(!row)return;
  for(const ev of b.events.slice(from)){
   if(!ev.engine||ev.astraing||ev.status!=='confirmed'||['start','award','adjust','record'].includes(ev.engine.type))continue;
   const lead=row.lead,z=cue(b,lead),a=actors[lead],e=moods[z.mood];
   const kind=['social','envoy','faction'].includes(ev.engine.type)?'speech':['attack','brace','cast','encounter','flee'].includes(ev.engine.type)?'focus':null;
   const result=kind?check(b,lead,kind,roll(),10):null;
   ev.astraing={scene:b.astraing.active,lead,cast:Object.keys(row.actors).map(id=>id===lead?z:cue(b,id)),result};
   const line='\n'+(result?describe(result):a.name+' · '+e.name+' '+z.strength+'/3')+'\nGM cue · '+(result?(result.pass?'Respond clearly. ':'Hesitate before responding. '):'')+e.direction;
   const msg=b.messages.slice(firstMessage).find(m=>m.source===ev.id&&m.role==='gm');
   if(msg&&msg.text.length+line.length<=20000)msg.text+=line;
   if(ev.text.length+line.length<=20000)ev.text+=line;
  }
 }
 return {url,actors,scenes,moods,validate,enter,current,choose,resolve,cue,packet,check,describe,record};
}
if(typeof module!=='undefined'&&module.exports)module.exports=createTheatre;else window.AtlasStage=createTheatre();
