// Numbers: number patterns, from even/odd up to number tricks. Easy to check, no obscure maths.

// ---- tier 1: Warm-up ----
addPuzzles("numbers", 1, [
  { set: ["2","4","6","8","10","12","14","16","18","20"], odd: ["3","5","7","9","11","13","15"],
    rule: "Even numbers", keys: ["even","divisible by 2","multiple of 2","multiples of 2","times 2","2 times"], hint: "Split them into two equal groups." },
  { set: ["10","20","30","40","50","60","70","80","90"], odd: ["15","25","35","45","55","65"],
    rule: "Multiples of 10", keys: ["10","ten","multiple","times table","end in 0","ends in 0","ending in 0","zero"], hint: "Look at the last digit." },
  { set: ["5","10","15","20","25","30","35","40","45","50"], odd: ["12","18","22","27","33","41","44"],
    rule: "Multiples of 5", keys: ["5","five","multiple","times table","ends in 0","end in 0"], hint: "Count in fives." }
]);

// ---- tier 2: Easy-ish ----
addPuzzles("numbers", 2, [
  { set: ["12","15","18","21","24","27","30","33","36","39","42","45","48","51","54","57"], odd: ["14","20","22","26","28","32","34","35","38","40","41","44","46","49","50","52","55"],
    rule: "Multiples of 3", keys: ["3","three","multiple","times table"], hint: "Count in threes." },
  { set: ["8","12","16","20","24","28","32","36","40","44"], odd: ["10","14","18","22","26","30","34"],
    rule: "Multiples of 4", keys: ["4","four","multiple","times table"], hint: "Count in fours." },
  { set: ["16","25","36","49","64","81"], odd: ["20","30","40","50","45","18","27"],
    rule: "Square numbers", keys: ["square","times itself","multiplied by itself"], hint: "Multiply a number by itself." }
]);

// ---- tier 3: Tricky ----
addPuzzles("numbers", 3, [
  { set: ["11","13","17","19","23","29","31","37","41","43"], odd: ["15","21","27","33","35","39","49","25"],
    rule: "Prime numbers", keys: ["prime"], hint: "Only divisible by 1 and themselves." },
  { set: ["18","27","36","45","54","63","72","81"], odd: ["64","56","48","39","42"],
    rule: "Multiples of 9", keys: ["9","nine","multiple","times table","digits add"], hint: "Add up the digits." },
  { set: ["121","232","343","454","565","777","1221","5005"], odd: ["123","345","1201","456","1231"], fam: "palindromes",
    rule: "Palindromic numbers", keys: ["palindrom","same backward","same forward","reads the same","read the same","backwards","mirror","symmetr"], hint: "Read them from the right." },
  { set: ["135","246","357","468","579"], odd: ["124","136","258","347"],
    rule: "Digits go up by 2", keys: ["by 2","by two","plus 2","+2","step","increase","ascending","add 2","adds 2","go up","goes up","digits"], hint: "Compare the digits inside each number." }
]);

// ---- tier 4: Devious ----
addPuzzles("numbers", 4, [
  { set: ["19","28","37","46","55","64","73","82","91"], odd: ["58","39","47","66","85","24"],
    rule: "Digits add up to 10", keys: ["digit","sum","add up","adds up","10","ten"], hint: "Add the two digits." },
  { set: ["26","34","43","62"], odd: ["53","37","47","71","29"],
    rule: "Digits multiply to 12", keys: ["multiply","product","times","12","twelve"], hint: "Multiply the two digits." },
  { set: ["3","8","15","24","35","48","63"], odd: ["20","30","10","40","14"], fam: "near squares",
    rule: "One less than a square number", keys: ["less than","minus 1","minus one","square","-1","one less","1 less"], hint: "Compare each one to a square number." },
  { set: ["13","23","43","53","73","83"], odd: ["33","63","93"],
    rule: "Prime numbers ending in 3", keys: ["prime"], hint: "They all end in 3, so that's not it." }
]);

// ---- tier 5: Brutal ----
addPuzzles("numbers", 5, [
  { set: ["2000","2016","2024","1996","2020","1988"], odd: ["1900","2100","1800"],
    rule: "Leap years", keys: ["leap","29"], hint: "Divisible by 4 isn't the whole story." },
  { set: ["69","88","96","808","689","8008"], odd: ["66","68","86","806","899"],
    rule: "Look the same upside down", keys: ["upside","rotat","flip","turn","180"], hint: "Turn your screen around." },
  { set: ["2","4","6","30","40","50"], odd: ["8","7","3","11"],
    why: { "2": "two", "4": "four", "6": "six", "30": "thirty", "40": "forty", "50": "fifty" },
    rule: "No letter E when spelled out", keys: ["no e","letter e","without e","without an e","spell","letters"], hint: "Write them out in words." },
  { set: ["3-4-5","5-12-13","8-15-17","7-24-25"], odd: ["6-7-8","4-5-6","2-3-4"],
    rule: "Sides of a right-angled triangle", keys: ["pythag","right","triangle","a2","hypotenuse"], hint: "a² + b² = c²" }
]);

// ---- more numbers ----
addPuzzles("numbers", 1, [
  { set: ["1", "3", "5", "7", "9", "11", "13", "15", "17", "19"], odd: ["2", "4", "6", "8", "10", "12", "14", "16", "18"],
    rule: "Odd numbers", keys: ["odd", "not even", "uneven"], hint: "Try splitting them into two equal groups." },
  { set: ["1", "2", "3", "4", "5", "6", "7", "8", "9"], odd: ["12", "15", "20", "25", "30", "11"],
    rule: "Less than 10", keys: ["less than 10", "under 10", "single digit", "one digit", "below 10", "smaller than 10", "1 digit"], hint: "How many digits?" },
  { set: ["100", "200", "300", "400", "500", "600", "700", "800", "900"], odd: ["150", "250", "350", "450", "550", "650"],
    rule: "Multiples of 100", keys: ["100", "hundred", "multiple", "end in 00", "ends in 00", "zeros", "zeroes"], hint: "Look at the last two digits." },
  { set: ["11", "22", "33", "44", "55", "66", "77", "88", "99"], odd: ["12", "23", "34", "45", "56", "67", "78", "89", "21"],
    rule: "Same digit twice", keys: ["same digit", "double", "twice", "repeat", "twin", "both digits", "11", "same number"], hint: "Look at both digits." },
  { set: ["13", "14", "15", "16", "17", "18", "19"], odd: ["21", "23", "25", "31", "12", "20"],
    rule: "Teen numbers (13 to 19)", keys: ["teen", "13", "between 13", "13 to 19", "from 13"], hint: "Say them out loud." }
]);
addPuzzles("numbers", 2, [
  { set: ["25", "50", "75", "100", "125", "150", "175", "200"], odd: ["60", "80", "110", "130", "140", "90"],
    rule: "Multiples of 25", keys: ["25", "quarter", "multiple", "twenty-five", "twenty five"], hint: "Think of quarters." },
  { set: ["7", "17", "27", "37", "47", "57", "67", "77", "87", "97"], odd: ["8", "18", "28", "71", "72", "74", "38"],
    rule: "End in 7", keys: ["7", "seven", "end", "last digit"], hint: "Look at the last digit." },
  { set: ["6", "12", "18", "24", "30", "36", "42", "48", "54", "60"], odd: ["14", "16", "20", "22", "26", "28", "32", "34", "40"],
    rule: "Multiples of 6", keys: ["6", "six", "multiple", "times table"], hint: "Count in sixes." }
]);
addPuzzles("numbers", 3, [
  { set: ["14", "21", "28", "35", "42", "49", "56", "63", "70", "77"], odd: ["24", "25", "32", "36", "45", "48", "54", "64", "72"],
    rule: "Multiples of 7", keys: ["7", "seven", "multiple", "times table"], hint: "Count in sevens." },
  { set: ["1", "8", "27", "64", "125", "216"], odd: ["9", "16", "25", "36", "50", "100"],
    rule: "Cube numbers", keys: ["cube", "cubed", "times itself three", "three times itself"], hint: "Multiply a number by itself, then again." },
  { set: ["123", "234", "345", "456", "567", "678", "789"], odd: ["124", "346", "135", "321", "432"],
    rule: "Digits count up by 1", keys: ["by 1", "by one", "plus 1", "+1", "consecutive", "in order", "ascending", "count up", "counting", "go up", "goes up", "digits"], hint: "Read the digits one by one." },
  { set: ["2", "4", "8", "16", "32", "64", "128", "256"], odd: ["12", "24", "48", "96", "6", "10"],
    rule: "Powers of 2 (keep doubling from 1)", keys: ["power", "doubl", "x2", "times 2", "times two", "multiply by 2", "binary", "2 to the"], hint: "Start at 1 and keep doubling." }
]);
addPuzzles("numbers", 4, [
  { set: ["1", "3", "6", "10", "15", "21", "28", "36", "45"], odd: ["4", "8", "12", "20", "25", "30"],
    rule: "Triangle numbers (1, 1+2, 1+2+3...)", keys: ["triangle", "triangular", "add 1", "adding", "sum of", "1+2"], hint: "Stack dots in rows: 1, then 2, then 3." },
  { set: ["1", "2", "3", "5", "8", "13", "21", "34", "55"], odd: ["4", "6", "9", "12", "20", "30"],
    rule: "Fibonacci numbers (add the two before)", keys: ["fibonacci", "fib", "previous two", "last two", "two before", "add the two", "sum of the two"], hint: "Each one is the sum of the two before it." },
  { set: ["12", "24", "36", "48"], odd: ["16", "64", "25", "49"],
    rule: "Second digit is double the first", keys: ["double", "twice", "second digit", "first digit", "2x", "times 2"], hint: "Compare the two digits in each number." },
  { set: ["12", "24", "36", "48", "60", "72", "84", "96", "108", "120"], odd: ["16", "18", "30", "42", "54", "64", "66", "90"],
    rule: "Multiples of 12", keys: ["12", "twelve", "dozen", "multiple", "times table"], hint: "Count in dozens." }
]);
addPuzzles("numbers", 5, [
  { set: ["3", "9", "27", "81", "243", "729"], odd: ["6", "12", "18", "36", "54", "90", "21"],
    rule: "Powers of 3 (keep tripling)", keys: ["power of 3", "powers of 3", "times 3", "x3", "multiply by 3", "tripl", "3 to the"], hint: "Start at 1 and keep multiplying by 3." },
  { set: ["2", "5", "10", "17", "26", "37", "50", "65", "82"], odd: ["3", "6", "11", "18", "27", "40"], fam: "near squares",
    rule: "One more than a square number", keys: ["square", "plus 1", "plus one", "+1", "one more", "1 more"], hint: "Compare each one to a square number." }
]);

// ---- more numbers ----
addPuzzles("numbers", 1, [
  { set: ["51", "58", "63", "72", "77", "84", "90", "99"], odd: ["12", "25", "40", "46", "105", "120"],
    rule: "Between 50 and 100", keys: ["50", "100", "between", "fifties", "over 50", "more than 50"], hint: "How big are they?" }
]);
addPuzzles("numbers", 2, [
  { set: ["15", "25", "35", "45", "50", "52", "58", "75"], odd: ["24", "36", "47", "61", "83"],
    rule: "Have a 5 in them", keys: ["5", "five", "digit"], hint: "Look at each digit." }
]);
addPuzzles("numbers", 3, [
  { set: ["8", "16", "24", "32", "40", "48", "56", "64", "72", "80"], odd: ["12", "20", "28", "36", "44", "52", "60"],
    rule: "Multiples of 8", keys: ["8", "eight", "multiple", "times table"], hint: "Count in eights." }
]);
addPuzzles("numbers", 4, [
  { set: ["15", "30", "45", "60", "75", "90", "105", "120"], odd: ["25", "35", "40", "50", "55", "70", "80"],
    rule: "Multiples of 15", keys: ["15", "fifteen", "multiple", "times table", "quarter"], hint: "Think of minutes on a clock." },
  { set: ["121", "144", "169", "196", "225", "256", "289"], odd: ["150", "180", "200", "240", "260"],
    rule: "Square numbers over 100", keys: ["square", "times itself", "multiplied by itself"], hint: "11 x 11, 12 x 12..." }
]);
addPuzzles("numbers", 5, [
  { set: ["53", "59", "61", "67", "71", "73", "79", "83"], odd: ["51", "57", "87", "91"],
    id: "fake-primes", rule: "Prime numbers (watch out for fakes)", keys: ["prime"], hint: "Some of these only look prime. Try dividing by 3 and 7." }
]);
