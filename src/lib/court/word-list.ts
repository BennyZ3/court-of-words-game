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
PICNIC|Food|A packed meal eaten outdoors.`;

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
TRELLIS|Outdoors|A lattice that supports climbing plants.`;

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
VIGILANT|Personal traits|Keeping careful watch.`;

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
QUIESCENT|Stillness|Quiet and inactive.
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
VICARIOUS|Experience|Felt through the doings of someone else.`;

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
VELLICHOR|Books|The wistful feeling of second-hand bookshops.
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
VERISIMILITUDE|Truth|The appearance of being real.`;

const parse = (list: string) =>
  list
    .trim()
    .split("\n")
    .map((line) => {
      const [word, category, definition] = line.split("|");
      return { word: word!, category: category!, definition: definition! };
    });
export const collections = [familiar, curious, challenging, obscure, expert].map(parse);
