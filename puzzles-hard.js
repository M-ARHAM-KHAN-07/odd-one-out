// Difficulty tiers: d = 1 (warm-up) ... 5 (brutal). Loaded after puzzles.js and puzzles-more.js.
(() => {
  const bump3 = /Hide|top row|different word when reversed|Fibonacci|Triangular|Palindromic|Cube|Botanically|bridge|Flat/;
  PUZZLES.forEach((p, i) => { p.d = bump3.test(p.rule) ? 3 : i < 32 ? 1 : 2; });
})();

PUZZLES.push(
  // ---------- tier 3: tricky ----------
  { d: 3, set: ["Platypus", "Penguin", "Crocodile", "Salmon"], odd: "Dolphin", rule: "Animals that lay eggs", keys: ["egg"], hint: "Even one mammal does it." },
  { d: 3, set: ["Saturn", "Boxing", "Olympics", "Tree"], odd: "Triangle", rule: "Things with rings", keys: ["ring"], hint: "Circles show up everywhere." },
  { d: 3, set: ["Book", "Cactus", "Hedgehog", "Human"], odd: "Jellyfish", rule: "Things with a spine", keys: ["spine"], hint: "Not only found in bodies." },
  { d: 3, set: ["Japan", "Cuba", "Iceland", "Malta"], odd: "Portugal", rule: "Island countries", keys: ["island"], hint: "Surrounded by water." },
  { d: 3, set: ["Nepal", "Bolivia", "Austria", "Chad"], odd: "Peru", rule: "Landlocked countries", keys: ["landlocked", "no coast", "no sea", "not coastal", "coast", "sea", "ocean"], hint: "No beaches." },
  { d: 3, set: ["March", "May", "July", "August"], odd: "June", rule: "Months with 31 days", keys: ["31", "thirty one", "thirty-one", "days"], hint: "Count the days." },
  { d: 3, set: ["Gold", "Silver", "Iron", "Lead"], odd: "Oxygen", rule: "Elements whose symbols don't match their English names (Au, Ag, Fe, Pb)", keys: ["symbol", "latin", "chemical", "letters", "abbreviat", "periodic"], hint: "Check the periodic table." },
  { d: 3, set: ["Dad", "Flask", "Salad", "Glass"], odd: "Sleep", rule: "Typed using only the home row of a keyboard", keys: ["home row", "middle row", "row", "keyboard"], hint: "Picture your fingers resting on the keys." },
  { d: 3, set: ["Water", "Dress", "Great", "Cave"], odd: "Hello", rule: "Typed with the left hand only", keys: ["left"], hint: "Think about your hands on the keyboard." },
  { d: 3, set: ["Tinsel", "Leader", "Irony", "Goldfish"], odd: "Brazen", rule: "Hide a metal (tin, lead, iron, gold)", keys: ["metal", "hidden", "hide", "contain", "inside", "within", "tin", "lead", "iron", "gold"], hint: "Look for a smaller word inside." },
  { d: 3, set: ["Hen", "Shoe", "Hive", "Gate"], odd: "Cat", rule: "Rhyme with numbers (ten, two, five, eight)", keys: ["number", "rhyme"], hint: "Say them aloud, then count." },
  { d: 3, set: ["Knight", "Flour", "Pair", "Sole"], odd: "Fish", rule: "Have a homophone (night, flower, pear, soul)", keys: ["homophone", "same sound", "sound"], hint: "Each sounds like another word." },
  { d: 3, set: ["Dwarfs", "Seas", "Wonders", "Sins"], odd: "Musketeers", rule: "Things that come in sevens", keys: ["seven", "7"], hint: "Count how many there are." },
  { d: 3, set: ["Months", "Zodiac signs", "Apostles", "Dozen"], odd: "Weekdays", rule: "Things that come in twelves", keys: ["twelve", "12", "dozen"], hint: "Count how many there are." },
  { d: 3, set: ["Bottle", "Knee", "Mushroom", "Pen"], odd: "Spoon", rule: "Things with a cap", keys: ["cap"], hint: "A cover or a top." },
  { d: 3, set: ["Shoe", "Bell", "Flame", "Snake"], odd: "Pillow", rule: "Things with a tongue", keys: ["tongue"], hint: "Not just in mouths." },
  { d: 3, set: ["Bottle", "Guitar", "Giraffe", "Shirt"], odd: "Brick", rule: "Things with a neck", keys: ["neck"], hint: "A narrow part." },
  { d: 3, set: ["135", "246", "357", "468"], odd: "124", rule: "Digits go up by 2", keys: ["by 2", "by two", "plus 2", "+2", "step", "increase", "ascending", "add 2", "adds 2"], hint: "Compare the digits in each number." },
  { d: 3, set: ["18", "27", "45", "81"], odd: "64", rule: "Multiples of 9", keys: ["9", "nine", "multiple", "times table", "digits add"], hint: "Add up the digits." },
  { d: 3, set: ["🐟", "🐍", "⚖️", "🐉"], odd: "🐻", rule: "Things with scales", keys: ["scale"], hint: "Not all of them are alive." },
  { d: 3, set: ["🦉", "🦇", "🦝", "🦔"], odd: "🐓", rule: "Nocturnal animals", keys: ["night", "nocturnal", "dark"], hint: "When are they awake?" },
  { d: 3, set: ["🐻", "🦔", "🐿️", "🦇"], odd: "🐘", rule: "Animals that hibernate", keys: ["hibernat", "winter", "sleep"], hint: "What do they do in winter?" },
  { d: 3, set: ["🐂", "🦏", "😈", "🐐"], odd: "🐴", rule: "Things with horns", keys: ["horn"], hint: "Look at their heads." },
  { d: 3, set: ["🐝", "🦂", "🪼", "🐜"], odd: "🐌", rule: "Things that sting", keys: ["sting", "venom", "poison", "bite"], hint: "Ouch." },
  { d: 3, set: ["🎸", "🪀", "🎻", "🪁"], odd: "🥁", rule: "Things with strings", keys: ["string"], hint: "Not only music." },
  { d: 3, set: ["🐚", "🥚", "🐢", "🥥"], odd: "🐙", rule: "Things with shells", keys: ["shell"], hint: "A hard outer layer." },

  // ---------- tier 4: devious ----------
  { d: 4, set: ["Bread", "Plate", "Brain", "Chair"], odd: "Spoon", rule: "Drop the first letter and you get a new word (read, late, rain, hair)", keys: ["first letter", "drop", "remove", "take away", "minus", "new word", "hidden word", "without", "delete", "lose a letter"], hint: "Subtract one letter." },
  { d: 4, set: ["Lead", "Tear", "Wind", "Bass"], odd: "Table", rule: "Words with two pronunciations and meanings", keys: ["pronounc", "pronunciation", "heteronym", "meaning", "two meaning", "say", "sound", "two ways", "different meaning"], hint: "Read them aloud in a sentence." },
  { d: 4, set: ["Australia", "Brazil", "Turkey", "Switzerland"], odd: "Japan", rule: "Countries whose capital isn't their biggest city", keys: ["capital", "largest", "biggest", "bigger", "not the"], hint: "It's about the capital city." },
  { d: 4, set: ["Americium", "Francium", "Germanium", "Polonium"], odd: "Oxygen", rule: "Elements named after countries or continents", keys: ["countr", "place", "named after", "continent", "geograph", "nation"], hint: "Look at the names." },
  { d: 4, set: ["🥔", "🪡", "🌪️", "🌀"], odd: "🦉", rule: "Things with eyes that can't see", keys: ["eye"], hint: "Look closer." },
  { d: 4, set: ["Perusal", "Cubicle", "Malicious", "Iranian"], odd: "Cabinet", rule: "Hide a country (Peru, Cuba, Mali, Iran)", keys: ["countr", "hidden", "hide", "contain", "inside", "within", "peru", "cuba", "mali", "iran"], hint: "Look for a smaller word inside." },
  { d: 4, set: ["Panel", "Mail", "Pure", "Rain"], odd: "Table", rule: "Anagrams of countries (Nepal, Mali, Peru, Iran)", keys: ["anagram", "scramble", "countr", "rearrang", "jumbled", "mixed", "shuffle"], hint: "Shuffle the letters." },
  { d: 4, set: ["Mexico", "Panama", "Kuwait", "Guatemala"], odd: "Peru", rule: "Countries whose capital shares their name", keys: ["capital", "same name", "same as", "city", "share"], hint: "Add a word on the end." },
  { d: 4, set: ["19", "28", "37", "46"], odd: "58", rule: "Digits add up to 10", keys: ["digit", "sum", "add up", "adds up", "10", "ten"], hint: "Add the two digits." },
  { d: 4, set: ["6", "24", "120", "720"], odd: "100", rule: "Factorial numbers (3!, 4!, 5!, 6!)", keys: ["factorial", "1x2x3", "1*2*3", "multiply"], hint: "Multiply 1 x 2 x 3 and so on." },
  { d: 4, set: ["26", "34", "43", "62"], odd: "38", rule: "Digits multiply to 12", keys: ["multiply", "product", "times", "12", "twelve"], hint: "Multiply the two digits." },
  { d: 4, set: ["3", "8", "15", "24"], odd: "20", rule: "One less than a square number", keys: ["less than", "minus 1", "minus one", "square", "-1"], hint: "Compare each to a square." },
  { d: 4, set: ["☄️", "✈️", "🪁", "🪙"], odd: "🐕", rule: "Non-living things with tails", keys: ["tail"], hint: "One of these is alive." },
  { d: 4, set: ["👑", "🦷", "🍍", "🌳"], odd: "🍌", rule: "Things with a crown", keys: ["crown"], hint: "A top part." },
  { d: 4, set: ["🐍", "🦎", "🐊", "🐢"], odd: "🐸", rule: "Reptiles", keys: ["reptile", "cold"], hint: "Scaly, not slimy." },
  { d: 4, set: ["🐘", "🌳", "🚗", "🧳"], odd: "🦒", rule: "Things with a trunk", keys: ["trunk"], hint: "A main body, or storage." },
  { d: 4, set: ["🕐", "⏰", "⌚", "🕰️"], odd: "📅", rule: "Things with hands but no arms", keys: ["hand"], hint: "Tick tock." },
  { d: 4, set: ["Mountain", "Bed", "Page", "Ruler"], odd: "Cloud", rule: "Things with a foot", keys: ["foot", "feet"], hint: "Not a body part here." },
  { d: 4, set: ["Plane", "Building", "Chicken", "Stage"], odd: "Clock", rule: "Things with wings", keys: ["wing"], hint: "Not only birds." },
  { d: 4, set: ["River", "Flower", "Truck", "Nail"], odd: "Plate", rule: "Things with a bed", keys: ["bed"], hint: "Something lies in or on it." },
  { d: 4, set: ["River", "Blood", "Piggy", "Food"], odd: "Tree", rule: "Things that go with the word bank", keys: ["bank"], hint: "A place to keep things." },
  { d: 4, set: ["Knife", "Note", "Wit", "Cheese"], odd: "Pillow", rule: "Things that can be sharp", keys: ["sharp"], hint: "One word fits all four." },

  // ---------- tier 5: brutal ----------
  { d: 5, set: ["13", "17", "31", "37"], odd: "19", rule: "Primes that stay prime when reversed", keys: ["revers", "backward", "flip", "emirp", "mirror", "swap"], hint: "They're all prime, so look deeper." },
  { d: 5, set: ["4", "9", "25", "49"], odd: "36", rule: "Squares of prime numbers", keys: ["prime"], hint: "Check the square roots." },
  { d: 5, set: ["6", "28", "496", "8128"], odd: "12", rule: "Perfect numbers", keys: ["perfect", "divisor", "factors"], hint: "Equal to the sum of their divisors." },
  { d: 5, set: ["3", "5", "7", "9"], odd: "6", rule: "Palindromes in binary", keys: ["binary", "palindrom", "base 2", "bits"], hint: "Try them in binary." },
  { d: 5, set: ["Civil", "Livid", "Vivid", "Mild"], odd: "Mile", rule: "Spelled only with Roman numeral letters", keys: ["roman", "numeral"], hint: "Think Latin numbers." },
  { d: 5, set: ["Education", "Sequoia", "Facetious", "Dialogue"], odd: "Beautiful", rule: "Contain all five vowels", keys: ["vowel", "all five", "aeiou"], hint: "Check the vowels one by one." },
  { d: 5, set: ["Almost", "Biopsy", "Chimps", "Ghost"], odd: "Planet", rule: "Letters appear in alphabetical order", keys: ["alphabet", "order", "abc", "sequence"], hint: "Look at the order of the letters." },
  { d: 5, set: ["Define", "Hijack", "Understand", "Stuff"], odd: "Carrot", rule: "Contain three consecutive alphabet letters (def, hij, rst, stu)", keys: ["consecutive", "alphabet", "abc", "three letters", "sequence", "order", "in a row"], hint: "Spot a run of the alphabet." },
  { d: 5, set: ["11", "101", "131", "151"], odd: "121", rule: "Palindromic primes", keys: ["prime"], hint: "Two properties at once." },
  { d: 5, set: ["12", "18", "21", "24"], odd: "25", rule: "Divisible by the sum of their digits", keys: ["divisible", "digit", "harshad", "sum"], hint: "Add the digits, then divide." }
);
