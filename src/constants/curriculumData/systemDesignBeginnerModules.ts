import type { Lesson, PracticeChallenge } from "../../types/lesson";
import type { EnrichedLessonData } from "./types";

/**
 * Chapters I–II (Lessons 1–8) for the `system_design` track.
 * Builds system design intuition from zero before distributed rate limiters, sharding & consensus:
 *
 *   Ch. I  (1–4): Opening a URL (Client/DNS/Server) -> Single-server limits -> Vertical vs. horizontal scaling -> DB bottlenecks
 *   Ch. II (5–8): Caching basics -> Load balancers -> Message queues -> Basic traffic limits
 */
export const SYSTEM_DESIGN_BEGINNER_LESSONS: Lesson[] = [
  // =========================================================================
  // CHAPTER I: FROM ONE URL TO BOTTLENECKS (Lessons 1–4)
  // =========================================================================
  {
    id: "exp-sys-29",
    title: "What Happens When You Open a URL (Client, DNS & Server)",
    track: "system_design",
    category: "WEB ARCHITECTURE",
    difficulty: "Easy",
    tree_row: 1,
    lesson_order: 1,
    is_free: true,
    description:
      "Trace the three steps when you type a URL: browser asks DNS for the IP address, connects to that server, and receives a page.",
    content:
      "When you type `devy.app` into a browser, computers cannot dial English words—they need an **IP address** like `93.184.216.34`. First your browser asks **DNS** (the internet's phonebook) for the IP, then it asks that **server** for the page.\n\n```python\n# Sibling example: resolve a domain via phonebook then read server banner\ndef fetch_site(host, phonebook, hosts):\n    ip = phonebook.get(host)\n    if not ip:\n        return \"DNS_ERROR\"\n    return hosts.get(ip, \"SERVER_DOWN\")\n```\n\nLine-by-line walkthrough:\n- **Step 1 (DNS Lookup):** Look up `host` in `phonebook` to find its IP address.\n- **Step 2 (Server Call):** Connect to that IP in `hosts` to retrieve the response.",
    assignment:
      'Complete `open_url(domain, dns_table, servers)`: look up `ip = dns_table.get(domain)`. If `ip` is missing, return `"DNS_NOT_FOUND"`. Otherwise return `servers.get(ip, "503_OFFLINE")`.',
    constraints: [
      "Look up `domain` in `dns_table` using `.get()`",
      'Return `"DNS_NOT_FOUND"` if the domain is not registered in DNS',
      'Return `servers.get(ip, "503_OFFLINE")` once you have the IP address',
    ],
    examples: [
      {
        input: 'domain="devy.app", dns_table={"devy.app": "10.0.0.1"}, servers={"10.0.0.1": "200 OK"}',
        output: "200 OK",
        explanation: "DNS resolves devy.app -> 10.0.0.1, then server 10.0.0.1 replies '200 OK'.",
      },
      {
        input: 'domain="unknown.io", dns_table={}, servers={}',
        output: "DNS_NOT_FOUND",
        explanation: "Domain is missing from DNS, so browser stops with DNS_NOT_FOUND.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def open_url(domain, dns_table, servers):
    pass`,
    expected_output: "200 OK",
    hidden_tests: `import json
def __run_tests__():
    results = []
    dns = {"devy.app": "10.0.0.1", "old.app": "10.0.0.9"}
    srv = {"10.0.0.1": "200 OK"}
    r1 = open_url("devy.app", dns, srv)
    results.append({"id": 1, "input": "devy.app -> DNS hit -> server hit", "expected": "200 OK", "actual": str(r1), "passed": r1 == "200 OK"})
    r2 = open_url("missing.app", dns, srv)
    results.append({"id": 2, "input": "missing.app -> DNS miss", "expected": "DNS_NOT_FOUND", "actual": str(r2), "passed": r2 == "DNS_NOT_FOUND"})
    r3 = open_url("old.app", dns, srv)
    results.append({"id": 3, "input": "old.app -> DNS hit, server offline", "expected": "503_OFFLINE", "actual": str(r3), "passed": r3 == "503_OFFLINE"})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "1. Client", value: 'Types "devy.app"', type: "browser", address: "step 1" },
      { label: "2. DNS Lookup", value: '"devy.app" -> "10.0.0.1"', type: "dns", address: "step 2" },
      { label: "3. Server Reply", value: '10.0.0.1 -> "200 OK" ✓', type: "http", address: "step 3" },
    ],
    hints: [
      "Look up `ip = dns_table.get(domain)` first.",
      'If `not ip: return "DNS_NOT_FOUND"`, otherwise `return servers.get(ip, "503_OFFLINE")`.',
    ],
  },
  {
    id: "exp-sys-30",
    title: "Single-Server Architecture & Capacity Ceiling",
    track: "system_design",
    category: "SINGLE SERVER",
    difficulty: "Easy",
    tree_row: 2,
    lesson_order: 2,
    is_free: false,
    description:
      "Understand why most apps start on one machine and how traffic utilization reveals when that server hits overload.",
    content:
      "Almost every startup launches with a **single-server architecture**: one machine runs your web code, serves pages, and stores your database. It is simple and cheap—until traffic crosses its **requests-per-second (RPS)** ceiling!\n\n```python\n# Sibling example: classify cafe barista load vs capacity\ndef kitchen_status(orders_per_min, max_per_min):\n    if orders_per_min > max_per_min:\n        return \"OVERLOADED\"\n    if orders_per_min >= max_per_min * 0.8:\n        return \"WARNING\"\n    return \"HEALTHY\"\n```\n\nLine-by-line walkthrough:\n- Below 80% load, latency stays fast (`HEALTHY`).\n- Between 80% and 100%, queues start building (`WARNING`); past 100%, requests drop (`OVERLOADED`).",
    assignment:
      'Complete `evaluate_single_server(incoming_rps, max_rps)`: return `"OVERLOADED"` if `incoming_rps > max_rps`, `"WARNING"` if `incoming_rps >= max_rps * 0.8`, and `"HEALTHY"` otherwise.',
    constraints: [
      'Check `incoming_rps > max_rps` first -> `"OVERLOADED"`',
      'Check `incoming_rps >= max_rps * 0.8` next -> `"WARNING"`',
      'Otherwise return `"HEALTHY"`',
    ],
    examples: [
      {
        input: "incoming_rps = 50, max_rps = 100",
        output: "HEALTHY",
        explanation: "50% load is well under the 80% warning threshold.",
      },
      {
        input: "incoming_rps = 120, max_rps = 100",
        output: "OVERLOADED",
        explanation: "120 exceeds max_rps (100), so the single server is overloaded.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def evaluate_single_server(incoming_rps, max_rps):
    pass`,
    expected_output: "HEALTHY",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [((50, 100), "HEALTHY"), ((80, 100), "WARNING"), ((100, 100), "WARNING"), ((120, 100), "OVERLOADED")]
    for idx, ((inc, cap), exp) in enumerate(cases, 1):
        actual = evaluate_single_server(inc, cap)
        results.append({"id": idx, "input": f"incoming={inc}, max={cap}", "expected": repr(exp), "actual": repr(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "50 / 100 RPS (50%)", value: "HEALTHY ✓", type: "good", address: "low load" },
      { label: "85 / 100 RPS (85%)", value: "WARNING !", type: "warn", address: "near cap" },
      { label: "120 / 100 RPS (120%)", value: "OVERLOADED ✕", type: "bad", address: "saturated" },
    ],
    hints: [
      'Start with `if incoming_rps > max_rps: return "OVERLOADED"`.',
      'Next check `elif incoming_rps >= max_rps * 0.8: return "WARNING"`, else `return "HEALTHY"`.',
    ],
  },
  {
    id: "exp-sys-31",
    title: "Vertical vs. Horizontal Scaling",
    track: "system_design",
    category: "SCALING BASICS",
    difficulty: "Easy",
    tree_row: 3,
    lesson_order: 3,
    is_free: false,
    description:
      "Compare buying one bigger machine (vertical scaling) against adding multiple copies of a server (horizontal scaling).",
    content:
      "When one server gets overloaded, you have two ways to grow:\n- **Vertical Scaling (Scale Up):** Buy a bigger machine with more CPU/RAM—easy, but hits a hard physical ceiling and remains a single point of failure.\n- **Horizontal Scaling (Scale Out):** Run **multiple** smaller servers side by side—scales almost infinitely and stays online if one crashes!\n\n```python\nimport math\n\n# Sibling example: how many delivery vans fit target packages?\ndef vans_needed(packages, per_van):\n    if packages <= 0:\n        return 0\n    return math.ceil(packages / per_van)\n```",
    assignment:
      "Complete `servers_needed(target_rps, rps_per_server)`: return how many servers horizontal scaling requires to handle `target_rps` (always rounding **up** to whole servers, or `0` if `target_rps <= 0`).",
    constraints: [
      "Return `0` when `target_rps <= 0`",
      "Round up using `math.ceil(target_rps / rps_per_server)` or integer ceiling `(target_rps + rps_per_server - 1) // rps_per_server`",
      "Always return an integer",
    ],
    examples: [
      {
        input: "target_rps = 250, rps_per_server = 100",
        output: "3",
        explanation: "2 servers only cover 200 RPS, so you must round up to 3 servers.",
      },
      {
        input: "target_rps = 200, rps_per_server = 100",
        output: "2",
        explanation: "200 divides evenly into exactly 2 servers.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def servers_needed(target_rps, rps_per_server):
    pass`,
    expected_output: "3",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [((250, 100), 3), ((200, 100), 2), ((1, 100), 1), ((0, 100), 0)]
    for idx, ((t, cap), exp) in enumerate(cases, 1):
        actual = servers_needed(t, cap)
        results.append({"id": idx, "input": f"target={t}, per_server={cap}", "expected": str(exp), "actual": str(actual), "passed": actual == exp and type(actual) is int})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "Scale Up (1 big box)", value: "1× huge CPU (single point of failure)", type: "vertical", address: "up" },
      { label: "Scale Out (3 boxes)", value: "3× 100 RPS = 300 RPS (fault tolerant ✓)", type: "horizontal", address: "out" },
    ],
    hints: [
      "Check `if target_rps <= 0: return 0` first.",
      "Use `(target_rps + rps_per_server - 1) // rps_per_server` (or `import math` + `math.ceil(target_rps / rps_per_server)`).",
    ],
  },
  {
    id: "exp-sys-32",
    title: "Why Databases Become Bottlenecks",
    track: "system_design",
    category: "BOTTLENECKS",
    difficulty: "Easy",
    tree_row: 4,
    lesson_order: 4,
    is_free: false,
    description:
      "See why adding 10 web servers cannot speed up an app if all 10 are waiting on one slower shared database.",
    content:
      "Horizontal scaling makes adding web servers easy—but every web server still reads and writes the **same shared database**! Your whole system can only move as fast as its **slowest layer** (its **bottleneck**).\n\n```python\n# Sibling example: highway toll throughput = min(lanes, booths)\ndef highway_throughput(road_cap, toll_cap):\n    max_flow = min(road_cap, toll_cap)\n    limiter = \"toll\" if toll_cap < road_cap else \"road\"\n    return (limiter, max_flow)\n```\n\nLine-by-line walkthrough:\n- Total web capacity is `app_servers * app_rps_each`.\n- If `db_max_rps` is smaller than total web capacity, the **database** caps the entire app!",
    assignment:
      'Complete `find_bottleneck(app_servers, app_rps_each, db_max_rps)`: compute `app_total = app_servers * app_rps_each`. Return `("database", db_max_rps)` if `db_max_rps < app_total`, `("app", app_total)` if `app_total < db_max_rps`, or `("balanced", app_total)` when equal.',
    constraints: [
      "Compute `app_total = app_servers * app_rps_each`",
      'Return `("database", db_max_rps)` when the database has lower capacity than the app tier',
      'Return `("app", app_total)` when the app tier is smaller, or `("balanced", app_total)` when tied',
    ],
    examples: [
      {
        input: "app_servers = 5, app_rps_each = 100, db_max_rps = 200",
        output: "('database', 200)",
        explanation: "5 web servers handle 500 RPS, but the DB caps out at 200 RPS -> database bottleneck.",
      },
      {
        input: "app_servers = 1, app_rps_each = 100, db_max_rps = 300",
        output: "('app', 100)",
        explanation: "The lone web server (100 RPS) hits its ceiling before the DB (300 RPS).",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def find_bottleneck(app_servers, app_rps_each, db_max_rps):
    pass`,
    expected_output: "('database', 200)",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [((5, 100, 200), ("database", 200)), ((1, 100, 300), ("app", 100)), ((3, 100, 300), ("balanced", 300))]
    for idx, ((s, r, d), exp) in enumerate(cases, 1):
        actual = find_bottleneck(s, r, d)
        results.append({"id": idx, "input": f"servers={s}, each={r}, db={d}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "5× App Servers", value: "500 RPS capacity", type: "app", address: "tier 1" },
      { label: "1× Shared DB", value: "200 RPS ceiling (BOTTLENECK!)", type: "db", address: "tier 2" },
      { label: "Effective System RPS", value: "min(500, 200) = 200 RPS", type: "result", address: "limit" },
    ],
    hints: [
      "Compute `app_total = app_servers * app_rps_each` first.",
      'Compare `if db_max_rps < app_total:`, `elif app_total < db_max_rps:`, and `else:`.',
    ],
  },

  // =========================================================================
  // CHAPTER II: CORE SCALING BUILDING BLOCKS (Lessons 5–8)
  // =========================================================================
  {
    id: "exp-sys-33",
    title: "Caching Basics: Fast Memory Before Slow Disk",
    track: "system_design",
    category: "CACHING BASICS",
    difficulty: "Easy",
    tree_row: 5,
    lesson_order: 5,
    is_free: false,
    description:
      "Serve repeated reads from a fast in-memory cache dictionary and save database answers on a miss so future reads are instant.",
    content:
      "If 10,000 users open the same homepage, asking the slow database 10,000 times wastes work! A **cache** keeps recent answers in ultra-fast RAM:\n- **Cache Hit:** Found in `cache` — return immediately without touching the database.\n- **Cache Miss:** Fetch from `db`, store in `cache[key]`, and return it so the *next* user gets a Hit!\n\n```python\n# Sibling example: cache translated greetings in memory\ndef get_greeting(memo, slow_store, lang):\n    if lang in memo:\n        return (\"HIT\", memo[lang])\n    val = slow_store.get(lang)\n    if val is not None:\n        memo[lang] = val\n    return (\"MISS\", val)\n```",
    assignment:
      'Complete `read_with_cache(cache, db, key)`: if `key` is already in `cache`, return `("HIT", cache[key])`. Otherwise read `val = db.get(key)`: if `val is not None`, store `cache[key] = val`, and return `("MISS", val)`.',
    constraints: [
      'Return `("HIT", cache[key])` without reading `db` when `key in cache`',
      "On a miss, save `cache[key] = val` when `val is not None` so the next call hits cache",
      'Return `("MISS", val)` (where `val` is `None` if absent from both)',
    ],
    examples: [
      {
        input: 'cache = {}, db = {"home": "Welcome"}, key = "home"',
        output: "('MISS', 'Welcome') then ('HIT', 'Welcome')",
        explanation: "First read fetches from db and populates cache; second read hits cache instantly.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def read_with_cache(cache, db, key):
    pass`,
    expected_output: "('HIT', 'Welcome')",
    hidden_tests: `import json
def __run_tests__():
    results = []
    cache = {}
    db = {"home": "Welcome", "about": "Devy"}
    r1 = read_with_cache(cache, db, "home")
    results.append({"id": 1, "input": "1st read 'home' -> MISS & populates cache", "expected": "('MISS', 'Welcome')", "actual": str(r1), "passed": r1 == ("MISS", "Welcome") and cache.get("home") == "Welcome"})
    r2 = read_with_cache(cache, db, "home")
    results.append({"id": 2, "input": "2nd read 'home' -> HIT from cache", "expected": "('HIT', 'Welcome')", "actual": str(r2), "passed": r2 == ("HIT", "Welcome")})
    r3 = read_with_cache(cache, db, "ghost")
    results.append({"id": 3, "input": "missing key -> ('MISS', None) without caching None", "expected": "('MISS', None)", "actual": str(r3), "passed": r3 == ("MISS", None) and "ghost" not in cache})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "hashmap",
    visual_data: [
      { label: 'Call 1: "home"', value: "Cache MISS -> reads DB -> saves cache['home']", address: "15ms" },
      { label: 'Call 2: "home"', value: "Cache HIT -> instant RAM reply ✓", address: "<1ms" },
    ],
    hints: [
      'Check `if key in cache: return ("HIT", cache[key])` first.',
      'Otherwise fetch `val = db.get(key)`, set `if val is not None: cache[key] = val`, and return `("MISS", val)`.',
    ],
  },
  {
    id: "exp-sys-34",
    title: "Load Balancers: Sharing Traffic Across Servers",
    track: "system_design",
    category: "LOAD BALANCING",
    difficulty: "Easy",
    tree_row: 6,
    lesson_order: 6,
    is_free: false,
    description:
      "Put a load balancer in front of multiple web servers so incoming requests spread evenly in turns.",
    content:
      "Once you run 3 identical web servers, how does a user know *which* server to talk to? Users connect to one **Load Balancer**, which hands out requests in turns (**Round-Robin**) using modulo `%`!\n\n```python\n# Sibling example: assign support tickets evenly across agents\ndef assign_agent(agents, ticket_num):\n    if not agents:\n        return None\n    return agents[ticket_num % len(agents)]\n```\n\nLine-by-line walkthrough:\n- With 3 servers `[\"web-1\", \"web-2\", \"web-3\"]`, modulo `% 3` cycles `0, 1, 2, 0, 1, 2...` forever.\n- Checking `if not servers:` protects against crashing when zero healthy servers exist.",
    assignment:
      "Complete `pick_server(servers, request_num)`: return `None` if `servers` is empty; otherwise return `servers[request_num % len(servers)]` to distribute requests evenly.",
    constraints: [
      "Return `None` safely when `servers` is empty `[]`",
      "Use `request_num % len(servers)` to cycle evenly across all servers",
    ],
    examples: [
      {
        input: 'servers = ["web-1", "web-2", "web-3"], request_num = 4',
        output: "web-2",
        explanation: "4 % 3 == 1, so request #4 routes to servers[1] ('web-2').",
      },
      {
        input: "servers = [], request_num = 0",
        output: "None",
        explanation: "No servers available, so safely return None.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def pick_server(servers, request_num):
    pass`,
    expected_output: "web-2",
    hidden_tests: `import json
def __run_tests__():
    results = []
    pool = ["web-1", "web-2", "web-3"]
    cases = [((pool, 0), "web-1"), ((pool, 4), "web-2"), ((pool, 5), "web-3"), (([], 2), None)]
    for idx, ((s, num), exp) in enumerate(cases, 1):
        actual = pick_server(s[:], num)
        results.append({"id": idx, "input": f"servers={s}, req={num}", "expected": repr(exp), "actual": repr(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "Req #0 (0 % 3 = 0)", value: "-> web-1", type: "route", address: "slot 0" },
      { label: "Req #1 (1 % 3 = 1)", value: "-> web-2", type: "route", address: "slot 1" },
      { label: "Req #3 (3 % 3 = 0)", value: "wraps back -> web-1 ✓", type: "route", address: "slot 0" },
    ],
    hints: [
      "Guard `if not servers: return None` first.",
      "Return `servers[request_num % len(servers)]`.",
    ],
  },
  {
    id: "exp-sys-35",
    title: "Message Queues: Work Now vs. Work Later",
    track: "system_design",
    category: "MESSAGE QUEUES",
    difficulty: "Easy",
    tree_row: 7,
    lesson_order: 7,
    is_free: false,
    description:
      "Decouple slow background work (emails, video encoding) using a FIFO queue so users get fast responses.",
    content:
      "When a user uploads a video or signs up, resizing video or sending welcome emails takes seconds. Instead of making the user stare at a spinner, your server drops a job into a **Message Queue** (First-In, First-Out) and replies instantly while background workers drain the queue!\n\n```python\n# Sibling example: coffee shop worker takes next N orders from front of line\ndef brew_batch(order_line, count):\n    done = []\n    while order_line and len(done) < count:\n        done.append(order_line.pop(0))\n    return done\n```\n\nLine-by-line walkthrough:\n- `.pop(0)` removes the **oldest** job from the front of the queue (FIFO).\n- Stopping when `order_line` empties prevents crashes when fewer than `count` jobs are waiting.",
    assignment:
      "Complete `process_next_jobs(queue, batch_size)`: pull up to `batch_size` jobs from the front of `queue` in FIFO order (mutating `queue`), and return `(processed_jobs, len(queue))`.",
    constraints: [
      "Remove jobs from the front of `queue` in FIFO order (`queue.pop(0)`)",
      "Never pull more than `batch_size` jobs or crash if `queue` has fewer jobs left",
      "Return `(processed_jobs, len(queue))`",
    ],
    examples: [
      {
        input: 'queue = ["email_1", "resize_2", "pdf_3"], batch_size = 2',
        output: "(['email_1', 'resize_2'], 1)",
        explanation: "Worker pulls the first 2 jobs in FIFO order, leaving 1 job ('pdf_3') queued.",
      },
    ],
    complexities: { time: "O(k)", space: "O(k)" },
    initial_code: `def process_next_jobs(queue, batch_size):
    pass`,
    expected_output: "(['email_1', 'resize_2'], 1)",
    hidden_tests: `import json
def __run_tests__():
    results = []
    q1 = ["email_1", "resize_2", "pdf_3"]
    r1 = process_next_jobs(q1, 2)
    results.append({"id": 1, "input": "batch_size=2 on 3 jobs", "expected": "(['email_1', 'resize_2'], 1)", "actual": str(r1), "passed": r1 == (["email_1", "resize_2"], 1) and q1 == ["pdf_3"]})
    q2 = ["only_one"]
    r2 = process_next_jobs(q2, 5)
    results.append({"id": 2, "input": "batch_size larger than queue", "expected": "(['only_one'], 0)", "actual": str(r2), "passed": r2 == (["only_one"], 0) and q2 == []})
    q3 = []
    r3 = process_next_jobs(q3, 3)
    results.append({"id": 3, "input": "empty queue", "expected": "([], 0)", "actual": str(r3), "passed": r3 == ([], 0)})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "memory",
    visual_data: [
      { label: "Queue In (Web API)", value: '["email_1", "resize_2", "pdf_3"]', type: "fifo", address: "enqueue" },
      { label: "Worker Pulls 2", value: 'processed = ["email_1", "resize_2"]', type: "worker", address: "dequeue" },
      { label: "Remaining Queue", value: '["pdf_3"] (1 left)', type: "queue", address: "backlog" },
    ],
    hints: [
      "Create `processed = []` and loop `while queue and len(processed) < batch_size:`.",
      "Inside the loop call `processed.append(queue.pop(0))`, then `return (processed, len(queue))`.",
    ],
  },
  {
    id: "exp-sys-36",
    title: "Basic Traffic Limits: Protecting Your Server",
    track: "system_design",
    category: "TRAFFIC PROTECTION",
    difficulty: "Medium",
    tree_row: 8,
    lesson_order: 8,
    is_free: false,
    description:
      "Count requests per user in a dictionary and reject excess traffic with 429 before one noisy client takes down your app.",
    content:
      "Even with caches and load balancers, one buggy script sending 10,000 requests per second can overwhelm your backend. A **Rate Limiter** counts each client's requests and replies **`429 Too Many Requests`** once they hit their quota.\n\n```python\n# Sibling example: enforce max free downloads per account\ndef allow_download(used_map, account, quota):\n    used = used_map.get(account, 0)\n    if used >= quota:\n        return (False, 429)\n    used_map[account] = used + 1\n    return (True, 200)\n```\n\nThis builds directly into the Token Bucket & Sliding Window rate limiters coming in Chapter III!",
    assignment:
      "Complete `check_simple_limit(counts, user_id, limit)`: read `used = counts.get(user_id, 0)`. If `used >= limit`, return `(False, 429)` without incrementing; otherwise increment `counts[user_id] = used + 1` and return `(True, 200)`.",
    constraints: [
      "Read current count safely with `counts.get(user_id, 0)`",
      "Block with `(False, 429)` once `used >= limit`",
      "Increment `counts[user_id] = used + 1` and return `(True, 200)` when allowed",
    ],
    examples: [
      {
        input: 'counts = {"u1": 1}, user_id = "u1", limit = 2',
        output: "(True, 200)",
        explanation: "1 < 2, so request is allowed and counts['u1'] becomes 2.",
      },
      {
        input: 'counts = {"u1": 2}, user_id = "u1", limit = 2',
        output: "(False, 429)",
        explanation: "2 >= 2, so request is throttled with 429.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def check_simple_limit(counts, user_id, limit):
    pass`,
    expected_output: "(True, 200)",
    hidden_tests: `import json
def __run_tests__():
    results = []
    counts = {}
    r1 = check_simple_limit(counts, "u1", 2)
    r2 = check_simple_limit(counts, "u1", 2)
    r3 = check_simple_limit(counts, "u1", 2)
    r4 = check_simple_limit(counts, "u2", 2)
    results.append({"id": 1, "input": "u1 req #1 (limit 2)", "expected": "(True, 200)", "actual": str(r1), "passed": r1 == (True, 200)})
    results.append({"id": 2, "input": "u1 req #2 (limit 2)", "expected": "(True, 200)", "actual": str(r2), "passed": r2 == (True, 200)})
    results.append({"id": 3, "input": "u1 req #3 blocked -> 429", "expected": "(False, 429)", "actual": str(r3), "passed": r3 == (False, 429) and counts["u1"] == 2})
    results.append({"id": 4, "input": "u2 has separate quota -> 200", "expected": "(True, 200)", "actual": str(r4), "passed": r4 == (True, 200)})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
    visual_type: "hashmap",
    visual_data: [
      { label: "u1 req #1 & #2", value: "counts['u1']: 0 -> 1 -> 2 (200 OK)", address: "allowed" },
      { label: "u1 req #3", value: "2 >= limit(2) -> 429 BLOCKED", address: "throttled" },
      { label: "u2 req #1", value: "isolated quota -> 200 OK ✓", address: "fairness" },
    ],
    hints: [
      "Read `used = counts.get(user_id, 0)` first.",
      "If `used >= limit: return (False, 429)`, else set `counts[user_id] = used + 1` and `return (True, 200)`.",
    ],
  },
];

export const SYSTEM_DESIGN_BEGINNER_ENRICHMENTS: EnrichedLessonData[] = [
  {
    matchTrack: "system_design",
    matchOrder: 1,
    matchKeywords: ["dns", "url", "client", "server"],
    realWorldUse:
      "Every single web page load, API request, and mobile app startup begins with DNS translating a domain name to an IP address.",
    analogyTitle: "DNS Is the Internet's Contacts App",
    analogyText:
      "You tap 'Mom' (the domain name) instead of memorizing a 10-digit phone number (the IP address). DNS looks up the IP so your browser can dial the exact server.",
    cheatSheet: `def resolve_and_call(host, dns, hosts):
    ip = dns.get(host)
    if not ip:
        return "DNS_NOT_FOUND"
    return hosts.get(ip, "503_OFFLINE")`,
    commonPitfall: {
      title: "Skipping the missing-DNS check and passing `None` into `servers`",
      wrongCode: 'return servers.get(dns_table.get(domain), "503_OFFLINE")  # Hides DNS_NOT_FOUND!',
      rightCode: 'ip = dns_table.get(domain)\nif not ip:\n    return "DNS_NOT_FOUND"',
      explanation:
        "Check whether DNS resolved an IP first so a missing domain clearly reports `DNS_NOT_FOUND` rather than `503_OFFLINE`.",
    },
    solutionCode: `def open_url(domain, dns_table, servers):
    ip = dns_table.get(domain)
    if not ip:
        return "DNS_NOT_FOUND"
    return servers.get(ip, "503_OFFLINE")`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Browsers and ISPs cache DNS lookups (TTL) so you don't pay a full DNS round-trip on every click.",
    },
    quiz: {
      question: "What does DNS do when you type `devy.app` into your browser?",
      options: [
        "It stores your SQL database tables",
        "It translates the human-readable domain name into the server's IP address",
        "It compresses CSS and image files",
      ],
      correctIndex: 1,
      explanation:
        "DNS (Domain Name System) maps human-friendly domain names like `devy.app` to numerical IP addresses.",
    },
  },
  {
    matchTrack: "system_design",
    matchOrder: 2,
    matchKeywords: ["single-server", "capacity", "overloaded"],
    realWorldUse:
      "Monitoring alerts fire at ~80% utilization so engineers scale *before* traffic hits 100% overload and drops users.",
    analogyTitle: "One Barista Running the Whole Coffee Shop",
    analogyText:
      "One barista easily serves 50 cups/hour (`HEALTHY`). At 80 cups/hour the line gets tense (`WARNING`). Past 100 cups/hour customers walk out (`OVERLOADED`).",
    cheatSheet: `def check_load(rps, cap):
    if rps > cap:
        return "OVERLOADED"
    if rps >= cap * 0.8:
        return "WARNING"
    return "HEALTHY"`,
    commonPitfall: {
      title: "Checking WARNING (`>= 0.8 * max_rps`) before OVERLOADED (`> max_rps`)",
      wrongCode: 'if incoming_rps >= max_rps * 0.8: return "WARNING"  # Catches 120 as WARNING!',
      rightCode: 'if incoming_rps > max_rps: return "OVERLOADED"\nelif incoming_rps >= max_rps * 0.8: return "WARNING"',
      explanation:
        "Always check the highest threshold (`> max_rps`) before the 80% warning band.",
    },
    solutionCode: `def evaluate_single_server(incoming_rps, max_rps):
    if incoming_rps > max_rps:
        return "OVERLOADED"
    elif incoming_rps >= max_rps * 0.8:
        return "WARNING"
    return "HEALTHY"`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Starting on a single server minimizes complexity early on—prematurely building microservices for 10 users slows teams down.",
    },
    quiz: {
      question: "Why do SRE teams trigger scaling alerts around 75%–80% capacity instead of waiting for 100%?",
      options: [
        "Because spinning up extra servers takes time, so scaling early prevents user-facing outages",
        "Because CPUs cannot run above 80%",
        "Because HTTP stops at 80 requests",
      ],
      correctIndex: 0,
      explanation:
        "Leaving headroom gives autoscalers and engineers time to add capacity before traffic drops.",
    },
  },
  {
    matchTrack: "system_design",
    matchOrder: 3,
    matchKeywords: ["vertical", "horizontal", "scaling"],
    realWorldUse:
      "Cloud autoscaling groups calculate exact instance counts to match peak sales events without wasting money overnight.",
    analogyTitle: "One Giant Truck vs. A Fleet of Vans",
    analogyText:
      "**Vertical scaling** buys a bigger truck (simple, but there's a max truck size). **Horizontal scaling** adds more vans—if one van breaks down, the rest keep delivering!",
    cheatSheet: `def count_nodes(load, node_cap):
    if load <= 0:
        return 0
    return (load + node_cap - 1) // node_cap`,
    commonPitfall: {
      title: "Using floor division `//` instead of rounding UP",
      wrongCode: "return target_rps // rps_per_server  # 250 // 100 = 2 (under-provisioned!)",
      rightCode: "return (target_rps + rps_per_server - 1) // rps_per_server  # Gives 3!",
      explanation:
        "Floor division drops the remaining 50 RPS—always round UP so capacity covers 100% of target traffic.",
    },
    solutionCode: `def servers_needed(target_rps, rps_per_server):
    if target_rps <= 0:
        return 0
    return (target_rps + rps_per_server - 1) // rps_per_server`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Horizontal scaling eliminates single points of failure, though it requires stateless web servers and a load balancer.",
    },
    quiz: {
      question: "What is the biggest reliability advantage of Horizontal Scaling over Vertical Scaling?",
      options: [
        "Zero code changes are ever needed",
        "No single point of failure—if one machine dies, the other servers stay online",
        "A single server is always cheaper than two",
      ],
      correctIndex: 1,
      explanation:
        "Horizontal scaling spreads work across multiple machines so a single hardware crash doesn't take down the entire service.",
    },
  },
  {
    matchTrack: "system_design",
    matchOrder: 4,
    matchKeywords: ["bottleneck", "database", "throughput"],
    realWorldUse:
      "Capacity planning before a launch identifies whether adding web servers will actually help or just overload the database faster.",
    analogyTitle: "A 5-Lane Highway Narrowing Into a 1-Lane Bridge",
    analogyText:
      "Adding 10 more highway lanes (web servers) won't move more cars if every car still has to cross a single narrow bridge (the database)!",
    cheatSheet: `def bottleneck_tier(web_cap, db_cap):
    if db_cap < web_cap:
        return ("database", db_cap)
    if web_cap < db_cap:
        return ("app", web_cap)
    return ("balanced", web_cap)`,
    commonPitfall: {
      title: "Forgetting to multiply `app_servers * app_rps_each`",
      wrongCode: "if db_max_rps < app_rps_each:  # Compares against only 1 server!",
      rightCode: "app_total = app_servers * app_rps_each\nif db_max_rps < app_total:",
      explanation:
        "Compare the database ceiling against the *combined* capacity of all app servers.",
    },
    solutionCode: `def find_bottleneck(app_servers, app_rps_each, db_max_rps):
    app_total = app_servers * app_rps_each
    if db_max_rps < app_total:
        return ("database", db_max_rps)
    elif app_total < db_max_rps:
        return ("app", app_total)
    return ("balanced", app_total)`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Once the database becomes the bottleneck, caching (Lesson 5), read replicas, and sharding relieve the pressure.",
    },
    quiz: {
      question: "You have 4 web servers (100 RPS each) backed by 1 database (150 RPS max). What is your app's max throughput?",
      options: ["400 RPS", "550 RPS", "150 RPS (limited by the database)"],
      correctIndex: 2,
      explanation:
        "Overall system throughput is capped by `min(app_total, db_max_rps) = min(400, 150) = 150 RPS`.",
    },
  },
  {
    matchTrack: "system_design",
    matchOrder: 5,
    matchKeywords: ["caching", "hit", "miss", "memory"],
    realWorldUse:
      "Reddit, Instagram, and Netflix serve 90%+ of read requests from RAM caches (Redis/Memcached) to keep databases fast.",
    analogyTitle: "Keeping Your Favorite Book on Your Desk Instead of Walking to the Library",
    analogyText:
      "The first time you need a page, you walk to the library (**Cache MISS**) and keep a copy on your desk (`cache[key] = val`). Every read after that is instant (**Cache HIT**)!",
    cheatSheet: `def cached_fetch(ram, disk, k):
    if k in ram:
        return ("HIT", ram[k])
    v = disk.get(k)
    if v is not None:
        ram[k] = v
    return ("MISS", v)`,
    commonPitfall: {
      title: "Forgetting to store `cache[key] = val` after a database read",
      wrongCode: 'return ("MISS", db.get(key))  # Every future request keeps missing!',
      rightCode: 'val = db.get(key)\nif val is not None:\n    cache[key] = val\nreturn ("MISS", val)',
      explanation:
        "Writing the fetched value back into `cache` (cache-aside) is what makes subsequent reads hit RAM.",
    },
    solutionCode: `def read_with_cache(cache, db, key):
    if key in cache:
        return ("HIT", cache[key])
    val = db.get(key)
    if val is not None:
        cache[key] = val
    return ("MISS", val)`,
    proInsights: {
      timeComplexity: "O(1) memory lookup",
      spaceComplexity: "O(k) cached keys",
      tradeoff:
        "Caching massively speeds up read-heavy workloads, at the tradeoff of needing TTL expiration or invalidation when data changes.",
    },
    quiz: {
      question: "Why is reading from RAM cache dramatically faster than reading from a SQL database on disk?",
      options: [
        "RAM lookups happen in microseconds without disk I/O or query parsing",
        "Databases cannot return strings",
        "Caches never run out of memory",
      ],
      correctIndex: 0,
      explanation:
        "In-memory hash lookups skip disk seeks and SQL planning, taking sub-millisecond time.",
    },
  },
  {
    matchTrack: "system_design",
    matchOrder: 6,
    matchKeywords: ["load balancer", "round-robin", "modulo"],
    realWorldUse:
      "NGINX, AWS ALB, and Cloudflare sit in front of server fleets to spread traffic evenly and route around crashed servers.",
    analogyTitle: "Restaurant Host Seating Guests Evenly Across Waiters",
    analogyText:
      "Instead of sending every guest to Table 1, the host rotates Waiter 1 → Waiter 2 → Waiter 3 → Waiter 1 using `request_num % len(servers)`.",
    cheatSheet: `def route_rr(nodes, idx):
    if not nodes:
        return None
    return nodes[idx % len(nodes)]`,
    commonPitfall: {
      title: "Forgetting the empty server pool guard (`ZeroDivisionError`)",
      wrongCode: "return servers[request_num % len(servers)]  # Crashes when servers == []!",
      rightCode: "if not servers:\n    return None\nreturn servers[request_num % len(servers)]",
      explanation:
        "Always guard `if not servers:` before dividing or taking modulo by `len(servers)`.",
    },
    solutionCode: `def pick_server(servers, request_num):
    if not servers:
        return None
    return servers[request_num % len(servers)]`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Round-robin is effortless and stateless; when requests vary hugely in cost, least-connections routing balances load even better.",
    },
    quiz: {
      question: 'With `servers = ["A", "B", "C"]`, which server receives `request_num = 7` under Round-Robin?',
      options: ['"A"', '"B"', '"C"'],
      correctIndex: 1,
      explanation:
        "`7 % 3 == 1`, which selects index `1` (`\"B\"`).",
    },
  },
  {
    matchTrack: "system_design",
    matchOrder: 7,
    matchKeywords: ["message queue", "fifo", "worker", "async"],
    realWorldUse:
      "Sending signup emails, resizing uploaded photos, generating PDF invoices, and smoothing sudden traffic bursts (SQS, RabbitMQ, Kafka).",
    analogyTitle: "Ticket Rail Between Cashier and Kitchen",
    analogyText:
      "The cashier clips your ticket onto the rail and immediately helps the next customer (**fast HTTP response**), while cooks pull tickets in order from the front (**background worker**).",
    cheatSheet: `def drain_batch(q, limit):
    taken = []
    while q and len(taken) < limit:
        taken.append(q.pop(0))
    return (taken, len(q))`,
    commonPitfall: {
      title: "Calling `queue.pop()` instead of `queue.pop(0)`",
      wrongCode: "queue.pop()   # LIFO stack order — processes NEWEST job first!",
      rightCode: "queue.pop(0)  # FIFO queue order — processes OLDEST job first!",
      explanation:
        "A queue is First-In, First-Out (FIFO), so remove from index `0` (or `collections.deque.popleft()` in production).",
    },
    solutionCode: `def process_next_jobs(queue, batch_size):
    processed = []
    while queue and len(processed) < batch_size:
        processed.append(queue.pop(0))
    return (processed, len(queue))`,
    proInsights: {
      timeComplexity: "O(batch_size)",
      spaceComplexity: "O(batch_size)",
      tradeoff:
        "Queues absorb traffic spikes gracefully and decouple slow tasks from user-facing API latency.",
    },
    quiz: {
      question: "Why put sending a welcome email into a Message Queue instead of sending it directly inside the signup API call?",
      options: [
        "So the signup response returns immediately even if the email provider is slow or temporarily down",
        "Because Python cannot send emails from web servers",
        "Queues double the size of the email",
      ],
      correctIndex: 0,
      explanation:
        "Offloading slow external work to a queue keeps user latency snappy and allows safe background retries.",
    },
  },
  {
    matchTrack: "system_design",
    matchOrder: 8,
    matchKeywords: ["traffic limit", "rate limit", "429", "quota"],
    realWorldUse:
      "Protects login forms from brute-force guesses, protects AI endpoints from runaway bills, and ensures fair bandwidth per user.",
    analogyTitle: "Free Sample Limit: 2 Per Customer",
    analogyText:
      "Tracking counts per `user_id` lets each customer take up to `limit` samples (`200 OK`) and politely blocks #3 (`429`) without punishing other customers!",
    cheatSheet: `def check_quota(tally, uid, cap):
    used = tally.get(uid, 0)
    if used >= cap:
        return (False, 429)
    tally[uid] = used + 1
    return (True, 200)`,
    commonPitfall: {
      title: "Incrementing the counter even when the request is blocked",
      wrongCode: "counts[user_id] = used + 1\nif used >= limit: return (False, 429)",
      rightCode: "if used >= limit: return (False, 429)\ncounts[user_id] = used + 1",
      explanation:
        "Check the limit *before* incrementing so blocked requests don't inflate the stored count.",
    },
    solutionCode: `def check_simple_limit(counts, user_id, limit):
    used = counts.get(user_id, 0)
    if used >= limit:
        return (False, 429)
    counts[user_id] = used + 1
    return (True, 200)`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(users)",
      tradeoff:
        "A simple fixed counter is the foundation—in Chapter III you'll refine it with Token Buckets and Sliding Windows so limits reset smoothly over time.",
    },
    quiz: {
      question: "Which HTTP status code tells a client they have exceeded their rate limit?",
      options: ["200 OK", "404 Not Found", "429 Too Many Requests"],
      correctIndex: 2,
      explanation:
        "`429 Too Many Requests` signals that the client hit its request quota and should slow down.",
    },
  },
];

export const SYSTEM_DESIGN_BEGINNER_PRACTICE_DRILLS: Record<
  number,
  PracticeChallenge[]
> = {
  1: [
    {
      id: "sys-29-d2",
      title: "Practice 2/2: Cached DNS Resolver",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Complete `resolve_domain(domain, local_dns, root_dns)`: check `local_dns` first; if missing, check `root_dns`. Return the IP string or `"NXDOMAIN"` if absent from both.',
      constraints: ["Check `local_dns` before `root_dns`", 'Return `"NXDOMAIN"` if missing in both'],
      examples: [{ input: 'domain="a.io", local_dns={}, root_dns={"a.io":"1.2.3.4"}', output: "1.2.3.4" }],
      initial_code: `def resolve_domain(domain, local_dns, root_dns):
    pass`,
      expected_output: "1.2.3.4",
      hidden_tests: `import json
def __run_tests__():
    results = []
    r1 = resolve_domain("a.io", {"a.io": "1.1.1.1"}, {"a.io": "2.2.2.2"})
    r2 = resolve_domain("b.io", {}, {"b.io": "3.3.3.3"})
    r3 = resolve_domain("c.io", {}, {})
    results.append({"id": 1, "input": "local DNS hit", "expected": "1.1.1.1", "actual": str(r1), "passed": r1 == "1.1.1.1"})
    results.append({"id": 2, "input": "fallback to root DNS", "expected": "3.3.3.3", "actual": str(r2), "passed": r2 == "3.3.3.3"})
    results.append({"id": 3, "input": "missing -> NXDOMAIN", "expected": "NXDOMAIN", "actual": str(r3), "passed": r3 == "NXDOMAIN"})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ['Check `if domain in local_dns: return local_dns[domain]`, then `return root_dns.get(domain, "NXDOMAIN")`.'],
    },
  ],
  2: [
    {
      id: "sys-30-d2",
      title: "Practice 2/2: Remaining Server Headroom",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `remaining_headroom(current_rps, max_rps)`: return how many additional RPS the server can absorb before hitting `max_rps` (never negative—return `0` if already at or above `max_rps`).",
      constraints: ["Return `max(0, max_rps - current_rps)`"],
      examples: [{ input: "current_rps = 70, max_rps = 100", output: "30" }],
      initial_code: `def remaining_headroom(current_rps, max_rps):
    pass`,
      expected_output: "30",
      hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [((70, 100), 30), ((120, 100), 0), ((100, 100), 0)]
    for idx, ((c, m), exp) in enumerate(cases, 1):
        actual = remaining_headroom(c, m)
        results.append({"id": idx, "input": f"cur={c}, max={m}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ["Return `max(0, max_rps - current_rps)`."],
    },
  ],
  3: [
    {
      id: "sys-31-d2",
      title: "Practice 2/2: Vertical Limit vs. Horizontal Fleet",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Complete `choose_scaling(target_rps, max_single_box_rps)`: return `"vertical"` if `target_rps <= max_single_box_rps`, otherwise `"horizontal"`.',
      constraints: ['Return `"vertical"` when one machine can handle the load, else `"horizontal"`'],
      examples: [{ input: "target_rps = 1500, max_single_box_rps = 1000", output: "horizontal" }],
      initial_code: `def choose_scaling(target_rps, max_single_box_rps):
    pass`,
      expected_output: "horizontal",
      hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [((800, 1000), "vertical"), ((1000, 1000), "vertical"), ((1500, 1000), "horizontal")]
    for idx, ((t, m), exp) in enumerate(cases, 1):
        actual = choose_scaling(t, m)
        results.append({"id": idx, "input": f"target={t}, box={m}", "expected": repr(exp), "actual": repr(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ['Return `"vertical"` if `target_rps <= max_single_box_rps` else `"horizontal"`.'],
    },
  ],
  4: [
    {
      id: "sys-32-d2",
      title: "Practice 2/2: Database Read Relief Estimator",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `db_reads_after_cache(total_reads, hit_rate)`: given `hit_rate` (e.g. `0.8` = 80% served by cache), return `round(total_reads * (1 - hit_rate))` showing how many reads still reach the database.",
      constraints: ["Compute `round(total_reads * (1 - hit_rate))`"],
      examples: [{ input: "total_reads = 1000, hit_rate = 0.8", output: "200" }],
      initial_code: `def db_reads_after_cache(total_reads, hit_rate):
    pass`,
      expected_output: "200",
      hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [((1000, 0.8), 200), ((500, 0.0), 500), ((500, 1.0), 0)]
    for idx, ((t, r), exp) in enumerate(cases, 1):
        actual = db_reads_after_cache(t, r)
        results.append({"id": idx, "input": f"reads={t}, hit_rate={r}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ["Return `round(total_reads * (1 - hit_rate))`."],
    },
  ],
  5: [
    {
      id: "sys-33-d2",
      title: "Practice 2/2: Cache Invalidation on Update",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `update_and_invalidate(cache, db, key, new_value)`: write `db[key] = new_value` and remove `key` from `cache` if present (`cache.pop(key, None)`), then return `new_value`.",
      constraints: ["Update `db[key]`", "Delete stale entry from `cache` without crashing if missing"],
      examples: [{ input: 'cache={"u1":"Old"}, db={"u1":"Old"}, key="u1", new_value="New"', output: "New" }],
      initial_code: `def update_and_invalidate(cache, db, key, new_value):
    pass`,
      expected_output: "New",
      hidden_tests: `import json
def __run_tests__():
    results = []
    c, d = {"u1": "Old"}, {"u1": "Old"}
    r1 = update_and_invalidate(c, d, "u1", "New")
    results.append({"id": 1, "input": "updates DB and clears cache key", "expected": "New (evicted)", "actual": f"{r1} ({'u1' not in c})", "passed": r1 == "New" and d["u1"] == "New" and "u1" not in c})
    c2, d2 = {}, {}
    r2 = update_and_invalidate(c2, d2, "u2", "Fresh")
    results.append({"id": 2, "input": "missing cache key does not crash", "expected": "Fresh", "actual": str(r2), "passed": r2 == "Fresh" and d2["u2"] == "Fresh"})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ["Write `db[key] = new_value`, `cache.pop(key, None)`, and `return new_value`."],
    },
  ],
  6: [
    {
      id: "sys-34-d2",
      title: "Practice 2/2: Skip Offline Servers",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Complete `pick_healthy_rr(servers, request_num)`: `servers` is a list of `(name, is_up)` tuples. Filter to only healthy (`is_up == True`) names and return the Round-Robin server (`healthy[request_num % len(healthy)]`), or `None` if none are up.',
      constraints: ["Ignore entries where `is_up` is `False`", "Return `None` if zero servers are healthy"],
      examples: [{ input: '[("web-1", False), ("web-2", True), ("web-3", True)], req=1', output: "web-3" }],
      initial_code: `def pick_healthy_rr(servers, request_num):
    pass`,
      expected_output: "web-3",
      hidden_tests: `import json
def __run_tests__():
    results = []
    s = [("web-1", False), ("web-2", True), ("web-3", True)]
    r1 = pick_healthy_rr(s, 0)
    r2 = pick_healthy_rr(s, 1)
    r3 = pick_healthy_rr([("web-1", False)], 0)
    results.append({"id": 1, "input": "req=0 skips web-1 -> web-2", "expected": "web-2", "actual": str(r1), "passed": r1 == "web-2"})
    results.append({"id": 2, "input": "req=1 -> web-3", "expected": "web-3", "actual": str(r2), "passed": r2 == "web-3"})
    results.append({"id": 3, "input": "all down -> None", "expected": "None", "actual": str(r3), "passed": r3 is None})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ["Build `healthy = [name for name, up in servers if up]`, return `None` if empty else `healthy[request_num % len(healthy)]`."],
    },
  ],
  7: [
    {
      id: "sys-35-d2",
      title: "Practice 2/2: Enqueue Job with Max Queue Cap",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `enqueue_job(queue, job, max_size)`: if `len(queue) >= max_size`, return `False` without adding; otherwise append `job` to `queue` and return `True`.",
      constraints: ["Prevent unbounded queue growth past `max_size`"],
      examples: [{ input: 'queue=["j1"], job="j2", max_size=2', output: "True" }],
      initial_code: `def enqueue_job(queue, job, max_size):
    pass`,
      expected_output: "True",
      hidden_tests: `import json
def __run_tests__():
    results = []
    q = ["j1"]
    r1 = enqueue_job(q, "j2", 2)
    r2 = enqueue_job(q, "j3", 2)
    results.append({"id": 1, "input": "room left -> True", "expected": "True", "actual": str(r1), "passed": r1 is True and q == ["j1", "j2"]})
    results.append({"id": 2, "input": "queue full -> False", "expected": "False", "actual": str(r2), "passed": r2 is False and q == ["j1", "j2"]})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ["Check `if len(queue) >= max_size: return False`, else `queue.append(job)` and `return True`."],
    },
  ],
  8: [
    {
      id: "sys-36-d2",
      title: "Practice 2/2: Remaining Quota Calculator",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `quota_left(counts, user_id, limit)`: return how many requests `user_id` still has left (`max(0, limit - counts.get(user_id, 0))`).",
      constraints: ["Use `counts.get(user_id, 0)` and clamp at `0`"],
      examples: [{ input: 'counts={"u1": 3}, user_id="u1", limit=5', output: "2" }],
      initial_code: `def quota_left(counts, user_id, limit):
    pass`,
      expected_output: "2",
      hidden_tests: `import json
def __run_tests__():
    results = []
    cases = [(({"u1": 3}, "u1", 5), 2), (({"u1": 7}, "u1", 5), 0), (({}, "new", 5), 5)]
    for idx, ((c, u, l), exp) in enumerate(cases, 1):
        actual = quota_left(c, u, l)
        results.append({"id": idx, "input": f"user={u}, limit={l}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    return json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results})
__run_tests__()`,
      hints: ["Return `max(0, limit - counts.get(user_id, 0))`."],
    },
  ],
};
