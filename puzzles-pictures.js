// Pictures: emoji with a caption under each. Literal, everyday things; harder tiers need more knowledge, never wordplay.

// ---- tier 1: Warm-up ----
addPuzzles("pictures", 1, [
  { set: ["🍎","🍌","🍇","🍓","🍐","🍑","🍒","🍉","🍍"], odd: ["🥕","🥦","🥔","🍄"],
    rule: "Fruits", keys: ["fruit"], hint: "Sweet, and they grow on plants." },
  { set: ["🐄","🐑","🐓","🐐","🐴"], odd: ["🦁","🐯","🦒","🐘","🦓"],
    rule: "Farm animals", keys: ["farm","livestock","barn"], hint: "E-I-E-I-O." },
  { set: ["👕","👖","👗","🧥","🧦","👔","🧣"], odd: ["🎒","👜","💼","☂️"],
    rule: "Clothes", keys: ["cloth","wear","garment","outfit"], hint: "What would you put on?" },
  { set: ["✈️","🚁","🎈","🚀","🛸","🪂"], odd: ["🚂","🚢","🚗","🚲"],
    rule: "Things that fly", keys: ["fly","flying","air","sky","flight"], hint: "Up, up and away." },
  { set: ["🍰","🍩","🍪","🍦","🍫","🍭","🧁"], odd: ["🍕","🍔","🌭","🍟"],
    rule: "Sweet treats", keys: ["sweet","dessert","treat","sugar","candy"], hint: "Bad for your teeth." },
  { set: ["🐟","🐙","🦀","🐬","🐳","🦈","🐠","🦑"], odd: ["🦒","🐘","🐄","🦁","🐪"],
    rule: "Live in the sea", keys: ["sea","ocean","water","marine","swim","aquatic","underwater","fish"], hint: "Where do they live?" },
  { set: ["🎸","🥁","🎹","🎻","🎺","🎷"], odd: ["🎨","🎤","📻","🎧"],
    rule: "Musical instruments", keys: ["instrument","music","play"], hint: "You play them." },
  { set: ["⚽","🏀","🎾","🏐","🏈","⚾"], odd: ["🏹","🥊","⛸️","🛷"],
    rule: "Balls", keys: ["ball","round","bounce"], hint: "What do you throw or kick?" },
  { set: ["🌹","🌷","🌻","🌼","🌸","🌺"], odd: ["🌳","🌵","🌲","🍄","🍀"],
    rule: "Flowers", keys: ["flower","bloom","blossom","petal"], hint: "Look for petals." },
  { set: ["😀","😂","😊","😁","😄","😆","😃"], odd: ["😡","😢","😠","😭","😞"],
    rule: "Happy faces", keys: ["happy","smil","joy","laugh","grin","glad"], hint: "Mood check." },
  { set: ["🚗","🚌","🚲","🛵","🚕","🚚","🚜","🏍️"], odd: ["⛵","🚤","✈️","🚁"],
    rule: "Road vehicles", keys: ["road","land","wheel","drive","street"], hint: "Where do they travel?" },
  { set: ["🌙","⭐","🪐","☄️","🌍"], odd: ["🌈","☁️","⛅","🌫️"],
    rule: "Things in space", keys: ["space","astronom","cosmos","universe","galaxy","night sky","star"], hint: "Beyond the clouds." },
  { set: ["🐕","🐈","🐹","🐇","🐠","🦜"], odd: ["🦁","🐊","🦈","🐻"],
    rule: "Common pets", keys: ["pet","home","house","domestic"], hint: "Who lives with you?" },
  { set: ["☀️","🌧️","⛈️","🌨️","🌤️","🌪️","🌩️"], odd: ["🏔️","🌋","🏝️","🏜️"], fam: "weather",
    rule: "Weather", keys: ["weather","forecast","climate"], hint: "Check the forecast." }
]);

// ---- tier 2: Easy-ish ----
addPuzzles("pictures", 2, [
  { set: ["🍕","🍔","🌭","🍟","🌮"], odd: ["🥗","🥦","🍎","🥕"],
    rule: "Fast food", keys: ["fast food","junk","fast","unhealthy","takeaway","takeout","greasy"], hint: "Drive-thru." },
  { set: ["🔨","🔧","⛏️","🪓","✂️"], odd: ["🧸","🎮","🎲","🥄"],
    rule: "Tools", keys: ["tool","diy","workshop","fix","build"], hint: "Garage essentials." },
  { set: ["🦁","🐯","🐆","🐈"], odd: ["🐕"],
    rule: "Cats (the cat family)", keys: ["cat","feline","meow","big cat"], hint: "Whiskers and claws." },
  { set: ["☀️","🔥","🌋","☕","🌶️"], odd: ["❄️","⛄","🍦","🧊"],
    rule: "Hot things", keys: ["hot","heat","warm","burn","fire","spicy"], hint: "Careful, don't touch!" },
  { set: ["🍞","🥐","🥖","🥨","🥯"], odd: ["🍚","🥔","🧀","🍳"],
    rule: "Baked goods", keys: ["bake","bread","bakery","oven","dough","flour"], hint: "From the bakery." },
  { set: ["🐼","🦓","🦨","🐄"], odd: ["🐯","🦊","🦁","🐸"],
    rule: "Black and white animals", keys: ["black","white","monochrome","colour","color"], hint: "Look at the colours." },
  { set: ["🎈","🍿","🎉","🧨"], odd: ["🧱","🪑","📚","🧸"],
    rule: "Things that pop", keys: ["pop","burst","bang"], hint: "Listen for the sound." },
  { set: ["👟","🧤","👀","🧦","🥢"], odd: ["🎩","👑","🎒","🧣"],
    rule: "Things that come in pairs", keys: ["pair","two","2","come in two"], hint: "Count them." },
  { set: ["🏊","🚣","🤽","🏄"], odd: ["🚴","🏇","🏌️","⛹️"],
    rule: "Water sports", keys: ["water","swim","sea","wet","pool","aquatic"], hint: "You'll get wet." },
  { set: ["🚲","🛴","🛹","🚗","🛒"], odd: ["🛶","⛵","🛷","⛸️"], fam: "things with",
    rule: "Things with wheels", keys: ["wheel","roll"], hint: "Watch them roll." },
  { set: ["🦇","🐝","🦆","🦅","🦋","🦉"], odd: ["🐧","🐢","🦔"],
    rule: "Animals that can fly", keys: ["fly","flight","flying","wing"], hint: "Not every bird does." }
]);

// ---- tier 3: Tricky ----
addPuzzles("pictures", 3, [
  { set: ["🐔","🐢","🐍","🐊","🐸","🐟","🦆"], odd: ["🐬","🐄","🦇","🐕","🐒"], fam: "eggs",
    rule: "Animals that lay eggs", keys: ["egg"], hint: "How are their babies born?" },
  { set: ["🍎","🍐","🍑","🍋","🥥","🍒","🌰"], odd: ["🍓","🍉","🍍","🍇"],
    rule: "Grow on trees", keys: ["tree"], hint: "Where do they grow?" },
  { set: ["🦉","🦇","🦝","🦔"], odd: ["🐓","🐿️","🦋","🐝"],
    rule: "Nocturnal animals", keys: ["night","nocturnal","dark"], hint: "When are they awake?" },
  { set: ["🐂","🦏","🐐","🐏"], odd: ["🐴","🐘","🐕"],
    rule: "Animals with horns", keys: ["horn"], hint: "Look at their heads." },
  { set: ["🐍","🦎","🐊","🐢"], odd: ["🐸","🐟","🦈"],
    rule: "Reptiles", keys: ["reptile","cold-blooded","cold blooded","scaly","scales"], hint: "Scaly, not slimy." },
  { set: ["🦓","🐯","🦨","🐝"], odd: ["🐆","🐞","🦒","🐄"],
    rule: "Striped animals", keys: ["stripe","striped"], hint: "Spots are not stripes." },
  { set: ["🎸","🎻","🏹","🪀","🪁"], odd: ["🥁","🎺","🎷"],
    rule: "Things with strings", keys: ["string"], hint: "Not only music." },
  { set: ["🧀","🧽","🥅","🍩"], odd: ["🍪","🥚","🍕"],
    rule: "Things with holes", keys: ["hole"], hint: "Look for the gaps." },
  { set: ["🕐","⏰","⌚","🕰️"], odd: ["📅","⏳"],
    rule: "Things with hands but no arms", keys: ["hand"], hint: "Tick tock." }
]);

// ---- tier 4: Devious ----
addPuzzles("pictures", 4, [
  { set: ["☄️","✈️","🪁","🐒"], odd: ["🦍","🐸"],
    rule: "Things with a tail", keys: ["tail"], hint: "Look at the back end." }
]);

// ---- tier 5: Brutal ----
addPuzzles("pictures", 5, [
]);

// ---- more pictures (tiers 2-5) ----
addPuzzles("pictures", 2, [
  { set: ["💡", "📺", "📱", "💻", "🖨️"], odd: ["🕯️", "📖", "🪁", "🚲"],
    rule: "Need electricity", keys: ["electric", "power", "plug", "battery", "charge", "energy"], hint: "What stops working in a power cut?" }
]);
addPuzzles("pictures", 3, [
  { set: ["🐝", "🐞", "🐜", "🦋", "🦗"], odd: ["🕷️", "🦂", "🐌"],
    id: "insects-pictures", rule: "Insects", keys: ["insect", "six legs", "6 legs", "bug"], hint: "Count the legs." },
  { set: ["🐧", "🦉", "🦆", "🦢", "🦜", "🦩", "🐓"], odd: ["🦇", "🦋", "🐝"],
    id: "birds-pictures", rule: "Birds", keys: ["bird", "feather"], hint: "Not everything with wings counts." },
  { set: ["🧀", "🍦", "🧈", "🥛"], odd: ["🥚", "🍳"],
    rule: "Dairy (made from milk)", keys: ["dairy", "milk", "cow"], hint: "Where does it come from?" },
  { set: ["🦒", "🦓", "🦁", "🐘", "🦏", "🦛"], odd: ["🐼", "🦘", "🐨"],
    rule: "Animals that live in Africa", keys: ["africa", "safari", "savanna"], hint: "Which continent?" }
]);
addPuzzles("pictures", 4, [
  { set: ["🐬", "🦇", "🐳", "🦔", "🐄", "🐒"], odd: ["🦈", "🐧", "🐢", "🐸"],
    id: "mammals-pictures", rule: "Mammals", keys: ["mammal", "milk", "fur", "hair", "warm"], hint: "How do they feed their babies?" },
  { set: ["🦁", "🐯", "🐺", "🐆", "🦊"], odd: ["🐼", "🦒", "🐘", "🐄", "🐇", "🦓"],
    rule: "Meat eaters", keys: ["meat", "carnivore", "hunt", "predator"], hint: "Think about their dinner. One is a trick." },
  { set: ["🐍", "🐟", "🐌", "🐳", "🐬"], odd: ["🦎", "🐊", "🐢", "🐸"],
    rule: "Animals with no legs", keys: ["no leg", "legless", "without leg", "leg"], hint: "Count the legs." },
  { set: ["🐍", "🦎", "🐊", "🐢", "🐸", "🐟"], odd: ["🐧", "🐬", "🐕", "🦇"],
    rule: "Cold-blooded animals", keys: ["cold", "cold-blooded", "cold blooded", "reptile", "warm"], hint: "Some animals warm up in the sun." }
]);
addPuzzles("pictures", 5, [
  { set: ["🥕", "🥔", "🥜", "🧅", "🧄"], odd: ["🍎", "🌽", "🍅", "🍇"],
    rule: "Grow underground", keys: ["underground", "ground", "soil", "root", "dug", "dig", "below"], hint: "Where do farmers find them?" },
  { set: ["🐬", "🐳", "🐢", "🐊", "🐧"], odd: ["🐟", "🦈", "🐠", "🐡"],
    rule: "Breathe air (no gills)", keys: ["air", "lung", "breath", "no gill", "surface"], hint: "They all swim, but how do they breathe?" },
  { set: ["🕷️", "🐜", "🦀", "🐝", "🦂", "🦗"], odd: ["🐕", "🦎", "🐓", "🐸"],
    rule: "More than four legs", keys: ["legs", "more than four", "more than 4", "six", "eight", "many legs"], hint: "Count the legs." },
  { set: ["🍑", "🍒", "🥭", "🥑"], odd: ["🍎", "🍌", "🍓", "🍉"],
    rule: "Fruits with one big stone", keys: ["stone", "pit", "one seed", "single seed", "drupe", "seed"], hint: "Bite into the middle." },
  { set: ["🍅", "🥒", "🌶️", "🥑"], odd: ["🥕", "🥔", "🥦", "🥬"],
    rule: "Vegetables that are really fruits", keys: ["fruit", "seed", "botan"], hint: "Think like a botanist, not a chef." }
]);

// ---- more pictures ----
addPuzzles("pictures", 2, [
  { set: ["🍳", "🥄", "🍴", "🧂", "🥢"], odd: ["🔨", "🧹", "🖍️"],
    rule: "Things for cooking and eating", keys: ["kitchen", "cook", "eat", "food", "cutlery", "dinner"], hint: "Which room do they belong in?" },
  { set: ["📺", "📱", "💻", "🖥️"], odd: ["📻", "⌨️", "🔦"],
    rule: "Things with a screen", keys: ["screen", "display", "watch"], hint: "Where do you look?" },
  { set: ["🐚", "⛱️", "🌊", "🦀", "🏄"], odd: ["⛄", "🍂", "🏔️"],
    rule: "At the beach", keys: ["beach", "sea", "seaside", "summer", "coast"], hint: "Pack your sun cream." }
]);
addPuzzles("pictures", 3, [
  { set: ["❄️", "⛄", "🧊", "🍦"], odd: ["🔥", "☕", "🌶️", "☀️"], fam: "hot things",
    rule: "Cold things", keys: ["cold", "freez", "ice", "chill", "frozen"], hint: "Would you want gloves?" },
  { set: ["⛸️", "🎿", "🛷", "🏒"], odd: ["⚽", "🏀", "🎾", "🏓"],
    rule: "Sports on ice or snow", keys: ["ice", "snow", "winter", "cold"], hint: "Wrap up warm." },
  { set: ["🌡️", "📏", "⏱️", "⚖️"], odd: ["🔨", "✂️", "🖌️", "🔑"],
    rule: "Used to measure things", keys: ["measur", "how much", "how long", "how hot"], hint: "How hot, how long, how heavy?" }
]);
addPuzzles("pictures", 4, [
  { set: ["🥚", "🥛", "🧀", "🍯", "🧈"], odd: ["🍞", "🍎", "🥕", "🍚"],
    rule: "Food that comes from animals", keys: ["animal", "cow", "hen", "bee", "farm"], hint: "Who made it? One of them was a bee." },
  { set: ["🛶", "⛵", "🧊", "🥥"], odd: ["🧱", "⚓", "🔑"],
    rule: "Things that float", keys: ["float", "water", "sink"], hint: "Drop them in a bath." }
]);
addPuzzles("pictures", 5, [
  { set: ["🍌", "🍇", "🍅", "🥝", "🥑"], odd: ["🍓", "🍒", "🍎"],
    rule: "Berries (to a botanist)", keys: ["berr", "botan"], hint: "A banana counts. A strawberry doesn't." },
  { set: ["🐘", "🚌", "🚂", "🐳", "✈️"], odd: ["🐴", "🐄", "🦁"],
    rule: "Heavier than a car", keys: ["heav", "weigh", "car", "big", "large"], hint: "Picture them on a scale." }
]);
