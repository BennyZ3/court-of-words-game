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
WIZARD|Fantasy|A man with magical powers and often a pointed hat.`;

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
TYPHOON|Weather|A violent tropical storm of the western Pacific.`;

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
VOLATILE|Chemistry|Liable to change suddenly or evaporate easily.`;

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
