import type { Lesson, PracticeChallenge } from "../../types/lesson";
import type { EnrichedLessonData } from "./types";

/**
 * Chapters I–II (Lessons 1–8) for the `algorithms` track.
 * Introduces algorithmic thinking from zero before Hash Maps / Two Sum (Ch. III):
 *
 *   Ch. I  (1–4): What is an algorithm -> Manual counting & max/min -> Linear search -> Swap & bubble sort
 *   Ch. II (5–8): Nested loops -> Why speed matters (intuitive Big-O) -> Binary search -> Basic recursion
 */
export const ALGORITHMS_BEGINNER_LESSONS: Lesson[] = [
  // =========================================================================
  // CHAPTER I: ALGORITHMIC THINKING FROM ZERO (Lessons 1–4)
  // =========================================================================
  {
    id: "exp-alg-29",
    title: "What Is an Algorithm? Step-by-Step Recipe",
    track: "algorithms",
    category: "ALGO FOUNDATIONS",
    difficulty: "Easy",
    tree_row: 1,
    lesson_order: 1,
    is_free: true,
    description:
      "Turn a clear real-world recipe into deterministic ordered steps from input to output.",
    content:
      "An **algorithm** is simply a clear, ordered recipe that turns an input into an exact answer every single time. You already use algorithms daily—like adding items at checkout and checking whether free shipping applies.\n\n```python\n# Sibling recipe: compute bus fare with a daily cap\ndef daily_bus_fare(rides):\n    cost = 0\n    for fare in rides:\n        cost += fare\n    if cost > 10:\n        return 10\n    return cost\n```\n\nLine-by-line walkthrough:\n- **Step 1:** Start a running total `cost = 0`.\n- **Step 2:** Add every fare in `rides` one by one.\n- **Step 3:** Apply the final rule (`if cost > 10:`) and hand back the answer.",
    assignment:
      "Complete `checkout_total(prices)`: add up every price in `prices` into `subtotal`. If `subtotal` is `0`, return `0`. If `subtotal >= 30`, shipping is free (return `subtotal`); otherwise add `5` for shipping and return `subtotal + 5`.",
    constraints: [
      "Return `0` immediately when `prices` is empty (nothing to ship)",
      "Add every price in `prices` step-by-step into `subtotal`",
      "Return `subtotal` when `subtotal >= 30`, else return `subtotal + 5`",
    ],
    examples: [
      {
        input: "prices = [12, 10]",
        output: "27",
        explanation: "Subtotal is 22 (< 30), so $5 shipping is added: 22 + 5 = 27.",
      },
      {
        input: "prices = [20, 15]",
        output: "35",
        explanation: "Subtotal is 35 (>= 30), so shipping is free and 35 is returned.",
      },
    ],
    complexities: { time: "O(n)", space: "O(1)" },
    initial_code: `def checkout_total(prices):
    pass`,
    expected_output: "27",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [([12, 10], 27), ([20, 15], 35), ([30], 30), ([], 0)]
    for idx, (prices, exp) in enumerate(cases, 1):
        actual = checkout_total(prices[:])
        results.append({"id": idx, "input": f"prices={prices}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "Step 1: init", value: "subtotal = 0", type: "int", address: "step 1" },
      { label: "Step 2: add prices", value: "0 + 12 + 10 = 22", type: "loop", address: "step 2" },
      { label: "Step 3: rule", value: "22 < 30 -> 22 + 5 = 27", type: "return", address: "step 3" },
    ],
    hints: [
      "First check `if not prices: return 0`, then sum each price into `subtotal = 0`.",
      "After the loop, check `if subtotal >= 30: return subtotal` else `return subtotal + 5`.",
    ],
  },
  {
    id: "exp-alg-30",
    title: "Manual Scanning: Counting & Finding Max/Min",
    track: "algorithms",
    category: "SCANNING",
    difficulty: "Easy",
    tree_row: 2,
    lesson_order: 2,
    is_free: false,
    description:
      "Find the largest number in a list manually by keeping a 'best so far' variable across one pass.",
    content:
      "How does a computer find the biggest number in a list if it can only look at **one item at a time**? Assume the first item is the champion, then compare each remaining item against it.\n\n```python\n# Sibling recipe: find the lowest temperature manually\ndef lowest_temp(readings):\n    best = readings[0]\n    for temp in readings:\n        if temp < best:\n            best = temp\n    return best\n```\n\nLine-by-line walkthrough:\n- Line 2 starts `best` at `readings[0]` (safer than `0`, which breaks if all numbers are negative!).\n- Lines 3–5 compare every item and replace `best` whenever a better value appears.\n- **Terminology:** Visiting every item once from start to end is a **single-pass scan**.",
    assignment:
      "Complete `find_highest(scores)`: return the largest number in the non-empty list `scores` by tracking a running `highest` variable in a `for` loop (do not use built-in `max()`).",
    constraints: [
      "Initialize `highest = scores[0]` so negative scores still work",
      "Loop through each `score` in `scores` and update `highest` if `score > highest`",
      "Return `highest` after checking all items",
    ],
    examples: [
      {
        input: "scores = [14, 29, 8, 42, 19]",
        output: "42",
        explanation: "highest updates 14 -> 29 -> 42 as the loop scans each element.",
      },
      {
        input: "scores = [-10, -3, -25]",
        output: "-3",
        explanation: "Starting at scores[0] (-10) ensures -3 wins instead of 0.",
      },
    ],
    complexities: { time: "O(n)", space: "O(1)" },
    initial_code: `def find_highest(scores):
    pass`,
    expected_output: "42",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [([14, 29, 8, 42, 19], 42), ([-10, -3, -25], -3), ([7], 7)]
    for idx, (scores, exp) in enumerate(cases, 1):
        actual = find_highest(scores[:])
        results.append({"id": idx, "input": f"scores={scores}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "Start", value: "highest = 14", type: "init", address: "idx 0" },
      { label: "See 29, 8, 42", value: "14 -> 29 -> 42", type: "scan", address: "idx 1..3" },
      { label: "See 19", value: "19 < 42 -> return 42", type: "done", address: "idx 4" },
    ],
    hints: [
      "Set `highest = scores[0]` before your loop.",
      "Loop `for score in scores:`: if `score > highest:`, set `highest = score`, then return `highest`.",
    ],
  },
  {
    id: "exp-alg-31",
    title: "Linear Search: Finding a Target Index",
    track: "algorithms",
    category: "LINEAR SEARCH",
    difficulty: "Easy",
    tree_row: 3,
    lesson_order: 3,
    is_free: false,
    description:
      "Search an unsorted list from left to right, returning the matching index immediately or -1 if absent.",
    content:
      "Imagine looking for a book on an **unsorted** shelf—you check slot `0`, then slot `1`, then slot `2`, stopping the moment you spot it. That simple check-one-by-one method is **Linear Search**.\n\n```python\n# Sibling recipe: find a seat number in a row of names\ndef find_seat(guests, target_guest):\n    for idx in range(len(guests)):\n        if guests[idx] == target_guest:\n            return idx\n    return -1\n```\n\nLine-by-line walkthrough:\n- `range(len(guests))` produces indices `0, 1, 2, ...` in order.\n- As soon as `guests[idx] == target_guest`, `return idx` exits early—no wasted checks!\n- Only after the entire loop finishes without a match does it return `-1` (standard \"not found\" signal).",
    assignment:
      "Complete `linear_search(items, target)`: walk through `items` from index `0` to the end and return the first index where `items[i] == target`. If `target` is not in `items`, return `-1`.",
    constraints: [
      "Check indices `0` through `len(items) - 1` in order",
      "Return the matching index immediately on the first hit",
      "Return `-1` outside the loop if no item matches",
    ],
    examples: [
      {
        input: 'items = ["Map", "Key", "Shield"], target = "Key"',
        output: "1",
        explanation: '"Key" sits at index 1, so linear_search returns 1.',
      },
      {
        input: 'items = ["Map", "Key"], target = "Potion"',
        output: "-1",
        explanation: '"Potion" is not present after checking every slot, so return -1.',
      },
    ],
    complexities: { time: "O(n)", space: "O(1)" },
    initial_code: `def linear_search(items, target):
    pass`,
    expected_output: "1",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [((["Map", "Key", "Shield"], "Key"), 1), ((["Map", "Key"], "Potion"), -1), (([5, 5, 9], 5), 0), (([], 10), -1)]
    for idx, ((items, target), exp) in enumerate(cases, 1):
        actual = linear_search(items[:], target)
        results.append({"id": idx, "input": f"items={items}, target={target!r}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "i = 0", value: '"Map" != "Key" -> keep going', type: "miss", address: "idx 0" },
      { label: "i = 1", value: '"Key" == "Key" -> return 1 ✓', type: "hit", address: "idx 1" },
    ],
    hints: [
      "Loop `for i in range(len(items)):` and check `if items[i] == target: return i`.",
      "Unindent `return -1` after the loop so it only runs when nothing matched.",
    ],
  },
  {
    id: "exp-alg-32",
    title: "Sorting Intuition: Swapping & Bubble Sort",
    track: "algorithms",
    category: "BASIC SORTING",
    difficulty: "Easy",
    tree_row: 4,
    lesson_order: 4,
    is_free: false,
    description:
      "Sort a small list from smallest to largest by comparing neighboring pairs and swapping out-of-order items.",
    content:
      "How do you sort playing cards by hand? Compare two neighbors—if the left card is bigger than the right card, **swap** them! Repeat that sweep and big numbers \"bubble\" to the right end.\n\n```python\n# Sibling recipe: one left-to-right swap sweep\ndef bubble_once(values):\n    arr = values[:]\n    for i in range(len(arr) - 1):\n        if arr[i] > arr[i + 1]:\n            arr[i], arr[i + 1] = arr[i + 1], arr[i]\n    return arr\n```\n\nLine-by-line walkthrough:\n- `arr[i], arr[i + 1] = arr[i + 1], arr[i]` swaps two neighbors in one clean Python line.\n- Stopping at `len(arr) - 1` keeps `i + 1` safely inside the list.\n- Repeating that sweep `len(arr)` times sorts the entire list (**Bubble Sort**).",
    assignment:
      "Complete `bubble_sort(nums)`: make a copy `arr = nums[:]`, repeatedly compare adjacent pairs `arr[i]` and `arr[i + 1]`, swap them whenever `arr[i] > arr[i + 1]`, and return the sorted list `arr`.",
    constraints: [
      "Work on a copy `arr = nums[:]` so you do not mutate the caller's list",
      "Use neighbor swaps `arr[i], arr[i + 1] = arr[i + 1], arr[i]` when `arr[i] > arr[i + 1]`",
      "Return the sorted ascending list `arr`",
    ],
    examples: [
      {
        input: "nums = [5, 1, 4, 2]",
        output: "[1, 2, 4, 5]",
        explanation: "Adjacent swaps bubble 5 to the end, then 4, then 2, yielding [1, 2, 4, 5].",
      },
      {
        input: "nums = [3, 1]",
        output: "[1, 3]",
        explanation: "3 > 1, so the two neighbors swap into [1, 3].",
      },
    ],
    complexities: { time: "O(n²)", space: "O(n)" },
    initial_code: `def bubble_sort(nums):
    pass`,
    expected_output: "[1, 2, 4, 5]",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [([5, 1, 4, 2], [1, 2, 4, 5]), ([3, 1], [1, 3]), ([9], [9]), ([], [])]
    for idx, (nums, exp) in enumerate(cases, 1):
        actual = bubble_sort(nums[:])
        results.append({"id": idx, "input": f"nums={nums}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "Start", value: "[5, 1, 4, 2]", type: "list", address: "pass 0" },
      { label: "After Pass 1", value: "[1, 4, 2, 5] (5 bubbled!)", type: "swap", address: "pass 1" },
      { label: "After Pass 2", value: "[1, 2, 4, 5] (sorted ✓)", type: "done", address: "pass 2" },
    ],
    hints: [
      "Copy the input with `arr = nums[:]` and store `n = len(arr)`.",
      "Wrap your neighbor loop `for i in range(n - 1):` inside an outer loop `for _ in range(n):`.",
    ],
  },

  // =========================================================================
  // CHAPTER II: SPEED, BINARY SEARCH & RECURSION (Lessons 5–8)
  // =========================================================================
  {
    id: "exp-alg-33",
    title: "Nested Loops: Comparing Every Pair",
    track: "algorithms",
    category: "NESTED LOOPS",
    difficulty: "Easy",
    tree_row: 5,
    lesson_order: 5,
    is_free: false,
    description:
      "Use a loop inside a loop to compare every unique pair of items (i < j) without double-counting.",
    content:
      "Sometimes one scan is not enough—you need to compare every item against every item that comes after it. Putting one `for` loop inside another is called a **nested loop**.\n\n```python\n# Sibling recipe: print all unique teammate pairs\ndef list_pairs(names):\n    pairs = []\n    for i in range(len(names)):\n        for j in range(i + 1, len(names)):\n            pairs.append((names[i], names[j]))\n    return pairs\n```\n\nLine-by-line walkthrough:\n- The outer loop picks the first index `i`.\n- The inner loop starts at **`i + 1`** so an item never pairs with itself and `(0, 1)` is not repeated as `(1, 0)`.\n- Notice how fast the work grows: 10 items = 45 pairs; 1,000 items = nearly 500,000 pairs!",
    assignment:
      "Complete `count_equal_pairs(nums)`: count how many index pairs `(i, j)` with `i < j` have `nums[i] == nums[j]` and return the total count.",
    constraints: [
      "Use an outer loop `for i in range(len(nums)):` and inner loop `for j in range(i + 1, len(nums)):`",
      "Increment `count += 1` whenever `nums[i] == nums[j]`",
      "Return `count`",
    ],
    examples: [
      {
        input: "nums = [1, 2, 1, 1]",
        output: "3",
        explanation: "Matching pairs of 1s sit at indices (0, 2), (0, 3), and (2, 3) -> 3 pairs.",
      },
      {
        input: "nums = [4, 5, 6]",
        output: "0",
        explanation: "All items are distinct, so 0 equal pairs exist.",
      },
    ],
    complexities: { time: "O(n²)", space: "O(1)" },
    initial_code: `def count_equal_pairs(nums):
    pass`,
    expected_output: "3",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [([1, 2, 1, 1], 3), ([4, 5, 6], 0), ([7, 7], 1), ([], 0)]
    for idx, (nums, exp) in enumerate(cases, 1):
        actual = count_equal_pairs(nums[:])
        results.append({"id": idx, "input": f"nums={nums}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "i=0 (val=1)", value: "checks j=1 (2), j=2 (1 ✓), j=3 (1 ✓)", type: "loop", address: "outer 0" },
      { label: "i=1 (val=2)", value: "checks j=2 (1), j=3 (1)", type: "loop", address: "outer 1" },
      { label: "i=2 (val=1)", value: "checks j=3 (1 ✓) -> total 3", type: "done", address: "outer 2" },
    ],
    hints: [
      "Initialize `count = 0` before both loops.",
      "Inside `for i in range(len(nums)):`, run `for j in range(i + 1, len(nums)):` and check `if nums[i] == nums[j]: count += 1`.",
    ],
  },
  {
    id: "exp-alg-34",
    title: "Why Speed Matters: Step Growth & Intuitive Big-O",
    track: "algorithms",
    category: "BIG-O INTUITION",
    difficulty: "Easy",
    tree_row: 6,
    lesson_order: 6,
    is_free: false,
    description:
      "Compare how constant (1), linear (n), and nested-loop (n × n) step counts scale before formal Big-O notation.",
    content:
      "Why do engineers care how an algorithm scales? For 10 items, any loop feels instant—but for **10,000 items**, one pass takes 10,000 steps while a nested loop takes **100,000,000 steps**!\n\n```python\n# Sibling comparison: label work growth for input size n\ndef work_label(steps, n):\n    if steps <= 1:\n        return \"O(1) Instant\"\n    if steps <= n:\n        return \"O(n) Single Pass\"\n    return \"O(n^2) Nested Loops\"\n```\n\nLine-by-line walkthrough:\n- **Constant (`1` step, `O(1)`):** Reading `arr[0]` takes 1 step no matter how huge `n` gets.\n- **Linear (`n` steps, `O(n)`):** One loop over `n` items grows directly with `n`.\n- **Quadratic (`n * n` steps, `O(n²)`):** A nested loop over `n` items multiplies work by `n` again.",
    assignment:
      'Complete `estimate_steps(n, strategy)`: given input size `n`, return `1` when `strategy == "constant"`, `n` when `strategy == "linear"`, and `n * n` when `strategy == "quadratic"`.',
    constraints: [
      'Return `1` for `"constant"` (O(1) instant lookup)',
      'Return `n` for `"linear"` (O(n) single scan)',
      'Return `n * n` for `"quadratic"` (O(n²) nested loops)',
    ],
    examples: [
      {
        input: 'n = 1000, strategy = "constant"',
        output: "1",
        explanation: "Constant-time work stays at 1 step even when n = 1,000.",
      },
      {
        input: 'n = 1000, strategy = "quadratic"',
        output: "1000000",
        explanation: "Nested loops perform n * n = 1,000,000 steps.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def estimate_steps(n, strategy):
    pass`,
    expected_output: "1000000",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [((1000, "constant"), 1), ((1000, "linear"), 1000), ((1000, "quadratic"), 1000000), ((10, "quadratic"), 100)]
    for idx, ((n, strat), exp) in enumerate(cases, 1):
        actual = estimate_steps(n, strat)
        results.append({"id": idx, "input": f"n={n}, strategy={strat!r}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "O(1) constant (n=1000)", value: "1 step", type: "fast", address: "instant" },
      { label: "O(n) linear (n=1000)", value: "1,000 steps", type: "linear", address: "1 loop" },
      { label: "O(n²) quadratic (n=1000)", value: "1,000,000 steps!", type: "slow", address: "2 loops" },
    ],
    hints: [
      'Use `if strategy == "constant": return 1` and `elif strategy == "linear": return n`.',
      "Return `n * n` for the quadratic branch.",
    ],
  },
  {
    id: "exp-alg-35",
    title: "Binary Search: Halving a Sorted List",
    track: "algorithms",
    category: "BINARY SEARCH",
    difficulty: "Easy",
    tree_row: 7,
    lesson_order: 7,
    is_free: false,
    description:
      "Find a number in a sorted list by checking the middle element and discarding half the list each step.",
    content:
      "When a list is **already sorted**, checking one by one wastes time! Just like opening a dictionary to the middle, **Binary Search** checks `mid` and throws away the wrong half every step.\n\n```python\n# Sibling recipe: count how many halving guesses reach target\ndef count_halves(sorted_vals, goal):\n    low, high = 0, len(sorted_vals) - 1\n    guesses = 0\n    while low <= high:\n        guesses += 1\n        mid = (low + high) // 2\n        if sorted_vals[mid] == goal:\n            return guesses\n        elif sorted_vals[mid] < goal:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return guesses\n```\n\nLine-by-line walkthrough:\n- `mid = (low + high) // 2` finds the exact center index using integer division.\n- If `nums[mid] < target`, the answer must be to the right (`low = mid + 1`); otherwise search left (`high = mid - 1`).",
    assignment:
      "Complete `binary_search_basic(nums, target)`: given a sorted list `nums`, return the index of `target` using `low`, `mid`, and `high` pointers, or `-1` if not found.",
    constraints: [
      "Start with `low = 0` and `high = len(nums) - 1`",
      "Loop `while low <= high:` and compute `mid = (low + high) // 2`",
      "Return `mid` on match, move `low = mid + 1` or `high = mid - 1`, and return `-1` if absent",
    ],
    examples: [
      {
        input: "nums = [2, 5, 8, 12, 16], target = 12",
        output: "3",
        explanation: "First mid=2 (val 8 < 12) moves low=3; next mid=3 (val 12) matches!",
      },
      {
        input: "nums = [2, 5, 8], target = 7",
        output: "-1",
        explanation: "low crosses high without matching 7, so return -1.",
      },
    ],
    complexities: { time: "O(log n)", space: "O(1)" },
    initial_code: `def binary_search_basic(nums, target):
    pass`,
    expected_output: "3",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [(([2, 5, 8, 12, 16], 12), 3), (([2, 5, 8], 7), -1), (([10], 10), 0), (([], 5), -1)]
    for idx, ((nums, target), exp) in enumerate(cases, 1):
        actual = binary_search_basic(nums[:], target)
        results.append({"id": idx, "input": f"nums={nums}, target={target}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "low=0, high=4", value: "mid=2 -> nums[2]=8 < 12", type: "halve", address: "step 1" },
      { label: "low=3, high=4", value: "mid=3 -> nums[3]=12 == 12 ✓", type: "hit", address: "step 2" },
    ],
    hints: [
      "Initialize `low, high = 0, len(nums) - 1` and loop `while low <= high:`.",
      "Compute `mid = (low + high) // 2`. Return `mid` if `nums[mid] == target`, else update `low = mid + 1` or `high = mid - 1`.",
    ],
  },
  {
    id: "exp-alg-36",
    title: "Basic Recursion: Base Case & Smaller Step",
    track: "algorithms",
    category: "RECURSION",
    difficulty: "Medium",
    tree_row: 8,
    lesson_order: 8,
    is_free: false,
    description:
      "Solve a problem by having a function call itself on a smaller input until a base case stops it.",
    content:
      "**Recursion** solves a big problem by breaking off one tiny piece and asking the *same* function to solve the smaller leftover piece. Every recursive function needs exactly two parts:\n\n```python\n# Sibling recipe: compute factorial n! = n * (n-1) * ... * 1\ndef factorial(n):\n    if n <= 1:                 # 1. Base case (stops the calls!)\n        return 1\n    return n * factorial(n - 1) # 2. Recursive step (smaller input)\n```\n\nLine-by-line walkthrough:\n- **Base case (`if n <= 1: return 1`):** Without a stopping rule, recursion runs forever.\n- **Recursive step (`factorial(n - 1)`):** Shrinks `n` by `1` each call until it reaches the base case, then multiplies answers back up.",
    assignment:
      "Complete `sum_recursive(n)`: return the sum `1 + 2 + ... + n` using recursion (if `n <= 0`, return `0`; otherwise return `n + sum_recursive(n - 1)`).",
    constraints: [
      "Handle the base case `if n <= 0: return 0` first",
      "Call `sum_recursive(n - 1)` for the recursive step",
      "Return `n + sum_recursive(n - 1)`",
    ],
    examples: [
      {
        input: "n = 4",
        output: "10",
        explanation: "4 + sum_recursive(3) -> 4 + 3 + 2 + 1 + 0 = 10.",
      },
      {
        input: "n = 0",
        output: "0",
        explanation: "Hits the base case immediately and returns 0.",
      },
    ],
    complexities: { time: "O(n)", space: "O(n)" },
    initial_code: `def sum_recursive(n):
    pass`,
    expected_output: "10",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [(4, 10), (1, 1), (0, 0), (6, 21)]
    for idx, (n, exp) in enumerate(cases, 1):
        actual = sum_recursive(n)
        results.append({"id": idx, "input": f"n={n}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "sum_recursive(3)", value: "3 + sum_recursive(2)", type: "call", address: "depth 1" },
      { label: "sum_recursive(2)", value: "2 + sum_recursive(1)", type: "call", address: "depth 2" },
      { label: "sum_recursive(0)", value: "base case -> 0 -> unwinds to 6 ✓", type: "base", address: "depth 4" },
    ],
    hints: [
      "Start with the stopping base case: `if n <= 0: return 0`.",
      "Otherwise return `n + sum_recursive(n - 1)`.",
    ],
  },
];

export const ALGORITHMS_BEGINNER_ENRICHMENTS: EnrichedLessonData[] = [
  {
    matchTrack: "algorithms",
    matchOrder: 1,
    matchKeywords: ["algorithm", "recipe", "step-by-step"],
    realWorldUse:
      "Checkout totals, ride-share fare rules, and shipping calculators all turn plain-English business rules into step-by-step algorithms.",
    analogyTitle: "An Algorithm Is Just a Cooking Recipe",
    analogyText:
      "Every algorithm takes ingredients (**input**), follows unambiguous numbered steps in order, and serves a predictable dish (**output**).",
    cheatSheet: `def apply_cap(values):
    if not values:
        return 0
    total = 0
    for v in values:
        total += v
    return total if total <= 50 else 50`,
    commonPitfall: {
      title: "Forgetting the empty-cart edge case",
      wrongCode: "subtotal = sum(prices)\nreturn subtotal + 5  # Charges $5 shipping on an empty cart!",
      rightCode: "if not prices:\n    return 0",
      explanation:
        "Always check empty input `[]` first so a $0 empty order does not get charged a shipping fee.",
    },
    solutionCode: `def checkout_total(prices):
    if not prices:
        return 0
    subtotal = 0
    for price in prices:
        subtotal += price
    if subtotal >= 30:
        return subtotal
    return subtotal + 5`,
    proInsights: {
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Handling edge cases like `[]` at the very top of a function keeps the main recipe flat and readable.",
    },
    quiz: {
      question: "What makes a list of instructions a valid algorithm?",
      options: [
        "It uses advanced math symbols",
        "It follows clear, finite steps that turn an input into a predictable output",
        "It must contain nested loops",
      ],
      correctIndex: 1,
      explanation:
        "An algorithm is simply a finite, unambiguous sequence of steps that solves a problem reliably.",
    },
  },
  {
    matchTrack: "algorithms",
    matchOrder: 2,
    matchKeywords: ["highest", "max", "min", "scan"],
    realWorldUse:
      "Finding the highest score on a leaderboard, lowest flight price, or hottest temperature of the week.",
    analogyTitle: "King of the Hill Scanning",
    analogyText:
      "Crown the very first number `scores[0]` as champion. As each challenger walks past, if they beat the champion, hand them the crown!",
    cheatSheet: `def find_min(nums):
    best = nums[0]
    for n in nums:
        if n < best:
            best = n
    return best`,
    commonPitfall: {
      title: "Initializing highest = 0 when numbers can be negative",
      wrongCode: "highest = 0   # Returns 0 for [-10, -3, -25] instead of -3!",
      rightCode: "highest = scores[0]  # Always starts with a real item from the list",
      explanation:
        "Starting `highest` at `scores[0]` guarantees your answer is always an actual number from the list.",
    },
    solutionCode: `def find_highest(scores):
    highest = scores[0]
    for score in scores:
        if score > highest:
            highest = score
    return highest`,
    proInsights: {
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Scanning once with a single tracking variable finds the max in linear time and constant memory.",
    },
    quiz: {
      question: "Why should `highest` start at `scores[0]` instead of `0`?",
      options: [
        "Python forbids setting variables to `0`",
        "If every score is negative (like `[-10, -3]`), starting at `0` returns the wrong answer `0`",
        "Starting at `scores[0]` skips the `for` loop",
      ],
      correctIndex: 1,
      explanation:
        "Initializing with the first real element handles positive, zero, and negative inputs accurately.",
    },
  },
  {
    matchTrack: "algorithms",
    matchOrder: 3,
    matchKeywords: ["linear search", "target", "index"],
    realWorldUse:
      "Searching a short unsorted playlist, finding the first failing log entry, or scanning a shopping list.",
    analogyTitle: "Checking Books Left to Right on an Unsorted Shelf",
    analogyText:
      "Without alphabetical order, you start at slot `0` and inspect one slot at a time—stopping immediately the second you spot your target.",
    cheatSheet: `def find_pos(words, wanted):
    for i in range(len(words)):
        if words[i] == wanted:
            return i
    return -1`,
    commonPitfall: {
      title: "Putting `return -1` inside the `for` loop",
      wrongCode: "for i in range(len(items)):\n    if items[i] == target: return i\n    else: return -1  # Quits after checking ONLY index 0!",
      rightCode: "for i in range(len(items)):\n    if items[i] == target: return i\nreturn -1",
      explanation:
        "Only return `-1` *after* the entire loop finishes without finding a match.",
    },
    solutionCode: `def linear_search(items, target):
    for i in range(len(items)):
        if items[i] == target:
            return i
    return -1`,
    proInsights: {
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Linear search works on *any* list (even unsorted) with zero setup cost, taking at most `n` checks.",
    },
    quiz: {
      question: "In the worst case (item not in list), how many items does Linear Search check in a list of 100 items?",
      options: ["1", "7", "100"],
      correctIndex: 2,
      explanation:
        "To prove an item is missing from an unsorted list, Linear Search must check all 100 elements.",
    },
  },
  {
    matchTrack: "algorithms",
    matchOrder: 4,
    matchKeywords: ["bubble", "sort", "swap"],
    realWorldUse:
      "Understanding adjacent swaps builds the mental model behind sorting leaderboards, prices, and schedules.",
    analogyTitle: "Heavy Bubbles Floating to the End",
    analogyText:
      "Every sweep compares neighbors and swaps them whenever the left one is larger—pushing the largest unsorted number all the way to the right.",
    cheatSheet: `def sort_pair_sweeps(values):
    out = values[:]
    n = len(out)
    for _ in range(n):
        for i in range(n - 1):
            if out[i] > out[i + 1]:
                out[i], out[i + 1] = out[i + 1], out[i]
    return out`,
    commonPitfall: {
      title: "Looping `range(n)` instead of `range(n - 1)` when reading `arr[i + 1]`",
      wrongCode: "for i in range(n):\n    if arr[i] > arr[i + 1]:  # IndexError on the last element!",
      rightCode: "for i in range(n - 1):\n    if arr[i] > arr[i + 1]:",
      explanation:
        "Stopping at `n - 1` guarantees `i + 1` never steps past the end of the list.",
    },
    solutionCode: `def bubble_sort(nums):
    arr = nums[:]
    n = len(arr)
    for _ in range(n):
        for i in range(n - 1):
            if arr[i] > arr[i + 1]:
                arr[i], arr[i + 1] = arr[i + 1], arr[i]
    return arr`,
    proInsights: {
      timeComplexity: "O(n²)",
      spaceComplexity: "O(n) for copy (O(1) in-place)",
      tradeoff:
        "Bubble sort is easy to visualize and teach, though real production code uses Python's `O(n log n)` Timsort (`sorted()`).",
    },
    quiz: {
      question: "After 1 full left-to-right bubble pass on `[5, 1, 4, 2]`, which number is guaranteed to be at the very end?",
      options: ["1", "4", "5"],
      correctIndex: 2,
      explanation:
        "The largest value (`5`) swaps past every smaller neighbor and settles into the last slot after pass 1.",
    },
  },
  {
    matchTrack: "algorithms",
    matchOrder: 5,
    matchKeywords: ["nested", "pair", "loops"],
    realWorldUse:
      "Checking collisions between every pair of game objects, comparing teammates, or matching duplicate transactions.",
    analogyTitle: "Everyone Shakes Hands Once",
    analogyText:
      "Person `i` shakes hands only with people standing *after* them (`j = i + 1`). That avoids shaking your own hand and avoids counting the same handshake twice!",
    cheatSheet: `def count_sum_ten(arr):
    found = 0
    for i in range(len(arr)):
        for j in range(i + 1, len(arr)):
            if arr[i] + arr[j] == 10:
                found += 1
    return found`,
    commonPitfall: {
      title: "Starting the inner loop at `0` instead of `i + 1`",
      wrongCode: "for j in range(len(nums)):  # Pairs item with itself & counts (i,j) and (j,i) twice!",
      rightCode: "for j in range(i + 1, len(nums)):",
      explanation:
        "Starting `j` at `i + 1` enforces `i < j`, visiting each unique pair exactly once.",
    },
    solutionCode: `def count_equal_pairs(nums):
    count = 0
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                count += 1
    return count`,
    proInsights: {
      timeComplexity: "O(n²)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Nested loops are simple and need zero extra memory, but later in Chapter III you will cut pair problems down to O(n) with a hash map!",
    },
    quiz: {
      question: "Why does the inner loop start at `i + 1` when checking unique pairs `(i, j)`?",
      options: [
        "To skip index 0 completely",
        "To avoid pairing an item with itself and avoid double-counting `(j, i)`",
        "Because Python forbids two loops starting at `0`",
      ],
      correctIndex: 1,
      explanation:
        "Starting at `i + 1` guarantees `i < j` so every pair is inspected once and no element pairs with itself.",
    },
  },
  {
    matchTrack: "algorithms",
    matchOrder: 6,
    matchKeywords: ["big-o", "speed", "steps", "growth"],
    realWorldUse:
      "Predicting whether a feature that runs smoothly for 50 test users will freeze when 50,000 real users sign up.",
    analogyTitle: "1 Card vs. Flipping the Deck vs. Comparing Every Pair",
    analogyText:
      "- **O(1):** Peek at the top card (`1` step).\n- **O(n):** Flip through all `n` cards once (`n` steps).\n- **O(n²):** Compare every card against every other card (`n × n` steps).",
    cheatSheet: `def describe_cost(n, mode):
    if mode == "constant":
        return 1
    if mode == "linear":
        return n
    return n * n`,
    commonPitfall: {
      title: "Assuming small-input speed predicts large-input speed",
      wrongCode: "# Works on n=10 (100 steps), freezes on n=100,000 (10 billion steps!)",
      rightCode: "# Check growth rate: O(1) < O(log n) < O(n) < O(n^2)",
      explanation:
        "Big-O measures how fast work grows as `n` gets huge—not how fast it runs for 5 items.",
    },
    solutionCode: `def estimate_steps(n, strategy):
    if strategy == "constant":
        return 1
    elif strategy == "linear":
        return n
    return n * n`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Spotting O(n²) vs. O(n) growth early prevents production slowdowns before they ever ship.",
    },
    quiz: {
      question: "If `n` grows from `10` to `100` (10× bigger), how much more work does an `O(n²)` nested loop do?",
      options: ["10× more work", "20× more work", "100× more work"],
      correctIndex: 2,
      explanation:
        "`10² = 100` vs. `100² = 10,000` — multiplying input size by 10 makes quadratic work 100× larger!",
    },
  },
  {
    matchTrack: "algorithms",
    matchOrder: 7,
    matchKeywords: ["binary search", "halving", "sorted"],
    realWorldUse:
      "Searching sorted database indexes, git bisect bug hunting, and finding timestamps in huge sorted log files.",
    analogyTitle: "Guessing a Number 1–100 by Cutting in Half",
    analogyText:
      "Guess `50`. Too low? Throw away `1–50` in one move! Even a million sorted items takes at most **20** guesses.",
    cheatSheet: `def find_in_sorted(arr, val):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == val:
            return mid
        elif arr[mid] < val:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
    commonPitfall: {
      title: "Using `low < high` or setting `low = mid` (infinite loop!)",
      wrongCode: "while low < high:\n    low = mid  # Misses 1-item lists & loops forever!",
      rightCode: "while low <= high:\n    low = mid + 1",
      explanation:
        "Always loop `while low <= high:` and move past `mid` (`mid + 1` or `mid - 1`) so the range strictly shrinks.",
    },
    solutionCode: `def binary_search_basic(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
    proInsights: {
      timeComplexity: "O(log n)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Binary search requires sorted input, paying off with logarithmic speed (`log₂(1,000,000) ≈ 20` checks).",
    },
    quiz: {
      question: "What requirement MUST be true before Binary Search works on a list?",
      options: [
        "The list must have an even length",
        "The list must be sorted",
        "All numbers must be positive",
      ],
      correctIndex: 1,
      explanation:
        "Binary Search can only discard half the list safely when the elements are in sorted order.",
    },
  },
  {
    matchTrack: "algorithms",
    matchOrder: 8,
    matchKeywords: ["recursion", "base case", "recursive"],
    realWorldUse:
      "Walking nested folders on your computer, parsing JSON trees, and traversing Binary Search Trees in Chapter IX.",
    analogyTitle: "Russian Nesting Dolls",
    analogyText:
      "Each doll opens to reveal a slightly smaller doll (**recursive step**) until you reach the tiny solid doll in the center (**base case**), then you close them back up!",
    cheatSheet: `def countdown_sum(k):
    if k <= 0:
        return 0
    return k + countdown_sum(k - 1)`,
    commonPitfall: {
      title: "Forgetting the base case (RecursionError)",
      wrongCode: "def sum_down(n):\n    return n + sum_down(n - 1)  # Crashes: maximum recursion depth!",
      rightCode: "def sum_down(n):\n    if n <= 0:\n        return 0\n    return n + sum_down(n - 1)",
      explanation:
        "Without a base case that returns without calling itself, recursion dives forever until Python raises `RecursionError`.",
    },
    solutionCode: `def sum_recursive(n):
    if n <= 0:
        return 0
    return n + sum_recursive(n - 1)`,
    proInsights: {
      timeComplexity: "O(n)",
      spaceComplexity: "O(n) call stack frames",
      tradeoff:
        "Each nested call uses a stack frame; recursion shines on branching structures like folders and trees.",
    },
    quiz: {
      question: "What are the two essential parts of every recursive function?",
      options: [
        "A `while` loop and a dictionary",
        "A base case (stopping rule) and a recursive step on a smaller input",
        "A class and a constructor",
      ],
      correctIndex: 1,
      explanation:
        "The recursive step shrinks the problem toward the base case, and the base case stops the chain cleanly.",
    },
  },
];

export const ALGORITHMS_BEGINNER_PRACTICE_DRILLS: Record<number, PracticeChallenge[]> = {
  1: [
    {
      id: "alg-29-d2",
      title: "Practice 2/2: Step-by-Step Movie Ticket Cost",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `movie_total(tickets, is_matinee)`: each ticket costs `12` normally, or `8` if `is_matinee` is `True`. Return total cost (`0` if `tickets <= 0`).",
      constraints: [
        "Return `0` if `tickets <= 0`",
        "Use price `8` when `is_matinee` is `True`, else `12`",
      ],
      examples: [
        {
          input: "tickets = 3, is_matinee = True",
          output: "24",
          explanation: "Matinee price is 8 per ticket: 3 * 8 = 24.",
        },
      ],
      initial_code: `def movie_total(tickets, is_matinee):
    pass`,
      expected_output: "24",
      hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [((3, True), 24), ((2, False), 24), ((0, False), 0)]
    for idx, ((t, m), exp) in enumerate(cases, 1):
        actual = movie_total(t, m)
        results.append({"id": idx, "input": f"tickets={t}, is_matinee={m}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ["Set `unit = 8 if is_matinee else 12` and return `0` if `tickets <= 0` else `tickets * unit`."],
    },
  ],
  2: [
    {
      id: "alg-30-d2",
      title: "Practice 2/2: Count Passing Scores Manually",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `count_above(nums, threshold)`: manually scan `nums` with a counter and return how many values are strictly greater than `threshold`.",
      constraints: [
        "Start `count = 0` and increment when `num > threshold`",
        "Return `count`",
      ],
      examples: [
        {
          input: "nums = [10, 55, 70, 50], threshold = 50",
          output: "2",
          explanation: "55 and 70 are strictly greater than 50 (count = 2).",
        },
      ],
      initial_code: `def count_above(nums, threshold):
    pass`,
      expected_output: "2",
      hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [(([10, 55, 70, 50], 50), 2), (([1, 2, 3], 5), 0), (([], 0), 0)]
    for idx, ((nums, th), exp) in enumerate(cases, 1):
        actual = count_above(nums[:], th)
        results.append({"id": idx, "input": f"nums={nums}, threshold={th}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ["Start `count = 0`, loop `for n in nums:`, and do `if n > threshold: count += 1`."],
    },
  ],
  3: [
    {
      id: "alg-31-d2",
      title: "Practice 2/2: Last Occurrence Linear Search",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `last_index_of(items, target)`: scan `items` and return the **last** index where `items[i] == target`, or `-1` if not found.",
      constraints: [
        "Keep a `found_at = -1` variable and update it on every match",
        "Return `found_at` after checking every element",
      ],
      examples: [
        {
          input: "items = [4, 2, 4, 9], target = 4",
          output: "2",
          explanation: "4 appears at index 0 and index 2, so the last index is 2.",
        },
      ],
      initial_code: `def last_index_of(items, target):
    pass`,
      expected_output: "2",
      hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [(([4, 2, 4, 9], 4), 2), (([1, 2, 3], 9), -1), (([7], 7), 0)]
    for idx, ((items, t), exp) in enumerate(cases, 1):
        actual = last_index_of(items[:], t)
        results.append({"id": idx, "input": f"items={items}, target={t}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ["Initialize `found = -1`, loop through `range(len(items))`, update `found = i` on match, then return `found`."],
    },
  ],
  4: [
    {
      id: "alg-32-d2",
      title: "Practice 2/2: Count Swaps in One Pass",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `count_pass_swaps(nums)`: copy `arr = nums[:]`, run **one** left-to-right adjacent bubble pass swapping whenever `arr[i] > arr[i + 1]`, and return how many swaps occurred.",
      constraints: [
        "Run exactly one pass `for i in range(len(arr) - 1):`",
        "Increment `swaps += 1` each time you swap `arr[i]` and `arr[i + 1]`",
      ],
      examples: [
        {
          input: "nums = [4, 2, 3, 1]",
          output: "3",
          explanation: "4 swaps past 2, 3, and 1 -> 3 swaps in the first pass.",
        },
      ],
      initial_code: `def count_pass_swaps(nums):
    pass`,
      expected_output: "3",
      hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [([4, 2, 3, 1], 3), ([1, 2, 3], 0), ([2, 1], 1)]
    for idx, (nums, exp) in enumerate(cases, 1):
        actual = count_pass_swaps(nums[:])
        results.append({"id": idx, "input": f"nums={nums}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ["Copy `arr = nums[:]`, set `swaps = 0`, and increment `swaps += 1` inside `if arr[i] > arr[i + 1]:`."],
    },
  ],
  5: [
    {
      id: "alg-33-d2",
      title: "Practice 2/2: Does Any Pair Add to Target?",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `has_pair_sum(nums, target)`: using nested loops (`i < j`), return `True` if any two elements sum to `target`, else `False`.",
      constraints: [
        "Check `i < j` so an element is never paired with itself",
        "Return `True` immediately on match, else `False`",
      ],
      examples: [
        {
          input: "nums = [3, 8, 2, 5], target = 10",
          output: "True",
          explanation: "8 + 2 == 10, so return True.",
        },
      ],
      initial_code: `def has_pair_sum(nums, target):
    pass`,
      expected_output: "True",
      hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [(([3, 8, 2, 5], 10), True), (([5, 1], 10), False), (([], 4), False)]
    for idx, ((nums, t), exp) in enumerate(cases, 1):
        actual = has_pair_sum(nums[:], t)
        results.append({"id": idx, "input": f"nums={nums}, target={t}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ["Loop `for i in range(len(nums)):` and `for j in range(i + 1, len(nums)):`, returning `True` if `nums[i] + nums[j] == target`."],
    },
  ],
  6: [
    {
      id: "alg-34-d2",
      title: "Practice 2/2: Pick the Faster Strategy",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Complete `pick_faster(n)`: compare a linear scan (`n` steps) vs. a fixed setup + constant lookup (`20` steps). Return `"constant"` if `20 < n`, otherwise `"linear"`.',
      constraints: [
        'Return `"constant"` when `n > 20`',
        'Return `"linear"` when `n <= 20`',
      ],
      examples: [
        {
          input: "n = 100",
          output: "constant",
          explanation: "20 steps beats 100 steps, so 'constant' wins.",
        },
      ],
      initial_code: `def pick_faster(n):
    pass`,
      expected_output: "constant",
      hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [(100, "constant"), (20, "linear"), (5, "linear")]
    for idx, (n, exp) in enumerate(cases, 1):
        actual = pick_faster(n)
        results.append({"id": idx, "input": f"n={n}", "expected": repr(exp), "actual": repr(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ['Return `"constant"` if `n > 20` else `"linear"`.'],
    },
  ],
  7: [
    {
      id: "alg-35-d2",
      title: "Practice 2/2: Count Binary Search Guesses",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `count_binary_guesses(nums, target)`: run binary search on sorted `nums` and return how many `mid` checks it took (either until found or until the range empties).",
      constraints: [
        "Increment `guesses += 1` each time you compute `mid = (low + high) // 2`",
        "Return `guesses` when `nums[mid] == target` or after the loop exits",
      ],
      examples: [
        {
          input: "nums = [1, 3, 5, 7, 9], target = 5",
          output: "1",
          explanation: "First mid=2 is 5, so only 1 guess is needed.",
        },
      ],
      initial_code: `def count_binary_guesses(nums, target):
    pass`,
      expected_output: "1",
      hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [(([1, 3, 5, 7, 9], 5), 1), (([1, 3, 5, 7, 9], 9), 2), (([], 5), 0)]
    for idx, ((nums, t), exp) in enumerate(cases, 1):
        actual = count_binary_guesses(nums[:], t)
        results.append({"id": idx, "input": f"nums={nums}, target={t}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ["Increment `guesses += 1` at the start of `while low <= high:` and return `guesses` on match or at the end."],
    },
  ],
  8: [
    {
      id: "alg-36-d2",
      title: "Practice 2/2: Recursive Countdown List",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `countdown_list(n)`: using recursion, return `[n, n-1, ..., 1]` (or `[]` when `n <= 0`).",
      constraints: [
        "Base case: `if n <= 0: return []`",
        "Recursive step: `return [n] + countdown_list(n - 1)`",
      ],
      examples: [
        {
          input: "n = 3",
          output: "[3, 2, 1]",
          explanation: "[3] + [2] + [1] + [] produces [3, 2, 1].",
        },
      ],
      initial_code: `def countdown_list(n):
    pass`,
      expected_output: "[3, 2, 1]",
      hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [(3, [3, 2, 1]), (1, [1]), (0, [])]
    for idx, (n, exp) in enumerate(cases, 1):
        actual = countdown_list(n)
        results.append({"id": idx, "input": f"n={n}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ["Write `if n <= 0: return []` then `return [n] + countdown_list(n - 1)`."],
    },
  ],
};
