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
