export interface TokenGlossaryEntry {
  id: string;
  label: string;
  category: string;
  plainEnglish: string;
  example: string;
  watchOut: string;
  aliases: readonly string[];
  codePattern: RegExp;
}

export const TOKEN_GLOSSARY: readonly TokenGlossaryEntry[] = [
  // ── BACKEND SECURITY & STDLIB ──
  {
    id: "hmac_compare_digest",
    label: "hmac.compare_digest()",
    category: "SECURITY",
    plainEnglish:
      "Compares two secret strings or hashes in constant time so attackers cannot measure how many characters matched.",
    example: 'hmac.compare_digest(computed_sig, header_sig)  # True or False',
    watchOut:
      "Never use plain `==` for passwords, JWT signatures, or CSRF tokens — it leaks timing clues.",
    aliases: ["hmac.compare_digest()", "hmac.compare_digest", "compare_digest"],
    codePattern: /\b(?:hmac\.)?compare_digest\b/,
  },
  {
    id: "pbkdf2_hmac",
    label: "hashlib.pbkdf2_hmac()",
    category: "SECURITY",
    plainEnglish:
      "Slowly stretches a password + unique salt thousands of times into a strong key so brute-force GPU guessing is impractical.",
    example: 'hashlib.pbkdf2_hmac("sha256", b"pw", b"salt", 10000).hex()',
    watchOut:
      "Pass bytes (`str.encode('utf-8')`), not plain strings, and give every user a unique random salt.",
    aliases: ["hashlib.pbkdf2_hmac()", "pbkdf2_hmac"],
    codePattern: /\bpbkdf2_hmac\b/,
  },
  {
    id: "hashlib_sha256",
    label: "hashlib.sha256()",
    category: "CRYPTO",
    plainEnglish:
      "Computes a fixed 64-character SHA-256 fingerprint of bytes — ideal for ETags, checksums, and HMAC signatures.",
    example: 'hashlib.sha256(b"hello").hexdigest()[:16]',
    watchOut:
      "Plain SHA-256 is too fast for passwords; use salted PBKDF2/Argon2 for user passwords.",
    aliases: ["hashlib.sha256()", "sha256"],
    codePattern: /\b(?:hashlib\.)?sha256\b/,
  },
  {
    id: "urlsafe_b64",
    label: "base64.urlsafe_b64decode()",
    category: "ENCODING",
    plainEnglish:
      "Encodes or decodes URL-safe Base64 (using `-` and `_` instead of `+` and `/`), which is how JWT segments are packed.",
    example: 'base64.urlsafe_b64decode((seg + "=" * (-len(seg) % 4)).encode())',
    watchOut:
      "JWT strips trailing `=` padding, so re-add `'=' * (-len(s) % 4)` before decoding.",
    aliases: [
      "base64.urlsafe_b64decode()",
      "base64.urlsafe_b64encode()",
      "urlsafe_b64decode",
      "urlsafe_b64encode",
    ],
    codePattern: /\burlsafe_b64(?:en|de)code\b/,
  },
  {
    id: "html_escape",
    label: "html.escape()",
    category: "SECURITY",
    plainEnglish:
      "Turns dangerous HTML characters (`<`, `>`, `&`, `\"`, `'`) into safe text entities so user input cannot run `<script>` tags.",
    example: 'html.escape("<b>Hi</b>", quote=True)  # "&lt;b&gt;Hi&lt;/b&gt;"',
    watchOut:
      "HTML escaping alone does NOT block `javascript:alert(1)` inside `<a href>` — validate the URL scheme too!",
    aliases: ["html.escape()", "html.escape"],
    codePattern: /\bhtml\.escape\b/,
  },
  {
    id: "posixpath_normpath",
    label: "posixpath.normpath()",
    category: "SECURITY",
    plainEnglish:
      "Collapses `..` and extra slashes in a POSIX path into its true canonical location so you can check folder containment safely.",
    example: 'posixpath.normpath("/uploads/../../etc/passwd")  # "/etc/passwd"',
    watchOut:
      "Always check `full.startswith(base + '/')` with the trailing slash to block `/uploads_evil` sibling bypasses.",
    aliases: ["posixpath.normpath()", "posixpath.normpath", "normpath"],
    codePattern: /\b(?:posixpath\.)?normpath\b/,
  },
  {
    id: "urlparse",
    label: "urlparse()",
    category: "WEB / API",
    plainEnglish:
      "Splits a URL string into structured pieces (`.scheme`, `.hostname`, `.port`, `.path`, `.query`) without fragile string splitting.",
    example: 'urlparse("https://api.devy.app/v1").hostname  # "api.devy.app"',
    watchOut:
      "Check `.scheme == 'https'` explicitly so `file://` or `http://` URLs cannot sneak past.",
    aliases: ["urlparse()", "urlparse"],
    codePattern: /\burlparse\b/,
  },
  {
    id: "ipaddress",
    label: "ipaddress.ip_address()",
    category: "SECURITY",
    plainEnglish:
      "Parses an IPv4/IPv6 string so you can check `.is_global`, `.is_private`, `.is_loopback`, or `.is_link_local` cleanly.",
    example: 'ipaddress.ip_address("169.254.169.254").is_global  # False',
    watchOut:
      "Wrap in `try / except ValueError` because domain names like `'hooks.slack.com'` aren't IP literals.",
    aliases: ["ipaddress.ip_address()", "ip_address"],
    codePattern: /\b(?:ipaddress\.)?ip_address\b/,
  },

  // ── ALGORITHMS & DATA STRUCTURES ──
  {
    id: "deque",
    label: "deque()",
    category: "DATA STRUCTURE",
    plainEnglish:
      "A double-ended queue where popping from the front (`popleft()`) takes O(1) instant time — essential for Graph BFS.",
    example: 'q = deque(["A"]); node = q.popleft()',
    watchOut:
      "Using `list.pop(0)` instead of `deque.popleft()` is O(n) and slows down big graphs!",
    aliases: ["deque()", "deque", "popleft"],
    codePattern: /\bdeque\b/,
  },
  {
    id: "heapq",
    label: "heapq.heappush()",
    category: "DATA STRUCTURE",
    plainEnglish:
      "Maintains a min-heap priority queue in a Python list so pushing and popping the smallest element takes O(log n) time.",
    example: "heapq.heappush(h, 5); smallest = heapq.heappop(h)",
    watchOut:
      "Python's `heapq` is always a MIN-heap — push `-value` when you want max-heap behavior.",
    aliases: ["heapq.heappush()", "heapq.heappop()", "heapq"],
    codePattern: /\bheapq\b/,
  },
  {
    id: "ordered_dict",
    label: "OrderedDict()",
    category: "DATA STRUCTURE",
    plainEnglish:
      "A dictionary with O(1) `move_to_end(key)` and `popitem(last=False)` — the classic engine behind an LRU Cache.",
    example: "cache.move_to_end(k); cache.popitem(last=False)",
    watchOut:
      "Remember to call `move_to_end(key)` on BOTH `get()` hits and `put()` updates.",
    aliases: ["OrderedDict()", "OrderedDict", "move_to_end"],
    codePattern: /\bOrderedDict\b/,
  },

  // ── CORE PYTHON IDIOMS ──
  {
    id: "isinstance",
    label: "isinstance()",
    category: "PYTHON",
    plainEnglish:
      "Safely checks whether a value has a specific type (like `str`, `int`, or `dict`) before calling methods on it.",
    example: 'isinstance("hi", str)  # True',
    watchOut:
      "In Python `isinstance(True, int)` is `True`! Reject booleans explicitly with `not isinstance(x, bool)`.",
    aliases: ["isinstance()", "isinstance"],
    codePattern: /\bisinstance\s*\(/,
  },
  {
    id: "dict_get",
    label: ".get()",
    category: "PYTHON",
    plainEnglish:
      "Looks up a dictionary key and returns a safe default value if the key is missing instead of crashing with `KeyError`.",
    example: 'counts.get("apple", 0) + 1',
    watchOut:
      "If you omit the second argument, `.get(k)` returns `None` when the key isn't found.",
    aliases: [".get()", "get()"],
    codePattern: /\.get\s*\(/,
  },
  {
    id: "str_lower",
    label: ".lower()",
    category: "STRING",
    plainEnglish:
      "Returns a lowercase copy of a string so comparisons work regardless of capitalization (`'Admin'` == `'admin'`).",
    example: '"Bearer".lower()  # "bearer"',
    watchOut:
      "Strings are immutable — `.lower()` returns a new string and does not change the original variable.",
    aliases: [".lower()", "lower()"],
    codePattern: /\.lower\s*\(/,
  },
  {
    id: "str_strip",
    label: ".strip()",
    category: "STRING",
    plainEnglish:
      "Trims leading and trailing spaces (or specific characters like `'/'`) from both ends of a string.",
    example: '"/users/42/".strip("/")  # "users/42"',
    watchOut:
      "`.strip()` only removes characters at the very start and end — never in the middle.",
    aliases: [".strip()", "strip()"],
    codePattern: /\.strip\s*\(/,
  },
  {
    id: "str_split",
    label: ".split()",
    category: "STRING",
    plainEnglish:
      "Breaks a string into a list of pieces using a separator (or whitespace when called with no arguments).",
    example: '"a/b/c".split("/")  # ["a", "b", "c"]',
    watchOut:
      "Use `.split(':', 1)` with a max-split limit when values themselves might contain the separator!",
    aliases: [".split()", "split()"],
    codePattern: /\.split\s*\(/,
  },
  {
    id: "str_startswith",
    label: ".startswith()",
    category: "STRING",
    plainEnglish:
      "Checks whether a string begins with a given prefix (or any prefix in a tuple like `('http://', 'https://')`).",
    example: 'url.startswith(("https://", "http://"))',
    watchOut:
      "Pass a **tuple** (not a list) when checking multiple prefixes at once.",
    aliases: [".startswith()", "startswith()"],
    codePattern: /\.startswith\s*\(/,
  },
  {
    id: "set_builtin",
    label: "set()",
    category: "DATA STRUCTURE",
    plainEnglish:
      "Stores unique items with instant O(1) `x in seen` membership checks — great for deduplication and allowlists.",
    example: "unique = set([1, 2, 2, 3])  # {1, 2, 3}",
    watchOut:
      "Use `set()` for an empty set — `{}` creates an empty dictionary, not a set!",
    aliases: ["set()", "set"],
    codePattern: /\bset\s*\(/,
  },
  {
    id: "sorted_builtin",
    label: "sorted()",
    category: "PYTHON",
    plainEnglish:
      "Returns a brand-new sorted list (ascending by default) without mutating your original list, with optional `key=` and `reverse=True`.",
    example: "sorted(items, key=lambda x: (-x['score'], x['name']))",
    watchOut:
      "Unlike `items.sort()` (which returns `None`), `sorted(items)` returns the new sorted list.",
    aliases: ["sorted()", "sorted"],
    codePattern: /\bsorted\s*\(/,
  },
  {
    id: "enumerate_builtin",
    label: "enumerate()",
    category: "PYTHON",
    plainEnglish:
      "Loops through a list giving you BOTH the index (`0, 1, 2...`) and the item at the same time.",
    example: "for idx, val in enumerate(nums):",
    watchOut:
      "Index comes FIRST (`idx, val`), not `(val, idx)`!",
    aliases: ["enumerate()", "enumerate"],
    codePattern: /\benumerate\s*\(/,
  },
  {
    id: "len_builtin",
    label: "len()",
    category: "PYTHON",
    plainEnglish:
      "Returns the number of items in a list, string, dict, or set in O(1) instant time.",
    example: "len([10, 20, 30])  # 3",
    watchOut:
      "Last valid index of a non-empty list is `len(items) - 1`, never `len(items)`.",
    aliases: ["len()", "len"],
    codePattern: /\blen\s*\(/,
  },
  {
    id: "sum_builtin",
    label: "sum()",
    category: "PYTHON",
    plainEnglish:
      "Adds up all numbers in a list or generator expression cleanly in one line (`0` for an empty list).",
    example: "sum(x for x in scores if x > 0)",
    watchOut:
      "`sum()` is for numbers — use `''.join(words)` to combine strings instead.",
    aliases: ["sum()", "sum"],
    codePattern: /\bsum\s*\(/,
  },
  {
    id: "min_max_builtin",
    label: "max()",
    category: "PYTHON",
    plainEnglish:
      "Finds the largest (`max`) or smallest (`min`) value — combine `max(lo, min(hi, n))` to clamp numbers inside a safe range.",
    example: "limit = max(1, min(100, raw_limit))",
    watchOut:
      "Calling `max([])` on an empty list raises `ValueError` unless you pass `default=0`.",
    aliases: ["max()", "min()", "max", "min"],
    codePattern: /\b(?:max|min)\s*\(/,
  },
  {
    id: "lambda_expr",
    label: "lambda",
    category: "PYTHON",
    plainEnglish:
      "Creates a tiny one-line anonymous function on the spot — commonly used as a `key=` for `sorted()` or middleware callbacks.",
    example: "sorted(users, key=lambda u: u['age'])",
    watchOut:
      "Keep lambdas short and single-expression; use `def` whenever logic needs multiple lines.",
    aliases: ["lambda"],
    codePattern: /\blambda\b/,
  },
  {
    id: "try_except",
    label: "try / except",
    category: "ERROR HANDLING",
    plainEnglish:
      "Attempts risky code (like `int(user_text)` or JSON parsing) and cleanly runs a fallback if an error happens instead of crashing.",
    example: "try:\n    n = int(raw)\nexcept ValueError:\n    n = 1",
    watchOut:
      "Catch specific errors like `(TypeError, ValueError)` rather than hiding every bug silently.",
    aliases: ["try / except", "try", "except"],
    codePattern: /\btry\s*:/,
  },
  {
    id: "for_loop",
    label: "for x in",
    category: "CONTROL FLOW",
    plainEnglish:
      "Repeats an indented block once for every item inside a list, string, dict, or `range(...)`.",
    example: "for item in items:\n    total += item",
    watchOut:
      "Don't forget the trailing `:` and 4-space indentation — and keep your final `return` OUTSIDE the loop!",
    aliases: ["for x in", "for"],
    codePattern: /\bfor\s+.+\s+in\b/,
  },
  {
    id: "if_guard",
    label: "if :",
    category: "CONTROL FLOW",
    plainEnglish:
      "Runs an indented block ONLY when a condition is `True` — great for early guard checks like `if not items: return 0`.",
    example: "if score >= 90:\n    return 'A'",
    watchOut:
      "Use `==` to compare values (not `=`) and always end the `if` line with `:`.",
    aliases: ["if :", "if", "elif"],
    codePattern: /\bif\s+.+:/,
  },
  {
    id: "return_stmt",
    label: "return",
    category: "PYTHON",
    plainEnglish:
      "Sends your computed answer back to the caller and immediately exits the function.",
    example: "return total * 2",
    watchOut:
      "`print()` only displays text to the console — functions without `return` hand back `None`!",
    aliases: ["return"],
    codePattern: /\breturn\b/,
  },
  {
    id: "none_bool",
    label: "None",
    category: "PYTHON",
    plainEnglish:
      "Python's special value representing 'no value / missing / rejected' — check it with `is None` or `is not None`.",
    example: "if user is None:\n    return False",
    watchOut:
      "`None`, `True`, and `False` are capitalized in Python (lowercase `none`/`true` causes a NameError).",
    aliases: ["None", "True", "False"],
    codePattern: /\bNone\b/,
  },
  {
    id: "print_fn",
    label: "print()",
    category: "PYTHON",
    plainEnglish:
      "Displays text or variable values in the console, automatically moving to a new line after each call.",
    example: 'print("Hello, Devy!")',
    watchOut:
      "Always wrap literal text in quotes (`print(\"Hi\")`), and remember `print()` displays output while `return` hands back a value from a function.",
    aliases: ["print()", "print"],
    codePattern: /\bprint\s*\(/,
  },
  {
    id: "input_fn",
    label: "input()",
    category: "PYTHON",
    plainEnglish:
      "Reads one line of text entered by the user and always returns it as a string (`str`).",
    example: 'name = input()\nage = int(input())',
    watchOut:
      "`input()` always gives you text (`\"20\"`) — wrap it in `int(input())` before doing math!",
    aliases: ["input()", "input"],
    codePattern: /\binput\s*\(/,
  },
  {
    id: "int_cast",
    label: "int()",
    category: "PYTHON",
    plainEnglish:
      "Converts a numeric string (like `\"42\"`) or decimal into a whole integer you can add, subtract, or multiply.",
    example: 'age = int("20") + 1  # 21',
    watchOut:
      "Passing non-numeric text like `int(\"abc\")` raises `ValueError` unless guarded with `try / except`.",
    aliases: ["int()", "int"],
    codePattern: /\bint\s*\(/,
  },
  {
    id: "str_cast",
    label: "str()",
    category: "PYTHON",
    plainEnglish:
      "Converts a number or boolean into text so you can glue it onto another string with `+`.",
    example: '"Score: " + str(100)  # "Score: 100"',
    watchOut:
      "Joining a string and an integer directly (`\"Score: \" + 100`) raises `TypeError` without `str()`.",
    aliases: ["str()", "str"],
    codePattern: /\bstr\s*\(/,
  },
  {
    id: "while_loop",
    label: "while :",
    category: "CONTROL FLOW",
    plainEnglish:
      "Repeats an indented block for as long as its condition remains `True`.",
    example: "while count > 0:\n    print(count)\n    count -= 1",
    watchOut:
      "Always update the loop variable inside the body so the condition eventually becomes `False`!",
    aliases: ["while :", "while"],
    codePattern: /\bwhile\s+.+:/,
  },

  // ── SQL CLAUSES & FUNCTIONS (most specialized first so 6-token cheat sheets prioritize tricky clauses) ──
  {
    id: "sql_create_index",
    label: "CREATE INDEX",
    category: "SQL TUNING",
    plainEnglish:
      "Builds a sorted B-Tree lookup index on one or more columns so queries jump straight to matching rows in O(log n).",
    example: "CREATE INDEX idx_orders_user ON orders(user_id, created_at);",
    watchOut:
      "In composite indexes, put equality (`=`) filter columns BEFORE range (`>`, `BETWEEN`) or `ORDER BY` columns!",
    aliases: ["CREATE INDEX"],
    codePattern: /\bCREATE\s+(?:UNIQUE\s+)?INDEX\b/i,
  },
  {
    id: "sql_row_number",
    label: "ROW_NUMBER() OVER ()",
    category: "SQL WINDOW",
    plainEnglish:
      "Assigns a unique 1, 2, 3 rank inside each `PARTITION BY` group ordered by `ORDER BY` without collapsing rows.",
    example: "ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC)",
    watchOut:
      "You cannot filter `ROW_NUMBER()` directly inside `WHERE` — wrap it in a `WITH` CTE first!",
    aliases: ["ROW_NUMBER() OVER ()", "ROW_NUMBER", "RANK() OVER ()", "RANK"],
    codePattern: /\b(?:ROW_NUMBER|DENSE_RANK|RANK)\s*\(\s*\)\s+OVER\b/i,
  },
  {
    id: "sql_lag",
    label: "LAG() OVER ()",
    category: "SQL WINDOW",
    plainEnglish:
      "Peeks at the previous row's value in an ordered window so you can compute day-over-day deltas without a self-join.",
    example: "revenue - LAG(revenue) OVER (ORDER BY day)",
    watchOut:
      "The very first row in each partition returns `NULL` for `LAG()` unless you pass a default like `LAG(col, 1, 0)`.",
    aliases: ["LAG() OVER ()", "LAG"],
    codePattern: /\bLAG\s*\(/i,
  },
  {
    id: "sql_with_cte",
    label: "WITH cte AS ()",
    category: "SQL",
    plainEnglish:
      "Creates a named temporary table (Common Table Expression) at the top of your query so multi-step logic reads top-to-bottom.",
    example: "WITH totals AS (SELECT ...) SELECT * FROM totals;",
    watchOut:
      "CTEs are the cleanest way to compute `ROW_NUMBER()` first and filter `WHERE rn <= 2` in the outer query.",
    aliases: ["WITH cte AS ()", "WITH"],
    codePattern: /\bWITH\s+[A-Za-z_]\w*\s+AS\s*\(/i,
  },
  {
    id: "sql_coalesce",
    label: "COALESCE()",
    category: "SQL",
    plainEnglish:
      "Returns the first non-NULL value from its arguments — perfect for turning missing `NULL` sums into `0`.",
    example: "COALESCE(SUM(o.amount), 0) AS total_spend",
    watchOut:
      "Without `COALESCE(..., 0)`, a `LEFT JOIN` user with zero orders shows `NULL` instead of `0`.",
    aliases: ["COALESCE()", "COALESCE"],
    codePattern: /\bCOALESCE\s*\(/i,
  },
  {
    id: "sql_case_when",
    label: "CASE WHEN ... END",
    category: "SQL",
    plainEnglish:
      "Works like an inline `if / elif / else` inside SQL — awesome for tier labels and conditional `SUM(CASE WHEN ...)` pivots.",
    example: "SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END)",
    watchOut:
      "Always close with `END` — and use `SUM(...)`, not `COUNT(...)`, when counting 1s and 0s!",
    aliases: ["CASE WHEN ... END", "CASE WHEN", "CASE"],
    codePattern: /\bCASE\b[\s\S]+\bWHEN\b/i,
  },
  {
    id: "sql_left_join",
    label: "LEFT JOIN",
    category: "SQL",
    plainEnglish:
      "Keeps EVERY row from the left table and attaches matching rows from the right table (filling `NULL` when there's no match).",
    example: "FROM users u LEFT JOIN orders o ON o.user_id = u.id",
    watchOut:
      "Put right-table filters inside `ON` (not `WHERE`), and count matches with `COUNT(o.id)` instead of `COUNT(*)`!",
    aliases: ["LEFT JOIN", "JOIN ... ON", "JOIN"],
    codePattern: /\b(?:LEFT\s+|INNER\s+)?JOIN\b/i,
  },
  {
    id: "sql_exists",
    label: "EXISTS ()",
    category: "SQL",
    plainEnglish:
      "Returns true as soon as the subquery finds at least one matching row — fast and never duplicates outer rows like a JOIN can.",
    example: "WHERE EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id)",
    watchOut:
      "Inside `EXISTS (...)`, `SELECT 1` is idiomatic because SQL only checks whether any row matches.",
    aliases: ["EXISTS ()", "EXISTS"],
    codePattern: /\bEXISTS\s*\(/i,
  },
  {
    id: "sql_is_null",
    label: "IS NULL",
    category: "SQL",
    plainEnglish:
      "Tests whether a column has a missing (`NULL`) value — the only reliable way to check `NULL` in SQL.",
    example: "WHERE deleted_at IS NULL",
    watchOut:
      "Never write `= NULL` or `!= NULL` — in SQL both evaluate to UNKNOWN and match zero rows!",
    aliases: ["IS NULL", "IS NOT NULL"],
    codePattern: /\bIS\s+(?:NOT\s+)?NULL\b/i,
  },
  {
    id: "sql_having",
    label: "HAVING",
    category: "SQL",
    plainEnglish:
      "Like `WHERE`, but runs AFTER `GROUP BY` so you can filter summary buckets by `COUNT(*)`, `SUM(...)`, or `AVG(...)`.",
    example: "GROUP BY dept HAVING COUNT(*) >= 3",
    watchOut:
      "Put row-level filters in `WHERE` and aggregate filters in `HAVING`.",
    aliases: ["HAVING"],
    codePattern: /\bHAVING\b/i,
  },
  {
    id: "sql_group_by",
    label: "GROUP BY",
    category: "SQL",
    plainEnglish:
      "Buckets rows that share the same column value so `COUNT()`, `SUM()`, and `AVG()` compute one summary row per group.",
    example: "SELECT team, SUM(xp) FROM players GROUP BY team;",
    watchOut:
      "Every non-aggregated column in `SELECT` should also appear in `GROUP BY`.",
    aliases: ["GROUP BY"],
    codePattern: /\bGROUP\s+BY\b/i,
  },
  {
    id: "sql_distinct",
    label: "DISTINCT",
    category: "SQL",
    plainEnglish:
      "Removes duplicate rows from your `SELECT` output so each unique value appears only once.",
    example: "SELECT DISTINCT country FROM users ORDER BY country ASC;",
    watchOut:
      "`DISTINCT` applies across ALL columns you list after it.",
    aliases: ["DISTINCT"],
    codePattern: /\bDISTINCT\b/i,
  },
  {
    id: "sql_between",
    label: "BETWEEN",
    category: "SQL",
    plainEnglish:
      "Checks whether a number or date falls inside a range, INCLUDING both endpoints (`a <= x <= b`).",
    example: "WHERE price BETWEEN 10 AND 50",
    watchOut:
      "Put the smaller bound first (`BETWEEN 10 AND 50`, never `BETWEEN 50 AND 10`).",
    aliases: ["BETWEEN"],
    codePattern: /\bBETWEEN\b/i,
  },
  {
    id: "sql_like",
    label: "LIKE ''",
    category: "SQL",
    plainEnglish:
      "Matches text patterns using `%` (any sequence of characters) and `_` (any single character).",
    example: "WHERE code LIKE 'ERR_%'",
    watchOut:
      "Prefix patterns (`'ERR%'`) can use a B-Tree index; leading wildcards (`'%ERR%'`) force a full table scan.",
    aliases: ["LIKE ''", "LIKE"],
    codePattern: /\bLIKE\b/i,
  },
  {
    id: "sql_where",
    label: "WHERE",
    category: "SQL",
    plainEnglish:
      "Filters individual rows BEFORE grouping or sorting, keeping only rows where the condition is true.",
    example: "WHERE active = 1 AND xp >= 100",
    watchOut:
      "Use single `=` for equality in SQL (not `==`), and never put `COUNT(*)`/`SUM()` inside `WHERE`.",
    aliases: ["WHERE"],
    codePattern: /\bWHERE\b/i,
  },
  {
    id: "sql_order_by",
    label: "ORDER BY",
    category: "SQL",
    plainEnglish:
      "Sorts the final rows by one or more columns using `ASC` (smallest/A–Z first) or `DESC` (largest/Z–A first).",
    example: "ORDER BY score DESC, handle ASC",
    watchOut:
      "Always include a deterministic tie-breaker column when using `LIMIT` / `OFFSET`!",
    aliases: ["ORDER BY"],
    codePattern: /\bORDER\s+BY\b/i,
  },
  {
    id: "sql_limit",
    label: "LIMIT",
    category: "SQL",
    plainEnglish:
      "Caps how many rows are returned (often paired with `OFFSET` for pagination like page 2).",
    example: "ORDER BY xp DESC LIMIT 5 OFFSET 5;",
    watchOut:
      "`LIMIT` always goes at the very end after `ORDER BY`.",
    aliases: ["LIMIT", "OFFSET"],
    codePattern: /\bLIMIT\b/i,
  },
  {
    id: "sql_select",
    label: "SELECT",
    category: "SQL",
    plainEnglish:
      "Picks the exact columns or calculations to appear in your query's output table.",
    example: "SELECT title, xp FROM quests;",
    watchOut:
      "Match the exact column order requested — extra columns fail strict result comparisons.",
    aliases: ["SELECT"],
    codePattern: /\bSELECT\b/i,
  },
  {
    id: "sql_from",
    label: "FROM",
    category: "SQL",
    plainEnglish:
      "Tells SQL which table (or CTE) to read rows from before filtering or grouping.",
    example: "SELECT name FROM players;",
    watchOut:
      "Double-check the exact table name in the Live SQLite Schema inspector.",
    aliases: ["FROM"],
    codePattern: /\bFROM\b/i,
  },
];

const NORMALIZED_ALIAS_MAP = new Map<string, TokenGlossaryEntry>();
for (const entry of TOKEN_GLOSSARY) {
  NORMALIZED_ALIAS_MAP.set(entry.label.toLowerCase(), entry);
  for (const alias of entry.aliases) {
    NORMALIZED_ALIAS_MAP.set(alias.toLowerCase(), entry);
  }
}

/**
 * Looks up a plain-English glossary card for any Word Bank chip label or code token.
 */
export function lookupTokenGlossary(
  tokenOrLabel: string | null | undefined,
): TokenGlossaryEntry | null {
  if (!tokenOrLabel) return null;
  const cleaned = tokenOrLabel.trim().toLowerCase();
  if (!cleaned) return null;
  const direct = NORMALIZED_ALIAS_MAP.get(cleaned);
  if (direct) return direct;

  // Strip trailing parens/punctuation for relaxed token lookup (e.g. `len` -> `len()`)
  const stripped = cleaned.replace(/[():\s]+$/g, "");
  return (
    NORMALIZED_ALIAS_MAP.get(stripped) ||
    NORMALIZED_ALIAS_MAP.get(`${stripped}()`) ||
    null
  );
}

/**
 * Extracts up to `maxTokens` distinct, helpful plain-English glossary entries
 * for keywords/functions actually used inside a code snippet (e.g. Cheat Sheet).
 */
export function extractGlossaryTokensFromCode(
  code: string | null | undefined,
  maxTokens: number = 6,
): TokenGlossaryEntry[] {
  if (!code || !code.trim()) return [];
  const results: TokenGlossaryEntry[] = [];
  const seen = new Set<string>();

  for (const entry of TOKEN_GLOSSARY) {
    if (results.length >= maxTokens) break;
    if (entry.codePattern.test(code) && !seen.has(entry.id)) {
      seen.add(entry.id);
      results.push(entry);
    }
  }
  return results;
}
