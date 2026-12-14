import type { Lesson } from "../../types/lesson";
import { BACKEND_API_BEGINNER_LESSONS } from "./backendApiBeginnerModules";

const LEGACY_BACKEND_API_LESSONS: Lesson[] = [
  // =========================================================================
  // CHAPTER I: PORTA — HTTP, ROUTING & MIDDLEWARE (Modules 1-4)
  // =========================================================================
  {
    id: "exp-api-01",
    title: "REST Envelopes: HTTP Status & JSON Response Builder",
    track: "backend_apis",
    category: "HTTP & ROUTING",
    difficulty: "Easy",
    tree_row: 1,
    lesson_order: 1,
    is_free: true,
    description:
      "Wrap API responses in a consistent JSON shape with status, ok flag, data, and error fields.",
    content:
      "Every backend API returns a **consistent JSON envelope** so apps always know where to look for data or errors:\n- **Success (`200–299`):** `ok` is `True`, return `data`, and keep `error` as `None`.\n- **Failure (`4xx` / `5xx`):** `ok` is `False`, hide `data` (`None`), and return an error message.\n\n```python\n# Sibling example: wrap an RPC outcome with status classification\ndef wrap_rpc(code, payload):\n    is_ok = 200 <= code < 300\n    return {\"code\": code, \"success\": is_ok, \"result\": payload if is_ok else None}\n```",
    assignment:
      "Complete `build_json_response(status_code, data=None, error=None)` to return a standardized response dict with keys `'status'`, `'ok'`, `'data'`, and `'error'`.",
    constraints: [
      "Set `'ok'` to `True` strictly when `200 <= status_code < 300`",
      "On success, return `'data': data` and `'error': None`",
      "On failure, force `'data': None` and fall back to `'Request failed'` if `error` is missing",
    ],
    examples: [
      {
        input: "status_code=201, data={'id': 7}",
        output: "{'status': 201, 'ok': True, 'data': {'id': 7}, 'error': None}",
        explanation: "201 Created is in [200, 300), so ok is True and error is None.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def build_json_response(status_code, data=None, error=None):
    pass`,
    expected_output: "{'status': 201, 'ok': True, 'data': {'id': 7}, 'error': None}",
    hidden_tests: `import json
results = []
try:
    r1 = build_json_response(201, {"id": 7})
    results.append({"id": 1, "input": "201 Created", "expected": "{'status': 201, 'ok': True, 'data': {'id': 7}, 'error': None}", "actual": str(r1), "passed": r1 == {"status": 201, "ok": True, "data": {"id": 7}, "error": None}})
    r2 = build_json_response(404, {"leak": 1}, "User not found")
    results.append({"id": 2, "input": "404 masks data and sets error", "expected": "{'status': 404, 'ok': False, 'data': None, 'error': 'User not found'}", "actual": str(r2), "passed": r2 == {"status": 404, "ok": False, "data": None, "error": "User not found"}})
    r3 = build_json_response(500)
    results.append({"id": 3, "input": "500 uses default error message", "expected": "{'status': 500, 'ok': False, 'data': None, 'error': 'Request failed'}", "actual": str(r3), "passed": r3 == {"status": 500, "ok": False, "data": None, "error": "Request failed"}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "POST",
      path: "/api/v1/users",
      headers: { "Content-Type": "application/json" },
      body: '{ "handle": "nova" }',
      status: 201,
      response: '{ "status": 201, "ok": true, "data": { "id": 7 }, "error": null }',
      securityNote: "Never leak internal data payloads alongside 4xx/5xx error responses.",
    },
    hints: [
      "First decide if the status code counts as a success (2xx range: 200 through 299).",
      "Use that boolean `ok` to pick `data` vs `None`, and `None` vs `error or 'Request failed'` inside the returned dict.",
    ],
  },
  {
    id: "exp-api-02",
    title: "URL Route Matcher & Dynamic Path Parameters",
    track: "backend_apis",
    category: "HTTP & ROUTING",
    difficulty: "Easy",
    tree_row: 2,
    lesson_order: 2,
    is_free: false,
    description:
      "Match incoming HTTP URL paths against parameterized route templates like /users/:id/orders/:order_id.",
    content:
      "Web frameworks (FastAPI, Flask, Express) match routes by splitting both the pattern and incoming path on `'/'`, verifying segment lengths match, and capturing segments prefixed with **`':'`** into a params dictionary:\n\n```python\n# Sibling example: match a dot-delimited event topic like 'orders.:region'\ndef match_topic(template, topic):\n    t_parts = template.split('.')\n    v_parts = topic.split('.')\n    if len(t_parts) != len(v_parts):\n        return None\n    captured = {}\n    for tp, vp in zip(t_parts, v_parts):\n        if tp.startswith(':'):\n            captured[tp[1:]] = vp\n        elif tp != vp:\n            return None\n    return captured\n```",
    assignment:
      "Complete `match_route(pattern, path)`: strip leading/trailing `'/'` from both strings, split on `'/'`, and return a dict of captured `:param` values if every static segment matches exactly; otherwise return `None`.",
    constraints: [
      "Normalize leading/trailing slashes with `.strip('/')` so `'/users/42/'` matches `'/users/:id'`",
      "Dynamic segments start with `':'` (and must capture a non-empty value)",
      "Return `None` when segment counts differ or any static segment mismatches",
    ],
    examples: [
      {
        input: "pattern='/users/:id/posts/:post_id', path='/users/42/posts/99/'",
        output: "{'id': '42', 'post_id': '99'}",
        explanation: "Static segments 'users' and 'posts' match; :id and :post_id are captured.",
      },
    ],
    complexities: { time: "O(k)", space: "O(k)" },
    initial_code: `def match_route(pattern, path):
    pass`,
    expected_output: "{'id': '42', 'post_id': '99'}",
    hidden_tests: `import json
results = []
try:
    r1 = match_route("/users/:id/posts/:post_id", "/users/42/posts/99/")
    results.append({"id": 1, "input": "2 dynamic params + trailing slash", "expected": "{'id': '42', 'post_id': '99'}", "actual": str(r1), "passed": r1 == {"id": "42", "post_id": "99"}})
    r2 = match_route("/users/:id", "/orders/42")
    results.append({"id": 2, "input": "static segment mismatch", "expected": "None", "actual": str(r2), "passed": r2 is None})
    r3 = match_route("/health", "/health")
    results.append({"id": 3, "input": "static route returns empty dict", "expected": "{}", "actual": str(r3), "passed": r3 == {}})
    r4 = match_route("/users/:id", "/users/42/extra")
    results.append({"id": 4, "input": "different segment length", "expected": "None", "actual": str(r4), "passed": r4 is None})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "GET",
      path: "/users/42/posts/99",
      headers: { Accept: "application/json" },
      body: "(empty GET body)",
      status: 200,
      response: '{ "params": { "id": "42", "post_id": "99" } }',
      securityNote: "Always validate captured path params (e.g., digits/UUID) before querying databases.",
    },
    hints: [
      "Split `p_segs = [s for s in pattern.strip('/').split('/') if s]` and do the same for `path`.",
      "Compare lengths first; then loop with `zip(p_segs, u_segs)` checking `p.startswith(':')` vs `p != u`.",
    ],
  },
  {
    id: "exp-api-03",
    title: "Query Params: Safe Pagination & Sort Whitelisting",
    track: "backend_apis",
    category: "HTTP & ROUTING",
    difficulty: "Medium",
    tree_row: 3,
    lesson_order: 3,
    is_free: false,
    description:
      "Parse untrusted query string parameters, clamp page sizes against DoS scrapes, and whitelist ORDER BY sort fields.",
    content:
      "Never trust raw query parameters like `?limit=9999999&sort=id;DROP TABLE users`! Always parse integers safely, clamp bounds (`1 <= limit <= 100`), and check `sort` against an **explicit allowlist**:\n\n```python\n# Sibling example: clamp a search window safely\ndef clamp_window(raw_size, max_size=50):\n    try:\n        n = int(raw_size)\n    except (TypeError, ValueError):\n        n = 10\n    return max(1, min(max_size, n))\n```",
    assignment:
      "Complete `parse_list_query(params, allowed_sorts)`: given a dict `params` (string values) and a list/set `allowed_sorts`, parse `'page'` (int, default `1`, min `1`), `'limit'` (int, default `20`, clamped to `[1, 100]`), `'sort'` (must be in `allowed_sorts`, else fallback to `allowed_sorts[0]`), and compute `'offset' = (page - 1) * limit`. Return `{'page': page, 'limit': limit, 'offset': offset, 'sort': sort}`.",
    constraints: [
      "Invalid or non-integer `'page'`/`'limit'` values must fall back safely to `1` and `20` (no `ValueError` crashes)",
      "Clamp `page >= 1` and `1 <= limit <= 100`",
      "Only accept `params.get('sort')` if it is in `allowed_sorts`, otherwise use `allowed_sorts[0]`",
    ],
    examples: [
      {
        input: "params={'page': '3', 'limit': '500', 'sort': 'evil_col'}, allowed_sorts=['created_at', 'price']",
        output: "{'page': 3, 'limit': 100, 'offset': 200, 'sort': 'created_at'}",
        explanation: "limit=500 is clamped to 100; untrusted sort falls back to allowed_sorts[0]; offset=(3-1)*100=200.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def parse_list_query(params, allowed_sorts):
    pass`,
    expected_output: "{'page': 3, 'limit': 100, 'offset': 200, 'sort': 'created_at'}",
    hidden_tests: `import json
results = []
try:
    r1 = parse_list_query({"page": "3", "limit": "500", "sort": "evil_col"}, ["created_at", "price"])
    results.append({"id": 1, "input": "clamps limit & rejects unknown sort", "expected": "{'page': 3, 'limit': 100, 'offset': 200, 'sort': 'created_at'}", "actual": str(r1), "passed": r1 == {"page": 3, "limit": 100, "offset": 200, "sort": "created_at"}})
    r2 = parse_list_query({"page": "abc", "limit": "-5", "sort": "price"}, ["created_at", "price"])
    results.append({"id": 2, "input": "invalid page + negative limit", "expected": "{'page': 1, 'limit': 1, 'offset': 0, 'sort': 'price'}", "actual": str(r2), "passed": r2 == {"page": 1, "limit": 1, "offset": 0, "sort": "price"}})
    r3 = parse_list_query({}, ["id", "name"])
    results.append({"id": 3, "input": "empty params uses defaults", "expected": "{'page': 1, 'limit': 20, 'offset': 0, 'sort': 'id'}", "actual": str(r3), "passed": r3 == {"page": 1, "limit": 20, "offset": 0, "sort": "id"}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "GET",
      path: "/api/v1/products?page=3&limit=500&sort=evil_col",
      headers: { Accept: "application/json" },
      body: "(query string sanitized)",
      status: 200,
      response: '{ "page": 3, "limit": 100, "offset": 200, "sort": "created_at" }',
      securityNote: "Unbounded ?limit=9999999 queries cause OOM crashes; unwhitelisted ?sort= enables SQL injection in ORDER BY!",
    },
    hints: [
      "Write a tiny `try/except` helper to parse `params.get('page')` (default `1`) and `params.get('limit')` (default `20`).",
      "Clamp `page = max(1, page)` and `limit = max(1, min(100, limit))`, then set `sort = raw_sort if raw_sort in allowed_sorts else allowed_sorts[0]`.",
    ],
  },
  {
    id: "exp-api-04",
    title: "Middleware Pipeline: Request Wrapping & Short-Circuiting",
    track: "backend_apis",
    category: "HTTP & ROUTING",
    difficulty: "Medium",
    tree_row: 4,
    lesson_order: 4,
    is_free: false,
    description:
      "Chain HTTP middleware functions (logging, auth, headers) around a route handler in onion order.",
    content:
      "Middleware functions follow the **Onion Model**: each middleware receives `(request, call_next)` and can either inspect/modify the request and call `call_next(request)` OR **short-circuit** early (for example, returning `401 Unauthorized` without ever running the route handler!):\n\n```python\n# Sibling example: build a chain of wrappers from right to left\ndef compose_steps(steps, final_fn):\n    nxt = final_fn\n    for step in reversed(steps):\n        prev = nxt\n        nxt = lambda val, s=step, p=prev: s(val, p)\n    return nxt\n```",
    assignment:
      "Complete `run_middleware(request, middlewares, handler)`: execute `middlewares` in list order (`middlewares[0]` runs outermost/first) where each middleware has signature `mw(req, next_fn)`. If a middleware calls `next_fn(req)`, execution continues down the chain to `handler(req)`; if it returns a response directly without calling `next_fn`, short-circuit cleanly.",
    constraints: [
      "Execute `middlewares[0]` first, then `middlewares[1]`, down to `handler(request)`",
      "Support empty `middlewares = []` by calling `handler(request)` directly",
      "Allow any middleware to short-circuit or mutate the response returned by `next_fn(req)`",
    ],
    examples: [
      {
        input: "request={'auth': True}, middlewares=[lambda r, nxt: {**nxt(r), 'trace': True}], handler=lambda r: {'status': 200, 'body': 'ok'}",
        output: "{'status': 200, 'body': 'ok', 'trace': True}",
        explanation: "Outer middleware runs before & after inner middleware and handler.",
      },
    ],
    complexities: { time: "O(m)", space: "O(m)" },
    initial_code: `def run_middleware(request, middlewares, handler):
    pass`,
    expected_output: "{'status': 200, 'body': 'ok', 'trace': True}",
    hidden_tests: `import json
results = []
try:
    def add_trace(req, nxt):
        res = nxt(req)
        res["trace"] = True
        return res
    def require_auth(req, nxt):
        if not req.get("auth"):
            return {"status": 401, "body": "denied"}
        return nxt(req)
    def ok_handler(req):
        return {"status": 200, "body": "ok"}

    r1 = run_middleware({"auth": True}, [add_trace, require_auth], ok_handler)
    results.append({"id": 1, "input": "authenticated onion flow", "expected": "{'status': 200, 'body': 'ok', 'trace': True}", "actual": str(r1), "passed": r1 == {"status": 200, "body": "ok", "trace": True}})
    r2 = run_middleware({"auth": False}, [add_trace, require_auth], ok_handler)
    results.append({"id": 2, "input": "auth short-circuit still gets outer trace", "expected": "{'status': 401, 'body': 'denied', 'trace': True}", "actual": str(r2), "passed": r2 == {"status": 401, "body": "denied", "trace": True}})
    r3 = run_middleware({}, [], ok_handler)
    results.append({"id": 3, "input": "no middlewares calls handler", "expected": "{'status': 200, 'body': 'ok'}", "actual": str(r3), "passed": r3 == {"status": 200, "body": "ok"}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "GET",
      path: "/api/v1/me",
      headers: { Authorization: "Bearer <token>" },
      body: "TraceMW -> AuthMW -> Handler -> TraceMW",
      status: 200,
      response: '{ "status": 200, "body": "ok", "trace": true }',
      securityNote: "Short-circuiting in auth middleware prevents unauthenticated requests from ever reaching business logic.",
    },
    hints: [
      "Build `dispatch(idx, req)`: if `idx == len(middlewares)`, return `handler(req)`.",
      "Otherwise return `middlewares[idx](req, lambda next_req: dispatch(idx + 1, next_req))` and kick off `dispatch(0, request)`!",
    ],
  },

  // =========================================================================
  // CHAPTER II: CLAVIS — AUTH, PASSWORDS, JWT & RBAC (Modules 5-8)
  // =========================================================================
  {
    id: "exp-api-05",
    title: "HTTP Auth Headers: Case-Insensitive Bearer Extraction",
    track: "backend_apis",
    category: "AUTH & IDENTITY",
    difficulty: "Easy",
    tree_row: 5,
    lesson_order: 5,
    is_free: false,
    description:
      "Parse Authorization: Bearer <token> safely across mixed-case HTTP header names and whitespace.",
    content:
      "Per RFC 9110, **HTTP header names are case-insensitive** (`Authorization`, `authorization`, `AUTHORIZATION` are all identical!). Always scan header keys with `.lower()`, verify the `'Bearer '` prefix (case-insensitive scheme), and reject empty tokens:\n\n```python\n# Sibling example: read a case-insensitive custom header\ndef get_header(headers, target_name):\n    want = target_name.lower()\n    for k, v in headers.items():\n        if k.lower() == want:\n            return v.strip()\n    return None\n```",
    assignment:
      "Complete `extract_bearer_token(headers)`: look up the `authorization` header case-insensitively in `headers`. If its value starts with `'Bearer '` (case-insensitive scheme followed by space) and has a single non-empty token with no internal spaces, return that stripped token string; otherwise return `None`.",
    constraints: [
      "Match header key case-insensitively (`'Authorization'`, `'authorization'`, etc.)",
      "Accept scheme `'Bearer'` / `'bearer'` followed by whitespace, and reject `'Basic ...'` or empty tokens",
      "Reject malformed values containing extra space-separated tokens (return `None`)",
    ],
    examples: [
      {
        input: "headers={'authorization': 'Bearer eyJhbGci.payload.sig'}",
        output: "'eyJhbGci.payload.sig'",
        explanation: "Case-insensitive header lookup extracts the exact JWT string.",
      },
    ],
    complexities: { time: "O(h)", space: "O(1)" },
    initial_code: `def extract_bearer_token(headers):
    pass`,
    expected_output: "eyJhbGci.payload.sig",
    hidden_tests: `import json
results = []
try:
    r1 = extract_bearer_token({"authorization": "Bearer eyJhbGci.payload.sig"})
    results.append({"id": 1, "input": "lowercase header + Bearer token", "expected": "eyJhbGci.payload.sig", "actual": str(r1), "passed": r1 == "eyJhbGci.payload.sig"})
    r2 = extract_bearer_token({"AUTHORIZATION": "bearer tok_123  "})
    results.append({"id": 2, "input": "uppercase header + lowercase scheme", "expected": "tok_123", "actual": str(r2), "passed": r2 == "tok_123"})
    r3 = extract_bearer_token({"Authorization": "Basic dXNlcjpwYXNz"})
    results.append({"id": 3, "input": "Basic scheme rejected", "expected": "None", "actual": str(r3), "passed": r3 is None})
    r4 = extract_bearer_token({"Authorization": "Bearer   "})
    results.append({"id": 4, "input": "blank token rejected", "expected": "None", "actual": str(r4), "passed": r4 is None})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "GET",
      path: "/api/v1/account",
      headers: { authorization: "Bearer eyJhbGci.payload.sig" },
      body: "(token extracted from header)",
      status: 200,
      response: '{ "token": "eyJhbGci.payload.sig" }',
      securityNote: "Never pass bearer tokens in URL query strings (?token=...) where they leak into proxy & browser logs!",
    },
    hints: [
      "Find the value where `k.lower() == 'authorization'`. If missing or not a string, return `None`.",
      "Split with `parts = val.strip().split()`; check `len(parts) == 2 and parts[0].lower() == 'bearer'` and return `parts[1]`.",
    ],
  },
  {
    id: "exp-api-06",
    title: "Password Security: Salted PBKDF2-HMAC-SHA256",
    track: "backend_apis",
    category: "AUTH & IDENTITY",
    difficulty: "Medium",
    tree_row: 6,
    lesson_order: 6,
    is_free: false,
    description:
      "Verify user passwords using slow salted key derivation (PBKDF2) and constant-time comparison to defeat rainbow tables and timing attacks.",
    content:
      "Plain `SHA-256(password)` is too fast (billions of guesses/sec on GPUs!) and vulnerable to rainbow tables. Production backends use a unique **per-user salt** + **key stretching (`hashlib.pbkdf2_hmac`)** + **`hmac.compare_digest`**:\n\n```python\n# Sibling example: derive a 32-byte key hex with PBKDF2\nimport hashlib\n\ndef derive_key_hex(passphrase, salt_str):\n    dk = hashlib.pbkdf2_hmac('sha256', passphrase.encode(), salt_str.encode(), 10000)\n    return dk.hex()\n```",
    assignment:
      "Complete `verify_password(password, salt, stored_hex, iterations=10000)`: derive the PBKDF2-HMAC-SHA256 hex digest using `hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), iterations).hex()` and compare it against `stored_hex` using `hmac.compare_digest` (returning `True` or `False`).",
    constraints: [
      "Use `hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), iterations).hex()`",
      "Use `hmac.compare_digest(computed_hex, stored_hex)` (never plain `==`)",
      "Return `False` cleanly if `password`, `salt`, or `stored_hex` is empty",
    ],
    examples: [
      {
        input: "password='s3cr3t', salt='u42_salt', stored_hex='0000deadbeef', iterations=100",
        output: "False",
        explanation: "Re-deriving with the user's unique salt and comparing via hmac.compare_digest returns True only on an exact match.",
      },
    ],
    complexities: { time: "O(iterations)", space: "O(1)" },
    initial_code: `def verify_password(password, salt, stored_hex, iterations=10000):
    pass`,
    expected_output: "True",
    hidden_tests: `import hashlib, json
results = []
try:
    good_hex = hashlib.pbkdf2_hmac("sha256", b"cozy-dev-pass", b"salt_42", 10000).hex()
    r1 = verify_password("cozy-dev-pass", "salt_42", good_hex, 10000)
    results.append({"id": 1, "input": "correct password & salt", "expected": "True", "actual": str(r1), "passed": r1 is True})
    r2 = verify_password("wrong-pass", "salt_42", good_hex, 10000)
    results.append({"id": 2, "input": "wrong password rejected", "expected": "False", "actual": str(r2), "passed": r2 is False})
    r3 = verify_password("cozy-dev-pass", "other_salt", good_hex, 10000)
    results.append({"id": 3, "input": "wrong salt rejected", "expected": "False", "actual": str(r3), "passed": r3 is False})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "POST",
      path: "/api/v1/auth/login",
      headers: { "Content-Type": "application/json" },
      body: '{ "email": "nova@devy.io", "password": "••••••••" }',
      status: 200,
      response: '{ "verified": true, "kdf": "PBKDF2-HMAC-SHA256" }',
      securityNote: "Unique per-user salts prevent attackers from spotting duplicate passwords or using precomputed rainbow tables.",
    },
    hints: [
      "Import `hashlib` and `hmac`.",
      "Compute `derived = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), iterations).hex()` and return `hmac.compare_digest(derived, stored_hex)`.",
    ],
  },
  {
    id: "exp-api-07",
    title: "RBAC & Ownership Guard: Preventing IDOR Attacks",
    track: "backend_apis",
    category: "AUTH & IDENTITY",
    difficulty: "Medium",
    tree_row: 7,
    lesson_order: 7,
    is_free: false,
    description:
      "Combine Role-Based Access Control (RBAC) with resource ownership checks to prevent Insecure Direct Object Reference (IDOR) breaches.",
    content:
      "Checking *only* whether a user is logged in is NOT enough! If user `#42` calls `DELETE /orders/99` (owned by user `#7`), failing to verify ownership causes an **IDOR vulnerability**:\n\n```python\n# Sibling example: allow admins everywhere, members only on their own docs\ndef can_view_doc(actor, doc_owner_id):\n    if actor.get('role') == 'admin':\n        return True\n    return actor.get('id') == doc_owner_id\n```",
    assignment:
      "Complete `authorize_action(user, action, resource_owner_id)`: given `user` dict (`{'id': ..., 'role': 'admin'|'editor'|'member'}`), `action` (`'read'|'write'|'delete'`), and `resource_owner_id`:\n- `'admin'` can perform any valid action (`'read'`, `'write'`, `'delete'`).\n- `'editor'` can `'read'` anything, and `'write'` anything, but can ONLY `'delete'` if `user['id'] == resource_owner_id`.\n- `'member'` can `'read'` anything, and can ONLY `'write'` or `'delete'` if `user['id'] == resource_owner_id`.\n- Unknown roles or actions must return `False` (default-deny!).",
    constraints: [
      "Default-deny: unknown roles, missing user, or actions outside `('read', 'write', 'delete')` return `False`",
      "Admins have full access; editors can read/write any resource and delete own; members can read any and write/delete own",
    ],
    examples: [
      {
        input: "user={'id': 42, 'role': 'member'}, action='delete', resource_owner_id=7",
        output: "False",
        explanation: "Member 42 does not own resource 7 -> IDOR blocked!",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def authorize_action(user, action, resource_owner_id):
    pass`,
    expected_output: "False",
    hidden_tests: `import json
results = []
try:
    r1 = authorize_action({"id": 1, "role": "admin"}, "delete", 99)
    results.append({"id": 1, "input": "admin deletes another user's resource", "expected": "True", "actual": str(r1), "passed": r1 is True})
    r2 = authorize_action({"id": 42, "role": "member"}, "delete", 7)
    results.append({"id": 2, "input": "member IDOR delete blocked", "expected": "False", "actual": str(r2), "passed": r2 is False})
    r3 = authorize_action({"id": 42, "role": "member"}, "write", 42)
    results.append({"id": 3, "input": "member edits own resource", "expected": "True", "actual": str(r3), "passed": r3 is True})
    r4 = authorize_action({"id": 5, "role": "editor"}, "write", 99)
    r5 = authorize_action({"id": 5, "role": "editor"}, "delete", 99)
    results.append({"id": 4, "input": "editor writes any, cannot delete others", "expected": "(True, False)", "actual": str((r4, r5)), "passed": (r4, r5) == (True, False)})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "DELETE",
      path: "/api/v1/projects/7",
      headers: { Authorization: "Bearer <member_42>" },
      body: "actor.id=42 != resource.owner_id=7",
      status: 403,
      response: '{ "status": 403, "ok": false, "error": "Forbidden" }',
      securityNote: "IDOR (Broken Object Level Authorization) is #1 on the OWASP API Security Top 10.",
    },
    hints: [
      "Return `False` immediately if `not user or action not in ('read', 'write', 'delete')`.",
      "Set `role = user.get('role')` and `is_owner = user.get('id') == resource_owner_id`, then branch cleanly per role.",
    ],
  },
  {
    id: "exp-api-08",
    title: "Stateless Auth: HS256 JWT Verification & Expiry",
    track: "backend_apis",
    category: "AUTH & IDENTITY",
    difficulty: "Hard",
    tree_row: 8,
    lesson_order: 8,
    is_free: false,
    description:
      "Verify a signed HS256 JWT login ticket using HMAC-SHA256, algorithm checks, and expiry.",
    content:
      "A **JWT (JSON Web Token)** is a signed login ticket a server can trust without querying a session database. It has three Base64URL parts separated by dots: **`header.payload.signature`**.\n\nTo verify a token safely, run 4 checks in order:\n1. **3 parts:** Split on `.` and reject anything that isn't 3 segments.\n2. **Signature:** Recompute `HMAC-SHA256(secret, f'{h}.{p}')` (Base64URL without `'='`) and compare with **`hmac.compare_digest`**.\n3. **Algorithm:** Base64URL-decode `header` (re-adding `'=' * (-len(s) % 4)`) and require `alg == 'HS256'`.\n4. **Expiry:** Decode `payload` and reject if `'exp' in payload and now_ts >= payload['exp']`.\n\n```python\n# Sibling example: Base64URL encode/decode helper without padding\nimport base64\n\ndef b64u_encode(raw_bytes):\n    return base64.urlsafe_b64encode(raw_bytes).rstrip(b'=').decode('ascii')\n\ndef b64u_decode(text):\n    pad = '=' * (-len(text) % 4)\n    return base64.urlsafe_b64decode((text + pad).encode('ascii'))\n```",
    assignment:
      "Complete `verify_jwt(token, secret, now_ts)` to validate an HS256 JWT and return its decoded payload dict, or `None` if malformed, tampered, wrong algorithm, or expired.",
    constraints: [
      "Require 3 dot-separated parts and valid JSON in both header and payload",
      "Verify the HS256 signature with `hmac.compare_digest` and enforce `header.get('alg') == 'HS256'`",
      "Return `None` when `'exp'` is present and `now_ts >= payload['exp']`",
    ],
    examples: [
      {
        input: "token='eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1MSIsImV4cCI6MjAwMH0.bad_sig', secret='devy_jwt_secret', now_ts=1500",
        output: "None",
        explanation: "A forged or wrong-secret signature is rejected immediately via hmac.compare_digest; valid HS256 tokens before exp return the decoded payload dict.",
      },
    ],
    complexities: { time: "O(n)", space: "O(n)" },
    initial_code: `def verify_jwt(token, secret, now_ts):
    pass`,
    expected_output: "{'sub': 'u1', 'role': 'pro', 'exp': 2000}",
    hidden_tests: `import base64, hashlib, hmac, json
def __make_jwt__(hdr, pay, sec):
    def enc(obj):
        return base64.urlsafe_b64encode(json.dumps(obj, separators=(",", ":")).encode()).rstrip(b"=").decode()
    h, p = enc(hdr), enc(pay)
    sig = base64.urlsafe_b64encode(hmac.new(sec.encode(), f"{h}.{p}".encode(), hashlib.sha256).digest()).rstrip(b"=").decode()
    return f"{h}.{p}.{sig}"

results = []
try:
    sec = "devy_jwt_secret"
    tok = __make_jwt__({"alg": "HS256", "typ": "JWT"}, {"sub": "u1", "role": "pro", "exp": 2000}, sec)
    r1 = verify_jwt(tok, sec, 1500)
    results.append({"id": 1, "input": "valid HS256 JWT", "expected": "{'sub': 'u1', 'role': 'pro', 'exp': 2000}", "actual": str(r1), "passed": r1 == {"sub": "u1", "role": "pro", "exp": 2000}})
    r2 = verify_jwt(tok, sec, 2000)
    results.append({"id": 2, "input": "expired JWT rejected (now_ts >= exp)", "expected": "None", "actual": str(r2), "passed": r2 is None})
    r3 = verify_jwt(tok, "wrong_secret", 1500)
    results.append({"id": 3, "input": "bad signature rejected", "expected": "None", "actual": str(r3), "passed": r3 is None})
    alg_none = __make_jwt__({"alg": "none", "typ": "JWT"}, {"sub": "admin", "exp": 9999}, sec)
    r4 = verify_jwt(alg_none, sec, 1500)
    results.append({"id": 4, "input": "alg=none downgrade attack blocked", "expected": "None", "actual": str(r4), "passed": r4 is None})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "GET",
      path: "/api/v1/billing/portal",
      headers: { Authorization: "Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1MSJ9.<sig>" },
      body: "Verify: alg=='HS256' -> HMAC -> exp > now_ts",
      status: 200,
      response: '{ "sub": "u1", "role": "pro", "exp": 2000 }',
      securityNote: "Always enforce an explicit expected algorithm ('HS256') to defeat alg:none JWT forgery attacks!",
    },
    hints: [
      "Split the token on `'.'` first — if you don't get 3 parts (`h, p, sig`), bail out immediately with `None`.",
      "Recompute the expected HMAC-SHA256 digest over `f'{h}.{p}'`, Base64URL-encode without `'='`, and compare using `hmac.compare_digest`.",
      "Wrap Base64URL + `json.loads` in `try/except`, verify `header.get('alg') == 'HS256'`, and return `None` if `'exp' in payload and now_ts >= payload['exp']`.",
    ],
  },

  // =========================================================================
  // CHAPTER III: SCUTUM — VALIDATION, CACHING, CORS & RATE LIMITS (Modules 9-12)
  // =========================================================================
  {
    id: "exp-api-09",
    title: "Schema Validation: Structured 422 Field Errors",
    track: "backend_apis",
    category: "API RESILIENCE",
    difficulty: "Easy",
    tree_row: 9,
    lesson_order: 9,
    is_free: false,
    description:
      "Validate incoming JSON request payloads and return all field-level errors together like Pydantic / Zod.",
    content:
      "Great APIs validate **every field** and return a structured `errors` dictionary (`{field: reason}`) so frontend forms can highlight all mistakes in a single round-trip:\n\n```python\n# Sibling example: validate a webhook config payload\ndef validate_hook(body):\n    errs = {}\n    if not str(body.get('url', '')).startswith('https://'):\n        errs['url'] = 'must use https'\n    return errs\n```",
    assignment:
      "Complete `validate_signup_payload(body)`: validate a dict `body` and return a dict of field errors (`{}` when valid):\n- `'email'`: must be a non-empty string containing `'@'` and `'.'` after `'@'`, else `'invalid_email'`\n- `'password'`: must be a string with length `>= 8`, else `'too_short'`\n- `'age'`: if `'age'` is present and not `None`, must be an `int` (not `bool`) with `13 <= age <= 120`, else `'invalid_age'`.",
    constraints: [
      "Check all fields without returning early so every failing field appears in the returned dict",
      "In Python, `isinstance(True, int)` is `True` — reject booleans with `isinstance(age, bool)`!",
      "Return `{}` when all validations pass",
    ],
    examples: [
      {
        input: "{'email': 'bad', 'password': '123', 'age': 10}",
        output: "{'email': 'invalid_email', 'password': 'too_short', 'age': 'invalid_age'}",
        explanation: "All three validation errors are collected into one 422 payload.",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def validate_signup_payload(body):
    pass`,
    expected_output: "{'email': 'invalid_email', 'password': 'too_short', 'age': 'invalid_age'}",
    hidden_tests: `import json
results = []
try:
    r1 = validate_signup_payload({"email": "nova@devy.io", "password": "longpassword", "age": 24})
    results.append({"id": 1, "input": "valid payload", "expected": "{}", "actual": str(r1), "passed": r1 == {}})
    r2 = validate_signup_payload({"email": "bad", "password": "123", "age": 10})
    results.append({"id": 2, "input": "all 3 fields invalid", "expected": "{'email': 'invalid_email', 'password': 'too_short', 'age': 'invalid_age'}", "actual": str(r2), "passed": r2 == {"email": "invalid_email", "password": "too_short", "age": "invalid_age"}})
    r3 = validate_signup_payload({"email": "a@b.com", "password": "secret99", "age": True})
    results.append({"id": 3, "input": "bool age rejected", "expected": "{'age': 'invalid_age'}", "actual": str(r3), "passed": r3 == {"age": "invalid_age"}})
    r4 = validate_signup_payload({"email": "a@b.com", "password": "secret99"})
    results.append({"id": 4, "input": "optional age omitted is valid", "expected": "{}", "actual": str(r4), "passed": r4 == {}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "POST",
      path: "/api/v1/signup",
      headers: { "Content-Type": "application/json" },
      body: '{ "email": "bad", "password": "123", "age": 10 }',
      status: 422,
      response: '{ "errors": { "email": "invalid_email", "password": "too_short", "age": "invalid_age" } }',
      securityNote: "Strict server-side schema validation protects against type-confusion bugs (like passing booleans or nested dicts).",
    },
    hints: [
      "For email: check `isinstance(email, str) and '@' in email and '.' in email.split('@', 1)[1]`.",
      "For age: if `'age' in body and body['age'] is not None`: check `isinstance(age, bool) or not isinstance(age, int) or not (13 <= age <= 120)`.",
    ],
  },
  {
    id: "exp-api-10",
    title: "HTTP Caching: ETag Generation & 304 Not Modified",
    track: "backend_apis",
    category: "API RESILIENCE",
    difficulty: "Medium",
    tree_row: 10,
    lesson_order: 10,
    is_free: false,
    description:
      "Save bandwidth and database load by hashing response bodies into strong ETags and returning 304 Not Modified on conditional GETs.",
    content:
      "An **`ETag`** is a quoted content fingerprint (like `\"a1b2c3...\"`). When a client sends `If-None-Match` with that same ETag, the server replies **`304 Not Modified`** with an **empty body**!\n\n```python\n# Sibling example: compute an 8-char quoted digest tag\nimport hashlib\n\ndef make_tag(text):\n    digest = hashlib.sha256(text.encode('utf-8')).hexdigest()[:8]\n    return f'\"{digest}\"'\n```",
    assignment:
      "Complete `check_etag_cache(body_str, if_none_match=None)`: compute `etag = f'\"{hashlib.sha256(body_str.encode(\"utf-8\")).hexdigest()[:16]}\"'`. If `if_none_match` (stripped, optionally prefixed with `'W/'`) matches `etag` (or equals `'*'`), return `(304, etag, '')`; otherwise return `(200, etag, body_str)`.",
    constraints: [
      "Format `etag` as a double-quoted 16-char lowercase SHA-256 hex prefix: `'\"<16 hex>\"'`",
      "Support weak ETag comparison by stripping a leading `'W/'` from `if_none_match` before comparing",
      "Return `(304, etag, '')` on match or `'*'`, else `(200, etag, body_str)`",
    ],
    examples: [
      {
        input: 'body_str=\'{"v":1}\', if_none_match=\'"0000000000000000"\'',
        output: '(200, \'"..."\', \'{"v":1}\')',
        explanation: "On ETag mismatch, server returns 200 with fresh ETag and body; on exact or W/ match, 304 skips sending the body.",
      },
    ],
    complexities: { time: "O(n)", space: "O(1)" },
    initial_code: `def check_etag_cache(body_str, if_none_match=None):
    pass`,
    expected_output: "(304, '\"...\"', '')",
    hidden_tests: `import hashlib, json
results = []
try:
    body = '{"lessons":130}'
    exp_etag = '"' + hashlib.sha256(body.encode("utf-8")).hexdigest()[:16] + '"'
    r1 = check_etag_cache(body, None)
    results.append({"id": 1, "input": "cache miss returns 200 + body", "expected": f"(200, {exp_etag}, body)", "actual": str(r1), "passed": r1 == (200, exp_etag, body)})
    r2 = check_etag_cache(body, exp_etag)
    results.append({"id": 2, "input": "exact ETag match returns 304 + empty body", "expected": f"(304, {exp_etag}, '')", "actual": str(r2), "passed": r2 == (304, exp_etag, "")})
    r3 = check_etag_cache(body, "W/" + exp_etag)
    results.append({"id": 3, "input": "weak W/ ETag match returns 304", "expected": f"(304, {exp_etag}, '')", "actual": str(r3), "passed": r3 == (304, exp_etag, "")})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "GET",
      path: "/api/v1/curriculum",
      headers: { "If-None-Match": '"4f9a8c12e7b031d2"' },
      body: "(conditional cache revalidation)",
      status: 304,
      response: "(empty body — 99% bandwidth saved!)",
      securityNote: "Never include private secrets in weak ETags across shared CDNs without Vary: Authorization.",
    },
    hints: [
      "Compute `etag = '\"' + hashlib.sha256(body_str.encode('utf-8')).hexdigest()[:16] + '\"'`.",
      "Normalize `inm = (if_none_match or '').strip()`; strip `'W/'` if `inm.startswith('W/')`; return `(304, etag, '')` if `inm == '*' or inm == etag`.",
    ],
  },
  {
    id: "exp-api-11",
    title: "CORS Policy Enforcer: Exact Origin Allowlisting",
    track: "backend_apis",
    category: "API RESILIENCE",
    difficulty: "Medium",
    tree_row: 11,
    lesson_order: 11,
    is_free: false,
    description:
      "Enforce strict CORS origin allowlists without falling into the wildcard or subdomain-prefix reflection trap.",
    content:
      "Reflecting any incoming `Origin` header directly into `Access-Control-Allow-Origin` (or using `.startswith('https://devy.app')`, which allows `https://devy.app.evil.com`!) lets malicious sites steal authenticated API responses! Always check **exact set membership** and include `Vary: Origin`:\n\n```python\n# Sibling example: exact host check\ndef is_trusted_host(host, trusted_set):\n    return host.strip().lower() in {h.lower() for h in trusted_set}\n```",
    assignment:
      "Complete `build_cors_headers(origin, allowed_origins)`: check if `origin` is an exact case-insensitive match inside `allowed_origins`. If allowed, return `{'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true', 'Vary': 'Origin'}`; otherwise return `{}`.",
    constraints: [
      "Use exact normalized matching (never `.startswith()` or substring checks!)",
      "Reject `None`, empty strings, and lookalike evil domains like `'https://devy.app.attacker.com'`",
      "Return `{}` when the origin is not allowlisted",
    ],
    examples: [
      {
        input: "origin='https://devy.app', allowed_origins=['https://devy.app']",
        output: "{'Access-Control-Allow-Origin': 'https://devy.app', 'Access-Control-Allow-Credentials': 'true', 'Vary': 'Origin'}",
        explanation: "Exact origin match emits credentials-safe CORS headers with Vary: Origin.",
      },
    ],
    complexities: { time: "O(k)", space: "O(k)" },
    initial_code: `def build_cors_headers(origin, allowed_origins):
    pass`,
    expected_output: "{'Access-Control-Allow-Origin': 'https://devy.app', 'Access-Control-Allow-Credentials': 'true', 'Vary': 'Origin'}",
    hidden_tests: `import json
results = []
try:
    allowed = ["https://devy.app", "https://studio.devy.app"]
    r1 = build_cors_headers("https://devy.app", allowed)
    results.append({"id": 1, "input": "exact allowed origin", "expected": "CORS dict with Vary: Origin", "actual": str(r1), "passed": r1 == {"Access-Control-Allow-Origin": "https://devy.app", "Access-Control-Allow-Credentials": "true", "Vary": "Origin"}})
    r2 = build_cors_headers("https://devy.app.evil.com", allowed)
    results.append({"id": 2, "input": "evil suffix spoof blocked", "expected": "{}", "actual": str(r2), "passed": r2 == {}})
    r3 = build_cors_headers(None, allowed)
    results.append({"id": 3, "input": "missing origin returns empty", "expected": "{}", "actual": str(r3), "passed": r3 == {}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "OPTIONS",
      path: "/api/v1/checkout",
      headers: { Origin: "https://devy.app.evil.com" },
      body: "(CORS preflight check)",
      status: 403,
      response: "{} (no Access-Control-Allow-Origin header emitted)",
      securityNote: "Combining Access-Control-Allow-Credentials: true with reflected Origin headers exposes private user data to any website.",
    },
    hints: [
      "Return `{}` if `not origin`.",
      "Check `if origin.lower() in {a.lower() for a in allowed_origins}:` and return the 3 CORS headers.",
    ],
  },
  {
    id: "exp-api-12",
    title: "API Rate Limit Headers: Sliding Window & Retry-After",
    track: "backend_apis",
    category: "API RESILIENCE",
    difficulty: "Hard",
    tree_row: 12,
    lesson_order: 12,
    is_free: false,
    description:
      "Compute standard X-RateLimit-Remaining and Retry-After HTTP headers for a sliding-window API limiter.",
    content:
      "Well-behaved APIs return `429 Too Many Requests` along with **`Retry-After`** seconds telling clients exactly when the oldest request inside the active window expires (`oldest + window_sec - now_ts`):\n\n```python\n# Sibling example: prune timestamps older than window_sec\ndef active_hits(hits, now_sec, span):\n    cutoff = now_sec - span\n    return [t for t in hits if t > cutoff]\n```",
    assignment:
      "Complete `evaluate_rate_limit(timestamps, now_ts, limit, window_sec)`: keep only active timestamps strictly greater than `now_ts - window_sec` (`t > now_ts - window_sec`).\n- If `len(active) < limit`: return `{'allowed': True, 'remaining': limit - len(active) - 1, 'retry_after': 0}` (accounting for the current request!).\n- Otherwise: compute `oldest = min(active)` and return `{'allowed': False, 'remaining': 0, 'retry_after': oldest + window_sec - now_ts}`.",
    constraints: [
      "A timestamp expires once `t <= now_ts - window_sec`",
      "When allowed, subtract 1 from `remaining` for the current incoming request",
      "When blocked, `retry_after = min(active) + window_sec - now_ts`",
    ],
    examples: [
      {
        input: "timestamps=[100, 110, 120], now_ts=125, limit=3, window_sec=60",
        output: "{'allowed': False, 'remaining': 0, 'retry_after': 35}",
        explanation: "All 3 hits are inside (65, 125]; oldest hit (100) expires at 160 -> 35s left.",
      },
    ],
    complexities: { time: "O(n)", space: "O(n)" },
    initial_code: `def evaluate_rate_limit(timestamps, now_ts, limit, window_sec):
    pass`,
    expected_output: "{'allowed': False, 'remaining': 0, 'retry_after': 35}",
    hidden_tests: `import json
results = []
try:
    r1 = evaluate_rate_limit([100, 110, 120], 125, 3, 60)
    results.append({"id": 1, "input": "limit reached computes Retry-After=35", "expected": "{'allowed': False, 'remaining': 0, 'retry_after': 35}", "actual": str(r1), "passed": r1 == {"allowed": False, "remaining": 0, "retry_after": 35}})
    r2 = evaluate_rate_limit([10, 110], 125, 3, 60)
    results.append({"id": 2, "input": "expired hit pruned -> 1 remaining", "expected": "{'allowed': True, 'remaining': 1, 'retry_after': 0}", "actual": str(r2), "passed": r2 == {"allowed": True, "remaining": 1, "retry_after": 0}})
    r3 = evaluate_rate_limit([], 100, 1, 30)
    results.append({"id": 3, "input": "first hit fills limit=1 -> 0 remaining", "expected": "{'allowed': True, 'remaining': 0, 'retry_after': 0}", "actual": str(r3), "passed": r3 == {"allowed": True, "remaining": 0, "retry_after": 0}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "POST",
      path: "/api/v1/ai/complete",
      headers: { "X-Client-IP": "203.0.113.9" },
      body: "3/3 requests used in last 60s",
      status: 429,
      response: 'Headers: X-RateLimit-Remaining: 0 · Retry-After: 35',
      securityNote: "Returning accurate Retry-After headers stops well-behaved clients from hammering your API in a retry storm.",
    },
    hints: [
      "Filter `active = [t for t in timestamps if t > now_ts - window_sec]`.",
      "If `len(active) < limit`, return `{'allowed': True, 'remaining': limit - len(active) - 1, 'retry_after': 0}`.",
    ],
  },

  // =========================================================================
  // CHAPTER IV: AEGIS — WEB SECURITY & ATTACK DEFENSE (Modules 13-16)
  // =========================================================================
  {
    id: "exp-api-13",
    title: "XSS Defense: HTML Escaping & Safe URL Schemes",
    track: "backend_apis",
    category: "WEB SECURITY",
    difficulty: "Easy",
    tree_row: 13,
    lesson_order: 13,
    is_free: false,
    description:
      "Neutralize Cross-Site Scripting (XSS) payloads by escaping HTML entities and rejecting javascript:/data: href links.",
    content:
      "Escaping text with **`html.escape(text, quote=True)`** stops `<script>` tags, **but** an attacker can STILL trigger XSS via `<a href=\"javascript:alert(1)\">`! Always validate URL schemes against `('http://', 'https://')` too:\n\n```python\n# Sibling example: safely render an escaped badge span\nimport html\n\ndef render_badge(raw_text):\n    return f'<span>{html.escape(raw_text, quote=True)}</span>'\n```",
    assignment:
      "Complete `sanitize_link(label, url)`: check that `url.strip().lower()` starts with `'https://'` or `'http://'`. If NOT, return `None` (blocking `javascript:`, `data:`, etc.). Otherwise return `f'<a href=\"{safe_url}\">{safe_label}</a>'` where both `safe_url` and `safe_label` are escaped via `html.escape(..., quote=True)`.",
    constraints: [
      "Block `javascript:`, `data:`, `vbscript:`, and relative/empty URLs by returning `None`",
      "Escape BOTH `url.strip()` and `label` using `html.escape(..., quote=True)`",
    ],
    examples: [
      {
        input: "label='<b>Click</b>', url='https://devy.app?a=1&b=2'",
        output: "'<a href=\"https://devy.app?a=1&amp;b=2\">&lt;b&gt;Click&lt;/b&gt;</a>'",
        explanation: "Both attribute and body text are safely HTML-escaped.",
      },
    ],
    complexities: { time: "O(n)", space: "O(n)" },
    initial_code: `def sanitize_link(label, url):
    pass`,
    expected_output: '<a href="https://devy.app?a=1&amp;b=2">&lt;b&gt;Click&lt;/b&gt;</a>',
    hidden_tests: `import json
results = []
try:
    r1 = sanitize_link("<b>Click</b>", "https://devy.app?a=1&b=2")
    results.append({"id": 1, "input": "escapes HTML tags and ampersand", "expected": '<a href="https://devy.app?a=1&amp;b=2">&lt;b&gt;Click&lt;/b&gt;</a>', "actual": str(r1), "passed": r1 == '<a href="https://devy.app?a=1&amp;b=2">&lt;b&gt;Click&lt;/b&gt;</a>'})
    r2 = sanitize_link("Win!", "javascript:alert(1)")
    results.append({"id": 2, "input": "javascript: XSS scheme blocked", "expected": "None", "actual": str(r2), "passed": r2 is None})
    r3 = sanitize_link("Img", "  JaVaScRiPt:void(0)")
    results.append({"id": 3, "input": "mixed-case whitespace javascript: blocked", "expected": "None", "actual": str(r3), "passed": r3 is None})
    r4 = sanitize_link("Docs", 'http://example.com/"x"')
    results.append({"id": 4, "input": "quotes inside href escaped", "expected": '<a href="http://example.com/&quot;x&quot;">Docs</a>', "actual": str(r4), "passed": r4 == '<a href="http://example.com/&quot;x&quot;">Docs</a>'})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "POST",
      path: "/api/v1/profile/bio",
      headers: { "Content-Type": "application/json" },
      body: '{ "label": "<script>", "url": "javascript:alert(1)" }',
      status: 400,
      response: '{ "blocked": "Unsafe URL scheme rejected" }',
      securityNote: "HTML escaping alone does NOT block javascript: href injection — always whitelist http:// and https:// schemes!",
    },
    hints: [
      "Import `html`, strip `clean_url = (url or '').strip()`, and verify `clean_url.lower().startswith(('https://', 'http://'))`.",
      "Escape both `safe_url = html.escape(clean_url, quote=True)` and `safe_label = html.escape(label, quote=True)`.",
    ],
  },
  {
    id: "exp-api-14",
    title: "Path Traversal Defense: Blocking ../../etc/passwd",
    track: "backend_apis",
    category: "WEB SECURITY",
    difficulty: "Medium",
    tree_row: 14,
    lesson_order: 14,
    is_free: false,
    description:
      "Canonicalize user-supplied file paths with posixpath.normpath and enforce strict base-directory containment.",
    content:
      "Simply stripping `'../'` once fails against `'....//'`! The rock-solid defense against **Path Traversal** is to normalize the joined path with `posixpath.normpath` and verify it stays strictly inside `base_dir + '/'`:\n\n```python\n# Sibling example: check normalized containment inside a root folder\nimport posixpath\n\ndef is_inside(root, rel):\n    base = posixpath.normpath(root)\n    full = posixpath.normpath(posixpath.join(base, rel))\n    return full.startswith(base + '/')\n```",
    assignment:
      "Complete `resolve_safe_file_path(base_dir, user_path)`: reject null bytes (`'\\x00'`), leading slashes (absolute paths like `'/etc/passwd'`), or empty paths (`None`). Join `base_dir` and `user_path` with `posixpath.normpath(posixpath.join(base, user_path))` and return the normalized path ONLY if it starts with `base + '/'`; otherwise return `None`.",
    constraints: [
      "Block `../../etc/passwd`, `/etc/passwd`, `base_dir_evil/x` prefix tricks, and `\\x00` null bytes",
      "Watch out for sibling prefix bypass: `'/var/uploads_evil'` starts with `'/var/uploads'` unless you check `base + '/'`!",
    ],
    examples: [
      {
        input: "base_dir='/var/uploads', user_path='avatars/nova.png'",
        output: "'/var/uploads/avatars/nova.png'",
        explanation: "Normalized path stays strictly inside '/var/uploads/'.",
      },
    ],
    complexities: { time: "O(n)", space: "O(n)" },
    initial_code: `def resolve_safe_file_path(base_dir, user_path):
    pass`,
    expected_output: "/var/uploads/avatars/nova.png",
    hidden_tests: `import json
results = []
try:
    r1 = resolve_safe_file_path("/var/uploads", "avatars/nova.png")
    results.append({"id": 1, "input": "normal nested upload", "expected": "/var/uploads/avatars/nova.png", "actual": str(r1), "passed": r1 == "/var/uploads/avatars/nova.png"})
    r2 = resolve_safe_file_path("/var/uploads", "../../etc/passwd")
    results.append({"id": 2, "input": "../ traversal blocked", "expected": "None", "actual": str(r2), "passed": r2 is None})
    r3 = resolve_safe_file_path("/var/uploads", "../uploads_secret/key.pem")
    results.append({"id": 3, "input": "sibling prefix bypass blocked", "expected": "None", "actual": str(r3), "passed": r3 is None})
    r4 = resolve_safe_file_path("/var/uploads", "/etc/shadow")
    results.append({"id": 4, "input": "absolute path blocked", "expected": "None", "actual": str(r4), "passed": r4 is None})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "GET",
      path: "/api/v1/files?name=../../etc/passwd",
      headers: { Accept: "application/octet-stream" },
      body: "normpath('/var/uploads/../../etc/passwd') -> '/etc/passwd'",
      status: 400,
      response: '{ "error": "Invalid file path" }',
      securityNote: "Always check full.startswith(base + '/') with the trailing slash to prevent /uploads_secret sibling bypasses!",
    },
    hints: [
      "Import `posixpath`. Return `None` if `not user_path or '\\x00' in user_path or user_path.startswith('/')`.",
      "Normalize `base = posixpath.normpath(base_dir)` and `full = posixpath.normpath(posixpath.join(base, user_path))`; return `full` if `full.startswith(base + '/')` else `None`.",
    ],
  },
  {
    id: "exp-api-15",
    title: "SSRF Defense: Blocking Private & Cloud Metadata URLs",
    track: "backend_apis",
    category: "WEB SECURITY",
    difficulty: "Hard",
    tree_row: 15,
    lesson_order: 15,
    is_free: false,
    description:
      "Protect webhook fetchers from Server-Side Request Forgery (SSRF) targeting localhost, private LANs, and AWS 169.254.169.254 metadata.",
    content:
      "When your backend fetches a user-supplied webhook URL, an attacker can pass `http://169.254.169.254/latest/meta-data/` to steal AWS IAM credentials! Python's built-in **`urllib.parse.urlparse`** + **`ipaddress.ip_address`** detect private/loopback/link-local IPs cleanly:\n\n```python\n# Sibling example: check whether a string is a private or loopback IP\nimport ipaddress\n\ndef is_internal_ip(host):\n    try:\n        ip = ipaddress.ip_address(host)\n        return ip.is_private or ip.is_loopback or ip.is_link_local\n    except ValueError:\n        return False\n```",
    assignment:
      "Complete `is_safe_webhook_url(url)`: parse `url` with `urllib.parse.urlparse`. Return `True` ONLY when:\n1. Scheme is `'https'`.\n2. Hostname is non-empty and NOT `'localhost'` and does NOT end with `'.local'` or `'.internal'`.\n3. If hostname is an IP literal (`ipaddress.ip_address(host)`), it must NOT be private, loopback, link-local, or reserved (`ip.is_global` must be `True`).",
    constraints: [
      "Require `parsed.scheme == 'https'` (reject `http://`, `file://`, `gopher://`)",
      "Reject `localhost`, `*.local`, `*.internal`, `127.0.0.1`, `169.254.169.254`, `10.0.0.1`, `192.168.1.1`, `::1`",
      "Allow valid public HTTPS URLs like `'https://hooks.slack.com/services/123'`",
    ],
    examples: [
      {
        input: "url='https://169.254.169.254/latest/meta-data/'",
        output: "False",
        explanation: "169.254.169.254 is link-local cloud metadata (not global) -> blocked!",
      },
    ],
    complexities: { time: "O(1)", space: "O(1)" },
    initial_code: `def is_safe_webhook_url(url):
    pass`,
    expected_output: "False",
    hidden_tests: `import json
results = []
try:
    r1 = is_safe_webhook_url("https://hooks.devy.app/v1/notify")
    results.append({"id": 1, "input": "public HTTPS webhook allowed", "expected": "True", "actual": str(r1), "passed": r1 is True})
    r2 = is_safe_webhook_url("http://hooks.devy.app/v1/notify")
    results.append({"id": 2, "input": "plain HTTP rejected", "expected": "False", "actual": str(r2), "passed": r2 is False})
    r3 = is_safe_webhook_url("https://169.254.169.254/latest/meta-data/")
    results.append({"id": 3, "input": "AWS metadata IP blocked", "expected": "False", "actual": str(r3), "passed": r3 is False})
    r4 = is_safe_webhook_url("https://127.0.0.1/admin")
    r5 = is_safe_webhook_url("https://db.internal/keys")
    results.append({"id": 4, "input": "loopback & .internal blocked", "expected": "(False, False)", "actual": str((r4, r5)), "passed": (r4, r5) == (False, False)})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "POST",
      path: "/api/v1/webhooks/test",
      headers: { "Content-Type": "application/json" },
      body: '{ "target_url": "https://169.254.169.254/latest/meta-data/" }',
      status: 400,
      response: '{ "error": "SSRF blocked: non-global destination IP" }',
      securityNote: "In production, also check the DNS-resolved IP right before opening the socket to defeat DNS rebinding!",
    },
    hints: [
      "Import `ipaddress` and `from urllib.parse import urlparse`.",
      "Check `parsed.scheme == 'https'` and `host = (parsed.hostname or '').lower()`; reject `localhost` / `.local` / `.internal`, then `try: return ipaddress.ip_address(host).is_global except ValueError: return True`.",
    ],
  },
  {
    id: "exp-api-16",
    title: "CSRF Defense: Double-Submit Cookie & Constant-Time Check",
    track: "backend_apis",
    category: "WEB SECURITY",
    difficulty: "Hard",
    tree_row: 16,
    lesson_order: 16,
    is_free: false,
    description:
      "Block forged cross-site POST/PUT/DELETE requests using a matching cookie + header CSRF token.",
    content:
      "Browsers automatically send cookies on cross-site requests, so an evil website could trigger hidden forms on your API. **Double-Submit CSRF Protection** stops this with two simple rules:\n- **Read-only requests (`GET`, `HEAD`, `OPTIONS`):** Safe by default — allow without a token.\n- **State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`):** Require a matching `X-CSRF-Token` header and CSRF cookie (verified with **`hmac.compare_digest`**), because other sites can't read your cookie to copy it.\n\n```python\n# Sibling example: safe read-only HTTP methods\nSAFE_HTTP_METHODS = {'GET', 'HEAD', 'OPTIONS'}\n```",
    assignment:
      "Complete `verify_csrf(method, cookie_token, header_token)` to return `True` for safe read-only methods or valid matching CSRF tokens, and `False` otherwise.",
    constraints: [
      "Normalize `method` to uppercase and allow `'GET'`, `'HEAD'`, and `'OPTIONS'` without tokens",
      "For mutating methods, require both tokens to be strings of length `>= 16`",
      "Compare tokens in constant time with `hmac.compare_digest`",
    ],
    examples: [
      {
        input: "method='POST', cookie_token='tok_1234567890abcdef', header_token='tok_1234567890abcdef'",
        output: "True",
        explanation: "State-changing POST carries matching 20-char double-submit tokens.",
      },
    ],
    complexities: { time: "O(n)", space: "O(1)" },
    initial_code: `def verify_csrf(method, cookie_token, header_token):
    pass`,
    expected_output: "True",
    hidden_tests: `import json
results = []
try:
    tok = "csrf_9f8e7d6c5b4a3210"
    r1 = verify_csrf("GET", None, None)
    results.append({"id": 1, "input": "safe GET bypasses CSRF", "expected": "True", "actual": str(r1), "passed": r1 is True})
    r2 = verify_csrf("POST", tok, tok)
    results.append({"id": 2, "input": "matching double-submit POST allowed", "expected": "True", "actual": str(r2), "passed": r2 is True})
    r3 = verify_csrf("DELETE", tok, None)
    results.append({"id": 3, "input": "missing header token blocked", "expected": "False", "actual": str(r3), "passed": r3 is False})
    r4 = verify_csrf("PUT", "short", "short")
    results.append({"id": 4, "input": "weak short token (<16 chars) rejected", "expected": "False", "actual": str(r4), "passed": r4 is False})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
    visual_type: "http_inspector",
    visual_data: {
      method: "POST",
      path: "/api/v1/settings/email",
      headers: {
        Cookie: "csrf=csrf_9f8e7d6c5b4a3210; SameSite=Lax",
        "X-CSRF-Token": "csrf_9f8e7d6c5b4a3210",
      },
      body: '{ "email": "nova@devy.io" }',
      status: 200,
      response: '{ "csrf_verified": true }',
      securityNote: "Cross-origin attacker scripts cannot read your site's CSRF cookie to copy it into X-CSRF-Token.",
    },
    hints: [
      "Start by uppercasing `method` — if it's one of the three read-only HTTP methods (`GET`, `HEAD`, `OPTIONS`), return `True` immediately.",
      "For mutating methods, check both tokens are strings with `len >= 16`, then return `hmac.compare_digest(cookie_token, header_token)`.",
    ],
  },
];

export const BACKEND_API_EXPANSION_LESSONS: Lesson[] = [
  ...BACKEND_API_BEGINNER_LESSONS,
  ...LEGACY_BACKEND_API_LESSONS.map((lesson) => ({
    ...lesson,
    is_free: false,
    lesson_order: lesson.lesson_order + 8,
    tree_row: (lesson.tree_row || lesson.lesson_order) + 8,
  })),
];
