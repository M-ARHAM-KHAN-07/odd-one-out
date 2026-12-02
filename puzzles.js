// Puzzle vault. One file per segment: puzzles-pictures.js, puzzles-words.js, puzzles-numbers.js,
// puzzles-wordplay.js. Each segment has 5 tiers: 1 warm-up ... 5 brutal.
// Every daily run is one segment, so a run is always the same kind of puzzle.
//
// Each puzzle:
//   set   4+ items that follow the rule. Each round shows 4 of them, picked at random
//         (the same 4 for everyone on a given day).
//   odd   the item that breaks the rule, or a list of candidates (one is picked).
//   rule  shown after the round. Keep it short, sentence case, no full stop.
//   keys  lowercase fragments; a rule guess counts if any of them starts a word in it.
//         The rule text itself must match one of its own keys.
//   hint  one short nudge that doesn't give the answer away.
//   why   (optional) { item: "short explanation" }, shown for the items on screen.
//   names (optional) { emoji: "caption" } to override the caption for one puzzle.
//   fam   (optional) family name. Two puzzles of one family never share a daily run.
//         Defaults to the first two words of the rule ("hide a", "things with", ...).
//
// Fairness rules (checked by tests/check-puzzles.js where possible):
//   - Every combination of 4 set items + 1 odd item must have exactly one sensible answer.
//     Watch for a set item that is "the only animal / the only body part" when the other
//     four form an obvious group. Use a fixed set of 4 when the items are mixed types.
//   - Suitable for all ages: no alcohol, gambling, violence, dating or adult themes.
//   - Pictures, Words and Numbers use the plain meaning of things. Double meanings and
//     letter tricks belong in Wordplay.
//   - Emoji must be Emoji 12.0 (2019) or older so they show on older phones and Windows 10.
const SEGMENTS = [
  { id: "pictures", name: "Pictures", blurb: "Emoji puzzles for every age" },
  { id: "words", name: "Words", blurb: "Categories and general knowledge" },
  { id: "numbers", name: "Numbers", blurb: "Patterns, times tables and tricks" },
  { id: "wordplay", name: "Wordplay", blurb: "Hidden words and double meanings" },
  // Supporter packs (pack: true): locked unless the player is a Supporter.
  { id: "science", name: "Science", blurb: "Plants, space, energy and more", pack: true },
  { id: "world", name: "World", blurb: "Countries, mountains and rivers", pack: true }
];
const PUZZLES = [];
function addPuzzles(seg, tier, list) { list.forEach((p) => PUZZLES.push(Object.assign({ seg, d: tier }, p))); }

// Simple, obvious traits of each animal, used to reject unfair Pictures boards: if one of these
// singles out an animal that isn't the odd one, the board has two answers and is never shown.
// w lives in or by water, f flies, s scales, u fur, e feathers, l has legs, i insect.
const EMOJI_TRAITS = {
  "🐄": "ul", "🐑": "ul", "🐓": "el", "🐔": "el", "🐐": "ul", "🐴": "ul", "🦁": "ul", "🐯": "ul", "🦒": "ul", "🐘": "l",
  "🦓": "ul", "🐆": "ul", "🐈": "ul", "🐕": "ul", "🐺": "ul", "🦊": "ul", "🐻": "ul", "🐹": "ul", "🐇": "ul", "🐠": "ws",
  "🦜": "efl", "🐊": "wsl", "🦈": "w", "🐟": "ws", "🐙": "w", "🦀": "wl", "🐬": "w", "🐳": "w", "🦑": "w", "🐪": "ul",
  "🦇": "ufl", "🐝": "ifl", "🦆": "wefl", "🦅": "efl", "🦋": "ifl", "🦉": "efl", "🐧": "wel", "🐢": "wsl", "🦔": "l",
  "🐼": "ul", "🦨": "ul", "🐸": "wl", "🐍": "s", "🐒": "ul", "🦝": "ul", "🐿️": "ul", "🐌": "", "🐂": "ul", "🦏": "l",
  "🐏": "ul", "🦍": "ul", "🐞": "ifl", "🦎": "sl", "🐦": "efl", "🐜": "il", "🕷️": "l", "🦂": "l", "🦗": "ifl",
  "🦢": "wefl", "🦩": "wefl", "🦛": "wl", "🦘": "ul", "🐨": "ul", "🐡": "ws"
};

// Caption under each emoji tile (also read out by screen readers).
const EMOJI_NAMES = {
  "🍎": "Apple", "🍌": "Banana", "🍇": "Grapes", "🍓": "Strawberry", "🍐": "Pear", "🍑": "Peach", "🍒": "Cherries",
  "🍉": "Watermelon", "🍍": "Pineapple", "🍋": "Lemon", "🥥": "Coconut", "🌰": "Chestnut", "🥕": "Carrot",
  "🥦": "Broccoli", "🥔": "Potato", "🍄": "Mushroom", "🥬": "Lettuce", "🌶️": "Chilli",
  "🐄": "Cow", "🐖": "Pig", "🐑": "Sheep", "🐓": "Rooster", "🐔": "Chicken", "🐐": "Goat", "🐴": "Horse",
  "🦁": "Lion", "🐯": "Tiger", "🦒": "Giraffe", "🐘": "Elephant", "🦓": "Zebra", "🐆": "Leopard", "🐈": "Cat",
  "🐕": "Dog", "🐺": "Wolf", "🦊": "Fox", "🐻": "Bear", "🐹": "Hamster", "🐇": "Rabbit", "🐠": "Tropical fish",
  "🦜": "Parrot", "🐊": "Crocodile", "🦈": "Shark", "🐟": "Fish", "🐙": "Octopus", "🦀": "Crab", "🐬": "Dolphin",
  "🐳": "Whale", "🦑": "Squid", "🐪": "Camel", "🦇": "Bat", "🐝": "Bee", "🦆": "Duck", "🦅": "Eagle", "🦋": "Butterfly",
  "🦉": "Owl", "🐧": "Penguin", "🐢": "Turtle", "🦔": "Hedgehog", "🐼": "Panda", "🦨": "Skunk", "🐸": "Frog",
  "🐍": "Snake", "🐒": "Monkey", "🦝": "Raccoon", "🐿️": "Squirrel", "🐌": "Snail", "🐂": "Ox", "🦏": "Rhino",
  "🐏": "Ram", "🦍": "Gorilla", "🐞": "Ladybird", "🦎": "Lizard", "🐦": "Bird", "🐉": "Dragon",
  "👕": "T-shirt", "👖": "Jeans", "👗": "Dress", "🧥": "Coat", "🧦": "Socks", "👔": "Shirt and tie", "🧣": "Scarf",
  "🎒": "Backpack", "👜": "Handbag", "💼": "Briefcase", "☂️": "Umbrella", "👟": "Trainer", "🧤": "Gloves",
  "👀": "Eyes", "🥢": "Chopsticks", "🎩": "Top hat", "👑": "Crown", "🤴": "Prince", "🩳": "Shorts",
  "☀️": "Sun", "🌧️": "Rain", "⛈️": "Thunderstorm", "🌨️": "Snow", "🌤️": "Sun and cloud", "🌪️": "Tornado",
  "🌩️": "Lightning", "🏔️": "Mountain", "🌋": "Volcano", "🏝️": "Island", "🏜️": "Desert",
  "✈️": "Plane", "🚁": "Helicopter", "🎈": "Balloon", "🚀": "Rocket", "🛸": "UFO", "🪂": "Parachute",
  "🚂": "Train", "🚢": "Ship", "🚗": "Car", "🚲": "Bicycle", "🚌": "Bus", "🛵": "Scooter", "🚕": "Taxi",
  "🚚": "Lorry", "🚜": "Tractor", "🏍️": "Motorbike", "⛵": "Sailing boat", "🚤": "Speedboat", "🛴": "Kick scooter",
  "🛹": "Skateboard", "🛒": "Shopping trolley", "🛶": "Canoe", "🛷": "Sledge", "⛸️": "Ice skate",
  "🍰": "Cake", "🍩": "Doughnut", "🍪": "Cookie", "🍦": "Ice cream", "🍫": "Chocolate", "🍭": "Lollipop",
  "🧁": "Cupcake", "🍕": "Pizza", "🍔": "Burger", "🌭": "Hot dog", "🍟": "Fries", "🌮": "Taco", "🥗": "Salad",
  "🍞": "Bread", "🥐": "Croissant", "🥖": "Baguette", "🥨": "Pretzel", "🥯": "Bagel", "🍚": "Rice",
  "🧀": "Cheese", "🍳": "Fried egg", "🥚": "Egg", "☕": "Hot drink", "🍵": "Tea", "🍿": "Popcorn",
  "🍾": "Champagne", "🧊": "Ice", "❄️": "Snowflake", "⛄": "Snowman", "🔥": "Fire",
  "🎸": "Guitar", "🥁": "Drum", "🎹": "Piano", "🎻": "Violin", "🎺": "Trumpet", "🎷": "Saxophone",
  "🎨": "Paint palette", "🎤": "Microphone", "📻": "Radio", "🎧": "Headphones",
  "⚽": "Football", "🏀": "Basketball", "🎾": "Tennis ball", "🏐": "Volleyball", "🏈": "Rugby ball",
  "⚾": "Baseball", "🏹": "Bow and arrow", "🥊": "Boxing glove", "🪀": "Yo-yo", "🪁": "Kite",
  "🌹": "Rose", "🌷": "Tulip", "🌻": "Sunflower", "🌼": "Daisy", "🌸": "Blossom", "🌺": "Hibiscus",
  "🌳": "Tree", "🌵": "Cactus", "🌲": "Pine tree", "🍀": "Clover", "🌴": "Palm tree",
  "😀": "Grinning face", "😂": "Tears of joy", "😊": "Smiling face", "😁": "Beaming face", "😄": "Grinning eyes",
  "😆": "Laughing face", "😃": "Big smile", "😡": "Furious face", "😢": "Crying face", "😠": "Angry face",
  "😭": "Sobbing face", "😞": "Sad face",
  "🔨": "Hammer", "🔧": "Spanner", "⛏️": "Pickaxe", "🪓": "Axe", "✂️": "Scissors",
  "🧸": "Teddy bear", "🎮": "Game controller", "🎲": "Dice", "🖌️": "Paintbrush", "🥄": "Spoon",
  "🌙": "Moon", "⭐": "Star", "🪐": "Ringed planet", "☄️": "Comet", "🌍": "Earth", "🌈": "Rainbow",
  "☁️": "Cloud", "⛅": "Cloudy sky", "🌫️": "Fog",
  "🎉": "Party popper", "🧱": "Brick", "🪑": "Chair", "📚": "Books",
  "🏊": "Swimming", "🚣": "Rowing", "🤽": "Water polo", "🏄": "Surfing", "🤿": "Diving mask",
  "🚴": "Cycling", "🏇": "Horse racing", "🏌️": "Golf", "⛹️": "Basketball player",
  "⚖️": "Scales", "🗺️": "Map", "🕐": "Clock", "⏰": "Alarm clock", "⌚": "Watch", "🕰️": "Mantel clock",
  "📅": "Calendar", "⏳": "Hourglass", "🧽": "Sponge", "🥅": "Goal net", "🧳": "Suitcase",
  "🦷": "Tooth", "🌀": "Hurricane", "🎯": "Target", "🧭": "Compass", "💉": "Syringe", "📖": "Book",
  "🧨": "Firecracker", "💡": "Light bulb", "📺": "TV", "📱": "Phone", "💻": "Laptop", "🖨️": "Printer", "🕯️": "Candle",
  "🕷️": "Spider", "🦂": "Scorpion", "🦗": "Cricket", "🐜": "Ant", "🦢": "Swan", "🦩": "Flamingo", "🥛": "Milk",
  "🧈": "Butter", "🦛": "Hippo", "🦘": "Kangaroo", "🐨": "Koala", "🧅": "Onion", "🧄": "Garlic", "🥜": "Peanuts",
  "🌽": "Corn", "🍅": "Tomato", "🐡": "Blowfish", "🥭": "Mango", "🥑": "Avocado", "🥒": "Cucumber",
  "🍴": "Knife and fork", "🧂": "Salt", "🧹": "Broom", "🖍️": "Crayon", "🖥️": "Computer", "⌨️": "Keyboard", "🔦": "Torch",
  "🐚": "Shell", "⛱️": "Beach umbrella", "🌊": "Wave", "🍂": "Autumn leaves", "🎿": "Skis", "🏒": "Ice hockey", "🏓": "Table tennis",
  "🌡️": "Thermometer", "📏": "Ruler", "⏱️": "Stopwatch", "🔑": "Key", "🍯": "Honey", "⚓": "Anchor", "🥝": "Kiwi"
};
