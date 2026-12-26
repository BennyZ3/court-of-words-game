/**
 * The Royal Oracle's secret words, easiest first. Original definitions written for this game.
 * One word per line: WORD|Category|Definition. A definition must never contain its own word.
 */
export const levels = ["Familiar", "Curious", "Challenging", "Obscure", "Expert"];

const familiar = `
CANDLE|Lighting|A wick in wax that burns to give light.
MEADOW|Landscape|A grassy field, often filled with wildflowers.
PUZZLE|Pastimes|A problem designed to test ingenuity.
GARDEN|Outdoors|A place for growing plants.
WINDOW|Architecture|An opening that admits light.
BUTTON|Clothing|A small fastening or pressable control.
BUTTERFLY|Insects|An insect with broad, often colourful wings.
CHAMPION|Competition|A winner or a supporter of a cause.
BLANKET|Bedding|A warm covering for a bed.
BRIDGE|Structures|A crossing built over water or a road.
CASTLE|Buildings|A fortified home for nobility.
DOLPHIN|Sea life|A clever marine mammal that breathes through a blowhole.
FEATHER|Birds|One of the light growths covering a bird.
GUITAR|Music|A stringed instrument that is strummed or plucked.
HAMMER|Tools|A hand tool for driving nails.
ISLAND|Geography|Land surrounded by water.
JACKET|Clothing|A short coat.
KITCHEN|Rooms|The room where meals are prepared.
LADDER|Tools|Rungs between two rails, used for climbing.
MARKET|Shopping|A gathering of stalls selling goods.
NAPKIN|Dining|A cloth or paper square for wiping your mouth.
ORCHARD|Outdoors|Land planted with fruit trees.
PILLOW|Bedding|A soft support for a sleeping head.
RAINBOW|Weather|An arc of colours seen when sun meets showers.
SANDWICH|Food|A filling between slices of bread.
THUNDER|Weather|The rumble that follows lightning.
UMBRELLA|Accessories|A folding canopy that keeps you dry.
VILLAGE|Places|A small rural community.
WHISTLE|Sound|A shrill note blown through pursed lips.
BALLOON|Celebrations|A rubber bag filled with air or gas.
PENGUIN|Birds|A flightless bird at home in icy seas.
CUSHION|Furnishings|A padded square that softens a seat.
TEAPOT|Kitchenware|A spouted vessel for brewing a hot drink.
SNOWMAN|Winter|A frosty figure, often with a carrot nose.
PIRATE|Seafaring|A robber who roams the seas.
BASKET|Containers|A woven carrier with a handle.
MIRROR|Furnishings|A surface that shows your reflection.
SPIDER|Creatures|An eight-legged spinner of webs.
TICKET|Travel|A slip that proves you have paid to enter or ride.
PICNIC|Food|A packed meal eaten outdoors.
ANCHOR|Seafaring|A heavy hook that holds a ship in place.
APRON|Clothing|A cover worn over your front while cooking.
BAKERY|Shopping|A shop where fresh bread is made and sold.
BANANA|Food|A curved yellow fruit that you peel.
BICYCLE|Transport|Two wheels powered by pedals.
BISCUIT|Food|A small crisp treat, often dunked in tea.
BUCKET|Containers|An open pail for carrying water.
CACTUS|Plants|A spiny desert dweller that stores water.
CAMERA|Tools|A device for taking photographs.
CARPET|Furnishings|A thick woven floor covering.
CARROT|Food|A crunchy orange root.
CHIMNEY|Architecture|A channel that carries smoke up through the roof.
CIRCUS|Celebrations|A travelling show with acrobats and clowns.
CURTAIN|Furnishings|Cloth drawn across to shut out the light.
DENTIST|People|Someone who looks after your teeth.
DESERT|Geography|A dry region where very little rain falls.
DRAGON|Fantasy|A winged beast of legend that breathes fire.
ELEPHANT|Animals|A huge grey mammal with a trunk.
FARMER|People|Someone who grows crops or raises livestock.
FOREST|Landscape|A large area thick with trees.
GIRAFFE|Animals|The tallest animal, with a very long neck.
HELMET|Clothing|A hard hat that protects your head.
JUNGLE|Landscape|Dense tropical growth, alive with animals.
KETTLE|Kitchenware|A pot with a spout for boiling water.
KITTEN|Animals|A baby cat.
LEMON|Food|A sour yellow citrus fruit.
LIBRARY|Books|A place to borrow something to read.
LION|Animals|A big cat whose male has a shaggy mane.
MAGNET|Physics|An object that attracts iron.
MERMAID|Fantasy|A sea maiden with the tail of a fish.
MONKEY|Animals|A nimble primate that often swings from trees.
MUSHROOM|Food|An edible fungus with a stalk and cap.
NEEDLE|Tools|A thin pointed tool that pulls thread through cloth.
OCTOPUS|Sea life|A soft sea creature with eight arms.
PANCAKE|Food|Thin batter fried flat and often flipped.
PARROT|Birds|A colourful bird that can copy speech.
PENCIL|Writing|A wooden stick with a graphite core.
PEPPER|Food|A hot spice found beside the salt.
PLANET|Astronomy|A large round body circling a star.
POCKET|Clothing|A small pouch sewn into trousers or a coat.
PRINCESS|People|The daughter of a king or queen.
PUMPKIN|Food|A large orange squash carved at Halloween.
RABBIT|Animals|A burrowing animal with long ears.
ROBOT|Tools|A machine that carries out tasks by itself.
ROCKET|Transport|A craft that blasts off into space.
SADDLE|Accessories|A leather seat strapped to a horse.
SCARF|Clothing|A long strip of fabric wrapped around the neck.
SCHOOL|Study|A place where children go to learn.
SHADOW|Lighting|A dark shape cast when something blocks the sun.
SQUIRREL|Animals|A bushy-tailed climber that hoards nuts.
STATUE|Art|A carved or cast figure.
SUITCASE|Travel|Luggage with a handle, packed for a trip.
SUNFLOWER|Plants|A tall bloom with yellow petals and edible seeds.
TIGER|Animals|A large striped cat.
TRACTOR|Farming|A powerful vehicle that pulls a plough.
TRUMPET|Music|A bright brass instrument with three valves.
TUNNEL|Structures|A passage dug underground.
TURTLE|Animals|A slow reptile with a hard shell.
VIOLIN|Music|A small stringed instrument played with a bow.
WIZARD|Fantasy|A man with magical powers and often a pointed hat.
AIRPORT|Travel|Where planes take off and land.
ALMOND|Food|An oval nut used to make marzipan.
APPLE|Food|A crisp fruit that grows on trees.
AUTUMN|Time|The season when leaves fall.
BATHTUB|Furnishings|A large basin you fill and soak in.
BEACH|Landscape|A sandy or pebbly shore.
BEAVER|Animals|A flat-tailed rodent that builds dams.
BLOSSOM|Plants|Flowers that open on a tree in spring.
BOTTLE|Containers|A narrow-necked vessel for liquids.
BRACELET|Accessories|Jewellery worn around the wrist.
BREAKFAST|Food|The first meal of the day.
BROCCOLI|Food|A green vegetable that looks like a tiny tree.
BUBBLE|Pastimes|A thin floating ball of soap and air.
BUFFALO|Animals|A heavy horned grazing beast.
CABBAGE|Food|A round vegetable of tightly packed leaves.
CALENDAR|Time|A chart of days, weeks and months.
CANOE|Transport|A narrow boat moved with a paddle.
CARTOON|Art|A funny drawing or animated film.
CHEESE|Food|A dairy product made from curds.
CHERRY|Food|A small red fruit with a stone.
CHICKEN|Birds|A farm animal kept for its eggs.
CHOCOLATE|Food|A sweet treat made from cocoa beans.
CLOUD|Weather|A drifting mass of water droplets in the sky.
COCONUT|Food|A large hairy husk holding white flesh and milk.
COFFEE|Drinks|A hot pick-me-up brewed from roasted beans.
COOKIE|Food|A small flat baked treat, often with chocolate chips.
CRAYON|Art|A coloured wax stick for drawing.
CROCODILE|Animals|A large river reptile with powerful jaws.
CROWN|Accessories|A jewelled ring worn by a king or queen.
CUPCAKE|Food|A little iced sponge baked in a paper case.
DAISY|Plants|A small white flower with a yellow centre.
DIAMOND|Materials|A sparkling gem that is extremely hard.
DINOSAUR|Animals|An extinct reptile that once ruled the Earth.
DOCTOR|People|Someone trained to treat illness.
DONKEY|Animals|A long-eared relative of the horse.
DRAWER|Furnishings|A sliding box in a desk or chest.
EAGLE|Birds|A powerful bird of prey with sharp eyesight.
ENGINE|Transport|The machine that powers a car.
ENVELOPE|Writing|A paper cover for a letter.
FAIRY|Fantasy|A tiny winged being with a wand.
FINGER|Body|One of the digits on your hand.
FLAMINGO|Birds|A pink wader that stands on one leg.
FOOTBALL|Sport|A team game of kicking and scoring goals.
FOUNTAIN|Structures|An ornamental jet of water.
GARLIC|Food|A pungent bulb said to repel vampires.
GHOST|Fantasy|A spirit said to haunt old houses.
GLOVE|Clothing|A covering for the hand with separate fingers.
GORILLA|Animals|The largest of the apes.
GRAPE|Food|A small juicy fruit used to make wine.
HAMSTER|Animals|A small pet that stuffs its cheeks with food.
HEDGEHOG|Animals|A small spiny animal that rolls into a ball.
HONEY|Food|A sweet golden syrup made by bees.
HOSPITAL|Buildings|Where sick and injured people are treated.
JELLYFISH|Sea life|A soft drifting creature with stinging tentacles.
KANGAROO|Animals|A hopping Australian animal with a pouch.
KEYBOARD|Tools|A panel of keys for typing.
LETTUCE|Food|A leafy green used in salads.
LIGHTNING|Weather|A bright electrical flash in a storm.
LOBSTER|Sea life|A shellfish with two large claws.
MAGICIAN|People|A performer who pulls rabbits from hats.
MITTEN|Clothing|A hand warmer with one section for four fingers.
MOUNTAIN|Landscape|A very high, steep peak.
NECKLACE|Accessories|Jewellery that hangs around the throat.
NOTEBOOK|Writing|Blank pages bound together for jotting.
ORANGE|Food|A round citrus fruit, or its colour.
OSTRICH|Birds|A huge flightless runner that lays giant eggs.
PAINTER|People|An artist who works with brushes.
PANDA|Animals|A black and white bear that eats bamboo.
PEANUT|Food|A snack that grows underground in a pod.
PIANO|Music|A large instrument with black and white keys.
PILOT|People|Someone who flies a plane.
PIZZA|Food|A flat round of dough topped with cheese and tomato.
POSTCARD|Travel|A holiday picture mailed without an envelope.
POTATO|Food|A starchy root turned into chips and mash.
RIVER|Landscape|A large stream flowing towards the sea.
SAILOR|People|A member of a ship's crew.
SANDAL|Clothing|An open shoe with straps.
SCISSORS|Tools|Two joined blades for cutting paper.
SEAGULL|Birds|A coastal bird that steals chips.
SHOULDER|Body|The joint between your arm and neck.
SKELETON|Body|The frame of bones inside you.
SNAIL|Animals|A slow creature that carries a spiral shell.
SPOON|Kitchenware|A utensil for eating soup.
STRAWBERRY|Food|A soft red fruit dotted with seeds.
SWEATER|Clothing|A warm knitted pullover.
TEACHER|People|Someone who runs lessons in a classroom.
TOMATO|Food|A red fruit used in ketchup.
TOOTHBRUSH|Tools|A small bristled tool for cleaning your mouth.
TRIANGLE|Shapes|A figure with three sides.
VOLCANO|Landscape|A mountain that can erupt with lava.
WAGON|Transport|A four-wheeled cart pulled by horses.
WATERFALL|Landscape|A river tumbling over a cliff.
ZEBRA|Animals|A striped African relative of the horse.
CAMEL|Animals|A humped desert animal.
CROISSANT|Food|A flaky, curved French pastry.
DUSTBIN|Containers|A container for household rubbish.
LAWNMOWER|Tools|A machine for cutting grass.
PEACOCK|Birds|A bird with a dazzling fan of tail feathers.
POPCORN|Food|A puffed snack eaten at the cinema.
SCARECROW|Farming|A straw figure that guards a field.`;

const curious = `
COMPASS|Navigation|An instrument for finding direction.
GLACIER|Geography|A slow-moving mass of ice.
VELVET|Textiles|Fabric with a short, soft pile.
ECLIPSE|Astronomy|The obscuring of one celestial body by another.
LANTERN|Lighting|A lamp inside a protective case.
ORBIT|Astronomy|A curved path around another body.
MOSAIC|Art|A picture assembled from small pieces.
TUNDRA|Geography|A cold, largely treeless landscape.
ANTIQUE|Collecting|A valued object from an earlier age.
BLIZZARD|Weather|A severe snowstorm with strong winds.
CAVERN|Geography|A large underground chamber.
DYNASTY|History|A line of rulers from one family.
EMBER|Fire|A glowing fragment left as flames die down.
FALCON|Birds|A fast bird of prey.
GONDOLA|Transport|A slender Venetian boat.
HARVEST|Farming|The gathering of ripe crops.
IVORY|Materials|The creamy substance of an elephant's tusks.
JIGSAW|Pastimes|A picture cut into interlocking pieces.
KEYSTONE|Architecture|The central wedge that locks an arch.
LULLABY|Music|A gentle song to send a child to sleep.
MARBLE|Materials|A veined stone prized by sculptors.
NOMAD|People|A wanderer with no fixed home.
ORIGAMI|Art|The Japanese craft of folding paper.
PARCHMENT|Writing|Animal skin prepared for ink.
QUARRY|Industry|A pit from which stone is cut.
RAPIER|Weapons|A slim sword made for thrusting.
SATCHEL|Accessories|A bag with a long shoulder strap.
TAPESTRY|Textiles|A woven picture hung on a wall.
UTOPIA|Ideas|An imagined perfect society.
VOYAGE|Travel|A long journey, often by sea.
WALNUT|Food|A wrinkled kernel in a hard round shell.
ZEPPELIN|Transport|A rigid airship.
BAGPIPE|Music|A wind instrument squeezed under the arm.
CINNAMON|Food|A sweet spice made from bark.
DRAWBRIDGE|Architecture|A hinged crossing raised to protect a fortress.
HOURGLASS|Time|Two bulbs through which sand runs.
MONSOON|Weather|A seasonal wind that brings heavy rain.
PENDULUM|Physics|A weight that swings to and fro.
SAFFRON|Food|A costly golden spice from crocuses.
TRELLIS|Outdoors|A lattice that supports climbing plants.
ABACUS|Tools|A counting frame with sliding beads.
ACROBAT|People|A performer of daring tumbles and balances.
ALCHEMY|History|The old quest to turn base metal into gold.
ALCOVE|Architecture|A recess set back into a wall.
AMBER|Materials|Fossilised tree resin, golden and sometimes holding insects.
AMULET|Accessories|A charm worn to ward off harm.
AQUEDUCT|Structures|A Roman-style channel that carries water across a valley.
ARCHIPELAGO|Geography|A scattered group of islands.
ARMADA|Seafaring|A great fleet of warships.
AVALANCHE|Winter|A mass of snow crashing down a mountain.
BALLAD|Music|A song that tells a story.
BAROMETER|Weather|An instrument that measures air pressure.
BAZAAR|Shopping|A bustling market of the Middle East.
BONSAI|Plants|A tree kept miniature by careful pruning.
BOOMERANG|Toys|A curved throwing stick that comes back.
CARAVAN|Travel|A group of traders crossing the desert together.
CATAPULT|Weapons|A siege engine for hurling rocks.
CHANDELIER|Lighting|A branched fitting that sparkles from the ceiling.
CHISEL|Tools|A sharp-edged tool for carving wood or stone.
CITADEL|Buildings|A stronghold guarding a city.
COBBLER|People|Someone who mends shoes.
CORSET|Clothing|A tightly laced garment that shapes the waist.
CRYPT|Rooms|A burial chamber beneath a church.
CUTLASS|Weapons|A short curved sword favoured by sailors.
DELTA|Geography|The fan of land where a river meets the sea.
DOMINO|Games|A tile marked with two sets of dots.
EASEL|Art|A stand that props up a painter's canvas.
EMERALD|Materials|A precious green gem.
FJORD|Geography|A deep inlet between steep cliffs.
FOSSIL|Science|Ancient life preserved in rock.
FRESCO|Art|A painting made on wet plaster.
GARGOYLE|Architecture|A grotesque stone waterspout on a church.
GAZEBO|Outdoors|A small open-sided summer house with a view.
GEYSER|Geography|A hot spring that shoots up jets of steam.
GRANITE|Materials|A hard speckled rock used for worktops.
HAMMOCK|Bedding|A hanging bed slung between two trees.
HERMIT|People|Someone who lives alone, often for religious reasons.
HIEROGLYPH|Writing|A picture symbol used in ancient Egypt.
IGLOO|Buildings|A domed shelter built from blocks of snow.
JAVELIN|Sport|A light spear thrown for distance.
KIMONO|Clothing|A wide-sleeved Japanese robe.
LAGOON|Sea|Shallow water sheltered by a reef or sandbank.
LOCUST|Insects|A crop-destroying hopper that travels in swarms.
MANUSCRIPT|Writing|An author's text before it is printed.
METEOR|Astronomy|A streak of light from burning space rock.
MIRAGE|Weather|A shimmer of water that is not really there.
MUMMY|History|A preserved body wrapped in bandages.
OASIS|Geography|A green spot with water in the desert.
OBELISK|Structures|A tall four-sided pillar with a pointed top.
OMELETTE|Food|Beaten eggs cooked in a pan and folded.
PAGODA|Buildings|An Asian temple tower with many curving roofs.
PAPYRUS|Writing|A reed used by Egyptians as an early form of paper.
PERISCOPE|Tools|A tube of mirrors that lets a submarine see above water.
PORCELAIN|Materials|Fine white ceramic used for teacups.
QUIVER|Containers|A case for carrying arrows.
SCARAB|Insects|A beetle sacred to the ancient Egyptians.
SEXTANT|Navigation|A sailor's instrument for measuring the height of the sun.
SPHINX|Fantasy|A riddling creature with a lion's body and a human head.
TOTEM|Art|A carved emblem of a clan, often on a pole.
TYPHOON|Weather|A violent tropical storm of the western Pacific.
ACCORDION|Music|A squeezebox with bellows and keys.
ADOBE|Materials|Sun-dried brick made of clay and straw.
AGATE|Materials|A banded ornamental stone.
ALBATROSS|Birds|A seabird with an enormous wingspan.
ALLIGATOR|Animals|A broad-snouted reptile of American swamps.
ALMANAC|Books|A yearly volume of dates, tides and forecasts.
AMETHYST|Materials|A purple variety of quartz.
AMPHIBIAN|Animals|A creature at home in water and on land.
ANTELOPE|Animals|A swift, graceful grazer with horns.
ANVIL|Tools|A heavy iron block on which metal is hammered.
APOTHECARY|People|An old-fashioned maker and seller of medicines.
AQUARIUM|Sea life|A glass tank for keeping fish.
ARCHER|People|Someone who shoots with a bow.
ARMADILLO|Animals|A burrowing animal with bony plates.
ARTICHOKE|Food|A thistle-like vegetable with an edible heart.
ASTEROID|Astronomy|A rocky body circling the Sun.
ATRIUM|Architecture|A tall central hall with a glass roof.
AVOCADO|Food|A creamy green fruit with a large stone.
BALCONY|Architecture|A railed platform outside an upper window.
BALLERINA|People|A dancer who performs on the tips of her toes.
BAMBOO|Plants|A giant woody grass with hollow stems.
BARNACLE|Sea life|A shellfish that clings to ships' hulls.
BASILISK|Fantasy|A legendary serpent whose glance could kill.
BASSOON|Music|A long, low-pitched woodwind instrument.
BATTLEMENT|Architecture|A notched wall along the top of a castle.
BEACON|Navigation|A light or fire set up as a signal.
BELLOWS|Tools|A device squeezed to blow air at a fire.
BERET|Clothing|A soft, flat French cap.
BLACKSMITH|People|A craftsman who shapes hot iron.
BLUEPRINT|Architecture|A detailed technical plan.
BOBSLEIGH|Sport|A racing sled steered down an icy track.
BOUTIQUE|Shopping|A small, stylish clothes shop.
BRAMBLE|Plants|A prickly bush that bears dark berries.
BRIGADE|History|A large unit of soldiers.
BROCADE|Textiles|Rich fabric woven with a raised pattern.
BUCCANEER|Seafaring|A robber of the Caribbean seas.
BUNGALOW|Buildings|A house with only one storey.
CALLIGRAPHY|Writing|The art of beautiful lettering.
CAMOUFLAGE|Secrecy|Colouring that blends into the background.
CANOPY|Structures|A covering hung or held overhead.
CANYON|Landscape|A deep, steep-sided gorge.
CARAMEL|Food|Sugar cooked until golden brown.
CARDAMOM|Food|An aromatic pod used in curries and chai.
CARIBOU|Animals|The North American name for a reindeer.
CARNIVAL|Celebrations|A festive season of parades and costumes.
CAROUSEL|Pastimes|A fairground ride of revolving wooden horses.
CARTOGRAPHER|People|A person who draws maps.
CASHMERE|Textiles|Very soft wool from a goat.
CATACOMB|Places|An underground cemetery of tunnels.
CATHEDRAL|Buildings|The principal church of a bishop.
CENTAUR|Fantasy|A mythical being, half human and half horse.
CHAMELEON|Animals|A lizard that changes colour.
CHARCOAL|Art|Burnt wood used for sketching or grilling.
CHARIOT|Transport|A two-wheeled vehicle raced by the Romans.
CHEETAH|Animals|The fastest creature on land.
CHRYSALIS|Insects|The case in which a caterpillar transforms.
CLARINET|Music|A single-reed woodwind instrument.
COBRA|Animals|A venomous snake that spreads a hood.
COCOON|Insects|A silky case spun by a larva.
COLOSSEUM|Buildings|A giant amphitheatre where gladiators fought.
COMET|Astronomy|An icy body that trails a glowing tail.
CONSTELLATION|Astronomy|A pattern of stars with a name.
CORAL|Sea life|Tiny animals whose skeletons build reefs.
CORIANDER|Food|A herb that some people think tastes of soap.
COURTYARD|Architecture|An open space enclosed by walls.
COYOTE|Animals|A wild dog of the North American plains.
CRATER|Landscape|A bowl-shaped hole left by an impact.
CROSSBOW|Weapons|A weapon that fires bolts with a trigger.
CRUCIBLE|Science|A pot in which metals are melted.
CRUSADE|History|A medieval holy war.
CRUSTACEAN|Sea life|A hard-shelled animal such as a crab.
CRYSTAL|Materials|A clear mineral with flat, regular faces.
CURATOR|People|The keeper of a museum collection.
CYCLONE|Weather|A violent storm that spins around a calm centre.
CYPRESS|Plants|A tall, dark evergreen common in Tuscany.
DAGGER|Weapons|A short stabbing blade.
DECOY|Secrecy|A fake used to lure or distract.
DIORAMA|Art|A three-dimensional miniature scene.
DRAGONFLY|Insects|A long-bodied hunter that hovers over ponds.
DROMEDARY|Animals|A camel with a single hump.
DUNGEON|Places|A dark prison beneath a castle.
EBONY|Materials|A dense black wood used for piano keys.
ECHO|Sound|A noise that bounces back to you.
ELIXIR|Medicine|A magical potion said to cure all ills.
EMBROIDERY|Textiles|Decorative needlework on cloth.
EMPEROR|People|The ruler of many lands.
EQUATOR|Geography|An imaginary line around the middle of the Earth.
ESPRESSO|Drinks|A small, strong shot of coffee.
ESTUARY|Geography|The wide mouth where a river meets the tide.
EUCALYPTUS|Plants|An Australian tree whose leaves feed koalas.
EXCAVATE|History|To dig carefully for buried remains.
FERRET|Animals|A slender pet related to the weasel.
FIREFLY|Insects|A beetle that glows in the dark.
FLINT|Materials|A hard stone that sparks when struck.
FLOTILLA|Seafaring|A small group of ships.
FORGE|Industry|A furnace where metal is heated and shaped.
FORTRESS|Buildings|A stronghold built to resist attack.
FOUNDRY|Industry|A factory where molten metal is cast.
FRIGATE|Seafaring|A fast, medium-sized warship.
GALAXY|Astronomy|A vast system of billions of stars.
GALLEON|Seafaring|A large Spanish sailing ship of old.
GARLAND|Celebrations|A wreath or string of flowers.
GAZELLE|Animals|A small, fast antelope of African plains.
GINGERBREAD|Food|A spiced biscuit often cut into little men.
GLADIATOR|History|A Roman who fought to entertain crowds.
GOBLET|Kitchenware|A drinking cup with a stem.
GOBLIN|Fantasy|A small, ugly, mischievous creature.
GRIFFIN|Fantasy|A beast with an eagle's head and a lion's body.
GROTTO|Places|A small, picturesque cave.
GUILLOTINE|History|A falling blade used during the French Revolution.
HARPOON|Weapons|A barbed spear on a rope for hunting whales.
HARPSICHORD|Music|A keyboard instrument that plucks its strings.
HELICOPTER|Transport|An aircraft lifted by spinning rotors.
HERON|Birds|A long-legged bird that stands still to fish.
HIBERNATE|Animals|To sleep through the cold months.
HICKORY|Plants|A tough American wood used for smoking meat.
HOLOGRAM|Science|A three-dimensional image made with lasers.
HORIZON|Landscape|The line where earth seems to meet sky.
HURRICANE|Weather|A violent tropical storm over the Atlantic.
HYDRA|Fantasy|A many-headed serpent slain by Hercules.
HYENA|Animals|A scavenger with a cackling laugh.
IGUANA|Animals|A large lizard with a spiny crest.
INFERNO|Fire|A huge and uncontrolled blaze.
ISTHMUS|Geography|A thin strip of land joining two larger ones.
JACKAL|Animals|A doglike scavenger of Africa and Asia.
JAGUAR|Animals|A spotted big cat of South America.
JASMINE|Plants|A climber with sweet-smelling white flowers.
JESTER|People|A fool who entertained a royal court.
JUGGLER|People|A performer who keeps several balls in the air.
KAYAK|Transport|A covered boat moved with a double-ended paddle.
KRAKEN|Fantasy|A colossal sea monster of Norse legend.
LABORATORY|Science|A room for conducting experiments.
LACQUER|Materials|A glossy varnish applied to wood.
LANDSLIDE|Landscape|A sudden fall of earth down a slope.
LAVENDER|Plants|A fragrant purple herb used in sachets.
LEOPARD|Animals|A spotted cat that drags its prey up trees.
LICHEN|Plants|A crusty growth found on rocks and bark.
LIGHTHOUSE|Navigation|A coastal tower that warns ships.
LIMERICK|Writing|A humorous verse of five lines.
LYNX|Animals|A wild cat with tufted ears.
MACAROON|Food|A small sweet made with coconut or almonds.
MAHOGANY|Materials|A reddish-brown tropical hardwood.
MANDOLIN|Music|A small, pear-shaped relative of the lute.
MANGROVE|Plants|A tropical tree with roots in salty water.
MANSION|Buildings|A very large, grand house.
MARATHON|Sport|A race of just over 26 miles.
MARIONETTE|Toys|A puppet worked by strings.
MARMALADE|Food|A preserve made from Seville oranges.
MASQUERADE|Celebrations|A ball at which guests hide their faces.
MAUSOLEUM|Buildings|A grand building that houses tombs.
MEDALLION|Accessories|A large round pendant.
MENAGERIE|Animals|A private collection of exotic beasts.
METRONOME|Music|A ticking device that keeps the beat.
MICROSCOPE|Science|An instrument that magnifies tiny things.
MINARET|Architecture|The slender tower of a mosque.
MINOTAUR|Fantasy|The bull-headed monster of Crete.
MINSTREL|People|A wandering medieval singer.
MOLASSES|Food|Thick, dark syrup left over from sugar making.
MONASTERY|Buildings|A home for monks.
MONOCLE|Accessories|A single lens worn over one eye.
MOSQUITO|Insects|A biting fly that can spread malaria.
MUSKET|Weapons|A long gun used by early infantry.
MUSTANG|Animals|A wild horse of the American West.
NARWHAL|Sea life|An Arctic whale with a spiral tusk.
NEBULA|Astronomy|A glowing cloud of gas and dust in space.
NECTAR|Plants|The sugary liquid that attracts bees.
NUTMEG|Food|A spice grated over custard.
OBSIDIAN|Materials|Black glass formed from cooled lava.
ORACLE|People|A priestess who foretold the future.
ORCHID|Plants|An exotic, delicate houseplant.
OTTER|Animals|A playful river mammal that eats fish.
PAPRIKA|Food|A red spice made from ground peppers.
PARACHUTE|Travel|A fabric canopy that slows a fall.
PARAPET|Architecture|A low wall along the edge of a roof.
PELICAN|Birds|A fishing bird with a stretchy throat pouch.
PENINSULA|Geography|Land almost surrounded by water.
PHARAOH|History|A ruler of ancient Egypt.
PHOENIX|Fantasy|A bird reborn from its own ashes.
PISTACHIO|Food|A pale green nut in a split shell.
PLATEAU|Geography|A high, level stretch of land.
PLATYPUS|Animals|An egg-laying mammal with a duck-like bill.
POLYGON|Shapes|A flat figure with many straight sides.
POMEGRANATE|Food|A fruit packed with juicy red seeds.
PORCUPINE|Animals|A rodent covered in long quills.
PORTCULLIS|Architecture|A heavy grating lowered to block a castle gate.
PUFFIN|Birds|A seabird with a bright, striped beak.
PYRAMID|Structures|A tomb with sloping sides that meet at a point.
QUARTZ|Materials|A common mineral used in watches.
QUICKSAND|Landscape|Wet, loose ground that swallows the unwary.
QUILL|Writing|A pen made from a feather.
RAVINE|Landscape|A narrow valley with steep sides.
RHUBARB|Food|Tart pink stalks baked in crumbles.
SAMURAI|History|A warrior of feudal Japan.
SAPPHIRE|Materials|A precious blue gemstone.
SAXOPHONE|Music|A curved brass instrument beloved of jazz.
SCORPION|Animals|An arachnid with a sting in its tail.
SILO|Farming|A tall tower for storing grain.
STALACTITE|Landscape|A stone spike hanging from a cave roof.
STENCIL|Art|A cut-out template for painting shapes.
TELESCOPE|Astronomy|An instrument for viewing distant stars.`;

const challenging = `
PARADOX|Logic|A seemingly contradictory statement that may be true.
CATALYST|Chemistry|Something that speeds up change.
NOSTALGIA|Emotion|Fond longing for the past.
RESILIENT|Personal traits|Able to recover after difficulty.
ELOQUENT|Communication|Fluent and expressive.
CRESCENDO|Music|A gradual increase in loudness.
WISTFUL|Emotion|Full of gentle longing.
LABYRINTH|Navigation|An intricate maze.
AMBIGUOUS|Communication|Open to more than one meaning.
BENEVOLENT|Personal traits|Kind and wishing others well.
CLANDESTINE|Secrecy|Done in secret.
DILIGENT|Personal traits|Careful and hard-working.
ENIGMA|Mystery|A person or thing that is hard to understand.
FORTUITOUS|Chance|Happening by lucky accident.
GREGARIOUS|Personal traits|Fond of company.
HARBINGER|Omens|A sign of what is to come.
IMPECCABLE|Quality|Without fault.
JUXTAPOSE|Comparison|To place side by side for contrast.
KALEIDOSCOPE|Toys|A tube of mirrors making shifting patterns.
LUCRATIVE|Money|Producing a handsome profit.
METICULOUS|Personal traits|Extremely careful about detail.
NONCHALANT|Personal traits|Calmly unconcerned.
OPULENT|Wealth|Luxurious and richly furnished.
PRAGMATIC|Personal traits|Guided by what works in practice.
QUANDARY|Decisions|A state of uncertainty over what to do.
RECLUSE|People|A person who lives apart from others.
SARDONIC|Humour|Grimly mocking.
TENACIOUS|Personal traits|Holding on firmly.
UBIQUITOUS|Places|Seeming to be everywhere at once.
VERBATIM|Communication|Word for word.
ZEALOUS|Personal traits|Full of passionate commitment.
ANOMALY|Logic|Something that departs from the expected pattern.
CACOPHONY|Sound|A harsh mixture of noises.
DECADENT|Luxury|Self-indulgent to excess.
EUPHORIA|Emotion|Intense happiness.
HYPOTHESIS|Science|A proposed explanation waiting to be tested.
INTREPID|Personal traits|Fearless and adventurous.
MOMENTUM|Physics|The driving force gained by a moving object.
SILHOUETTE|Art|A dark outline against a lighter background.
VIGILANT|Personal traits|Keeping careful watch.
ADAMANT|Personal traits|Refusing to be persuaded.
AESTHETIC|Art|Concerned with beauty.
AFFLUENT|Wealth|Having plenty of money.
ALOOF|Personal traits|Cool and distant towards others.
AMBIVALENT|Decisions|Having mixed feelings.
AMICABLE|Personal traits|Friendly and free from quarrels.
ANACHRONISM|Time|Something placed in the wrong historical period.
ANTAGONIST|Theatre|The character who opposes the hero.
ARDUOUS|Quality|Demanding great effort.
ARTICULATE|Communication|Able to put thoughts into clear words.
ASTUTE|Personal traits|Shrewd and quick to spot an advantage.
AUDACIOUS|Personal traits|Daringly bold.
AUSTERE|Quality|Severely plain and without comforts.
BELLIGERENT|Personal traits|Eager to fight.
BEWILDER|Emotion|To confuse completely.
BRAZEN|Personal traits|Bold and without shame.
CANDOUR|Truth|Openness and honesty in speech.
CHARISMA|Personal traits|A magnetic appeal that inspires devotion.
COERCE|Actions|To force someone by using threats.
COMPLACENT|Personal traits|Smugly satisfied and blind to danger.
CONUNDRUM|Mystery|A difficult riddle or problem.
CRYPTIC|Mystery|Having a hidden or puzzling meaning.
CYNICAL|Personal traits|Believing that people act only out of selfishness.
DEBACLE|Quality|A complete and embarrassing failure.
DISCREPANCY|Comparison|A mismatch between things that should agree.
ECCENTRIC|Personal traits|Unconventional and slightly odd.
ELUSIVE|Quality|Hard to catch or pin down.
EMPATHY|Emotion|The ability to share another person's feelings.
EXQUISITE|Quality|Extremely beautiful and delicate.
FLAMBOYANT|Personal traits|Showy, colourful and confident.
FRIVOLOUS|Personal traits|Not serious or sensible.
FUTILE|Quality|Having no chance of success.
GULLIBLE|Personal traits|Easily fooled.
HAPHAZARD|Chance|Lacking any order or plan.
HIERARCHY|Ideas|A system that ranks people one above another.
HYPOCRITE|People|Someone who does not practise what they preach.
IMMINENT|Time|About to happen.
IMPROMPTU|Actions|Done without preparation.
INCOGNITO|Secrecy|With your true identity concealed.
INEVITABLE|Chance|Certain to happen.
INNUENDO|Communication|A sly hint, often a rude one.
INSATIABLE|Emotion|Impossible to satisfy.
IRONIC|Humour|Meaning the opposite of what is said.
LETHARGIC|Movement|Sluggish and lacking energy.
MALICIOUS|Personal traits|Intending to do harm.
MEDIOCRE|Quality|Only average, and not very good.
MELANCHOLY|Emotion|A deep, lingering sadness.
METAPHOR|Language|A figure of speech that calls one thing another.
MUNDANE|Quality|Ordinary and unexciting.
NEMESIS|Competition|A rival who cannot be beaten.
OBSOLETE|Time|Out of date and no longer used.
OMINOUS|Omens|Suggesting that something bad is coming.
PLAUSIBLE|Logic|Seeming reasonable or likely to be true.
PRISTINE|Quality|As clean and fresh as when new.
PROCRASTINATE|Time|To keep putting things off.
REDUNDANT|Quality|No longer needed.
SCRUTINY|Study|Close and critical examination.
STOIC|Personal traits|Enduring pain without complaint.
SUBTERFUGE|Secrecy|A trick used to hide your aim.
VOLATILE|Chemistry|Liable to change suddenly or evaporate easily.
ABRASIVE|Personal traits|Harsh and rough in manner.
ABUNDANT|Quality|Existing in large quantities.
ACCOLADE|Competition|An award or expression of praise.
ACQUIESCE|Decisions|To agree without protest, if reluctantly.
ACRIMONY|Emotion|Bitterness and ill feeling.
ADVERSARY|Competition|An opponent or enemy.
AFFABLE|Personal traits|Friendly and easy to talk to.
ALLEGORY|Writing|A story whose characters stand for deeper ideas.
ALLEVIATE|Medicine|To make pain or hardship easier to bear.
ALLUSION|Language|An indirect reference to something.
ALTRUISTIC|Personal traits|Selflessly concerned for others.
ANIMOSITY|Emotion|Strong hostility.
ANTITHESIS|Comparison|The exact opposite.
APATHY|Emotion|A complete lack of interest or concern.
APPREHENSIVE|Emotion|Worried about what may happen.
ARBITRARY|Decisions|Based on whim rather than reason.
ARCHAIC|Time|Very old or old-fashioned.
ARROGANT|Personal traits|Convinced of one's own superiority.
ASPIRE|Ideas|To hope to achieve something great.
AUTONOMY|Decisions|The freedom to govern oneself.
BANAL|Quality|Boringly ordinary and unoriginal.
BEGRUDGE|Emotion|To resent someone's good fortune.
BENIGN|Medicine|Gentle, or not harmful to health.
BIASED|Decisions|Unfairly favouring one side.
BLATANT|Quality|Done openly and without shame.
BOISTEROUS|Personal traits|Noisy, lively and full of energy.
BRUSQUE|Communication|Abrupt to the point of rudeness.
CALAMITY|Chance|A sudden, terrible disaster.
CAMARADERIE|People|Good fellowship among friends.
CANDID|Communication|Open, honest and direct.
CATHARSIS|Emotion|Relief that comes from releasing strong feelings.
CAUSTIC|Chemistry|Able to burn, or bitingly sarcastic.
CENSURE|Communication|To criticise severely and formally.
CHAGRIN|Emotion|Annoyance mixed with embarrassment.
CHRONIC|Time|Lasting for a long time.
COHERENT|Logic|Clear, connected and easy to follow.
COLLOQUIAL|Language|Used in casual, everyday speech.
COMPULSORY|Decisions|Required by rule or law.
CONDESCENDING|Personal traits|Talking down to people.
CONSENSUS|Decisions|General agreement within a group.
CONTEMPT|Emotion|The feeling that someone deserves no respect.
CONVOLUTED|Quality|Needlessly complicated and twisted.
CORROBORATE|Truth|To support a claim with evidence.
CREDULOUS|Personal traits|Too ready to believe things.
CULPABLE|Truth|Deserving blame.
DAUNTING|Emotion|Seeming difficult enough to frighten you.
DEARTH|Quality|A scarcity of something.
DEFERENCE|Personal traits|Humble respect for another's judgement.
DELUGE|Weather|A great flood or downpour.
DERELICT|Buildings|Abandoned and falling to ruin.
DERISION|Humour|Mocking laughter or scorn.
DESPONDENT|Emotion|Low in spirits from loss of hope.
DETRIMENTAL|Quality|Causing harm or damage.
DEVIOUS|Secrecy|Using underhand methods to get one's way.
DISCERN|Study|To recognise or perceive clearly.
DISDAIN|Emotion|To look down on as unworthy.
DISPARITY|Comparison|A great and often unfair difference.
DORMANT|Time|Temporarily inactive, like a quiet volcano.
DUBIOUS|Truth|Hesitating or open to doubt.
DWINDLE|Quality|To shrink gradually away.
ELATED|Emotion|Overjoyed and in high spirits.
EMBELLISH|Art|To decorate, or add invented details.
EMULATE|Competition|To try to equal by copying.
ENDEAVOUR|Actions|To try hard to do something.
ENTHRAL|Emotion|To hold someone completely spellbound.
EPITOME|Comparison|A perfect example of a type.
ERRATIC|Movement|Irregular and hard to predict.
EUPHEMISM|Language|A mild phrase used in place of a blunt one.
EVASIVE|Communication|Avoiding a direct answer.
EXACTING|Personal traits|Making great demands on skill or care.
EXTRAVAGANT|Luxury|Spending far more than is sensible.
FALLACY|Logic|A mistaken belief or faulty argument.
FEASIBLE|Logic|Possible and practical to do.
FERVENT|Emotion|Passionately intense.
FICKLE|Personal traits|Always changing one's mind or loyalties.
FORLORN|Emotion|Sad, lonely and abandoned.
FRUGAL|Money|Careful not to spend or waste.
GRUELLING|Quality|Extremely tiring and demanding.
HINDRANCE|Actions|Something that gets in the way.
HOSTILE|Personal traits|Unfriendly and ready to fight.
HUMILITY|Personal traits|Freedom from pride.
IMPARTIAL|Decisions|Treating all sides equally.
IMPETUOUS|Personal traits|Acting quickly without thinking.
INDIGNANT|Emotion|Angry at something unfair.
INDULGENT|Personal traits|Generously lenient, or given to treats.
INGENIOUS|Ideas|Cleverly original and inventive.
JEOPARDY|Chance|Danger of loss or harm.
LENIENT|Personal traits|Not strict when punishing.
MALLEABLE|Materials|Easily hammered or bent into shape.
NOVICE|People|A beginner at something.
OBSTINATE|Personal traits|Stubbornly refusing to budge.
OSTRACISE|People|To shut someone out of a group.
PARODY|Humour|A comic imitation of a serious work.
PRUDENT|Personal traits|Wisely careful about the future.
RENDEZVOUS|Secrecy|A meeting at an arranged time and place.
RHETORIC|Language|The art of persuasive speaking.
SCEPTIC|People|Someone who doubts accepted beliefs.
SPONTANEOUS|Actions|Done on impulse, without planning.
SUPERFLUOUS|Quality|More than is needed.
TRIVIAL|Quality|Of very little importance.`;

const obscure = `
PETRICHOR|Weather|The earthy scent of rain on dry ground.
EPHEMERAL|Time|Lasting only a short time.
LIMINAL|Transitions|At the threshold between two states.
MELLIFLUOUS|Sound|Sweet and smooth to hear.
LACONIC|Communication|Using very few words.
GOSSAMER|Materials|A fine, delicate thread or fabric.
PALIMPSEST|Writing|A rewritten page retaining traces of earlier text.
NEBULOUS|Clarity|Vague or cloudlike.
ALACRITY|Movement|Brisk and cheerful readiness.
BUCOLIC|Landscape|Relating to pleasant country life.
CAPRICIOUS|Personal traits|Given to sudden changes of mood.
DIAPHANOUS|Materials|So light and fine as to be see-through.
EBULLIENT|Personal traits|Bubbling over with enthusiasm.
FASTIDIOUS|Personal traits|Very fussy about accuracy and cleanliness.
GARRULOUS|Communication|Excessively chatty.
HALCYON|Time|Idyllically calm and peaceful.
ICONOCLAST|People|A person who attacks cherished beliefs.
JUBILEE|Celebrations|A special anniversary.
KISMET|Chance|Destiny or fate.
LANGUID|Movement|Slow and relaxed.
MAELSTROM|Sea|A powerful whirlpool.
NASCENT|Transitions|Just coming into existence.
OBLIQUE|Direction|Slanting, or not straightforward.
PANACEA|Medicine|A remedy for every ill.
QUIESCENT|Stillness|At rest and inactive.
RETICENT|Communication|Unwilling to reveal thoughts readily.
SOLILOQUY|Theatre|A speech given by a character alone on stage.
TACITURN|Communication|Saying little by nature.
UMBRAGE|Emotion|Offence taken at a slight.
VESTIGE|History|A trace of something that has vanished.
WANDERLUST|Travel|A strong desire to see the world.
ZENITH|Astronomy|The highest point.
AQUILINE|Appearance|Curved like an eagle's beak.
CREPUSCULAR|Time|Active or occurring at twilight.
DENOUEMENT|Theatre|The final untangling of a plot.
EFFERVESCENT|Personal traits|Fizzy, or lively and sparkling.
INCANDESCENT|Lighting|Glowing with heat.
PENUMBRA|Astronomy|The partly shaded edge of a shadow.
SERENDIPITY|Chance|The happy knack of stumbling on good things.
VICARIOUS|Experience|Felt through the doings of someone else.
ACERBIC|Humour|Sharp and biting in tone.
ACUMEN|Personal traits|Keen judgement, especially in business.
AMELIORATE|Actions|To make something bad better.
ANATHEMA|Emotion|Something utterly detested.
APOCRYPHAL|Truth|Widely repeated but probably untrue.
ASSUAGE|Emotion|To ease an unpleasant feeling.
AVARICE|Wealth|Extreme greed for riches.
BELEAGUERED|Experience|Surrounded by troubles.
BOMBASTIC|Communication|Using inflated language with little meaning.
CACHET|Quality|Prestige that makes something admired.
CAJOLE|Communication|To coax with flattery.
CALLOW|Personal traits|Young and inexperienced.
CANTANKEROUS|Personal traits|Bad-tempered and argumentative.
CASTIGATE|Actions|To criticise severely.
CHICANERY|Secrecy|Trickery used to deceive.
COGENT|Logic|Clear and convincing, as an argument.
CONFLAGRATION|Fire|A huge and destructive blaze.
CONVIVIAL|Celebrations|Merry and sociable.
CORNUCOPIA|Containers|A horn overflowing with fruit, a symbol of plenty.
DEMURE|Personal traits|Modest and reserved.
DESULTORY|Movement|Jumping aimlessly from one thing to another.
DICHOTOMY|Comparison|A sharp division into two opposing parts.
DIDACTIC|Study|Intended to teach, often with a moral.
DILETTANTE|People|A dabbler who never studies anything deeply.
EGREGIOUS|Quality|Shockingly bad.
ENNUI|Emotion|Listless boredom.
ERUDITE|Study|Showing great learning.
ESOTERIC|Study|Understood by only a select few.
EXACERBATE|Actions|To make a problem worse.
FURTIVE|Secrecy|Sly and hoping not to be noticed.
GAUNTLET|Clothing|An armoured glove, thrown down as a challenge.
IDIOSYNCRASY|Personal traits|A quirk peculiar to one person.
IMPERTURBABLE|Personal traits|Impossible to upset or excite.
INDEFATIGABLE|Personal traits|Never tiring.
INSIDIOUS|Secrecy|Creeping harmfully without being noticed.
INSOUCIANT|Personal traits|Light-heartedly free of care.
INTRANSIGENT|Personal traits|Unwilling to compromise.
LARGESSE|Money|Generous giving of gifts or cash.
LISSOM|Movement|Slim, supple and graceful.
LOQUACIOUS|Communication|Fond of talking.
MAGNANIMOUS|Personal traits|Generous towards a beaten rival.
MISANTHROPE|People|Someone who dislikes humankind.
MYRIAD|Comparison|A countless number.
NEFARIOUS|Quality|Wicked or criminal.
OSTENTATIOUS|Wealth|Showing off in order to impress.
PARAGON|Quality|A perfect example.
PERFIDIOUS|Personal traits|Treacherous and not to be trusted.
PERNICIOUS|Quality|Harmful in a gradual way.
PLETHORA|Quality|A greater amount than is needed.
PORTENT|Omens|A warning sign of future events.
PRECOCIOUS|Personal traits|Advanced for one's age.
PROVERBIAL|Language|Well known through a common saying.
QUAGMIRE|Landscape|Boggy ground that gives way underfoot.
RAMBUNCTIOUS|Personal traits|Boisterous and full of energy.
SANGUINE|Emotion|Cheerfully hopeful in a tricky situation.
SOPORIFIC|Medicine|Tending to make you drowsy.
SURREPTITIOUS|Secrecy|Done on the sly.
TANTAMOUNT|Comparison|Equal in effect to something else.
TREPIDATION|Emotion|Nervous fear of what may happen.
VOCIFEROUS|Sound|Loud and forceful in making opinions known.`;

const expert = `
SUSURRUS|Sound|A soft whispering sound.
INEFFABLE|Expression|Beyond description in words.
QUIXOTIC|Personal traits|Idealistic to an impractical degree.
PERSPICACIOUS|Personal traits|Quick to notice and understand things.
SYZYGY|Astronomy|An alignment of three celestial bodies.
OBDURATE|Personal traits|Stubbornly refusing to change.
APRICITY|Weather|The warmth of the sun in winter.
LUCUBRATION|Study|Intensive work done late at night.
ABSTEMIOUS|Personal traits|Sparing with food and drink.
BORBORYGMUS|Sound|The rumbling of a stomach.
CALLIPYGIAN|Appearance|Having a shapely behind.
DEFENESTRATE|Actions|To throw out of a window.
EQUANIMITY|Emotion|Calmness under strain.
FLOCCULENT|Texture|Like tufts of wool.
GRANDILOQUENT|Communication|Pompous in speech.
HIRSUTE|Appearance|Covered in hair.
INCHOATE|Transitions|Only just begun and not fully formed.
JEJUNE|Quality|Dull, or childishly simple.
LUGUBRIOUS|Emotion|Exaggeratedly mournful.
MUNIFICENT|Personal traits|Splendidly generous.
NUMINOUS|Emotion|Stirring a sense of the divine.
OBSTREPEROUS|Personal traits|Noisy and hard to control.
PULCHRITUDE|Appearance|Physical beauty.
QUOTIDIAN|Time|Happening every day.
RECONDITE|Study|Little known and hard to grasp.
SESQUIPEDALIAN|Language|Given to using very long words.
TINTINNABULATION|Sound|The ringing of bells.
UXORIOUS|Marriage|Devoted to one's wife.
BIBLIOPOLE|Books|A dealer in rare volumes.
WELTSCHMERZ|Emotion|Weariness at the state of the world.
XEROPHYTE|Plants|A plant suited to very dry places.
ZEUGMA|Language|One verb yoked to two mismatched objects.
ANTEDILUVIAN|Time|Absurdly old-fashioned, as if from before the Flood.
CHIAROSCURO|Art|Strong contrast of light and shade in painting.
DILATORY|Time|Tending to cause delay.
HAGIOGRAPHY|Writing|A biography that flatters its subject.
IMPECUNIOUS|Money|Having little or no cash.
LOGORRHOEA|Communication|An unstoppable flow of talk.
PUSILLANIMOUS|Personal traits|Lacking courage.
VERISIMILITUDE|Truth|The appearance of being real.
ABSQUATULATE|Movement|To leave abruptly.
AGELAST|People|Someone who never laughs.
ANODYNE|Medicine|Pain-relieving, or too bland to offend anyone.
APOTHEOSIS|Transitions|Elevation to the rank of a god.
ATAVISTIC|History|Reverting to something ancestral.
AUTOCHTHONOUS|Places|Native to the place where it is found.
BIBULOUS|Drinks|Excessively fond of alcohol.
BLANDISHMENT|Communication|Flattery meant to coax someone.
BOWDLERISE|Books|To cut the improper parts from a text.
CADUCEUS|Medicine|The winged staff of Hermes, entwined by two snakes.
CONTUMACIOUS|Personal traits|Wilfully disobedient to authority.
CRAPULENT|Drinks|Ill from too much food or wine.
CRYPTOZOOLOGY|Creatures|The hunt for animals that may not exist.
DEIPNOSOPHIST|Dining|A master of dinner-table conversation.
DELIQUESCENT|Chemistry|Melting away by absorbing moisture from the air.
DESUETUDE|History|A state of disuse.
ECDYSIAST|Theatre|A grand name for a striptease artist.
ELEEMOSYNARY|Money|Relating to charity.
ENCOMIUM|Expression|A speech or piece of writing full of high praise.
EPICENE|Appearance|Having the characteristics of both sexes or neither.
EPISTEMOLOGY|Ideas|The branch of philosophy that asks how we know things.
INCUNABULA|Books|Volumes printed before 1501.
EXCORIATE|Communication|To criticise savagely, or to strip off skin.
FARRAGO|Quality|A confused mixture.
FULIGINOUS|Appearance|Sooty or dusky.
GALLIMAUFRY|Food|A jumble, or a hash made from leftovers.
HEBDOMADAL|Time|Occurring once a week.
HERMENEUTICS|Language|The theory of interpreting texts.
IATROGENIC|Medicine|Describes illness caused by a doctor's treatment.
IGNOMINIOUS|Experience|Bringing public disgrace.
INVEIGLE|Actions|To win someone over by guile.
JEREMIAD|Expression|A long, mournful list of complaints.
LACHRYMOSE|Emotion|Tearful, or given to weeping.
LOTHARIO|People|A selfish seducer of women.
MACHIAVELLIAN|Personal traits|Cunning and unscrupulous in politics.
MENDACIOUS|Truth|Given to telling lies.
MERETRICIOUS|Appearance|Showily attractive but without real worth.
NOCTAMBULIST|People|Someone who walks in their sleep.
NYCHTHEMERON|Time|A full period of a day and a night.
OBFUSCATE|Clarity|To make something deliberately unclear.
OBSEQUIOUS|Personal traits|Fawning and too eager to serve.
OLEAGINOUS|Texture|Oily, or unpleasantly smooth in manner.
OPPROBRIUM|Expression|Harsh public criticism.
PARSIMONIOUS|Money|Extremely unwilling to spend.
PERIPATETIC|Travel|Moving from place to place, especially for work.
PETTIFOGGER|People|A lawyer who quibbles over trifles.
PHILTRUM|Body|The groove between the nose and the upper lip.
PROLEGOMENON|Books|A critical introduction to a scholarly work.
PROLIX|Writing|Tediously wordy.
PROPINQUITY|Places|Nearness in space or kinship.
PUGNACIOUS|Personal traits|Quick to start a fight.
RODOMONTADE|Communication|Vain and empty boasting.
SANGFROID|Emotion|Coolness in the face of danger.
SCHADENFREUDE|Emotion|Pleasure taken in another's misfortune.
SOLIPSISM|Ideas|The belief that only one's own mind is sure to exist.
SPHRAGISTICS|Study|The scholarly examination of seals.
SYNECDOCHE|Language|A figure of speech in which a part stands for the whole.
TERGIVERSATE|Decisions|To keep changing sides or dodging a clear answer.
TRUCULENT|Personal traits|Aggressively defiant.
USUFRUCT|Money|The right to enjoy and profit from someone else's property.`;

const parse = (list: string) =>
  list
    .trim()
    .split("\n")
    .map((line) => {
      const [word, category, definition] = line.split("|");
      return { word: word!, category: category!, definition: definition! };
    });
export const collections = [familiar, curious, challenging, obscure, expert].map(parse);
