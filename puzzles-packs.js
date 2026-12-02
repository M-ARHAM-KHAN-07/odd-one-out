// Supporter puzzle packs: extra segments with their own daily runs. Same rules as the other files.

addPuzzles("science", 1, [
  { set: ["Root", "Stem", "Leaf", "Flower", "Seed", "Petal"], odd: ["Feather", "Fin", "Claw"],
    rule: "Parts of a plant", keys: ["plant", "flower", "grow"], hint: "Think of a garden." },
  { set: ["Sight", "Hearing", "Smell", "Taste", "Touch"], odd: ["Sleep", "Speed", "Strength"],
    rule: "The five senses", keys: ["sense", "five"], hint: "Eyes, ears, nose..." },
  { set: ["Nail", "Paper clip", "Pin", "Screw", "Needle"], odd: ["Eraser", "Pencil", "Leaf", "Rubber band"],
    rule: "A magnet picks them up", keys: ["magnet", "iron", "steel", "metal"], hint: "Hold a magnet over them." }
]);
addPuzzles("science", 2, [
  { set: ["Solar", "Wind", "Hydro", "Geothermal", "Tidal"], odd: ["Coal", "Oil", "Diesel"],
    rule: "Renewable energy", keys: ["renewable", "green", "clean", "never run out", "sustainable"], hint: "Which ones never run out?" },
  { set: ["Nucleus", "Membrane", "Cytoplasm", "Mitochondria", "Ribosome"], odd: ["Atom", "Organ", "Skeleton"],
    rule: "Parts of a cell", keys: ["cell"], hint: "Look through a microscope." },
  { set: ["Lever", "Pulley", "Wheel", "Wedge", "Screw", "Ramp"], odd: ["Battery", "Magnet", "Engine"],
    rule: "Simple machines", keys: ["simple machine", "machine", "mechanical"], hint: "No power needed, just a push." }
]);
addPuzzles("science", 3, [
  { set: ["Water", "Mercury", "Oil", "Milk", "Petrol"], odd: ["Butter", "Steam", "Ice", "Salt"],
    rule: "Liquids at room temperature", keys: ["liquid", "flow", "pour"], hint: "Solid, liquid or gas?" },
  { set: ["Copper", "Silver", "Gold", "Aluminium", "Iron"], odd: ["Rubber", "Plastic", "Wood", "Glass"],
    rule: "Conduct electricity", keys: ["conduct", "electric", "metal"], hint: "What are wires made of?" },
  { set: ["Saturn", "Jupiter", "Uranus", "Neptune"], odd: ["Mars", "Venus", "Mercury", "Earth"],
    rule: "Planets with rings", keys: ["ring", "giant", "gas", "outer"], hint: "Not only Saturn has them." }
]);
addPuzzles("science", 4, [
  { set: ["Hydrogen", "Oxygen", "Nitrogen", "Carbon", "Sulfur", "Iodine"], odd: ["Sodium", "Iron", "Gold", "Calcium"],
    why: { Hydrogen: "H", Oxygen: "O", Nitrogen: "N", Carbon: "C", Sulfur: "S", Iodine: "I" },
    rule: "Elements with a one-letter symbol", keys: ["one letter", "1 letter", "single letter", "symbol"], hint: "Check the periodic table." },
  { set: ["Newton", "Watt", "Volt", "Ampere", "Kelvin", "Joule"], odd: ["Metre", "Litre", "Gram", "Second"],
    rule: "Units named after scientists", keys: ["scientist", "named after", "person", "people", "unit"], hint: "Who were they?" },
  { set: ["Frog", "Butterfly", "Beetle", "Moth", "Mosquito"], odd: ["Snake", "Spider", "Fish"],
    rule: "Change shape as they grow (metamorphosis)", keys: ["metamorphosis", "change", "larva", "tadpole", "caterpillar", "grow"], hint: "Tadpoles and caterpillars." }
]);
addPuzzles("science", 5, [
  { set: ["Io", "Europa", "Ganymede", "Callisto"], odd: ["Titan", "Phobos", "Triton"],
    rule: "Moons of Jupiter", keys: ["jupiter", "galilean"], hint: "They all circle the same planet." },
  { set: ["Copper", "Aluminium", "Gold", "Silver", "Tin"], odd: ["Iron", "Nickel", "Cobalt"],
    rule: "Metals a magnet won't pick up", keys: ["magnet", "not magnetic", "non-magnetic", "nonmagnetic"], hint: "Hold a magnet over them." }
]);

addPuzzles("world", 1, [
  { set: ["India", "China", "Japan", "Pakistan", "Thailand", "Nepal", "Iran"], odd: ["Brazil", "Kenya", "France"],
    rule: "Countries in Asia", keys: ["asia"], hint: "Which continent?" },
  { set: ["Sahara", "Gobi", "Thar", "Kalahari", "Arabian"], odd: ["Amazon", "Everest", "Nile"],
    rule: "Deserts", keys: ["desert", "sand", "dry"], hint: "Bring water." }
]);
addPuzzles("world", 2, [
  { set: ["Himalayas", "Alps", "Andes", "Rockies", "Karakoram"], odd: ["Sahara", "Ganges", "Pacific"],
    rule: "Mountain ranges", keys: ["mountain", "range", "peak"], hint: "Look up." },
  { set: ["Eiffel Tower", "Colosseum", "Big Ben", "Acropolis"], odd: ["Taj Mahal", "Petra", "Great Wall"],
    rule: "Landmarks in Europe", keys: ["europe"], hint: "Which continent?" },
  { set: ["Pakistan", "India", "Bangladesh", "Nepal", "Sri Lanka", "Bhutan", "Maldives"], odd: ["Thailand", "Oman", "Iran"],
    rule: "Countries in South Asia", keys: ["south asia", "subcontinent", "saarc"], hint: "Think of the subcontinent." }
]);
addPuzzles("world", 3, [
  { set: ["Tokyo", "Beijing", "New Delhi", "Islamabad", "Bangkok", "Kabul", "Tehran"], odd: ["Cairo", "Paris", "Nairobi"],
    rule: "Capitals in Asia", keys: ["asia", "capital"], hint: "Which continent?" },
  { set: ["Ganges", "Indus", "Yangtze", "Mekong", "Euphrates"], odd: ["Nile", "Amazon", "Thames"],
    rule: "Rivers in Asia", keys: ["asia", "river"], hint: "Which continent?" }
]);
addPuzzles("world", 4, [
  { set: ["Brazil", "Kenya", "Indonesia", "Ecuador", "Colombia"], odd: ["India", "Egypt", "Mexico"],
    rule: "The equator runs through them", keys: ["equator"], hint: "Find the middle of the globe." },
  { set: ["Pakistan", "India", "Nepal", "Russia", "Mongolia", "Vietnam"], odd: ["Japan", "Bangladesh", "Thailand"],
    rule: "Share a border with China", keys: ["china", "border", "neighbour", "neighbor"], hint: "Look at a map of China." },
  { set: ["Everest", "K2", "Kangchenjunga", "Nanga Parbat", "Lhotse"], odd: ["Kilimanjaro", "Mont Blanc", "Fuji"],
    rule: "Peaks over 8,000 metres", keys: ["8000", "8,000", "eight thousand", "highest", "himalaya", "tallest"], hint: "The very highest in the world." }
]);
addPuzzles("world", 5, [
  { set: ["Russia", "Turkey", "Egypt", "Kazakhstan"], odd: ["India", "Brazil", "France"],
    rule: "Countries in two continents", keys: ["two continent", "2 continent", "both", "transcontinental"], hint: "Where does one continent end?" },
  { set: ["Saudi Arabia", "Kuwait", "Qatar", "Oman", "Bahrain"], odd: ["Iraq", "Egypt", "Pakistan"],
    rule: "Countries with no permanent rivers", keys: ["river", "no river", "without river"], hint: "Think about where the water comes from." }
]);

// ---- more Science ----
addPuzzles("science", 1, [
  { set: ["Moon", "Stars", "Comet", "Planet", "Meteor"], odd: ["Rainbow", "Sunrise"],
    rule: "Seen in the night sky", keys: ["night", "sky", "space", "dark"], hint: "Look up after dark." },
  { set: ["Ice", "Steam", "Snow", "Rain", "Fog"], odd: ["Sand", "Smoke", "Dust"],
    rule: "Forms of water", keys: ["water", "h2o", "melt", "freeze"], hint: "Heat it or freeze it." },
  { set: ["Tree", "Mushroom", "Bird", "Grass", "Fish"], odd: ["Rock", "River", "Cloud"],
    rule: "Living things", keys: ["living", "alive", "life", "grow"], hint: "Do they grow and need food?" }
]);
addPuzzles("science", 2, [
  { set: ["Oxygen", "Hydrogen", "Helium", "Nitrogen"], odd: ["Iron", "Salt", "Sugar"],
    rule: "Gases", keys: ["gas", "air"], hint: "Solid, liquid or gas?" },
  { set: ["Pupil", "Iris", "Lens", "Retina", "Cornea"], odd: ["Eardrum", "Tongue", "Nostril"],
    rule: "Parts of the eye", keys: ["eye", "see", "sight", "vision"], hint: "Look in a mirror, closely." },
  { set: ["Microscope", "Telescope", "Thermometer", "Test tube", "Magnifier"], odd: ["Guitar", "Paintbrush", "Pillow"],
    rule: "Science equipment", keys: ["science", "lab", "scientist", "experiment", "equipment"], hint: "What's in a laboratory?" }
]);
addPuzzles("science", 3, [
  { set: ["Sun", "Candle", "Bulb", "Torch", "Fire"], odd: ["Moon", "Mirror"],
    rule: "Make their own light", keys: ["own light", "light", "glow", "shine", "emit"], hint: "One of them only borrows light." },
  { set: ["Stomach", "Intestine", "Oesophagus", "Mouth", "Liver"], odd: ["Lungs", "Brain", "Heart"],
    rule: "Digestive system", keys: ["digest", "food", "eat"], hint: "Follow your lunch." },
  { set: ["Petal", "Stamen", "Sepal", "Pollen", "Pistil"], odd: ["Bark", "Root", "Twig"],
    rule: "Parts of a flower", keys: ["flower", "bloom", "blossom"], hint: "Look closely at a rose." }
]);
addPuzzles("science", 4, [
  { set: ["Granite", "Marble", "Basalt", "Limestone", "Slate"], odd: ["Iron", "Copper", "Gold"],
    rule: "Types of rock", keys: ["rock", "stone", "geolog"], hint: "Not metals." },
  { set: ["Bat", "Whale", "Dolphin", "Platypus", "Seal"], odd: ["Shark", "Penguin", "Ostrich"],
    id: "surprising-mammals", rule: "Mammals (even if they don't look it)", keys: ["mammal", "milk", "warm"], hint: "How do they feed their babies?" },
  { set: ["Temperature", "Angle", "Latitude", "Longitude"], odd: ["Weight", "Length", "Speed"],
    rule: "Measured in degrees", keys: ["degree"], hint: "What unit would you use?" }
]);
addPuzzles("science", 5, [
  { set: ["Fluorine", "Chlorine", "Bromine", "Iodine"], odd: ["Neon", "Oxygen", "Sodium"],
    rule: "Halogens", keys: ["halogen", "group 17", "group 7"], hint: "Same column of the periodic table." },
  { set: ["Pluto", "Ceres", "Eris", "Makemake", "Haumea"], odd: ["Mercury", "Titan", "Europa"],
    rule: "Dwarf planets", keys: ["dwarf"], hint: "Too small to be a full planet." },
  { set: ["Light", "Radio waves", "X-rays", "Microwaves"], odd: ["Sound", "Wind", "Rocket"],
    rule: "Travel at the speed of light", keys: ["speed of light", "light", "electromagnetic", "wave"], hint: "Nothing goes faster." }
]);

// ---- more World ----
addPuzzles("world", 1, [
  { set: ["Karachi", "Lahore", "Islamabad", "Peshawar", "Quetta", "Multan"], odd: ["Delhi", "Dhaka", "Kabul"],
    rule: "Cities in Pakistan", keys: ["pakistan"], hint: "Which country?" },
  { set: ["Mumbai", "Delhi", "Kolkata", "Chennai", "Bengaluru"], odd: ["Lahore", "Dhaka", "Kathmandu"],
    rule: "Cities in India", keys: ["india"], hint: "Which country?" }
]);
addPuzzles("world", 2, [
  { set: ["London", "Manchester", "Liverpool", "Edinburgh", "Cardiff", "Glasgow"], odd: ["Dublin", "Paris", "Amsterdam"],
    rule: "Cities in the UK", keys: ["uk", "britain", "british", "united kingdom", "england"], hint: "One of them is just across the water." },
  { set: ["Saudi Arabia", "Iran", "Iraq", "Jordan", "Oman", "Qatar"], odd: ["Greece", "Italy", "Nepal"],
    rule: "Countries in the Middle East", keys: ["middle east", "gulf", "arab"], hint: "Which region?" }
]);
addPuzzles("world", 3, [
  { set: ["Paris", "Berlin", "Madrid", "Rome", "Vienna", "Lisbon"], odd: ["Istanbul", "Barcelona", "Milan"],
    rule: "Capitals in Europe", keys: ["capital", "europe"], hint: "Big city isn't the same as capital." },
  { set: ["Switzerland", "Austria", "France", "Italy", "Germany", "Slovenia"], odd: ["Spain", "Poland", "Belgium"],
    rule: "The Alps run through them", keys: ["alps", "alpine", "mountain"], hint: "Think of skiing in Europe." },
  { set: ["Red", "Black", "Dead", "Caspian", "Arabian", "Baltic"], odd: ["Pacific", "Atlantic", "Indian"],
    rule: "Seas (not oceans)", keys: ["sea"], hint: "Smaller bodies of water." }
]);
addPuzzles("world", 4, [
  { set: ["Russia", "Canada", "China", "USA", "Brazil", "Australia"], odd: ["Pakistan", "Mexico", "Indonesia"],
    rule: "Bigger than India by area", keys: ["bigger", "larger", "area", "size", "india"], hint: "Compare them on a map." }
]);
addPuzzles("world", 5, [
  { set: ["Bolivia", "Colombia", "Philippines", "Saudi Arabia"], odd: ["Brazil", "Japan", "Kenya"],
    why: { Bolivia: "Simón Bolívar", Colombia: "Christopher Columbus", Philippines: "King Philip II of Spain", "Saudi Arabia": "the House of Saud" },
    rule: "Named after a person", keys: ["named after", "person", "people", "man", "king"], hint: "Who were they named after?" },
  { set: ["La Paz", "Quito", "Bogotá", "Addis Ababa", "Thimphu"], odd: ["Lima", "Cairo", "Dhaka"],
    rule: "Capitals high in the mountains", keys: ["high", "altitude", "mountain", "elevation"], hint: "You might feel out of breath." },
  { set: ["Myanmar", "Sri Lanka", "Iran", "Thailand", "Ghana"], odd: ["Egypt", "Japan", "Peru"],
    why: { Myanmar: "was Burma", "Sri Lanka": "was Ceylon", Iran: "was Persia", Thailand: "was Siam", Ghana: "was the Gold Coast" },
    rule: "Used to have a different name", keys: ["name", "renamed", "changed", "used to", "former", "old name"], hint: "Check an old map." }
]);

// ---- even more Science ----
addPuzzles("science", 1, [
  { set: ["Sun", "Fire", "Oven", "Heater", "Candle", "Kettle"], odd: ["Fridge", "Ice", "Fan", "Snow"],
    rule: "Give off heat", keys: ["heat", "hot", "warm", "burn"], hint: "Hold your hands near them." }
]);
addPuzzles("science", 2, [
  { set: ["Mole", "Worm", "Rabbit", "Badger", "Ant", "Meerkat"], odd: ["Eagle", "Giraffe", "Dolphin"],
    rule: "Live underground", keys: ["underground", "burrow", "tunnel", "ground", "dig"], hint: "Where are their homes?" },
  { set: ["Glass", "Water", "Air", "Diamond", "Cling film"], odd: ["Wood", "Brick", "Metal"],
    rule: "See-through (transparent)", keys: ["transparent", "see through", "see-through", "clear", "light"], hint: "Can you see through them?" }
]);
addPuzzles("science", 3, [
  { set: ["Wood", "Wool", "Cotton", "Stone", "Silk", "Leather"], odd: ["Plastic", "Nylon", "Polyester"],
    rule: "Natural materials", keys: ["natural", "nature", "not man-made", "not man made"], hint: "Made by nature or in a factory?" },
  { set: ["Gravity", "Friction", "Magnetism", "Tension"], odd: ["Speed", "Mass", "Heat"],
    rule: "Forces", keys: ["force", "push", "pull"], hint: "Pushes and pulls." }
]);
addPuzzles("science", 4, [
  { set: ["Plasma", "Platelets", "Red cells", "White cells"], odd: ["Bile", "Saliva", "Tears"],
    rule: "Parts of blood", keys: ["blood"], hint: "What flows in your veins?" },
  { set: ["Galileo", "Copernicus", "Kepler", "Hubble"], odd: ["Darwin", "Pasteur", "Mendel"],
    rule: "Astronomers", keys: ["astronom", "space", "star", "planet", "telescope"], hint: "They looked up." }
]);
addPuzzles("science", 5, [
  { set: ["Hydrogen", "Helium", "Lithium", "Beryllium"], odd: ["Iron", "Gold", "Lead"],
    rule: "First four elements of the periodic table", keys: ["first", "lightest", "periodic", "1 to 4", "light"], hint: "Start at number 1." },
  { set: ["Humerus", "Radius", "Ulna", "Carpals"], odd: ["Femur", "Tibia", "Fibula"],
    rule: "Bones in the arm and hand", keys: ["arm", "hand", "wrist"], hint: "Up or down the body?" }
]);

// ---- even more World ----
addPuzzles("world", 1, [
  { set: ["Kenya", "Egypt", "Nigeria", "Ghana", "Morocco", "Ethiopia"], odd: ["Brazil", "India", "Japan"],
    rule: "Countries in Africa", keys: ["africa"], hint: "Which continent?" },
  { set: ["USA", "Canada", "Mexico", "Cuba", "Jamaica"], odd: ["Brazil", "Peru", "Spain"],
    rule: "Countries in North America", keys: ["north america", "america"], hint: "Which continent?" },
  { set: ["Beijing", "Shanghai", "Wuhan", "Guangzhou", "Chengdu"], odd: ["Tokyo", "Seoul", "Bangkok"],
    rule: "Cities in China", keys: ["china", "chinese"], hint: "Which country?" }
]);
addPuzzles("world", 2, [
  { set: ["Taj Mahal", "Great Wall", "Angkor Wat", "Badshahi Mosque", "Petronas Towers"], odd: ["Eiffel Tower", "Colosseum", "Big Ben"],
    rule: "Landmarks in Asia", keys: ["asia"], hint: "Which continent?" },
  { set: ["Thailand", "Vietnam", "Malaysia", "Indonesia", "Philippines", "Singapore"], odd: ["Nepal", "Japan", "Pakistan"],
    rule: "Countries in Southeast Asia", keys: ["southeast asia", "south east asia", "south-east asia", "asean"], hint: "Which part of Asia?" }
]);
addPuzzles("world", 3, [
  { set: ["Etna", "Vesuvius", "Fuji", "Krakatoa", "Kilimanjaro"], odd: ["Everest", "K2", "Matterhorn"],
    rule: "Volcanoes", keys: ["volcano", "erupt", "lava"], hint: "Some mountains have a hot secret." },
  { set: ["Cairo", "Nairobi", "Accra", "Addis Ababa", "Rabat", "Dakar"], odd: ["Casablanca", "Lagos", "Johannesburg"],
    rule: "Capitals in Africa", keys: ["capital", "africa"], hint: "Biggest city isn't always the capital." }
]);
addPuzzles("world", 4, [
  { set: ["Lima", "Santiago", "Bogotá", "Buenos Aires", "Quito", "Caracas"], odd: ["Rio de Janeiro", "São Paulo", "Medellín"],
    rule: "Capitals in South America", keys: ["capital", "south america"], hint: "Biggest city isn't always the capital." },
  { set: ["India", "China", "Afghanistan", "Iran"], odd: ["Nepal", "Tajikistan", "Bangladesh"],
    rule: "Share a border with Pakistan", keys: ["pakistan", "border", "neighbour", "neighbor"], hint: "Look at a map of Pakistan." },
  { set: ["Pakistan", "China", "Nepal", "Bhutan", "Bangladesh", "Myanmar"], odd: ["Sri Lanka", "Thailand", "Maldives"],
    rule: "Share a border with India", keys: ["india", "border", "neighbour", "neighbor"], hint: "Land borders only." },
  { set: ["Vatican City", "Monaco", "Nauru", "Tuvalu", "San Marino"], odd: ["Belgium", "Nepal", "Cuba"],
    rule: "The world's smallest countries", keys: ["small", "tiny", "little"], hint: "You could walk across some of them." }
]);
addPuzzles("world", 5, [
  { set: ["South Africa", "Bolivia", "Netherlands", "Sri Lanka"], odd: ["Egypt", "France", "Japan"],
    why: { "South Africa": "Pretoria, Cape Town and Bloemfontein", Bolivia: "Sucre and La Paz", Netherlands: "Amsterdam and The Hague", "Sri Lanka": "Colombo and Kotte" },
    rule: "More than one capital city", keys: ["capital", "two capital", "more than one", "several"], hint: "Where does the government sit?" }
]);
