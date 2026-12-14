import type { Lesson, PracticeChallenge } from "../../types/lesson";
import type { EnrichedLessonData } from "./types";

/**
 * Chapters I–II (Lessons 1–8) for the `backend_apis` track.
 * Introduces client/server HTTP and first endpoints from zero before production routing & security:
 *
 *   Ch. I  (1–4): Client/server cycle -> URLs & HTTP methods -> Status codes -> JSON basics
 *   Ch. II (5–8): Hello World GET -> Path & query params -> Reading POST body -> Basic 400 validation
 */
export const BACKEND_API_BEGINNER_LESSONS: Lesson[] = [
  // =========================================================================
  // CHAPTER I: HOW CLIENT & SERVER TALK (Lessons 1–4)
  // =========================================================================
  {
    id: "exp-api-17",
    title: "Client & Server: The Request/Response Cycle",
    track: "backend_apis",
    category: "HTTP BASICS",
    difficulty: "Easy",
    tree_row: 1,
    lesson_order: 1,
    is_free: true,
    description:
      "Understand how a client sends a structured request and waits for a backend server to send back a response.",
    content:
      "Every web or mobile app talks to a backend through a simple back-and-forth conversation. The **client** (your browser or phone) sends a **request** with a path, and the **server** replies with a **response** containing a status and body.\n\n```python\n# Sibling example: answer a /health request from a client\ndef check_health(request):\n    if request.get(\"path\") == \"/health\":\n        return {\"status\": 200, \"body\": \"ok\"}\n    return {\"status\": 404, \"body\": \"not found\"}\n```\n\nLine-by-line walkthrough:\n- `request` is a dictionary representing what the client asked for.\n- Matching `\"/health\"` returns a `200` success response; any unknown path returns `404`.",
    assignment:
      'Complete `handle_ping(request)`: if `request.get("path") == "/ping"`, return `{"status": 200, "body": "pong"}`; otherwise return `{"status": 404, "body": "not found"}`.',
    constraints: [
      'Read `request.get("path")` safely without crashing if `"path"` is missing',
      'Return `{"status": 200, "body": "pong"}` when path is `"/ping"`',
      'Return `{"status": 404, "body": "not found"}` for all other paths',
    ],
    examples: [
      {
        input: 'request = {"path": "/ping"}',
        output: "{'status': 200, 'body': 'pong'}",
        explanation: "The server recognizes /ping and replies 200 with 'pong'.",
      },
      {
        input: 'request = {"path": "/unknown"}',
        output: "{'status': 404, 'body': 'not found'}",
        explanation: "Any unrecognized path returns 404 not found.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def handle_ping(request):
    pass`,
    expected_output: "{'status': 200, 'body': 'pong'}",
    hidden_tests: `import json
results = []
try:
    r1 = handle_ping({"path": "/ping"})
    results.append({"id": 1, "input": "path='/ping'", "expected": "{'status': 200, 'body': 'pong'}", "actual": str(r1), "passed": r1 == {"status": 200, "body": "pong"}})
    r2 = handle_ping({"path": "/secret"})
    results.append({"id": 2, "input": "path='/secret'", "expected": "{'status': 404, 'body': 'not found'}", "actual": str(r2), "passed": r2 == {"status": 404, "body": "not found"}})
    r3 = handle_ping({})
    results.append({"id": 3, "input": "empty request dict", "expected": "{'status': 404, 'body': 'not found'}", "actual": str(r3), "passed": r3 == {"status": 404, "body": "not found"}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "GET",
      path: "/ping",
      headers: { Accept: "text/plain" },
      body: "(no body)",
      status: 200,
      response: "pong",
      securityNote: "Every HTTP exchange is one Client Request -> one Server Response.",
    },
    hints: [
      'Check `if request.get("path") == "/ping":` and return `{"status": 200, "body": "pong"}`.',
      'Otherwise return `{"status": 404, "body": "not found"}`.',
    ],
  },
  {
    id: "exp-api-18",
    title: "URLs & HTTP Methods (GET, POST, PUT, DELETE)",
    track: "backend_apis",
    category: "HTTP BASICS",
    difficulty: "Easy",
    tree_row: 2,
    lesson_order: 2,
    is_free: false,
    description:
      "Learn how URLs name a resource (like /notes) while HTTP methods declare the action (read, create, replace, delete).",
    content:
      "A **URL path** like `/books` names *what* you are touching, and the **HTTP method** (verb) tells the server *what action* to take:\n- **`GET`** reads data without changing it.\n- **`POST`** creates a brand-new item.\n- **`PUT`** replaces an existing item; **`DELETE`** removes it.\n\n```python\n# Sibling example: check if an HTTP method changes server data\ndef is_write_method(verb):\n    clean = verb.upper()\n    return clean in (\"POST\", \"PUT\", \"DELETE\")\n```\n\nNotice how normalizing with `.upper()` handles lowercase input like `\"get\"` safely.",
    assignment:
      'Complete `describe_http_method(method)`: uppercase `method` and return `"read"` for `"GET"`, `"create"` for `"POST"`, `"replace"` for `"PUT"`, `"delete"` for `"DELETE"`, or `"unknown"` for anything else.',
    constraints: [
      "Normalize casing with `.upper()` so `'get'` and `'GET'` both work",
      'Map `GET -> "read"`, `POST -> "create"`, `PUT -> "replace"`, `DELETE -> "delete"`',
      'Return `"unknown"` for any other verb',
    ],
    examples: [
      {
        input: 'method = "GET"',
        output: "read",
        explanation: "GET asks the server to read data safely.",
      },
      {
        input: 'method = "post"',
        output: "create",
        explanation: "After uppercasing to POST, it maps to 'create'.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def describe_http_method(method):
    pass`,
    expected_output: "read",
    hidden_tests: `import json
results = []
try:
    cases = [("GET", "read"), ("post", "create"), ("PUT", "replace"), ("DELETE", "delete"), ("TRACE", "unknown")]
    for idx, (m, exp) in enumerate(cases, 1):
        actual = describe_http_method(m)
        results.append({"id": idx, "input": f"method={m!r}", "expected": repr(exp), "actual": repr(actual), "passed": actual == exp})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "POST",
      path: "/notes",
      headers: { "Content-Type": "application/json" },
      body: '{ "title": "Learn HTTP" }',
      status: 201,
      response: '{ "action": "create", "resource": "/notes" }',
      securityNote: "GET requests should only read data—never delete or charge a card on a GET URL.",
    },
    hints: [
      'Create a small dict: `actions = {"GET": "read", "POST": "create", "PUT": "replace", "DELETE": "delete"}`.',
      'Return `actions.get(method.upper(), "unknown")`.',
    ],
  },
  {
    id: "exp-api-19",
    title: "HTTP Status Codes (200, 201, 400, 404, 500)",
    track: "backend_apis",
    category: "HTTP BASICS",
    difficulty: "Easy",
    tree_row: 3,
    lesson_order: 3,
    is_free: false,
    description:
      "Signal exact request outcomes using the five essential HTTP status codes every backend developer relies on.",
    content:
      "Every HTTP response carries a 3-digit **status code** so apps know instantly what happened without guessing from text:\n- **`200` OK** (success) and **`201` Created** (new item saved).\n- **`400` Bad Request** (client sent invalid input) and **`404` Not Found** (item does not exist).\n- **`500` Internal Server Error** (unexpected server bug).\n\n```python\n# Sibling example: label whether a status code is a client or server error\ndef blame_label(code):\n    if code < 400:\n        return \"ok\"\n    if code < 500:\n        return \"client\"\n    return \"server\"\n```",
    assignment:
      'Complete `choose_status_code(outcome)`: return `200` for `"ok"`, `201` for `"created"`, `400` for `"bad_input"`, `404` for `"missing"`, and `500` for `"server_error"` (or any other value).',
    constraints: [
      'Return `200` for `"ok"` and `201` for `"created"`',
      'Return `400` for `"bad_input"` and `404` for `"missing"`',
      'Return `500` for `"server_error"` or unknown outcomes',
    ],
    examples: [
      {
        input: 'outcome = "created"',
        output: "201",
        explanation: "201 Created tells the client a brand-new resource was saved.",
      },
      {
        input: 'outcome = "missing"',
        output: "404",
        explanation: "404 Not Found tells the client that ID or URL does not exist.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def choose_status_code(outcome):
    pass`,
    expected_output: "201",
    hidden_tests: `import json
results = []
try:
    cases = [("ok", 200), ("created", 201), ("bad_input", 400), ("missing", 404), ("server_error", 500)]
    for idx, (out, exp) in enumerate(cases, 1):
        actual = choose_status_code(out)
        results.append({"id": idx, "input": f"outcome={out!r}", "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "GET",
      path: "/users/999",
      headers: { Accept: "application/json" },
      body: "(no body)",
      status: 404,
      response: '{ "error": "User 999 not found" }',
      securityNote: "4xx means the client must fix the request; 5xx means the server hit an unexpected failure.",
    },
    hints: [
      'Map outcomes in a dictionary `codes = {"ok": 200, "created": 201, "bad_input": 400, "missing": 404, "server_error": 500}`.',
      "Return `codes.get(outcome, 500)`.",
    ],
  },
  {
    id: "exp-api-20",
    title: "JSON Basics: Turning Data Into Text & Back",
    track: "backend_apis",
    category: "JSON BASICS",
    difficulty: "Easy",
    tree_row: 4,
    lesson_order: 4,
    is_free: false,
    description:
      "Parse incoming JSON text into a Python dict with json.loads() and turn a Python dict back into JSON with json.dumps().",
    content:
      "Networks can only send text bytes—not raw Python dicts. **JSON** (JavaScript Object Notation) is the universal text format APIs use to ship objects across Python, Swift, and JavaScript.\n\n```python\nimport json\n\n# Sibling example: read 'city' from JSON text and pack a JSON reply\ndef echo_city(raw_text):\n    data = json.loads(raw_text)              # JSON text -> Python dict\n    return json.dumps({\"city\": data[\"city\"]}) # Python dict -> JSON text\n```\n\nLine-by-line walkthrough:\n- `json.loads(...)` parses JSON text (note JSON uses double quotes and lowercase `true`/`false`/`null`).\n- `json.dumps(...)` serializes your Python dictionary back into a JSON string.",
    assignment:
      'Complete `parse_user_json(raw_json)`: import `json`, parse `raw_json` with `json.loads()`, read `name = data.get("name", "Guest")`, and return `json.dumps({"greeting": "Hello, " + name})` (if `raw_json` is invalid JSON, return `None`).',
    constraints: [
      "Parse `raw_json` using `json.loads(raw_json)` inside `try / except ValueError`",
      'Default missing `"name"` to `"Guest"`',
      'Serialize `{"greeting": "Hello, " + name}` with `json.dumps(...)`',
    ],
    examples: [
      {
        input: 'raw_json = \'{"name": "Aria"}\'',
        output: '{"greeting": "Hello, Aria"}',
        explanation: 'json.loads extracts "Aria", and json.dumps produces the JSON reply string.',
      },
      {
        input: 'raw_json = "not json"',
        output: "None",
        explanation: "Invalid JSON raises ValueError and safely returns None.",
      },
    ],
    complexities: { time: "O(n)", space: "O(n)" },
    initial_code: `def parse_user_json(raw_json):
    pass`,
    expected_output: '{"greeting": "Hello, Aria"}',
    hidden_tests: `import json
results = []
try:
    r1 = parse_user_json('{"name": "Aria"}')
    results.append({"id": 1, "input": 'valid JSON {"name": "Aria"}', "expected": '{"greeting": "Hello, Aria"}', "actual": str(r1), "passed": r1 is not None and json.loads(r1) == {"greeting": "Hello, Aria"}})
    r2 = parse_user_json('{}')
    results.append({"id": 2, "input": "missing name defaults to Guest", "expected": '{"greeting": "Hello, Guest"}', "actual": str(r2), "passed": r2 is not None and json.loads(r2) == {"greeting": "Hello, Guest"}})
    r3 = parse_user_json('{broken')
    results.append({"id": 3, "input": "invalid JSON returns None", "expected": "None", "actual": str(r3), "passed": r3 is None})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "POST",
      path: "/greet",
      headers: { "Content-Type": "application/json" },
      body: '{ "name": "Aria" }',
      status: 200,
      response: '{ "greeting": "Hello, Aria" }',
      securityNote: "Always wrap json.loads() in try/except so malformed client payloads never crash your server.",
    },
    hints: [
      "`import json` inside your function, then `try: data = json.loads(raw_json)` and `except ValueError: return None`.",
      'Compute `name = data.get("name", "Guest")` and return `json.dumps({"greeting": "Hello, " + name})`.',
    ],
  },

  // =========================================================================
  // CHAPTER II: YOUR FIRST ENDPOINTS (Lessons 5–8)
  // =========================================================================
  {
    id: "exp-api-21",
    title: 'Your First GET Endpoint ("Hello World")',
    track: "backend_apis",
    category: "FIRST ENDPOINTS",
    difficulty: "Easy",
    tree_row: 5,
    lesson_order: 5,
    is_free: false,
    description:
      "Build a single working GET /hello endpoint that checks the path and method and returns a 200 JSON payload.",
    content:
      "An **endpoint** pairs one HTTP method with one URL path (like `GET /hello`). Before running your handler, a server verifies two things in order: does the path exist (`404`), and is the HTTP method allowed (`405`)?\n\n```python\n# Sibling example: a single GET /status endpoint\ndef status_endpoint(method, path):\n    if path != \"/status\":\n        return {\"status\": 404, \"body\": {\"error\": \"Not found\"}}\n    if method.upper() != \"GET\":\n        return {\"status\": 405, \"body\": {\"error\": \"Method not allowed\"}}\n    return {\"status\": 200, \"body\": {\"state\": \"running\"}}\n```",
    assignment:
      'Complete `hello_endpoint(method, path)`: return `{"status": 404, "body": {"error": "Not found"}}` if `path != "/hello"`, `{"status": 405, "body": {"error": "Method not allowed"}}` if `method.upper() != "GET"`, and `{"status": 200, "body": {"message": "Hello, World!"}}` for `GET /hello`.',
    constraints: [
      'Check `path != "/hello"` first -> status `404`',
      'Check `method.upper() != "GET"` next -> status `405`',
      'Return `{"status": 200, "body": {"message": "Hello, World!"}}` on `GET /hello`',
    ],
    examples: [
      {
        input: 'method = "GET", path = "/hello"',
        output: "{'status': 200, 'body': {'message': 'Hello, World!'}}",
        explanation: "Both path and method match, so the endpoint returns 200 with the greeting.",
      },
      {
        input: 'method = "POST", path = "/hello"',
        output: "{'status': 405, 'body': {'error': 'Method not allowed'}}",
        explanation: "Path exists, but /hello only accepts GET (405 Method Not Allowed).",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def hello_endpoint(method, path):
    pass`,
    expected_output: "{'status': 200, 'body': {'message': 'Hello, World!'}}",
    hidden_tests: `import json
results = []
try:
    r1 = hello_endpoint("GET", "/hello")
    results.append({"id": 1, "input": "GET /hello -> 200", "expected": "{'status': 200, 'body': {'message': 'Hello, World!'}}", "actual": str(r1), "passed": r1 == {"status": 200, "body": {"message": "Hello, World!"}}})
    r2 = hello_endpoint("POST", "/hello")
    results.append({"id": 2, "input": "POST /hello -> 405", "expected": "{'status': 405, 'body': {'error': 'Method not allowed'}}", "actual": str(r2), "passed": r2 == {"status": 405, "body": {"error": "Method not allowed"}}})
    r3 = hello_endpoint("GET", "/bye")
    results.append({"id": 3, "input": "GET /bye -> 404", "expected": "{'status': 404, 'body': {'error': 'Not found'}}", "actual": str(r3), "passed": r3 == {"status": 404, "body": {"error": "Not found"}}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "GET",
      path: "/hello",
      headers: { Accept: "application/json" },
      body: "(no body)",
      status: 200,
      response: '{ "message": "Hello, World!" }',
      securityNote: "Returning 405 Method Not Allowed clearly distinguishes a valid URL from a wrong HTTP verb.",
    },
    hints: [
      'Check `if path != "/hello":` first and return the 404 dict.',
      'Check `if method.upper() != "GET":` next for 405, then return the 200 Hello World dict.',
    ],
  },
  {
    id: "exp-api-22",
    title: "Path & Query Parameters (/users/42?role=pro)",
    track: "backend_apis",
    category: "FIRST ENDPOINTS",
    difficulty: "Easy",
    tree_row: 6,
    lesson_order: 6,
    is_free: false,
    description:
      "Extract a dynamic ID from a URL path segment and read an optional query parameter with a safe default.",
    content:
      "Clients pass small inputs directly in the URL in two clean ways:\n- **Path parameter (`/users/42`):** Identifies *which* item you want (here, `\"42\"`).\n- **Query parameter (`?role=pro`):** Adds optional filters or settings after `?`.\n\n```python\n# Sibling example: read /books/<id> and optional ?format=short\ndef read_book_req(path, query):\n    parts = path.strip(\"/\").split(\"/\")\n    if len(parts) != 2 or parts[0] != \"books\":\n        return None\n    return {\"book_id\": parts[1], \"format\": query.get(\"format\", \"full\")}\n```",
    assignment:
      'Complete `read_user_request(path, query)`: if `path` matches `/users/<user_id>` (2 segments starting with `"users"`), return `{"user_id": parts[1], "role": query.get("role", "member")}`; otherwise return `None`.',
    constraints: [
      'Normalize slashes with `path.strip("/").split("/")`',
      'Verify `len(parts) == 2 and parts[0] == "users"` before reading `parts[1]`',
      'Default missing `"role"` in `query` to `"member"`',
    ],
    examples: [
      {
        input: 'path = "/users/42", query = {"role": "pro"}',
        output: "{'user_id': '42', 'role': 'pro'}",
        explanation: "Captures '42' from the path and 'pro' from the query dict.",
      },
      {
        input: 'path = "/users/7", query = {}',
        output: "{'user_id': '7', 'role': 'member'}",
        explanation: "Optional role defaults cleanly to 'member'.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def read_user_request(path, query):
    pass`,
    expected_output: "{'user_id': '42', 'role': 'pro'}",
    hidden_tests: `import json
results = []
try:
    r1 = read_user_request("/users/42", {"role": "pro"})
    results.append({"id": 1, "input": "/users/42 ?role=pro", "expected": "{'user_id': '42', 'role': 'pro'}", "actual": str(r1), "passed": r1 == {"user_id": "42", "role": "pro"}})
    r2 = read_user_request("/users/7/", {})
    results.append({"id": 2, "input": "/users/7/ default role", "expected": "{'user_id': '7', 'role': 'member'}", "actual": str(r2), "passed": r2 == {"user_id": "7", "role": "member"}})
    r3 = read_user_request("/posts/7", {})
    results.append({"id": 3, "input": "non-matching /posts/7 -> None", "expected": "None", "actual": str(r3), "passed": r3 is None})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "GET",
      path: "/users/42?role=pro",
      headers: { Accept: "application/json" },
      body: "(no body)",
      status: 200,
      response: '{ "user_id": "42", "role": "pro" }',
      securityNote: "Path params identify a resource; query params customize filtering or display.",
    },
    hints: [
      'Split the path with `parts = path.strip("/").split("/")`.',
      'If `len(parts) != 2 or parts[0] != "users": return None`, else return `{"user_id": parts[1], "role": query.get("role", "member")}`.',
    ],
  },
  {
    id: "exp-api-23",
    title: "Reading a POST Request Body",
    track: "backend_apis",
    category: "FIRST ENDPOINTS",
    difficulty: "Easy",
    tree_row: 7,
    lesson_order: 7,
    is_free: false,
    description:
      "Parse a JSON request body sent in a POST request, assign a new server ID, and reply 201 Created.",
    content:
      "When a user submits a form to create a new note or account, the client sends a **`POST`** request carrying a JSON **request body**. Your server parses that body, assigns a new `id`, and replies **`201 Created`**.\n\n```python\nimport json\n\n# Sibling example: create a task from a POST JSON body\ndef create_task(raw_body, task_id):\n    data = json.loads(raw_body)\n    task = {\"id\": task_id, \"label\": data[\"label\"], \"done\": False}\n    return {\"status\": 201, \"body\": task}\n```",
    assignment:
      'Complete `create_note(raw_body, next_id)`: parse `raw_body` with `json.loads()`, build `note = {"id": next_id, "title": data["title"], "pinned": data.get("pinned", False)}`, and return `{"status": 201, "body": note}`.',
    constraints: [
      "Parse `raw_body` using `json.loads(raw_body)`",
      'Set `"id": next_id`, `"title": data["title"]`, and default `"pinned"` to `False`',
      'Return `{"status": 201, "body": note}`',
    ],
    examples: [
      {
        input: 'raw_body = \'{"title": "Buy milk"}\', next_id = 1',
        output: "{'status': 201, 'body': {'id': 1, 'title': 'Buy milk', 'pinned': False}}",
        explanation: "Parses title, defaults pinned to False, attaches id=1, and replies 201.",
      },
    ],
    complexities: { time: "O(n)", space: "O(n)" },
    initial_code: `def create_note(raw_body, next_id):
    pass`,
    expected_output: "{'status': 201, 'body': {'id': 1, 'title': 'Buy milk', 'pinned': False}}",
    hidden_tests: `import json
results = []
try:
    r1 = create_note('{"title": "Buy milk"}', 1)
    results.append({"id": 1, "input": "POST note default pinned=False", "expected": "{'status': 201, 'body': {'id': 1, 'title': 'Buy milk', 'pinned': False}}", "actual": str(r1), "passed": r1 == {"status": 201, "body": {"id": 1, "title": "Buy milk", "pinned": False}}})
    r2 = create_note('{"title": "Ship v1", "pinned": true}', 42)
    results.append({"id": 2, "input": "POST note with pinned=true", "expected": "{'status': 201, 'body': {'id': 42, 'title': 'Ship v1', 'pinned': True}}", "actual": str(r2), "passed": r2 == {"status": 201, "body": {"id": 42, "title": "Ship v1", "pinned": True}}})
    r3 = create_note('{"title": "Read docs", "pinned": false}', 7)
    results.append({"id": 3, "input": "POST note explicit pinned=false", "expected": "{'status': 201, 'body': {'id': 7, 'title': 'Read docs', 'pinned': False}}", "actual": str(r3), "passed": r3 == {"status": 201, "body": {"id": 7, "title": "Read docs", "pinned": False}}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "POST",
      path: "/notes",
      headers: { "Content-Type": "application/json" },
      body: '{ "title": "Buy milk" }',
      status: 201,
      response: '{ "id": 1, "title": "Buy milk", "pinned": false }',
      securityNote: "The server—not the client—generates authoritative resource IDs on POST.",
    },
    hints: [
      "`import json` and parse `data = json.loads(raw_body)`.",
      'Return `{"status": 201, "body": {"id": next_id, "title": data["title"], "pinned": data.get("pinned", False)}}`.',
    ],
  },
  {
    id: "exp-api-24",
    title: "Basic Request Validation (400 Bad Request)",
    track: "backend_apis",
    category: "FIRST ENDPOINTS",
    difficulty: "Medium",
    tree_row: 8,
    lesson_order: 8,
    is_free: false,
    description:
      "Validate required fields on incoming POST bodies and reject empty or malformed input with 400 Bad Request.",
    content:
      "Never trust raw data from the internet! Before saving anything, check required fields and return **`400 Bad Request`** with a helpful message whenever something is missing or blank.\n\n```python\n# Sibling example: validate a comment body before saving\ndef validate_comment(body):\n    text = body.get(\"text\", \"\").strip()\n    if not text:\n        return {\"status\": 400, \"error\": \"text is required\"}\n    return {\"status\": 201, \"body\": {\"text\": text}}\n```",
    assignment:
      'Complete `validate_contact_post(body)`: strip `name` and `email` from `body`. If `name` is empty, return `{"status": 400, "error": "name is required"}`. If `"@"` is not in `email`, return `{"status": 400, "error": "valid email is required"}`. Otherwise return `{"status": 201, "body": {"name": name, "email": email}}`.',
    constraints: [
      'Read `name = str(body.get("name", "")).strip()` and `email = str(body.get("email", "")).strip()`',
      "Return `400` if `name` is empty or `email` has no `'@'`",
      "Return `201` with cleaned `name` and `email` when valid",
    ],
    examples: [
      {
        input: 'body = {"name": " Aria ", "email": "aria@devy.io"}',
        output: "{'status': 201, 'body': {'name': 'Aria', 'email': 'aria@devy.io'}}",
        explanation: "Both fields pass validation and trimmed values are returned with 201.",
      },
      {
        input: 'body = {"name": "   ", "email": "aria@devy.io"}',
        output: "{'status': 400, 'error': 'name is required'}",
        explanation: "Whitespace-only name trims to empty string -> rejected with 400.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def validate_contact_post(body):
    pass`,
    expected_output: "{'status': 201, 'body': {'name': 'Aria', 'email': 'aria@devy.io'}}",
    hidden_tests: `import json
results = []
try:
    r1 = validate_contact_post({"name": " Aria ", "email": "aria@devy.io"})
    results.append({"id": 1, "input": "valid contact trimmed", "expected": "{'status': 201, 'body': {'name': 'Aria', 'email': 'aria@devy.io'}}", "actual": str(r1), "passed": r1 == {"status": 201, "body": {"name": "Aria", "email": "aria@devy.io"}}})
    r2 = validate_contact_post({"name": "   ", "email": "aria@devy.io"})
    results.append({"id": 2, "input": "blank name -> 400", "expected": "{'status': 400, 'error': 'name is required'}", "actual": str(r2), "passed": r2 == {"status": 400, "error": "name is required"}})
    r3 = validate_contact_post({"name": "Kai", "email": "not-an-email"})
    results.append({"id": 3, "input": "invalid email -> 400", "expected": "{'status': 400, 'error': 'valid email is required'}", "actual": str(r3), "passed": r3 == {"status": 400, "error": "valid email is required"}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "POST",
      path: "/contacts",
      headers: { "Content-Type": "application/json" },
      body: '{ "name": "   ", "email": "aria@devy.io" }',
      status: 400,
      response: '{ "error": "name is required" }',
      securityNote: "Always strip whitespace before checking whether a required field is empty.",
    },
    hints: [
      'Clean both inputs first: `name = str(body.get("name", "")).strip()` and `email = str(body.get("email", "")).strip()`.',
      'Check `if not name:` -> 400, then `if "@" not in email:` -> 400, then return 201.',
    ],
  },
];

export const BACKEND_API_BEGINNER_ENRICHMENTS: EnrichedLessonData[] = [
  {
    matchTrack: "backend_apis",
    matchOrder: 1,
    matchKeywords: ["client", "server", "request", "response", "ping"],
    realWorldUse:
      "Every click in a browser or tap in a mobile app starts with a client request and ends with a server response.",
    analogyTitle: "Customer and Kitchen Counter",
    analogyText:
      "The **client** places an order slip (`request`) at the counter, and the **server** hands back the prepared dish (`response`) with a status code.",
    cheatSheet: `def handle_health(req):
    if req.get("path") == "/health":
        return {"status": 200, "body": "ok"}
    return {"status": 404, "body": "not found"}`,
    commonPitfall: {
      title: 'Using `request["path"]` instead of `request.get("path")`',
      wrongCode: 'if request["path"] == "/ping":  # Crashes with KeyError if path missing!',
      rightCode: 'if request.get("path") == "/ping":',
      explanation:
        "Use `.get()` on incoming request dictionaries so missing keys never crash your server.",
    },
    solutionCode: `def handle_ping(request):
    if request.get("path") == "/ping":
        return {"status": 200, "body": "pong"}
    return {"status": 404, "body": "not found"}`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Keeping request/response objects simple and explicit makes every endpoint easy to unit test in milliseconds.",
    },
    quiz: {
      question: "In HTTP's request/response model, who initiates the conversation?",
      options: [
        "The client sends a request and the server replies with a response",
        "The server randomly pushes requests before the client opens the app",
        "Both talk without paths or status codes",
      ],
      correctIndex: 0,
      explanation:
        "Standard HTTP is client-initiated: the client sends a request and awaits the server's response.",
    },
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 2,
    matchKeywords: ["http methods", "get", "post", "put", "delete"],
    realWorldUse:
      "REST APIs reuse the same URL (like `/notes/1`) with different verbs (`GET`, `PUT`, `DELETE`) to keep endpoints tidy and predictable.",
    analogyTitle: "URL = Noun, HTTP Method = Verb",
    analogyText:
      "`GET /notes` reads notes, `POST /notes` creates a new note, `PUT /notes/1` replaces note 1, and `DELETE /notes/1` removes it.",
    cheatSheet: `VERBS = {"GET": "read", "POST": "create", "PUT": "replace", "DELETE": "delete"}
def map_verb(v):
    return VERBS.get(v.upper(), "unknown")`,
    commonPitfall: {
      title: "Forgetting to normalize HTTP verb casing",
      wrongCode: 'if method == "POST":  # Misses "post"!',
      rightCode: 'if method.upper() == "POST":',
      explanation:
        "Normalize incoming method strings with `.upper()` before checking.",
    },
    solutionCode: `def describe_http_method(method):
    mapping = {
        "GET": "read",
        "POST": "create",
        "PUT": "replace",
        "DELETE": "delete",
    }
    return mapping.get(method.upper(), "unknown")`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Keeping `GET` strictly read-only allows browsers and CDNs to cache responses safely without side effects.",
    },
    quiz: {
      question: "Which HTTP method is used to create a brand-new record on a REST server?",
      options: ["GET", "POST", "DELETE"],
      correctIndex: 1,
      explanation:
        "`POST` sends data in the request body to create a new resource on the server.",
    },
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 3,
    matchKeywords: ["status codes", "200", "201", "400", "404", "500"],
    realWorldUse:
      "Frontends inspect status codes to show a green toast (`201`), a red form error (`400`), a 'Not Found' screen (`404`), or a retry button (`500`).",
    analogyTitle: "2xx = Success, 4xx = Caller Mistake, 5xx = Server Crash",
    analogyText:
      "Memorize just the first digit: **2xx** means it worked, **4xx** means the client sent something bad or missing, and **5xx** means the server broke!",
    cheatSheet: `CODES = {"ok": 200, "created": 201, "bad_input": 400, "missing": 404}
def code_for(event):
    return CODES.get(event, 500)`,
    commonPitfall: {
      title: "Returning 200 OK even when a resource was not found",
      wrongCode: 'return {"status": 200, "error": "Not found"}  # Misleads HTTP clients!',
      rightCode: 'return {"status": 404, "error": "Not found"}',
      explanation:
        "Always use `404` for missing items and `400` for bad input so clients and monitoring tools detect errors accurately.",
    },
    solutionCode: `def choose_status_code(outcome):
    codes = {
        "ok": 200,
        "created": 201,
        "bad_input": 400,
        "missing": 404,
        "server_error": 500,
    }
    return codes.get(outcome, 500)`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Accurate status codes let monitoring alerts page engineers on `5xx` outages without false alarms from `4xx` typos.",
    },
    quiz: {
      question: "Which status code should an API return when a client requests `/users/999` and user 999 does not exist?",
      options: ["201", "404", "500"],
      correctIndex: 1,
      explanation:
        "`404 Not Found` tells the client the requested resource does not exist.",
    },
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 4,
    matchKeywords: ["json", "loads", "dumps"],
    realWorldUse:
      "Almost every modern REST API sends and receives JSON payloads between mobile apps, web browsers, and backend servers.",
    analogyTitle: "json.loads Unpacks the Box; json.dumps Packs It Back Up",
    analogyText:
      "Think of JSON as flat-pack shipping text: **`json.loads()`** unpacks the text into a Python dictionary you can inspect, and **`json.dumps()`** packs your dictionary back into text to mail back.",
    cheatSheet: `import json
def wrap_tag(raw):
    try:
        obj = json.loads(raw)
    except ValueError:
        return None
    return json.dumps({"tag": obj.get("tag", "none")})`,
    commonPitfall: {
      title: "Using single quotes inside raw JSON text",
      wrongCode: "json.loads(\"{'name': 'Aria'}\")   # JSONDecodeError!",
      rightCode: 'json.loads(\'{"name": "Aria"}\')   # JSON requires double quotes',
      explanation:
        "Valid JSON strictly requires double quotes around keys and string values.",
    },
    solutionCode: `import json

def parse_user_json(raw_json):
    try:
        data = json.loads(raw_json)
    except ValueError:
        return None
    name = data.get("name", "Guest")
    return json.dumps({"greeting": "Hello, " + name})`,
    proInsights: {
      timeComplexity: "O(n) payload length",
      spaceComplexity: "O(n)",
      tradeoff:
        "Catching `ValueError` (the parent of `json.JSONDecodeError`) lets APIs reject corrupt JSON gracefully instead of throwing `500`.",
    },
    quiz: {
      question: "Which Python function converts a JSON string into a Python dictionary?",
      options: ["json.loads()", "json.dumps()", "json.split()"],
      correctIndex: 0,
      explanation:
        "`json.loads()` ('load string') parses JSON text into Python dicts/lists; `json.dumps()` goes the reverse direction.",
    },
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 5,
    matchKeywords: ["hello world", "get endpoint", "405"],
    realWorldUse:
      "Every backend framework (FastAPI, Flask, Express) routes incoming requests by checking path match (`404`) and HTTP method (`405`).",
    analogyTitle: "Right Door (Path), Right Action (Method)",
    analogyText:
      "If the door does not exist, say **404 Not Found**. If the door exists but only allows `GET`, say **405 Method Not Allowed**. Otherwise serve **200 OK**!",
    cheatSheet: `def version_endpoint(method, path):
    if path != "/version":
        return {"status": 404, "body": {"error": "Not found"}}
    if method.upper() != "GET":
        return {"status": 405, "body": {"error": "Method not allowed"}}
    return {"status": 200, "body": {"version": "1.0"}}`,
    commonPitfall: {
      title: "Checking method before checking path",
      wrongCode: 'if method != "GET": return 405  # Returns 405 even for /does-not-exist!',
      rightCode: 'if path != "/hello": return 404\nif method.upper() != "GET": return 405',
      explanation:
        "Check whether the route exists (`404`) first, then check whether the HTTP verb is supported (`405`).",
    },
    solutionCode: `def hello_endpoint(method, path):
    if path != "/hello":
        return {"status": 404, "body": {"error": "Not found"}}
    if method.upper() != "GET":
        return {"status": 405, "body": {"error": "Method not allowed"}}
    return {"status": 200, "body": {"message": "Hello, World!"}}`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Returning distinct `404` vs `405` codes makes API debugging instant for frontend teammates.",
    },
    quiz: {
      question: "A client sends `POST /hello` to an endpoint that only supports `GET /hello`. Which status code is most accurate?",
      options: ["200 OK", "404 Not Found", "405 Method Not Allowed"],
      correctIndex: 2,
      explanation:
        "The path `/hello` exists, but `POST` is not allowed on it—that is specifically `405 Method Not Allowed`.",
    },
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 6,
    matchKeywords: ["path", "query", "parameters"],
    realWorldUse:
      "Profile pages (`/users/42`), product pages (`/items/99?currency=USD`), and filtered feeds all rely on path + query params.",
    analogyTitle: "Street Address (Path) + Delivery Note (Query)",
    analogyText:
      "`/users/42` is the street address pointing to user #42, while `?role=pro` is an optional note tweaking how the response is prepared.",
    cheatSheet: `def parse_item_url(path, query):
    parts = path.strip("/").split("/")
    if len(parts) != 2 or parts[0] != "items":
        return None
    return {"item_id": parts[1], "currency": query.get("currency", "USD")}`,
    commonPitfall: {
      title: "Forgetting `.strip('/')` when a URL has a trailing slash",
      wrongCode: '"/users/7/".split("/")  # Gives ["", "users", "7", ""] (len 4!)',
      rightCode: '"/users/7/".strip("/").split("/")  # Cleanly gives ["users", "7"]',
      explanation:
        "Always call `.strip('/')` before `.split('/')` so leading and trailing slashes never shift segment positions.",
    },
    solutionCode: `def read_user_request(path, query):
    parts = path.strip("/").split("/")
    if len(parts) != 2 or parts[0] != "users":
        return None
    return {"user_id": parts[1], "role": query.get("role", "member")}`,
    proInsights: {
      timeComplexity: "O(k) path length",
      spaceComplexity: "O(k)",
      tradeoff:
        "Providing safe defaults for optional query parameters keeps endpoints resilient when callers omit them.",
    },
    quiz: {
      question: "In `/users/42?role=pro`, which part is the **path parameter** and which is the **query parameter**?",
      options: [
        "Path parameter = `42`, Query parameter = `role=pro`",
        "Path parameter = `role`, Query parameter = `42`",
        "Both are HTTP headers",
      ],
      correctIndex: 0,
      explanation:
        "Path parameters sit inside the `/` segments (`42`), while query parameters follow `?` (`role=pro`).",
    },
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 7,
    matchKeywords: ["post", "request body", "201", "create"],
    realWorldUse:
      "Creating new notes, posting comments, registering users, and submitting checkout orders all parse JSON `POST` bodies.",
    analogyTitle: "Filling Out a Form & Getting Back a Stamped Receipt",
    analogyText:
      "The client sends the form fields in the `POST` body. Your server stamps it with a fresh `id`, fills any optional defaults, and hands back `201 Created`.",
    cheatSheet: `import json
def create_todo(raw_body, todo_id):
    payload = json.loads(raw_body)
    return {
        "status": 201,
        "body": {"id": todo_id, "text": payload["text"], "done": payload.get("done", False)},
    }`,
    commonPitfall: {
      title: "Using `200` instead of `201` when creating a new resource",
      wrongCode: 'return {"status": 200, "body": note}',
      rightCode: 'return {"status": 201, "body": note}',
      explanation:
        "REST APIs return `201 Created` on successful `POST` resource creation along with the newly assigned `id`.",
    },
    solutionCode: `import json

def create_note(raw_body, next_id):
    data = json.loads(raw_body)
    note = {
        "id": next_id,
        "title": data["title"],
        "pinned": data.get("pinned", False),
    }
    return {"status": 201, "body": note}`,
    proInsights: {
      timeComplexity: "O(n) JSON size",
      spaceComplexity: "O(n)",
      tradeoff:
        "Allowlisting only explicit fields (`title`, `pinned`) prevents mass-assignment bugs where callers try to sneak in `is_admin: true`.",
    },
    quiz: {
      question: "Why does the server assign `id = next_id` instead of trusting an `id` sent by the client?",
      options: [
        "JSON cannot store numbers",
        "So the server guarantees unique IDs and prevents clients from overwriting someone else's record",
        "Because `POST` bodies are always empty",
      ],
      correctIndex: 1,
      explanation:
        "Server-assigned IDs guarantee uniqueness and prevent clients from spoofing or colliding with existing records.",
    },
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 8,
    matchKeywords: ["validation", "400", "bad request"],
    realWorldUse:
      "Signup forms, contact forms, and payment APIs validate every input before writing to the database.",
    analogyTitle: "Checking a Package Before Loading the Truck",
    analogyText:
      "Trim stray spaces first, reject missing or broken fields with `400 Bad Request` immediately, and only save clean data!",
    cheatSheet: `def validate_review(body):
    title = str(body.get("title", "")).strip()
    if not title:
        return {"status": 400, "error": "title is required"}
    return {"status": 201, "body": {"title": title}}`,
    commonPitfall: {
      title: "Checking `if not body.get('name')` without `.strip()`",
      wrongCode: 'if not body.get("name"):  # Lets "   " (spaces only) slip through!',
      rightCode: 'name = str(body.get("name", "")).strip()\nif not name:',
      explanation:
        "Always `.strip()` string inputs before checking if they are empty so whitespace-only strings are rejected.",
    },
    solutionCode: `def validate_contact_post(body):
    name = str(body.get("name", "")).strip()
    email = str(body.get("email", "")).strip()
    if not name:
        return {"status": 400, "error": "name is required"}
    if "@" not in email:
        return {"status": 400, "error": "valid email is required"}
    return {"status": 201, "body": {"name": name, "email": email}}`,
    proInsights: {
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      tradeoff:
        "Early guard clauses (`if not name: return 400`) keep validation readable and stop bad data from reaching your database.",
    },
    quiz: {
      question: 'Why does `"   ".strip()` help in API validation?',
      options: [
        "It encrypts the string",
        "It removes leading/trailing spaces so blank-space submissions are caught as empty",
        "It converts strings to integers",
      ],
      correctIndex: 1,
      explanation:
        'Without `.strip()`, `"   "` looks truthy even though the user typed no real characters.',
    },
  },
];

export const BACKEND_API_BEGINNER_PRACTICE_DRILLS: Record<
  number,
  PracticeChallenge[]
> = {
  1: [
    {
      id: "exp-api-17-d1",
      title: "Practice Drill: Version Endpoint Response",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Complete `handle_version(request)`: if `request.get("path") == "/version"`, return `{"status": 200, "body": "1.0"}`; otherwise return `{"status": 404, "body": "not found"}`.',
      constraints: ['Use `request.get("path")` safely', 'Return 200 for `"/version"` else 404'],
      examples: [{ input: 'request = {"path": "/version"}', output: "{'status': 200, 'body': '1.0'}" }],
      initial_code: `def handle_version(request):
    pass`,
      expected_output: "{'status': 200, 'body': '1.0'}",
      hidden_tests: `import json
results = []
try:
    r1 = handle_version({"path": "/version"})
    results.append({"id": 1, "input": "/version", "expected": "{'status': 200, 'body': '1.0'}", "actual": str(r1), "passed": r1 == {"status": 200, "body": "1.0"}})
    r2 = handle_version({"path": "/other"})
    results.append({"id": 2, "input": "/other", "expected": "{'status': 404, 'body': 'not found'}", "actual": str(r2), "passed": r2 == {"status": 404, "body": "not found"}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ['Check `if request.get("path") == "/version":` and return the 200 dict, else the 404 dict.'],
      xpReward: 25,
    },
  ],
  2: [
    {
      id: "exp-api-18-d1",
      title: "Practice Drill: Safe Read-Only Method Check",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Complete `is_safe_read(method)`: return `True` if `method.upper()` is `"GET"` or `"HEAD"`, otherwise `False`.',
      constraints: ["Normalize with `.upper()`", "Return a boolean"],
      examples: [{ input: 'method = "get"', output: "True" }],
      initial_code: `def is_safe_read(method):
    pass`,
      expected_output: "True",
      hidden_tests: `import json
results = []
try:
    cases = [("get", True), ("HEAD", True), ("POST", False), ("DELETE", False)]
    for idx, (m, exp) in enumerate(cases, 1):
        actual = is_safe_read(m)
        results.append({"id": idx, "input": repr(m), "expected": str(exp), "actual": str(actual), "passed": actual is exp})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ['Return `method.upper() in ("GET", "HEAD")`.'],
      xpReward: 25,
    },
  ],
  3: [
    {
      id: "exp-api-19-d1",
      title: "Practice Drill: Success vs. Error Code Check",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `is_success_status(code)`: return `True` when `200 <= code < 300`, else `False`.",
      constraints: ["Check `200 <= code < 300`"],
      examples: [{ input: "code = 201", output: "True" }],
      initial_code: `def is_success_status(code):
    pass`,
      expected_output: "True",
      hidden_tests: `import json
results = []
try:
    cases = [(200, True), (201, True), (404, False), (500, False)]
    for idx, (c, exp) in enumerate(cases, 1):
        actual = is_success_status(c)
        results.append({"id": idx, "input": str(c), "expected": str(exp), "actual": str(actual), "passed": actual is exp})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Return `200 <= code < 300`."],
      xpReward: 25,
    },
  ],
  4: [
    {
      id: "exp-api-20-d1",
      title: "Practice Drill: Extract Count from JSON",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Complete `extract_json_count(raw_json)`: parse `raw_json` with `json.loads()` and return `data.get("count", 0)` (return `0` on invalid JSON).',
      constraints: ["Catch `ValueError` for bad JSON and return `0`"],
      examples: [{ input: '\'{"count": 5}\'', output: "5" }],
      initial_code: `def extract_json_count(raw_json):
    pass`,
      expected_output: "5",
      hidden_tests: `import json
results = []
try:
    cases = [('{"count": 5}', 5), ('{}', 0), ('bad', 0)]
    for idx, (raw, exp) in enumerate(cases, 1):
        actual = extract_json_count(raw)
        results.append({"id": idx, "input": repr(raw), "expected": str(exp), "actual": str(actual), "passed": actual == exp})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ['`import json`, parse inside `try/except ValueError`, and return `data.get("count", 0)`.'],
      xpReward: 25,
    },
  ],
  5: [
    {
      id: "exp-api-21-d1",
      title: "Practice Drill: GET /time Endpoint",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Complete `time_endpoint(method, path, utc_now)`: return `404` if `path != "/time"`, `405` if `method.upper() != "GET"`, else `{"status": 200, "body": {"utc": utc_now}}`.',
      constraints: ["Check `path` first (404), then `method` (405), then return 200"],
      examples: [{ input: '"GET", "/time", "12:00"', output: "{'status': 200, 'body': {'utc': '12:00'}}" }],
      initial_code: `def time_endpoint(method, path, utc_now):
    pass`,
      expected_output: "{'status': 200, 'body': {'utc': '12:00'}}",
      hidden_tests: `import json
results = []
try:
    r1 = time_endpoint("GET", "/time", "12:00")
    results.append({"id": 1, "input": "GET /time", "expected": "{'status': 200, 'body': {'utc': '12:00'}}", "actual": str(r1), "passed": r1 == {"status": 200, "body": {"utc": "12:00"}}})
    r2 = time_endpoint("DELETE", "/time", "12:00")
    results.append({"id": 2, "input": "DELETE /time -> 405", "expected": "405", "actual": str(r2.get("status") if isinstance(r2, dict) else r2), "passed": isinstance(r2, dict) and r2.get("status") == 405})
    r3 = time_endpoint("GET", "/clock", "12:00")
    results.append({"id": 3, "input": "GET /clock -> 404", "expected": "404", "actual": str(r3.get("status") if isinstance(r3, dict) else r3), "passed": isinstance(r3, dict) and r3.get("status") == 404})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ['Return `{"status": 404, "body": {"error": "Not found"}}` when path mismatches and 405 when method mismatches.'],
      xpReward: 25,
    },
  ],
  6: [
    {
      id: "exp-api-22-d1",
      title: "Practice Drill: Product Path + Currency Query",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Complete `read_product_request(path, query)`: if `path` matches `/products/<id>`, return `{"product_id": parts[1], "currency": query.get("currency", "USD")}`, else `None`.',
      constraints: ['Use `path.strip("/").split("/")`', 'Default currency to `"USD"`'],
      examples: [{ input: '"/products/9", {"currency": "EUR"}', output: "{'product_id': '9', 'currency': 'EUR'}" }],
      initial_code: `def read_product_request(path, query):
    pass`,
      expected_output: "{'product_id': '9', 'currency': 'EUR'}",
      hidden_tests: `import json
results = []
try:
    r1 = read_product_request("/products/9", {"currency": "EUR"})
    results.append({"id": 1, "input": "/products/9 ?currency=EUR", "expected": "{'product_id': '9', 'currency': 'EUR'}", "actual": str(r1), "passed": r1 == {"product_id": "9", "currency": "EUR"}})
    r2 = read_product_request("/products/5", {})
    results.append({"id": 2, "input": "default USD", "expected": "{'product_id': '5', 'currency': 'USD'}", "actual": str(r2), "passed": r2 == {"product_id": "5", "currency": "USD"}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ['Check `len(parts) == 2 and parts[0] == "products"` and return the dict.'],
      xpReward: 25,
    },
  ],
  7: [
    {
      id: "exp-api-23-d1",
      title: "Practice Drill: Create Bookmark POST Body",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Complete `create_bookmark(raw_body, bookmark_id)`: parse `raw_body` with `json.loads()` and return `{"status": 201, "body": {"id": bookmark_id, "url": data["url"]}}`.',
      constraints: ["Parse JSON and reply with status `201`"],
      examples: [{ input: '\'{"url": "https://devy.io"}\', 3', output: "{'status': 201, 'body': {'id': 3, 'url': 'https://devy.io'}}" }],
      initial_code: `def create_bookmark(raw_body, bookmark_id):
    pass`,
      expected_output: "{'status': 201, 'body': {'id': 3, 'url': 'https://devy.io'}}",
      hidden_tests: `import json
results = []
try:
    r1 = create_bookmark('{"url": "https://devy.io"}', 3)
    results.append({"id": 1, "input": "POST bookmark", "expected": "{'status': 201, 'body': {'id': 3, 'url': 'https://devy.io'}}", "actual": str(r1), "passed": r1 == {"status": 201, "body": {"id": 3, "url": "https://devy.io"}}})
    r2 = create_bookmark('{"url": "https://example.com"}', 9)
    results.append({"id": 2, "input": "POST bookmark #9", "expected": "{'status': 201, 'body': {'id': 9, 'url': 'https://example.com'}}", "actual": str(r2), "passed": r2 == {"status": 201, "body": {"id": 9, "url": "https://example.com"}}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ['`import json`, `data = json.loads(raw_body)`, return 201 with `id` and `url`.'],
      xpReward: 25,
    },
  ],
  8: [
    {
      id: "exp-api-24-d1",
      title: "Practice Drill: Validate Positive Quantity",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        'Complete `validate_order_qty(body)`: read `qty = body.get("qty")`. If `qty` is not an `int` or `qty <= 0`, return `{"status": 400, "error": "qty must be positive"}`; else return `{"status": 201, "body": {"qty": qty}}`.',
      constraints: ["Reject non-integers (and booleans) or values `<= 0` with `400`"],
      examples: [{ input: 'body = {"qty": 3}', output: "{'status': 201, 'body': {'qty': 3}}" }],
      initial_code: `def validate_order_qty(body):
    pass`,
      expected_output: "{'status': 201, 'body': {'qty': 3}}",
      hidden_tests: `import json
results = []
try:
    r1 = validate_order_qty({"qty": 3})
    results.append({"id": 1, "input": "qty=3 -> 201", "expected": "{'status': 201, 'body': {'qty': 3}}", "actual": str(r1), "passed": r1 == {"status": 201, "body": {"qty": 3}}})
    r2 = validate_order_qty({"qty": 0})
    results.append({"id": 2, "input": "qty=0 -> 400", "expected": "{'status': 400, 'error': 'qty must be positive'}", "actual": str(r2), "passed": r2 == {"status": 400, "error": "qty must be positive"}})
    r3 = validate_order_qty({"qty": "3"})
    results.append({"id": 3, "input": "string qty -> 400", "expected": "{'status': 400, 'error': 'qty must be positive'}", "actual": str(r3), "passed": r3 == {"status": 400, "error": "qty must be positive"}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ['Check `if type(qty) is not int or qty <= 0:` -> return 400 dict.'],
      xpReward: 30,
    },
  ],
};
