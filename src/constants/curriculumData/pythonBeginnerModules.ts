import type { Lesson, PracticeChallenge } from "../../types/lesson";
import { buildPythonScriptHarness } from "../../utils/pythonScriptRunner";
import type { EnrichedLessonData } from "./types";

/**
 * Chapters I–III (Lessons 1–12) for the `python_basics` track.
 * Pure top-level Python script mode (zero `def` / `return` boilerplate until Lesson 13)
 * following a strict one-concept-per-lesson, concrete-before-abstract progression:
 *
 *   Ch. I  (1–4):  print -> strings & numbers -> variables -> math & string concatenation
 *   Ch. II (5–8):  input & int/str -> booleans & comparisons -> if/else -> elif
 *   Ch. III(9–12): while loops -> for loops -> lists -> dictionaries
 */
export const PYTHON_BEGINNER_LESSONS: Lesson[] = [
  // =========================================================================
  // CHAPTER I: FIRST WORDS & VALUES (Lessons 1–4)
  // =========================================================================
  {
    id: "exp-py-01",
    title: "Printing Output: Say Hello with print()",
    track: "python_basics",
    category: "OUTPUT & PRINT",
    difficulty: "Easy",
    tree_row: 1,
    lesson_order: 1,
    is_free: true,
    description:
      "Make Python talk back to you by displaying two lines of text on screen with print().",
    content:
      "Every program needs a way to show you what it did. In Python, **`print()`** writes whatever you put inside the parentheses onto the screen, one line per call.\n\n```python\nprint(\"Welcome to Coffee Bot!\")\nprint(\"Espresso is ready.\")\n```\n\nLine-by-line walkthrough:\n- Line 1 displays `Welcome to Coffee Bot!` — the quotes mark plain text, and Python hides the quotes in the output.\n- Line 2 runs next and displays `Espresso is ready.` on a fresh line below it.\n- **Terminology:** `print` is a built-in **function**, and the text inside `(...)` is its **argument**.",
    assignment:
      'Write two `print()` lines so Python displays `Hello, Devy!` on the first line and `Ready to code!` on the second line.',
    constraints: [
      'Call `print("Hello, Devy!")` on line 1 (exact spelling and capitalization)',
      'Call `print("Ready to code!")` on line 2',
      "Wrap each message in matching quotes inside parentheses",
    ],
    examples: [
      {
        input: "No input needed (script runs top to bottom)",
        output: "Hello, Devy!\nReady to code!",
        explanation:
          "Each print() call writes one line of text to the console in order.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: "# Print two lines: Hello, Devy! and Ready to code!",
    expected_output: "Hello, Devy!\nReady to code!",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "Prints both welcome lines in exact order",
        expectedStdout: "Hello, Devy!\nReady to code!",
      },
      {
        label: "Uses Python's print() call",
        expectedStdout: "Hello, Devy!\nReady to code!",
        requiredConstructs: ["print"],
      },
      {
        label: "No stray quotes or extra text in output",
        expectedStdout: "Hello, Devy!\nReady to code!",
        requiredConstructs: ["print"],
      },
    ]),
    visual_type: "memory",
    visual_data: [
      {
        label: 'Line 1: print("Hello, Devy!")',
        value: "Console -> Hello, Devy!",
        type: "output",
        address: "stdout:1",
      },
      {
        label: 'Line 2: print("Ready to code!")',
        value: "Console -> Ready to code!",
        type: "output",
        address: "stdout:2",
      },
    ],
    hints: [
      'Start with `print("Hello, Devy!")` on the first line.',
      'Add a second line underneath: `print("Ready to code!")`.',
    ],
  },
  {
    id: "exp-py-33",
    title: "Strings & Numbers: Text vs. Real Values",
    track: "python_basics",
    category: "STRINGS & NUMBERS",
    difficulty: "Easy",
    tree_row: 2,
    lesson_order: 2,
    is_free: true,
    description:
      "Learn the difference between text strings in quotes, whole integers, and decimal floats.",
    content:
      "Computers treat words and numbers very differently. Wrap text in quotes so Python knows it is letters; write numbers *without* quotes so Python can count and calculate with them.\n\n```python\nprint(\"Pixel\")   # String (text in quotes)\nprint(12)        # Integer (whole number, no quotes)\nprint(4.5)       # Float (decimal number, no quotes)\n```\n\nLine-by-line walkthrough:\n- `\"Pixel\"` is a **string (`str`)** — even `\"12\"` in quotes is just text, not a number.\n- `12` is an **integer (`int`)** — a whole number with no decimal point.\n- `4.5` is a **float (`float`)** — a number with a decimal point.",
    assignment:
      'Store a string `item = "Potion"`, an integer `coins = 25`, and a float `weight = 1.5`, then print all three on separate lines (`item`, `coins`, `weight`).',
    constraints: [
      'Set `item = "Potion"` (text in quotes — a `str`)',
      "Set `coins = 25` (whole number without quotes — an `int`)",
      "Set `weight = 1.5` (decimal number without quotes — a `float`) and `print()` each one",
    ],
    examples: [
      {
        input: 'item = "Potion", coins = 25, weight = 1.5',
        output: "Potion\n25\n1.5",
        explanation:
          "Each print() displays the value stored in item (str), coins (int), and weight (float).",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: "# Create item (str), coins (int), weight (float), then print each",
    expected_output: "Potion\n25\n1.5",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "Prints Potion, 25, and 1.5 on separate lines",
        expectedStdout: "Potion\n25\n1.5",
        requiredConstructs: ["print"],
      },
      {
        label: "Exact data types: str, int, float",
        expectedVarTypes: { item: "str", coins: "int", weight: "float" },
      },
      {
        label: "Exact values stored in item, coins, weight",
        expectedVars: { item: "Potion", coins: 25, weight: 1.5 },
      },
    ]),
    visual_type: "memory",
    visual_data: [
      { label: "item", value: '"Potion"', type: "str", address: "0x01" },
      { label: "coins", value: "25", type: "int", address: "0x02" },
      { label: "weight", value: "1.5", type: "float", address: "0x03" },
    ],
    hints: [
      'Quotes are only for text: `item = "Potion"`, while `coins = 25` and `weight = 1.5` have no quotes.',
      "Finish with three lines: `print(item)`, `print(coins)`, and `print(weight)`.",
    ],
  },
  {
    id: "exp-py-34",
    title: "Variables & Naming: Saving & Updating Values",
    track: "python_basics",
    category: "VARIABLES",
    difficulty: "Easy",
    tree_row: 3,
    lesson_order: 3,
    is_free: true,
    description:
      "Save values into clearly named snake_case variables and update a variable with a new value.",
    content:
      "A **variable** is a labeled box that holds a value so you can reuse or update it later. In Python, `=` puts the right-hand value into the left-hand name.\n\n```python\nplayer_name = \"Mina\"\nlives_left = 3\nlives_left = 2   # Replaces the old value in the same box\nprint(player_name)\nprint(lives_left)\n```\n\nLine-by-line walkthrough:\n- Line 1 & 2 create two **snake_case** names (lowercase words joined by `_`, never spaces or starting digits).\n- Line 3 **reassigns** `lives_left` from `3` to `2`.\n- Lines 4–5 print the latest values: `Mina` and `2`.",
    assignment:
      'Create `hero_name = "Nova"` and `player_level = 1`. Next, update `player_level` to `2` on its own line, then print `hero_name` and `player_level`.',
    constraints: [
      'Assign `hero_name = "Nova"` using snake_case',
      "Start `player_level = 1`, then reassign `player_level = 2`",
      "Print `hero_name` on line 1 of output and `player_level` on line 2",
    ],
    examples: [
      {
        input: 'hero_name = "Nova", player_level updated from 1 -> 2',
        output: "Nova\n2",
        explanation:
          "After reassigning player_level to 2, printing hero_name and player_level shows Nova and 2.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: "# Save hero_name and player_level, update player_level to 2, then print both",
    expected_output: "Nova\n2",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "Prints hero_name then updated player_level",
        expectedStdout: "Nova\n2",
        requiredConstructs: ["assign", "print"],
      },
      {
        label: "hero_name holds 'Nova' (str)",
        expectedVars: { hero_name: "Nova" },
      },
      {
        label: "player_level ends at 2 (int)",
        expectedVars: { player_level: 2 },
      },
    ]),
    visual_type: "memory",
    visual_data: [
      { label: "hero_name", value: '"Nova"', type: "str", address: "0x01" },
      { label: "player_level (before)", value: "1", type: "int", address: "0x02" },
      { label: "player_level (after)", value: "2", type: "int", address: "0x02" },
    ],
    hints: [
      'Write `hero_name = "Nova"` and `player_level = 1` first.',
      "On the next line write `player_level = 2`, then `print(hero_name)` and `print(player_level)`.",
    ],
  },
  {
    id: "exp-py-35",
    title: "Basic Math & String Concatenation",
    track: "python_basics",
    category: "MATH & STRINGS",
    difficulty: "Easy",
    tree_row: 4,
    lesson_order: 4,
    is_free: true,
    description:
      "Calculate totals with arithmetic operators (+, -, *) and glue two strings together with +.",
    content:
      "Python's `+` operator works on both numbers and strings—it **adds** numbers together, and it **concatenates** (glues) strings end-to-end.\n\n```python\nprice = 4\ncount = 3\ntotal = price * count           # 12\nlabel = \"Order: \" + \"Latte\"     # \"Order: Latte\"\nprint(label)\nprint(total)\n```\n\nLine-by-line walkthrough:\n- `price * count` multiplies `4` by `3` to store `12` in `total`.\n- `\"Order: \" + \"Latte\"` joins two strings—notice the space after `Order:` so the words do not mash together!\n- Never mix types directly (`\"Total: \" + 12` crashes; we fix that in Lesson 5).",
    assignment:
      'Set `ticket_price = 12` and `seats = 3`, calculate `total_cost = ticket_price * seats`, glue `greeting = "Hi, " + "Aria!"`, and print `greeting` then `total_cost`.',
    constraints: [
      "Compute `total_cost = ticket_price * seats` using `*`",
      'Build `greeting = "Hi, " + "Aria!"` using string concatenation (`+`)',
      "Print `greeting` on the first line and `total_cost` on the second line",
    ],
    examples: [
      {
        input: 'ticket_price = 12, seats = 3, greeting = "Hi, " + "Aria!"',
        output: "Hi, Aria!\n36",
        explanation: "12 * 3 equals 36, and 'Hi, ' + 'Aria!' equals 'Hi, Aria!'.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: "# Calculate total_cost with * and glue greeting with +, then print both",
    expected_output: "Hi, Aria!\n36",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "Prints greeting and total_cost",
        expectedStdout: "Hi, Aria!\n36",
        requiredConstructs: ["binop", "print"],
      },
      {
        label: "Stores greeting = 'Hi, Aria!'",
        expectedVars: { greeting: "Hi, Aria!" },
      },
      {
        label: "Stores total_cost = 36 (int)",
        expectedVars: { total_cost: 36, ticket_price: 12, seats: 3 },
      },
    ]),
    visual_type: "memory",
    visual_data: [
      { label: "ticket_price * seats", value: "12 * 3 -> 36", type: "int", address: "math" },
      { label: '"Hi, " + "Aria!"', value: '"Hi, Aria!"', type: "str", address: "concat" },
    ],
    hints: [
      "Store `ticket_price = 12`, `seats = 3`, and `total_cost = ticket_price * seats`.",
      'Store `greeting = "Hi, " + "Aria!"`, then `print(greeting)` and `print(total_cost)`.',
    ],
  },

  // =========================================================================
  // CHAPTER II: INPUT & DECISIONS (Lessons 5–8)
  // =========================================================================
  {
    id: "exp-py-36",
    title: "User Input & Type Conversion (input, int, str)",
    track: "python_basics",
    category: "INPUT & TYPES",
    difficulty: "Easy",
    tree_row: 5,
    lesson_order: 5,
    is_free: true,
    description:
      "Read user input with input(), turn text into numbers with int(), and turn numbers back into text with str().",
    content:
      "`input()` reads a line of text typed by the user—and **always** gives you back a string (`\"20\"`), even when they type digits! Convert it with **`int()`** before doing math, and **`str()`** before gluing it to text.\n\n```python\ncity = input()                 # e.g. \"Tokyo\"\ndays = int(input())            # \"4\" -> 4\nnext_trip = days + 1           # 5\nprint(city + \": \" + str(next_trip) + \" days\")\n```\n\nLine-by-line walkthrough:\n- Line 1 reads a string into `city`.\n- Line 2 converts the next input string into an integer with `int(...)`.\n- Line 4 converts `next_trip` back to text with `str(...)` so `+` can join it cleanly.",
    assignment:
      'Read `name = input()` and `age = int(input())`, calculate `next_age = age + 1`, and print `name + " will be " + str(next_age)`.',
    constraints: [
      "Read the first line with `input()` and the second line with `int(input())`",
      "Add `1` to `age` to get `next_age`",
      'Convert `next_age` with `str(next_age)` and print `name + " will be " + str(next_age)`',
    ],
    examples: [
      {
        input: 'Inputs: "Aria", "20"',
        output: "Aria will be 21",
        explanation: 'int("20") is 20, + 1 is 21, and str(21) lets us glue it into the sentence.',
      },
      {
        input: 'Inputs: "Kai", "9"',
        output: "Kai will be 10",
        explanation: "Works for any name and age passed into input().",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: "# Read name and age with input(), add 1, and print '<name> will be <next_age>'",
    expected_output: "Aria will be 21",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "Inputs: 'Aria', '20'",
        inputs: ["Aria", "20"],
        expectedStdout: "Aria will be 21",
        requiredConstructs: ["input", "int", "str", "print"],
      },
      {
        label: "Inputs: 'Kai', '9'",
        inputs: ["Kai", "9"],
        expectedStdout: "Kai will be 10",
        requiredConstructs: ["input", "int", "str"],
      },
      {
        label: "Inputs: 'Sam', '99'",
        inputs: ["Sam", "99"],
        expectedStdout: "Sam will be 100",
      },
    ]),
    visual_type: "memory",
    visual_data: [
      { label: 'input() #1', value: '"Aria"', type: "str", address: "stdin:1" },
      { label: 'int(input()) #2', value: '"20" -> 20', type: "int", address: "stdin:2" },
      { label: "str(age + 1)", value: '21 -> "21"', type: "str", address: "cast" },
    ],
    hints: [
      "Read the two lines as `name = input()` and `age = int(input())`.",
      'Compute `next_age = age + 1`, then `print(name + " will be " + str(next_age))`.',
    ],
  },
  {
    id: "exp-py-37",
    title: "Booleans & Comparison Operators",
    track: "python_basics",
    category: "BOOLEANS",
    difficulty: "Easy",
    tree_row: 6,
    lesson_order: 6,
    is_free: true,
    description:
      "Ask True/False questions about numbers using comparison operators (==, !=, <, >, <=, >=).",
    content:
      "Before a program can make decisions, it asks Yes/No questions. A **comparison operator** checks two values and gives back a **boolean**—either `True` or `False`.\n\n```python\nbattery = int(input())     # e.g. 80\nis_full = battery == 100   # False (== checks equality)\nis_ok = battery >= 20      # True  (>= means at least)\nprint(is_ok)\n```\n\nLine-by-line walkthrough:\n- `==` checks whether two values are equal (whereas single `=` stores a value).\n- `!=` means \"not equal\", `<` / `>` check smaller/larger, and `<=` / `>=` include ties.\n- Printing a boolean shows `True` or `False`.",
    assignment:
      "Read `score = int(input())`, store `passed = score >= 50`, and print `passed`.",
    constraints: [
      "Read `score = int(input())`",
      "Use `>=` to compare `score >= 50` and save the boolean in `passed`",
      "Print `passed` (`True` when score is 50 or higher, `False` otherwise)",
    ],
    examples: [
      {
        input: 'Input: "75"',
        output: "True",
        explanation: "75 is greater than or equal to 50, so passed is True.",
      },
      {
        input: 'Input: "50"',
        output: "True",
        explanation: "50 >= 50 is True because >= includes the boundary.",
      },
      {
        input: 'Input: "49"',
        output: "False",
        explanation: "49 is less than 50, so passed is False.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: "# Read score with int(input()), check if score >= 50, and print the boolean",
    expected_output: "True",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "score = 75 -> True",
        inputs: ["75"],
        expectedStdout: "True",
        expectedVars: { passed: true },
        requiredConstructs: ["compare", "print"],
      },
      {
        label: "Boundary score = 50 -> True",
        inputs: ["50"],
        expectedStdout: "True",
        expectedVars: { passed: true },
      },
      {
        label: "score = 49 -> False",
        inputs: ["49"],
        expectedStdout: "False",
        expectedVars: { passed: false },
      },
    ]),
    visual_type: "memory",
    visual_data: [
      { label: "75 >= 50", value: "True", type: "bool", address: "cmp" },
      { label: "50 >= 50", value: "True (boundary)", type: "bool", address: "cmp" },
      { label: "49 >= 50", value: "False", type: "bool", address: "cmp" },
    ],
    hints: [
      "First read the number: `score = int(input())`.",
      "Next write `passed = score >= 50` and `print(passed)`.",
    ],
  },
  {
    id: "exp-py-38",
    title: "Decisions with if & else",
    track: "python_basics",
    category: "IF / ELSE",
    difficulty: "Easy",
    tree_row: 7,
    lesson_order: 7,
    is_free: true,
    description:
      "Run one indented block when a condition is True and a fallback block with else when it is False.",
    content:
      "An **`if` / `else`** statement is a fork in the road. Python checks the condition after `if`: if it is `True`, Python runs the indented `if` block; otherwise it runs the indented `else` block.\n\n```python\ncoins = int(input())\nif coins >= 10:\n    print(\"Bought sword!\")\nelse:\n    print(\"Need more coins\")\n```\n\nLine-by-line walkthrough:\n- Both `if ...:` and `else:` end with a **colon (`:`)**.\n- The lines inside each branch are **indented by 4 spaces** so Python knows which branch owns them.\n- Exactly one of the two branches runs—never both.",
    assignment:
      'Read `temp = int(input())`. If `temp >= 25`, print `Warm`; otherwise print `Cool`.',
    constraints: [
      "Read `temp = int(input())`",
      "Use `if temp >= 25:` followed by an indented `print(\"Warm\")`",
      "Use `else:` followed by an indented `print(\"Cool\")`",
    ],
    examples: [
      {
        input: 'Input: "30"',
        output: "Warm",
        explanation: "30 >= 25 is True, so the if branch prints Warm.",
      },
      {
        input: 'Input: "18"',
        output: "Cool",
        explanation: "18 >= 25 is False, so the else branch prints Cool.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: "# Read temp with int(input()), then print 'Warm' if temp >= 25 else 'Cool'",
    expected_output: "Warm",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "temp = 30 -> Warm",
        inputs: ["30"],
        expectedStdout: "Warm",
        requiredConstructs: ["if", "else", "print"],
      },
      {
        label: "Boundary temp = 25 -> Warm",
        inputs: ["25"],
        expectedStdout: "Warm",
      },
      {
        label: "temp = 18 -> Cool",
        inputs: ["18"],
        expectedStdout: "Cool",
      },
    ]),
    visual_type: "memory",
    visual_data: [
      { label: "temp = 30", value: "30 >= 25 is True -> Warm", type: "branch", address: "if" },
      { label: "temp = 25", value: "25 >= 25 is True -> Warm", type: "branch", address: "if" },
      { label: "temp = 18", value: "18 >= 25 is False -> Cool", type: "branch", address: "else" },
    ],
    hints: [
      "End both `if temp >= 25:` and `else:` with a colon `:`.",
      'Indent `print("Warm")` and `print("Cool")` by 4 spaces inside their branches.',
    ],
  },
  {
    id: "exp-py-03",
    title: "Multi-Way Choices with elif",
    track: "python_basics",
    category: "IF / ELIF / ELSE",
    difficulty: "Easy",
    tree_row: 8,
    lesson_order: 8,
    is_free: true,
    description:
      "Handle three or more mutually exclusive outcomes cleanly using if, elif, and else.",
    content:
      "When two choices are not enough, add **`elif`** (short for \"else if\") between `if` and `else`. Python checks each rule from top to bottom and stops at the **first** one that is `True`.\n\n```python\nstars = int(input())\nif stars >= 90:\n    print(\"Pro\")\nelif stars >= 50:\n    print(\"Rising\")\nelse:\n    print(\"Rookie\")\n```\n\nLine-by-line walkthrough:\n- Check the **highest** threshold first (`>= 90`), then the middle threshold (`>= 50`), and let `else:` catch everything below.\n- If `stars` is `95`, Python prints `Pro` and skips `elif` and `else` completely.",
    assignment:
      'Read `score = int(input())`. Print `Gold` if `score >= 90`, `Silver` if `score >= 60`, and `Bronze` otherwise.',
    constraints: [
      "Read `score = int(input())`",
      "Check `if score >= 90:` first, then `elif score >= 60:`, then `else:`",
      'Print `"Gold"`, `"Silver"`, or `"Bronze"` (exact capitalization)',
    ],
    examples: [
      {
        input: 'Input: "95"',
        output: "Gold",
        explanation: "95 >= 90 matches the first branch and prints Gold.",
      },
      {
        input: 'Input: "72"',
        output: "Silver",
        explanation: "72 < 90, so Python checks elif 72 >= 60 (True) and prints Silver.",
      },
      {
        input: 'Input: "40"',
        output: "Bronze",
        explanation: "Neither condition matched, so else prints Bronze.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: "# Read score with int(input()) and print Gold (>=90), Silver (>=60), or Bronze",
    expected_output: "Gold",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "score = 95 -> Gold",
        inputs: ["95"],
        expectedStdout: "Gold",
        requiredConstructs: ["if", "elif", "else", "print"],
      },
      {
        label: "score = 60 -> Silver (boundary)",
        inputs: ["60"],
        expectedStdout: "Silver",
      },
      {
        label: "score = 40 -> Bronze",
        inputs: ["40"],
        expectedStdout: "Bronze",
      },
    ]),
    visual_type: "memory",
    visual_data: [
      { label: "score = 95", value: "95 >= 90 -> Gold", type: "if", address: "branch 1" },
      { label: "score = 60", value: "60 >= 60 -> Silver", type: "elif", address: "branch 2" },
      { label: "score = 40", value: "fallback -> Bronze", type: "else", address: "branch 3" },
    ],
    hints: [
      "Put the highest cutoff (`if score >= 90:`) at the top so 95 does not match Silver first.",
      'Add `elif score >= 60:` for `"Silver"` and `else:` for `"Bronze"`.',
    ],
  },

  // =========================================================================
  // CHAPTER III: LOOPS & COLLECTIONS (Lessons 9–12)
  // =========================================================================
  {
    id: "exp-py-39",
    title: "while Loops: Repeat Until Done",
    track: "python_basics",
    category: "WHILE LOOPS",
    difficulty: "Easy",
    tree_row: 9,
    lesson_order: 9,
    is_free: true,
    description:
      "Repeat indented code while a condition stays True and update a counter so the loop stops cleanly.",
    content:
      "A **`while` loop** keeps repeating its indented block for as long as its condition stays `True`. Always update the counter inside the loop so it eventually becomes `False`!\n\n```python\nfuel = int(input())     # e.g. 3\nwhile fuel > 0:\n    print(fuel)\n    fuel = fuel - 1     # Shrinks fuel each lap: 3 -> 2 -> 1 -> 0\nprint(\"Liftoff!\")\n```\n\nLine-by-line walkthrough:\n- Each lap checks `fuel > 0`, prints the current number, and subtracts `1`.\n- Once `fuel` reaches `0`, `0 > 0` is `False`, so the loop exits and runs `print(\"Liftoff!\")`.",
    assignment:
      "Read `count = int(input())`. Use a `while` loop to print every number from `count` down to `1`, one per line, then print `Go!` after the loop.",
    constraints: [
      "Read `count = int(input())`",
      "Loop `while count > 0:`, printing `count` and decreasing `count = count - 1`",
      'Print `"Go!"` once unindented *after* the loop finishes',
    ],
    examples: [
      {
        input: 'Input: "3"',
        output: "3\n2\n1\nGo!",
        explanation: "Prints 3, 2, 1 while count > 0, then exits and prints Go!.",
      },
      {
        input: 'Input: "1"',
        output: "1\nGo!",
        explanation: "Runs one lap for 1, then count becomes 0 and prints Go!.",
      },
    ],
    complexities: { time: "O(n)", space: "O(1)" },
    initial_code: "# Read count, count down to 1 with a while loop, then print 'Go!'",
    expected_output: "3\n2\n1\nGo!",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "count = 3 -> 3, 2, 1, Go!",
        inputs: ["3"],
        expectedStdout: "3\n2\n1\nGo!",
        requiredConstructs: ["while", "print"],
      },
      {
        label: "count = 1 -> 1, Go!",
        inputs: ["1"],
        expectedStdout: "1\nGo!",
      },
      {
        label: "count = 0 -> Go! (0 loop laps)",
        inputs: ["0"],
        expectedStdout: "Go!",
      },
    ]),
    visual_type: "memory",
    visual_data: [
      { label: "Lap 1 (count=3)", value: "prints 3 -> count=2", type: "while", address: "iter 1" },
      { label: "Lap 2 (count=2)", value: "prints 2 -> count=1", type: "while", address: "iter 2" },
      { label: "Lap 3 (count=1)", value: "prints 1 -> count=0 -> Go!", type: "exit", address: "iter 3" },
    ],
    hints: [
      "Inside `while count > 0:`, write `print(count)` and `count = count - 1`.",
      'Put `print("Go!")` back at 0 spaces of indentation so it runs only once at the end.',
    ],
  },
  {
    id: "exp-py-40",
    title: "for Loops & range(): Counting Automatically",
    track: "python_basics",
    category: "FOR LOOPS",
    difficulty: "Easy",
    tree_row: 10,
    lesson_order: 10,
    is_free: true,
    description:
      "Use for loops with range() to repeat a known number of times without manually updating a counter.",
    content:
      "When you know how many times to repeat, a **`for` loop** with **`range()`** handles the counter for you automatically—no forgetting `count = count + 1`!\n\n```python\nlimit = int(input())        # e.g. 3\nfor step in range(1, limit + 1):\n    print(step * 10)\n```\n\nLine-by-line walkthrough:\n- `range(1, 4)` produces `1, 2, 3` — notice the **stop number is excluded**, so we write `limit + 1` to include `limit`.\n- On each lap, `step` automatically moves to the next number (`1`, then `2`, then `3`).",
    assignment:
      "Read `n = int(input())`. Use a `for` loop with `range(1, n + 1)` to add up `1 + 2 + ... + n` in a `total` variable, then print `total`.",
    constraints: [
      "Read `n = int(input())` and start `total = 0` before the loop",
      "Loop `for i in range(1, n + 1):` and add `total = total + i`",
      "Print `total` once after the loop finishes",
    ],
    examples: [
      {
        input: 'Input: "4"',
        output: "10",
        explanation: "1 + 2 + 3 + 4 = 10.",
      },
      {
        input: 'Input: "1"',
        output: "1",
        explanation: "range(1, 2) only visits 1, so total is 1.",
      },
    ],
    complexities: { time: "O(n)", space: "O(1)" },
    initial_code: "# Read n, sum 1..n using a for loop and range(), then print total",
    expected_output: "10",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "n = 4 -> 10 (1+2+3+4)",
        inputs: ["4"],
        expectedStdout: "10",
        expectedVars: { total: 10 },
        requiredConstructs: ["for", "print"],
      },
      {
        label: "n = 1 -> 1",
        inputs: ["1"],
        expectedStdout: "1",
        expectedVars: { total: 1 },
      },
      {
        label: "n = 5 -> 15 (1+2+3+4+5)",
        inputs: ["5"],
        expectedStdout: "15",
        expectedVars: { total: 15 },
      },
    ]),
    visual_type: "memory",
    visual_data: [
      { label: "Start", value: "total = 0", type: "int", address: "init" },
      { label: "i = 1, 2, 3", value: "total -> 1 -> 3 -> 6", type: "for", address: "loop" },
      { label: "i = 4", value: "total -> 10 (prints 10)", type: "for", address: "done" },
    ],
    hints: [
      "Start with `n = int(input())` and `total = 0`.",
      "Loop `for i in range(1, n + 1):`, add `total = total + i`, then unindent and `print(total)`.",
    ],
  },
  {
    id: "exp-py-02",
    title: "Lists: Storing & Looping Over Items",
    track: "python_basics",
    category: "LISTS",
    difficulty: "Easy",
    tree_row: 11,
    lesson_order: 11,
    is_free: true,
    description:
      "Store multiple items in order inside a list, add new items with .append(), and loop over every item.",
    content:
      "Instead of making `item1`, `item2`, `item3`, put related values into one **list** using square brackets `[ ]`. You can add to the end with **`.append()`** and visit each item with `for`.\n\n```python\nsnacks = [\"Apple\", \"Pretzel\"]\nsnacks.append(\"Berry\")     # Adds to the end\nprint(snacks[0])           # First item is index 0 -> Apple\nfor snack in snacks:\n    print(snack)\n```\n\nLine-by-line walkthrough:\n- Lists are **0-indexed**: `snacks[0]` is `\"Apple\"`, `snacks[1]` is `\"Pretzel\"`.\n- `.append(\"Berry\")` grows the list to 3 items.\n- `for snack in snacks:` visits each item one by one.",
    assignment:
      'Create `quests = ["Map", "Camp"]`, read `new_quest = input()`, add it with `quests.append(new_quest)`, and use a `for` loop to print each quest on its own line.',
    constraints: [
      'Create the list `quests = ["Map", "Camp"]`',
      "Read `new_quest = input()` and add it with `quests.append(new_quest)`",
      "Loop `for quest in quests:` and print each quest",
    ],
    examples: [
      {
        input: 'Input: "Shield"',
        output: "Map\nCamp\nShield",
        explanation:
          "Appending 'Shield' makes quests = ['Map', 'Camp', 'Shield'], then the loop prints each item.",
      },
    ],
    complexities: { time: "O(n)", space: "O(n)" },
    initial_code: '# Create quests = ["Map", "Camp"], append input(), then print each quest',
    expected_output: "Map\nCamp\nShield",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "Appends 'Shield' and prints all 3 quests",
        inputs: ["Shield"],
        expectedStdout: "Map\nCamp\nShield",
        expectedVars: { quests: ["Map", "Camp", "Shield"] },
        requiredConstructs: ["list", "for", "print"],
      },
      {
        label: "Appends 'Potion' and prints all 3 quests",
        inputs: ["Potion"],
        expectedStdout: "Map\nCamp\nPotion",
        expectedVars: { quests: ["Map", "Camp", "Potion"] },
      },
      {
        label: "Appends 'Torch' and prints all 3 quests",
        inputs: ["Torch"],
        expectedStdout: "Map\nCamp\nTorch",
        expectedVars: { quests: ["Map", "Camp", "Torch"] },
      },
    ]),
    visual_type: "memory",
    visual_data: [
      { label: "quests[0]", value: '"Map"', type: "str", address: "idx 0" },
      { label: "quests[1]", value: '"Camp"', type: "str", address: "idx 1" },
      { label: "quests[2] (.append)", value: '"Shield"', type: "str", address: "idx 2" },
    ],
    hints: [
      'Start with `quests = ["Map", "Camp"]` and `new_quest = input()`.',
      "Call `quests.append(new_quest)`, then write `for quest in quests:` with indented `print(quest)`.",
    ],
  },
  {
    id: "exp-py-05",
    title: "Dictionaries: Key-Value Pairs",
    track: "python_basics",
    category: "DICTIONARIES",
    difficulty: "Easy",
    tree_row: 12,
    lesson_order: 12,
    is_free: true,
    description:
      "Store labeled data in a dictionary using {key: value}, read fields by key, and update a value.",
    content:
      "Lists find items by position (`0`, `1`, `2`), while a **dictionary** finds items by a readable **key** name using curly braces `{ }`.\n\n```python\npet = {\"name\": \"Mochi\", \"energy\": 40}\npet[\"energy\"] = pet[\"energy\"] + 10   # Updates 40 -> 50\nprint(pet[\"name\"])\nprint(pet[\"energy\"])\n```\n\nLine-by-line walkthrough:\n- Each entry is `key: value`, separated by commas.\n- `pet[\"energy\"]` reads `40`; assigning to `pet[\"energy\"]` updates that key in place.\n- Dictionaries keep related profile fields neat and self-describing.",
    assignment:
      'Create `hero = {"name": "Aria", "xp": 100}`, read `bonus = int(input())`, add `bonus` to `hero["xp"]`, and print `hero["name"]` then `hero["xp"]`.',
    constraints: [
      'Create `hero = {"name": "Aria", "xp": 100}`',
      'Read `bonus = int(input())` and update `hero["xp"] = hero["xp"] + bonus`',
      'Print `hero["name"]` on line 1 and `hero["xp"]` on line 2',
    ],
    examples: [
      {
        input: 'Input: "25"',
        output: "Aria\n125",
        explanation: 'hero["xp"] updates from 100 to 125, then prints Aria and 125.',
      },
      {
        input: 'Input: "0"',
        output: "Aria\n100",
        explanation: "Adding 0 keeps hero['xp'] at 100.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: '# Create hero dict, add int(input()) to hero["xp"], and print name & xp',
    expected_output: "Aria\n125",
    hidden_tests: buildPythonScriptHarness([
      {
        label: "bonus = 25 -> Aria / 125",
        inputs: ["25"],
        expectedStdout: "Aria\n125",
        expectedVars: { hero: { name: "Aria", xp: 125 } },
        requiredConstructs: ["dict", "print"],
      },
      {
        label: "bonus = 0 -> Aria / 100",
        inputs: ["0"],
        expectedStdout: "Aria\n100",
        expectedVars: { hero: { name: "Aria", xp: 100 } },
      },
      {
        label: "bonus = 150 -> Aria / 250",
        inputs: ["150"],
        expectedStdout: "Aria\n250",
        expectedVars: { hero: { name: "Aria", xp: 250 } },
      },
    ]),
    visual_type: "hashmap",
    visual_data: [
      { label: 'hero["name"]', value: '"Aria"', type: "str", address: "key:name" },
      { label: 'hero["xp"] (before)', value: "100", type: "int", address: "key:xp" },
      { label: 'hero["xp"] (+ 25)', value: "125", type: "int", address: "key:xp" },
    ],
    hints: [
      'Create `hero = {"name": "Aria", "xp": 100}` and `bonus = int(input())`.',
      'Update `hero["xp"] = hero["xp"] + bonus`, then `print(hero["name"])` and `print(hero["xp"])`.',
    ],
  },
];

export const PYTHON_BEGINNER_ENRICHMENTS: EnrichedLessonData[] = [
  {
    matchTrack: "python_basics",
    matchOrder: 1,
    matchKeywords: ["print", "output", "hello"],
    realWorldUse:
      "Used in every script to show progress messages, display answers to users, and inspect values while debugging.",
    analogyTitle: "print() Is a Receipt Printer",
    analogyText:
      "Think of `print()` as a tiny receipt printer on your desk. Every time you call `print(...)`, it prints one neat line and feeds the paper forward for the next line.",
    cheatSheet: `print("Line one")
print("Line two")`,
    commonPitfall: {
      title: "Forgetting quotes around plain text",
      wrongCode: "print(Hello)   # NameError: Python looks for a variable named Hello!",
      rightCode: 'print("Hello") # Quotes tell Python this is text',
      explanation:
        "Always wrap literal words in single ('...') or double (\"...\") quotes inside print().",
    },
    solutionCode: `print("Hello, Devy!")
print("Ready to code!")`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Each print() call automatically ends with a newline (`\\n`), keeping console output readable without manual line breaks.",
    },
    quiz: {
      question: "What does Python show when you run `print(\"Hi\")`?",
      options: ["Hi", '"Hi"', "print(Hi)"],
      correctIndex: 0,
      explanation:
        "Quotes tell Python the value is text, and `print()` displays the characters inside without the quotes.",
    },
  },
  {
    matchTrack: "python_basics",
    matchOrder: 2,
    matchKeywords: ["string", "number", "int", "float"],
    realWorldUse:
      "Every shopping app separates product names (strings), item counts (integers), and prices or weights (floats).",
    analogyTitle: "Quotes Mean a Label; No Quotes Mean a Quantity",
    analogyText:
      'Think of `"25"` as a jersey number painted on a shirt (just text), while `25` without quotes is 25 real coins you can count and add!',
    cheatSheet: `label = "Apple"   # str (text)
qty = 4           # int (whole number)
price = 1.25      # float (decimal)
print(label)
print(qty)
print(price)`,
    commonPitfall: {
      title: "Wrapping numbers in quotes by habit",
      wrongCode: 'coins = "25"   # Stored as str, not int!',
      rightCode: "coins = 25     # Stored as a real int",
      explanation:
        "Leave quotes off whole numbers (`25`) and decimals (`1.5`) so Python stores them as numeric types.",
    },
    solutionCode: `item = "Potion"
coins = 25
weight = 1.5
print(item)
print(coins)
print(weight)`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Integers represent exact whole quantities, while floats handle fractional measurements.",
    },
    quiz: {
      question: "Which value is a Python integer (`int`)?",
      options: ['"42"', "42", "42.0"],
      correctIndex: 1,
      explanation:
        '`42` has no quotes and no decimal point, so it is an `int`. `"42"` is a `str` and `42.0` is a `float`.',
    },
  },
  {
    matchTrack: "python_basics",
    matchOrder: 3,
    matchKeywords: ["variable", "naming", "snake_case"],
    realWorldUse:
      "Games, websites, and calculators store changing values—like score, health, or cart count—in variables and update them as you click.",
    analogyTitle: "Variables Are Labeled Storage Boxes",
    analogyText:
      "Writing `player_level = 1` puts `1` in a box labeled `player_level`. Writing `player_level = 2` later swaps the `1` out for `2` in that exact same box.",
    cheatSheet: `city_name = "Seoul"
trip_day = 1
trip_day = 2
print(city_name)
print(trip_day)`,
    commonPitfall: {
      title: "Putting spaces in a variable name",
      wrongCode: "hero name = \"Nova\"   # SyntaxError!",
      rightCode: "hero_name = \"Nova\"   # Use underscores (snake_case)",
      explanation:
        "Python variable names cannot contain spaces—join words with underscores (`hero_name`).",
    },
    solutionCode: `hero_name = "Nova"
player_level = 1
player_level = 2
print(hero_name)
print(player_level)`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Descriptive snake_case variable names make code read like plain English and reduce bugs when programs grow.",
    },
    quiz: {
      question: "Which of these is a valid Python variable name?",
      options: ["2nd_score", "player score", "player_score"],
      correctIndex: 2,
      explanation:
        "Variable names cannot start with a digit or include spaces—`player_score` follows Python's `snake_case` rule.",
    },
  },
  {
    matchTrack: "python_basics",
    matchOrder: 4,
    matchKeywords: ["math", "concatenation", "arithmetic"],
    realWorldUse:
      "Used for computing checkout totals, scores, discounts, and assembling welcome banners from text pieces.",
    analogyTitle: "+ Adds Numbers and Glues Text",
    analogyText:
      "`+` acts like a calculator when both sides are numbers (`3 + 4` -> `7`) and like tape when both sides are strings (`\"Hi \" + \"Sam\"` -> `\"Hi Sam\"`).",
    cheatSheet: `unit_cost = 5
qty = 4
bill = unit_cost * qty
msg = "Hello, " + "Sam!"
print(msg)
print(bill)`,
    commonPitfall: {
      title: "Forgetting the space when gluing two words",
      wrongCode: 'greeting = "Hi," + "Aria!"   # Gives "Hi,Aria!"',
      rightCode: 'greeting = "Hi, " + "Aria!"  # Keeps a space after the comma',
      explanation:
        "String concatenation joins characters directly with zero automatic spacing—include spaces inside the quotes.",
    },
    solutionCode: `ticket_price = 12
seats = 3
total_cost = ticket_price * seats
greeting = "Hi, " + "Aria!"
print(greeting)
print(total_cost)`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Python follows standard math order (`*` and `/` before `+` and `-`), and parentheses override it whenever needed.",
    },
    quiz: {
      question: 'What is the result of `"Go" + "!"` in Python?',
      options: ['"Go !"', '"Go!"', "TypeError"],
      correctIndex: 1,
      explanation:
        "`+` joins strings directly end-to-end with no extra space added.",
    },
  },
  {
    matchTrack: "python_basics",
    matchOrder: 5,
    matchKeywords: ["input", "conversion", "type"],
    realWorldUse:
      "Every form, CLI tool, and web query receives raw text strings that must be converted to numbers before calculating.",
    analogyTitle: "input() Always Hands You a Text Envelope",
    analogyText:
      "Even if a user types `20`, `input()` hands you `\"20\"` as text. `int(...)` unwraps it into a real number for math, and `str(...)` wraps a number back into text for `+`.",
    cheatSheet: `pet = input()
years = int(input())
older = years + 1
print(pet + " -> " + str(older))`,
    commonPitfall: {
      title: "Trying to add a number to raw input() without int()",
      wrongCode: 'age = input()\nnext_age = age + 1  # TypeError: can only concatenate str!',
      rightCode: "age = int(input())\nnext_age = age + 1  # Works cleanly!",
      explanation:
        "`input()` always returns a `str`. Wrap it in `int(input())` whenever you need math.",
    },
    solutionCode: `name = input()
age = int(input())
next_age = age + 1
print(name + " will be " + str(next_age))`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Converting text at the program boundary (`int(input())`) keeps all internal math clean and bug-free.",
    },
    quiz: {
      question: "What type does `input()` ALWAYS return, even if the user types `42`?",
      options: ["int", "str", "float"],
      correctIndex: 1,
      explanation:
        "`input()` always returns a `str` (`\"42\"`). Call `int(...)` to convert it into an integer.",
    },
  },
  {
    matchTrack: "python_basics",
    matchOrder: 6,
    matchKeywords: ["boolean", "comparison", "operator"],
    realWorldUse:
      "Used in login checks, age gates, inventory alerts, and test assertions—anywhere a yes/no condition decides what happens next.",
    analogyTitle: "Comparison Operators Are Yes/No Scales",
    analogyText:
      "Putting two numbers on a comparison scale (`75 >= 50`) tips immediately to `True` or `False`. You can even save that `True`/`False` answer in a variable!",
    cheatSheet: `points = int(input())
is_winner = points >= 100
print(is_winner)`,
    commonPitfall: {
      title: "Using `>` instead of `>=` on an inclusive cutoff",
      wrongCode: "passed = score > 50   # Fails when score is exactly 50!",
      rightCode: "passed = score >= 50  # 50 counts as passing!",
      explanation:
        "`>=` means 'greater than OR equal to', which includes the boundary value itself.",
    },
    solutionCode: `score = int(input())
passed = score >= 50
print(passed)`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Naming boolean variables as questions (`passed`, `is_ready`, `has_key`) makes downstream `if` statements effortless to read.",
    },
    quiz: {
      question: "What does `50 >= 50` evaluate to in Python?",
      options: ["True", "False", "50"],
      correctIndex: 0,
      explanation:
        "`>=` checks whether the left side is greater than *or equal to* the right side, so `50 >= 50` is `True`.",
    },
  },
  {
    matchTrack: "python_basics",
    matchOrder: 7,
    matchKeywords: ["if", "else", "decision"],
    realWorldUse:
      "Every app uses `if`/`else` to show either a dashboard or a login screen, apply a discount or full price, or unlock a reward.",
    analogyTitle: "if / else Is a Two-Way Train Switch",
    analogyText:
      "If the condition is `True`, the train takes the top track (`if:`). If it is `False`, the switch flips cleanly to the bottom track (`else:`).",
    cheatSheet: `age = int(input())
if age >= 13:
    print("Allowed")
else:
    print("Too young")`,
    commonPitfall: {
      title: "Forgetting the colon `:` or 4-space indentation",
      wrongCode: 'if temp >= 25\nprint("Warm")   # SyntaxError & IndentationError!',
      rightCode: 'if temp >= 25:\n    print("Warm")',
      explanation:
        "Every `if` and `else` header ends with `:`, and the lines inside it must be indented by 4 spaces.",
    },
    solutionCode: `temp = int(input())
if temp >= 25:
    print("Warm")
else:
    print("Cool")`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Using `if`/`else` guarantees exactly one branch executes—unlike two separate `if` statements that could both run.",
    },
    quiz: {
      question: "When does the `else:` block run?",
      options: [
        "Always, right after the `if` block",
        "Only when the `if` condition is `False`",
        "Only when the `if` condition is `True`",
      ],
      correctIndex: 1,
      explanation:
        "The `else:` branch is the fallback path that runs exclusively when the `if` condition evaluates to `False`.",
    },
  },
  {
    matchTrack: "python_basics",
    matchOrder: 8,
    matchKeywords: ["elif", "multi", "tier", "branch"],
    realWorldUse:
      "Used for letter grades (A/B/C/F), game ranks (Gold/Silver/Bronze), shipping tiers, and HTTP status handling.",
    analogyTitle: "elif Is a Top-to-Bottom Sorting Ladder",
    analogyText:
      "Python tests each rung from top to bottom and stops at the very first `True` rung—so always check the biggest threshold (`>= 90`) before the smaller one (`>= 60`)!",
    cheatSheet: `battery = int(input())
if battery >= 80:
    print("High")
elif battery >= 30:
    print("Medium")
else:
    print("Low")`,
    commonPitfall: {
      title: "Checking the smaller threshold before the bigger one",
      wrongCode: 'if score >= 60:\n    print("Silver")\nelif score >= 90:   # Never reached for 95!',
      rightCode: 'if score >= 90:\n    print("Gold")\nelif score >= 60:\n    print("Silver")',
      explanation:
        "Because Python stops at the first matching branch, checking `>= 60` first would catch `95` as Silver!",
    },
    solutionCode: `score = int(input())
if score >= 90:
    print("Gold")
elif score >= 60:
    print("Silver")
else:
    print("Bronze")`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "An `if / elif / else` chain is mutually exclusive and short-circuits on the first true condition.",
    },
    quiz: {
      question: "If `score = 95`, why must `if score >= 90:` come BEFORE `elif score >= 60:`?",
      options: [
        "Python requires larger numbers on earlier lines",
        "Python stops at the first True branch, so `>= 60` would match 95 first",
        "`elif` cannot compare numbers larger than 60",
      ],
      correctIndex: 1,
      explanation:
        "Python exits the chain at the first matching condition, so putting `>= 60` first would swallow scores like 95.",
    },
  },
  {
    matchTrack: "python_basics",
    matchOrder: 9,
    matchKeywords: ["while", "loop", "countdown"],
    realWorldUse:
      "Used for countdown timers, game main loops, retry loops, and reading pages of data until no more items remain.",
    analogyTitle: "while Is a Guarded Repeat Sign",
    analogyText:
      "Before every lap, Python checks the `while` condition. Remember to shrink or grow your counter each lap, or the loop will run forever!",
    cheatSheet: `steps = int(input())
while steps > 0:
    print(steps)
    steps = steps - 1
print("Done!")`,
    commonPitfall: {
      title: "Forgetting to update the counter inside a while loop",
      wrongCode: "while count > 0:\n    print(count)  # Infinite loop: count never changes!",
      rightCode: "while count > 0:\n    print(count)\n    count = count - 1",
      explanation:
        "Every `while` loop must move its condition closer to `False` on each pass.",
    },
    solutionCode: `count = int(input())
while count > 0:
    print(count)
    count = count - 1
print("Go!")`,
    proInsights: {
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Use `while` when you want to keep going until a condition flips; use `for` when the step count or collection is already known.",
    },
    quiz: {
      question: "What happens if you forget `count = count - 1` inside `while count > 0:` (when `count` starts at 3)?",
      options: [
        "Python automatically stops after 3 prints",
        "It creates an infinite loop because `count > 0` stays True forever",
        "It prints 0 and exits immediately",
      ],
      correctIndex: 1,
      explanation:
        "Without updating `count`, `3 > 0` never becomes `False`, so the loop never terminates.",
    },
  },
  {
    matchTrack: "python_basics",
    matchOrder: 10,
    matchKeywords: ["for", "range", "sum"],
    realWorldUse:
      "Used to process every day of a week, sum monthly totals, or run an action an exact number of times.",
    analogyTitle: "for + range() Is an Automatic Step Counter",
    analogyText:
      "Instead of managing a counter by hand, `for i in range(1, n + 1):` hands you `1`, then `2`, all the way up to `n` cleanly.",
    cheatSheet: `days = int(input())
stars = 0
for d in range(1, days + 1):
    stars = stars + d
print(stars)`,
    commonPitfall: {
      title: "Forgetting that range(1, n) stops BEFORE n",
      wrongCode: "for i in range(1, n):      # Misses n itself!",
      rightCode: "for i in range(1, n + 1):  # Includes 1 through n!",
      explanation:
        "`range(start, stop)` stops one number before `stop`, so pass `n + 1` to include `n`.",
    },
    solutionCode: `n = int(input())
total = 0
for i in range(1, n + 1):
    total = total + i
print(total)`,
    proInsights: {
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      tradeoff:
        "`range()` generates numbers lazily one at a time in O(1) memory instead of allocating a giant list.",
    },
    quiz: {
      question: "Which numbers does `range(1, 4)` produce?",
      options: ["1, 2, 3", "1, 2, 3, 4", "0, 1, 2, 3"],
      correctIndex: 0,
      explanation:
        "`range(start, stop)` starts at `start` (1) and stops just before `stop` (4), giving `1, 2, 3`.",
    },
  },
  {
    matchTrack: "python_basics",
    matchOrder: 11,
    matchKeywords: ["list", "append", "collection"],
    realWorldUse:
      "Used for playlists, shopping carts, chat feeds, and to-do lists—any ordered collection of items.",
    analogyTitle: "A List Is a Numbered Row of Lockers",
    analogyText:
      "Locker `0` holds the first item, locker `1` holds the second, and `.append(x)` bolts a brand-new locker onto the end of the row.",
    cheatSheet: `bags = ["Key", "Coin"]
extra = input()
bags.append(extra)
for item in bags:
    print(item)`,
    commonPitfall: {
      title: "Assigning the result of .append() back to the list",
      wrongCode: "quests = quests.append(new_quest)  # Sets quests to None!",
      rightCode: "quests.append(new_quest)           # Updates quests in place",
      explanation:
        "`.append()` modifies the list directly and returns `None`—never write `quests = quests.append(...)`.",
    },
    solutionCode: `quests = ["Map", "Camp"]
new_quest = input()
quests.append(new_quest)
for quest in quests:
    print(quest)`,
    proInsights: {
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      tradeoff:
        "Appending to the end of a Python list is amortized O(1), making lists ideal for growing ordered collections.",
    },
    quiz: {
      question: 'Given `tools = ["Hammer", "Wrench", "Saw"]`, what is `tools[0]`?',
      options: ['"Hammer"', '"Wrench"', "0"],
      correctIndex: 0,
      explanation:
        "Python lists start counting at index `0`, so `tools[0]` is the very first item, `\"Hammer\"`.",
    },
  },
  {
    matchTrack: "python_basics",
    matchOrder: 12,
    matchKeywords: ["dictionary", "dict", "key", "value"],
    realWorldUse:
      "Used for user profiles, app settings, JSON API responses, and game character stats—anywhere fields have names.",
    analogyTitle: "A Dictionary Is a Real Contact Card",
    analogyText:
      'Instead of remembering that slot `1` is XP, a dictionary labels every value with a key (`hero["xp"]`), just like looking up "Phone" on a contact card.',
    cheatSheet: `user = {"name": "Kai", "coins": 50}
gain = int(input())
user["coins"] = user["coins"] + gain
print(user["name"])
print(user["coins"])`,
    commonPitfall: {
      title: "Forgetting quotes around string dictionary keys",
      wrongCode: "hero[xp] = 125       # NameError: xp is not a variable!",
      rightCode: 'hero["xp"] = 125     # String key wrapped in quotes',
      explanation:
        'When keys are strings like `"name"` or `"xp"`, wrap the key in quotes inside `[...]`.',
    },
    solutionCode: `hero = {"name": "Aria", "xp": 100}
bonus = int(input())
hero["xp"] = hero["xp"] + bonus
print(hero["name"])
print(hero["xp"])`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Dictionaries use a hash table under the hood, so reading or updating a value by key stays O(1) instant regardless of size.",
    },
    quiz: {
      question: 'How do you read the value `100` from `hero = {"name": "Aria", "xp": 100}`?',
      options: ["hero[1]", 'hero["xp"]', "hero.100"],
      correctIndex: 1,
      explanation:
        'Dictionaries look up values by their key name inside square brackets: `hero["xp"]`.',
    },
  },
];

export const PYTHON_BEGINNER_PRACTICE_DRILLS: Record<number, PracticeChallenge[]> = {
  1: [
    {
      id: "py-01-d2",
      title: "Practice 2/2: Three-Line Launch Banner",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Print three separate lines: `3`, `2`, and `Launch!` using three `print()` calls.",
      constraints: [
        "Print `3` on line 1",
        "Print `2` on line 2",
        'Print `"Launch!"` on line 3',
      ],
      examples: [
        {
          input: "No input",
          output: "3\n2\nLaunch!",
          explanation: "Three print() statements output one line each in sequence.",
        },
      ],
      initial_code: "# Print 3, then 2, then Launch! on separate lines",
      expected_output: "3\n2\nLaunch!",
      hidden_tests: buildPythonScriptHarness([
        {
          label: "Prints 3, 2, Launch! on 3 lines",
          expectedStdout: "3\n2\nLaunch!",
          requiredConstructs: ["print"],
        },
        {
          label: "Uses print() cleanly",
          expectedStdout: "3\n2\nLaunch!",
        },
      ]),
      hints: [
        'Write three separate calls: `print(3)`, `print(2)`, and `print("Launch!")`.',
      ],
    },
  ],
  2: [
    {
      id: "py-33-d2",
      title: "Practice 2/2: Coffee Order Types",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Create `drink = "Mocha"` (`str`), `cups = 2` (`int`), and `price = 4.5` (`float`), then print all three on separate lines.',
      constraints: [
        'Store `drink = "Mocha"` as a string',
        "Store `cups = 2` as an integer and `price = 4.5` as a float",
        "Print `drink`, `cups`, and `price`",
      ],
      examples: [
        {
          input: 'drink = "Mocha", cups = 2, price = 4.5',
          output: "Mocha\n2\n4.5",
          explanation: "Each variable holds its matching type and prints on its own line.",
        },
      ],
      initial_code: "# Create drink (str), cups (int), price (float) and print each",
      expected_output: "Mocha\n2\n4.5",
      hidden_tests: buildPythonScriptHarness([
        {
          label: "Exact types str, int, float",
          expectedVarTypes: { drink: "str", cups: "int", price: "float" },
        },
        {
          label: "Exact printed output",
          expectedStdout: "Mocha\n2\n4.5",
          expectedVars: { drink: "Mocha", cups: 2, price: 4.5 },
        },
      ]),
      hints: [
        'Use quotes only for `"Mocha"`, then print `drink`, `cups`, and `price`.',
      ],
    },
  ],
  3: [
    {
      id: "py-34-d2",
      title: "Practice 2/2: Reassigning a High Score",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Start with `best_score = 50`, update `best_score = 120`, and print `best_score`.",
      constraints: [
        "Set `best_score = 50` first",
        "Reassign `best_score = 120` on the next line",
        "Print `best_score`",
      ],
      examples: [
        {
          input: "best_score starts at 50, updated to 120",
          output: "120",
          explanation: "Reassigning replaces 50 with 120 before printing.",
        },
      ],
      initial_code: "# Set best_score to 50, update it to 120, then print it",
      expected_output: "120",
      hidden_tests: buildPythonScriptHarness([
        {
          label: "Prints updated best_score 120",
          expectedStdout: "120",
          expectedVars: { best_score: 120 },
          requiredConstructs: ["assign", "print"],
        },
        {
          label: "best_score is an int",
          expectedVarTypes: { best_score: "int" },
        },
      ]),
      hints: [
        "Write `best_score = 50`, then `best_score = 120`, then `print(best_score)`.",
      ],
    },
  ],
  4: [
    {
      id: "py-35-d2",
      title: "Practice 2/2: Snack Discount & Tag",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Set `cost = 20`, `discount = 5`, `final_cost = cost - discount`, and `tag = "Team " + "Pixel"`. Print `tag` then `final_cost`.',
      constraints: [
        "Compute `final_cost = cost - discount`",
        'Concatenate `tag = "Team " + "Pixel"`',
        "Print `tag` then `final_cost`",
      ],
      examples: [
        {
          input: "cost = 20, discount = 5",
          output: "Team Pixel\n15",
          explanation: "20 - 5 is 15, and 'Team ' + 'Pixel' is 'Team Pixel'.",
        },
      ],
      initial_code: "# Compute final_cost with - and tag with +, then print both",
      expected_output: "Team Pixel\n15",
      hidden_tests: buildPythonScriptHarness([
        {
          label: "Prints Team Pixel and 15",
          expectedStdout: "Team Pixel\n15",
          expectedVars: { final_cost: 15, tag: "Team Pixel" },
          requiredConstructs: ["binop", "print"],
        },
        {
          label: "final_cost is int and tag is str",
          expectedVarTypes: { final_cost: "int", tag: "str" },
        },
      ]),
      hints: [
        'Use `-` for `final_cost = cost - discount` and `+` for `tag = "Team " + "Pixel"`.',
      ],
    },
  ],
  5: [
    {
      id: "py-36-d2",
      title: "Practice 2/2: Double Coins Input",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Read `coins = int(input())`, compute `doubled = coins * 2`, and print `"Coins: " + str(doubled)`.',
      constraints: [
        "Read `coins = int(input())`",
        "Multiply by `2` into `doubled`",
        'Convert with `str(doubled)` before printing `"Coins: " + str(doubled)`',
      ],
      examples: [
        {
          input: 'Input: "15"',
          output: "Coins: 30",
          explanation: "int('15') * 2 = 30, formatted with str(30).",
        },
      ],
      initial_code: "# Read coins as int, double it, and print 'Coins: <doubled>'",
      expected_output: "Coins: 30",
      hidden_tests: buildPythonScriptHarness([
        {
          label: "coins = '15' -> Coins: 30",
          inputs: ["15"],
          expectedStdout: "Coins: 30",
          requiredConstructs: ["input", "int", "str", "print"],
        },
        {
          label: "coins = '7' -> Coins: 14",
          inputs: ["7"],
          expectedStdout: "Coins: 14",
        },
      ]),
      hints: [
        'Write `coins = int(input())`, `doubled = coins * 2`, and `print("Coins: " + str(doubled))`.',
      ],
    },
  ],
  6: [
    {
      id: "py-37-d2",
      title: "Practice 2/2: Exact Secret Code Check",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Read `pin = int(input())`, store `is_match = pin == 1234`, and print `is_match`.",
      constraints: [
        "Use `==` (double equals) to compare `pin == 1234`",
        "Print `is_match`",
      ],
      examples: [
        {
          input: 'Input: "1234"',
          output: "True",
          explanation: "1234 == 1234 evaluates to True.",
        },
      ],
      initial_code: "# Read pin with int(input()), compare pin == 1234, and print the boolean",
      expected_output: "True",
      hidden_tests: buildPythonScriptHarness([
        {
          label: "pin = 1234 -> True",
          inputs: ["1234"],
          expectedStdout: "True",
          expectedVars: { is_match: true },
          requiredConstructs: ["compare"],
        },
        {
          label: "pin = 9999 -> False",
          inputs: ["9999"],
          expectedStdout: "False",
          expectedVars: { is_match: false },
        },
      ]),
      hints: [
        "Write `pin = int(input())`, `is_match = pin == 1234`, and `print(is_match)`.",
      ],
    },
  ],
  7: [
    {
      id: "py-38-d2",
      title: "Practice 2/2: Even or Odd Checker",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Read `num = int(input())`. If `num % 2 == 0`, print `Even`; otherwise print `Odd`.',
      constraints: [
        "Use `if num % 2 == 0:` to test even numbers",
        'Print `"Even"` or `"Odd"` using `if` and `else`',
      ],
      examples: [
        {
          input: 'Input: "8"',
          output: "Even",
          explanation: "8 % 2 is 0, so the if branch prints Even.",
        },
      ],
      initial_code: "# Read num, then print Even if num % 2 == 0 else Odd",
      expected_output: "Even",
      hidden_tests: buildPythonScriptHarness([
        {
          label: "num = 8 -> Even",
          inputs: ["8"],
          expectedStdout: "Even",
          requiredConstructs: ["if", "else"],
        },
        {
          label: "num = 7 -> Odd",
          inputs: ["7"],
          expectedStdout: "Odd",
        },
      ]),
      hints: [
        'Check `if num % 2 == 0:`, indent `print("Even")`, then `else:` with indented `print("Odd")`.',
      ],
    },
  ],
  8: [
    {
      id: "py-03-d2",
      title: "Practice 2/2: Traffic Light Action",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Read `light = input()`. Print `Go` if `light == "green"`, `Slow` if `light == "yellow"`, and `Stop` otherwise.',
      constraints: [
        "Use `if`, `elif`, and `else`",
        'Compare `light == "green"` and `light == "yellow"`',
      ],
      examples: [
        {
          input: 'Input: "yellow"',
          output: "Slow",
          explanation: 'Matches the elif light == "yellow" branch and prints Slow.',
        },
      ],
      initial_code: "# Read light color and print Go, Slow, or Stop using if / elif / else",
      expected_output: "Slow",
      hidden_tests: buildPythonScriptHarness([
        {
          label: "light = 'green' -> Go",
          inputs: ["green"],
          expectedStdout: "Go",
          requiredConstructs: ["if", "elif", "else"],
        },
        {
          label: "light = 'yellow' -> Slow",
          inputs: ["yellow"],
          expectedStdout: "Slow",
        },
        {
          label: "light = 'red' -> Stop",
          inputs: ["red"],
          expectedStdout: "Stop",
        },
      ]),
      hints: [
        'Use `if light == "green":`, `elif light == "yellow":`, and `else:`.',
      ],
    },
  ],
  9: [
    {
      id: "py-39-d2",
      title: "Practice 2/2: Count Up with while",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Read `limit = int(input())`. Start `step = 1` and use a `while` loop (`while step <= limit:`) to print `1` through `limit`.",
      constraints: [
        "Start `step = 1` before the loop",
        "Increment `step = step + 1` inside `while step <= limit:`",
      ],
      examples: [
        {
          input: 'Input: "3"',
          output: "1\n2\n3",
          explanation: "step prints 1, 2, 3 and stops once step becomes 4.",
        },
      ],
      initial_code: "# Read limit and print 1..limit using a while loop",
      expected_output: "1\n2\n3",
      hidden_tests: buildPythonScriptHarness([
        {
          label: "limit = 3 -> 1, 2, 3",
          inputs: ["3"],
          expectedStdout: "1\n2\n3",
          requiredConstructs: ["while", "print"],
        },
        {
          label: "limit = 1 -> 1",
          inputs: ["1"],
          expectedStdout: "1",
        },
      ]),
      hints: [
        "Initialize `step = 1`, loop `while step <= limit:`, print `step`, and add `step = step + 1`.",
      ],
    },
  ],
  10: [
    {
      id: "py-40-d2",
      title: "Practice 2/2: Star Stairs with for",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Read `rows = int(input())`. Use `for i in range(1, rows + 1):` to print `"*" * i` on each line.',
      constraints: [
        "Use `for i in range(1, rows + 1):`",
        'Print `"*" * i` inside the loop',
      ],
      examples: [
        {
          input: 'Input: "3"',
          output: "*\n**\n***",
          explanation: "Prints 1 star, then 2 stars, then 3 stars.",
        },
      ],
      initial_code: '# Read rows and print "*" * i for i in range(1, rows + 1)',
      expected_output: "*\n**\n***",
      hidden_tests: buildPythonScriptHarness([
        {
          label: "rows = 3 -> *, **, ***",
          inputs: ["3"],
          expectedStdout: "*\n**\n***",
          requiredConstructs: ["for", "print"],
        },
        {
          label: "rows = 2 -> *, **",
          inputs: ["2"],
          expectedStdout: "*\n**",
        },
      ]),
      hints: [
        'Write `rows = int(input())`, then `for i in range(1, rows + 1):` and `print("*" * i)`.',
      ],
    },
  ],
  11: [
    {
      id: "py-02-d2",
      title: "Practice 2/2: First & Total List Count",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Create `colors = ["Red", "Blue"]`, read `extra = input()`, append `extra` to `colors`, and print `colors[0]` then `len(colors)`.',
      constraints: [
        'Start with `colors = ["Red", "Blue"]` and call `colors.append(extra)`',
        "Print `colors[0]` on line 1 and `len(colors)` on line 2",
      ],
      examples: [
        {
          input: 'Input: "Green"',
          output: "Red\n3",
          explanation: "First item is 'Red' and length after appending is 3.",
        },
      ],
      initial_code: '# Create colors = ["Red", "Blue"], append input(), print colors[0] and len(colors)',
      expected_output: "Red\n3",
      hidden_tests: buildPythonScriptHarness([
        {
          label: "Appends 'Green' -> Red / 3",
          inputs: ["Green"],
          expectedStdout: "Red\n3",
          expectedVars: { colors: ["Red", "Blue", "Green"] },
          requiredConstructs: ["list", "print"],
        },
        {
          label: "Appends 'Gold' -> Red / 3",
          inputs: ["Gold"],
          expectedStdout: "Red\n3",
          expectedVars: { colors: ["Red", "Blue", "Gold"] },
        },
      ]),
      hints: [
        "Use `colors.append(extra)`, then `print(colors[0])` and `print(len(colors))`.",
      ],
    },
  ],
  12: [
    {
      id: "py-05-d2",
      title: "Practice 2/2: Adding a New Key to a Dictionary",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Create `book = {"title": "Python 101"}`, read `author = input()`, add `book["author"] = author`, and print `book["title"]` then `book["author"]`.',
      constraints: [
        'Start with `book = {"title": "Python 101"}`',
        'Assign `book["author"] = author` and print both values',
      ],
      examples: [
        {
          input: 'Input: "Ada"',
          output: "Python 101\nAda",
          explanation: 'Adds the "author" key to book and prints both fields.',
        },
      ],
      initial_code: '# Create book dict, add book["author"] = input(), print title & author',
      expected_output: "Python 101\nAda",
      hidden_tests: buildPythonScriptHarness([
        {
          label: "author = 'Ada' -> Python 101 / Ada",
          inputs: ["Ada"],
          expectedStdout: "Python 101\nAda",
          expectedVars: { book: { title: "Python 101", author: "Ada" } },
          requiredConstructs: ["dict", "print"],
        },
        {
          label: "author = 'Linus' -> Python 101 / Linus",
          inputs: ["Linus"],
          expectedStdout: "Python 101\nLinus",
          expectedVars: { book: { title: "Python 101", author: "Linus" } },
        },
      ]),
      hints: [
        'Write `book = {"title": "Python 101"}`, `book["author"] = input()`, then print `book["title"]` and `book["author"]`.',
      ],
    },
  ],
};
