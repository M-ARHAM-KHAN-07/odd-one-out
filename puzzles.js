// Puzzle vault. Tiers live in puzzles-1.js (warm-up) ... puzzles-5.js (brutal).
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
//   - Tiers 1-2 use the everyday meaning of words. Wordplay and letter tricks are tier 4-5.
//   - Emoji must be Emoji 12.0 (2019) or older so they show on older phones and Windows 10.
const PUZZLES = [];
function addPuzzles(tier, list) { list.forEach((p) => PUZZLES.push(Object.assign({ d: tier }, p))); }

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
  "⚖️": "Balance", "🗺️": "Map", "🕐": "Clock", "⏰": "Alarm clock", "⌚": "Watch", "🕰️": "Mantel clock",
  "📅": "Calendar", "⏳": "Hourglass", "🧽": "Sponge", "🥅": "Goal net", "🧳": "Suitcase",
  "🦷": "Tooth", "🌀": "Hurricane", "🎯": "Target", "🧭": "Compass", "💉": "Syringe", "📖": "Book"
};
