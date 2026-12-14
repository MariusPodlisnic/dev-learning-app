import type { PracticeChallenge } from "../../types/lesson";
import { BACKEND_API_BEGINNER_PRACTICE_DRILLS } from "./backendApiBeginnerModules";

const LEGACY_BACKEND_API_PRACTICE_DRILLS: Record<number, PracticeChallenge[]> = {
  1: [
    {
      id: "exp-api-01-d1",
      title: "Practice Drill: HTTP Status Family Classifier",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `classify_http_status(code)`: return `'success'` for `200..299`, `'redirect'` for `300..399`, `'client_error'` for `400..499`, `'server_error'` for `500..599`, and `'unknown'` otherwise.",
      constraints: ["Use inclusive range checks", "Return lowercase family strings"],
      examples: [{ input: "code=404", output: "'client_error'" }],
      initial_code: `def classify_http_status(code):
    pass`,
      expected_output: "client_error",
      hidden_tests: `import json
results = []
try:
    r1 = classify_http_status(204)
    results.append({"id": 1, "input": "204", "expected": "success", "actual": str(r1), "passed": r1 == "success"})
    r2 = classify_http_status(301)
    results.append({"id": 2, "input": "301", "expected": "redirect", "actual": str(r2), "passed": r2 == "redirect"})
    r3 = classify_http_status(429)
    results.append({"id": 3, "input": "429", "expected": "client_error", "actual": str(r3), "passed": r3 == "client_error"})
    r4 = classify_http_status(503)
    results.append({"id": 4, "input": "503", "expected": "server_error", "actual": str(r4), "passed": r4 == "server_error"})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Check `200 <= code < 300`, `300 <= code < 400`, `400 <= code < 500`, `500 <= code < 600`."],
      xpReward: 30,
    },
    {
      id: "exp-api-01-d2",
      title: "Applied Challenge: Problem Details Error Builder (RFC 9457)",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `build_problem_detail(status, title, detail, instance=None)`: return a dict with keys `'status'`, `'title'`, `'detail'`, and include `'instance'` ONLY when `instance` is truthy.",
      constraints: ["Omit `'instance'` when `instance` is `None` or `''`"],
      examples: [{ input: "404, 'Not Found', 'Order 9 missing', '/orders/9'", output: "{'status': 404, 'title': 'Not Found', 'detail': 'Order 9 missing', 'instance': '/orders/9'}" }],
      initial_code: `def build_problem_detail(status, title, detail, instance=None):
    pass`,
      expected_output: "{'status': 404, 'title': 'Not Found', 'detail': 'Order 9 missing', 'instance': '/orders/9'}",
      hidden_tests: `import json
results = []
try:
    r1 = build_problem_detail(404, "Not Found", "Order 9 missing", "/orders/9")
    results.append({"id": 1, "input": "with instance", "expected": "4 keys", "actual": str(r1), "passed": r1 == {"status": 404, "title": "Not Found", "detail": "Order 9 missing", "instance": "/orders/9"}})
    r2 = build_problem_detail(500, "Server Error", "DB down")
    results.append({"id": 2, "input": "without instance", "expected": "3 keys", "actual": str(r2), "passed": r2 == {"status": 500, "title": "Server Error", "detail": "DB down"}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Build the base dict first, then `if instance: body['instance'] = instance`."],
      xpReward: 40,
    },
  ],
  2: [
    {
      id: "exp-api-02-d1",
      title: "Practice Drill: Reverse Route URL Builder",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `build_route_url(pattern, params)`: replace each `:name` segment in `pattern` using `params[name]`. If any required param is missing, return `None`.",
      constraints: ["Preserve leading `'/'`", "Return `None` if a `:param` key is missing from `params`"],
      examples: [{ input: "'/teams/:team/users/:id', {'team': 'core', 'id': 7}", output: "'/teams/core/users/7'" }],
      initial_code: `def build_route_url(pattern, params):
    pass`,
      expected_output: "/teams/core/users/7",
      hidden_tests: `import json
results = []
try:
    r1 = build_route_url("/teams/:team/users/:id", {"team": "core", "id": 7})
    results.append({"id": 1, "input": "all params present", "expected": "/teams/core/users/7", "actual": str(r1), "passed": r1 == "/teams/core/users/7"})
    r2 = build_route_url("/teams/:team/users/:id", {"team": "core"})
    results.append({"id": 2, "input": "missing param returns None", "expected": "None", "actual": str(r2), "passed": r2 is None})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Split `pattern.strip('/').split('/')`, map `:k` to `str(params[k])` or return `None` if `k not in params`."],
      xpReward: 30,
    },
    {
      id: "exp-api-02-d2",
      title: "Applied Challenge: First-Match Route Table Dispatch",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `find_route_handler(method, path, routes)`: `routes` is a list of `(route_method, pattern, handler_name)`. Return `(handler_name, params)` for the first entry where `route_method.upper() == method.upper()` and `pattern` matches `path` (supporting `:param` segments); return `(None, {})` if none matches.",
      constraints: ["Match HTTP method case-insensitively", "Return first matching `(handler_name, params)`"],
      examples: [{ input: "'GET', '/items/5', [('GET', '/items/:id', 'get_item')]", output: "('get_item', {'id': '5'})" }],
      initial_code: `def find_route_handler(method, path, routes):
    pass`,
      expected_output: "('get_item', {'id': '5'})",
      hidden_tests: `import json
results = []
try:
    table = [("GET", "/items/:id", "get_item"), ("DELETE", "/items/:id", "delete_item")]
    r1 = find_route_handler("delete", "/items/5/", table)
    results.append({"id": 1, "input": "matches method + param", "expected": "('delete_item', {'id': '5'})", "actual": str(r1), "passed": r1 == ("delete_item", {"id": "5"})})
    r2 = find_route_handler("POST", "/items/5", table)
    results.append({"id": 2, "input": "wrong method -> no match", "expected": "(None, {})", "actual": str(r2), "passed": r2 == (None, {})})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Check method equality first, then split both pattern and path on `'/'` after `.strip('/')`."],
      xpReward: 40,
    },
  ],
  3: [
    {
      id: "exp-api-03-d1",
      title: "Practice Drill: Query String Parser",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `parse_query_string(qs)`: strip a leading `'?'` if present, split on `'&'`, decode `%XX` escapes via `urllib.parse.unquote_plus`, and return a dict of `key -> value` (last value wins, skip empty pairs without `'='`).",
      constraints: ["Use `urllib.parse.unquote_plus` on keys and values", "Handle empty string `''` -> `{}`"],
      examples: [{ input: "'?q=hello+world&page=2'", output: "{'q': 'hello world', 'page': '2'}" }],
      initial_code: `def parse_query_string(qs):
    pass`,
      expected_output: "{'q': 'hello world', 'page': '2'}",
      hidden_tests: `import json
results = []
try:
    r1 = parse_query_string("?q=hello+world&page=2")
    results.append({"id": 1, "input": "decodes + and leading ?", "expected": "{'q': 'hello world', 'page': '2'}", "actual": str(r1), "passed": r1 == {"q": "hello world", "page": "2"}})
    r2 = parse_query_string("tag=a%2Fb&empty=")
    results.append({"id": 2, "input": "percent-encoding + empty value", "expected": "{'tag': 'a/b', 'empty': ''}", "actual": str(r2), "passed": r2 == {"tag": "a/b", "empty": ""}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Import `from urllib.parse import unquote_plus`, strip `'?'`, split on `'&'`, and split each pair with `.split('=', 1)`."],
      xpReward: 30,
    },
    {
      id: "exp-api-03-d2",
      title: "Applied Challenge: Multi-Field Sort Whitelist",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `parse_sort_spec(sort_str, allowed_fields)`: given a comma-separated sort string like `'-price,name'` (where leading `'-'` means `'DESC'`, otherwise `'ASC'`), return a list of `(field, direction)` tuples keeping ONLY fields in `allowed_fields`.",
      constraints: ["Strip whitespace around each token", "Drop unknown fields silently"],
      examples: [{ input: "'-price, evil, name', ['price', 'name']", output: "[('price', 'DESC'), ('name', 'ASC')]" }],
      initial_code: `def parse_sort_spec(sort_str, allowed_fields):
    pass`,
      expected_output: "[('price', 'DESC'), ('name', 'ASC')]",
      hidden_tests: `import json
results = []
try:
    r1 = parse_sort_spec("-price, evil, name", ["price", "name"])
    results.append({"id": 1, "input": "filters out unknown sort field", "expected": "[('price', 'DESC'), ('name', 'ASC')]", "actual": str(r1), "passed": r1 == [("price", "DESC"), ("name", "ASC")]})
    r2 = parse_sort_spec("", ["price"])
    results.append({"id": 2, "input": "empty string", "expected": "[]", "actual": str(r2), "passed": r2 == []})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["For each piece in `sort_str.split(',')`, check `startswith('-')` to decide `'DESC'` vs `'ASC'` before checking `field in allowed_fields`."],
      xpReward: 40,
    },
  ],
  4: [
    {
      id: "exp-api-04-d1",
      title: "Practice Drill: Security Headers Middleware Helper",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `apply_security_headers(response_headers)`: return a NEW dict containing all existing headers plus defaults `'X-Content-Type-Options': 'nosniff'` and `'X-Frame-Options': 'DENY'` (without mutating the input dict).",
      constraints: ["Do not mutate `response_headers`", "Ensure both security headers are set"],
      examples: [{ input: "{'Content-Type': 'application/json'}", output: "{'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY'}" }],
      initial_code: `def apply_security_headers(response_headers):
    pass`,
      expected_output: "{'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY'}",
      hidden_tests: `import json
results = []
try:
    orig = {"Content-Type": "application/json"}
    r1 = apply_security_headers(orig)
    results.append({"id": 1, "input": "adds security headers", "expected": "3 headers", "actual": str(r1), "passed": r1 == {"Content-Type": "application/json", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY"}})
    results.append({"id": 2, "input": "does not mutate input", "expected": "1 key", "actual": str(len(orig)), "passed": len(orig) == 1})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Copy first with `out = dict(response_headers)` and set both keys."],
      xpReward: 30,
    },
    {
      id: "exp-api-04-d2",
      title: "Applied Challenge: Request Timing & Audit Logger",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `audit_pipeline(request, steps)`: run each callable `step(req)` sequentially on `request` and record each step's `step.__name__` in `log`. If any step returns a dict with `'status' >= 400`, stop early and return `(res, log)`; otherwise return the last result and `log`.",
      constraints: ["Stop immediately when a step returns `status >= 400`", "Always return `(last_res, log)`"],
      examples: [{ input: "request={}, steps=[auth_fail, handler]", output: "({'status': 401}, ['auth_fail'])" }],
      initial_code: `def audit_pipeline(request, steps):
    pass`,
      expected_output: "({'status': 401}, ['auth_fail'])",
      hidden_tests: `import json
results = []
try:
    def auth_ok(r): return {"status": 200, "step": "auth"}
    def auth_fail(r): return {"status": 401}
    def handler(r): return {"status": 200, "done": True}
    r1 = audit_pipeline({}, [auth_ok, handler])
    results.append({"id": 1, "input": "all succeed", "expected": "({'status': 200, 'done': True}, ['auth_ok', 'handler'])", "actual": str(r1), "passed": r1 == ({"status": 200, "done": True}, ["auth_ok", "handler"])})
    r2 = audit_pipeline({}, [auth_fail, handler])
    results.append({"id": 2, "input": "401 short-circuits", "expected": "({'status': 401}, ['auth_fail'])", "actual": str(r2), "passed": r2 == ({"status": 401}, ["auth_fail"])})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Loop over `steps`, append `step.__name__`, call `res = step(request)`, and `if res.get('status', 200) >= 400: return (res, log)`."],
      xpReward: 40,
    },
  ],
  5: [
    {
      id: "exp-api-05-d1",
      title: "Practice Drill: Basic Auth Header Decoder",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `decode_basic_auth(header_val)`: given `'Basic <base64>'`, decode Base64 to `'user:pass'` and return `(user, password)`; return `None` if scheme is not Basic, Base64 is invalid, or `':'` is missing.",
      constraints: ["Match `'Basic'` case-insensitively", "Split credentials on first `':'` with `.split(':', 1)`"],
      examples: [{ input: "'Basic YWRtaW46czNjcmV0'", output: "('admin', 's3cret')" }],
      initial_code: `def decode_basic_auth(header_val):
    pass`,
      expected_output: "('admin', 's3cret')",
      hidden_tests: `import json
results = []
try:
    r1 = decode_basic_auth("Basic YWRtaW46czNjcmV0")
    results.append({"id": 1, "input": "valid Basic header", "expected": "('admin', 's3cret')", "actual": str(r1), "passed": r1 == ("admin", "s3cret")})
    r2 = decode_basic_auth("Bearer abc")
    results.append({"id": 2, "input": "Bearer rejected", "expected": "None", "actual": str(r2), "passed": r2 is None})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Use `base64.b64decode(parts[1]).decode('utf-8')` inside a `try/except Exception` block."],
      xpReward: 30,
    },
    {
      id: "exp-api-05-d2",
      title: "Applied Challenge: API Key Prefix & Constant-Time Matcher",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `verify_api_key(headers, expected_key)`: read `'x-api-key'` case-insensitively from `headers`, verify it starts with `'dk_live_'`, and compare against `expected_key` using `hmac.compare_digest`.",
      constraints: ["Header lookup must be case-insensitive", "Use `hmac.compare_digest`"],
      examples: [{ input: "{'X-API-Key': 'dk_live_99'}, 'dk_live_99'", output: "True" }],
      initial_code: `def verify_api_key(headers, expected_key):
    pass`,
      expected_output: "True",
      hidden_tests: `import json
results = []
try:
    r1 = verify_api_key({"X-API-Key": "dk_live_99"}, "dk_live_99")
    results.append({"id": 1, "input": "matching live key", "expected": "True", "actual": str(r1), "passed": r1 is True})
    r2 = verify_api_key({"x-api-key": "dk_test_99"}, "dk_test_99")
    results.append({"id": 2, "input": "non-live prefix rejected", "expected": "False", "actual": str(r2), "passed": r2 is False})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Find `k.lower() == 'x-api-key'`, check `val.startswith('dk_live_')`, then `hmac.compare_digest(val, expected_key)`."],
      xpReward: 40,
    },
  ],
  6: [
    {
      id: "exp-api-06-d1",
      title: "Practice Drill: Encode Modular Password Hash Record",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `format_password_record(password, salt, iterations=10000)`: derive PBKDF2-HMAC-SHA256 hex digest and return the formatted storage string `f'pbkdf2_sha256${iterations}${salt}${hex_digest}'`.",
      constraints: ["Use `hashlib.pbkdf2_hmac('sha256', ...)`", "Separate the 4 fields with `'$'`"],
      examples: [{ input: "'pw', 's1', 100", output: "'pbkdf2_sha256$100$s1$<hex>'" }],
      initial_code: `def format_password_record(password, salt, iterations=10000):
    pass`,
      expected_output: "pbkdf2_sha256$100$s1$...",
      hidden_tests: `import hashlib, json
results = []
try:
    h = hashlib.pbkdf2_hmac("sha256", b"pw", b"s1", 100).hex()
    r1 = format_password_record("pw", "s1", 100)
    expected_str = "pbkdf2_sha256$100$s1$" + h
    results.append({"id": 1, "input": "formatted storage string", "expected": expected_str, "actual": str(r1), "passed": r1 == expected_str})
    r2 = format_password_record("pw", "s2", 100)
    results.append({"id": 2, "input": "different salt yields different hash", "expected": "differs", "actual": str(r2 != r1), "passed": isinstance(r2, str) and r2 != r1 and r2.startswith("pbkdf2_sha256$100$s2$")})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Compute `digest = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), iterations).hex()`."],
      xpReward: 30,
    },
    {
      id: "exp-api-06-d2",
      title: "Applied Challenge: Webhook HMAC-SHA256 Signature Verifier",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `verify_webhook_signature(payload_str, secret, sig_header)`: given `sig_header` in `'sha256=<hex>'` format, compute `hmac.new(secret.encode(), payload_str.encode(), hashlib.sha256).hexdigest()` and verify with `hmac.compare_digest`.",
      constraints: ["Require `sig_header` to start with `'sha256='`", "Use `hmac.compare_digest`"],
      examples: [{ input: "'{\"ok\":1}', 'sec', 'sha256=<valid>'", output: "True" }],
      initial_code: `def verify_webhook_signature(payload_str, secret, sig_header):
    pass`,
      expected_output: "True",
      hidden_tests: `import hashlib, hmac, json
results = []
try:
    sig = "sha256=" + hmac.new(b"sec", b'{"ok":1}', hashlib.sha256).hexdigest()
    r1 = verify_webhook_signature('{"ok":1}', "sec", sig)
    results.append({"id": 1, "input": "valid webhook sig", "expected": "True", "actual": str(r1), "passed": r1 is True})
    r2 = verify_webhook_signature('{"ok":2}', "sec", sig)
    results.append({"id": 2, "input": "tampered body rejected", "expected": "False", "actual": str(r2), "passed": r2 is False})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Compute `expected = 'sha256=' + hmac.new(secret.encode(), payload_str.encode(), hashlib.sha256).hexdigest()` and compare with `hmac.compare_digest`."],
      xpReward: 40,
    },
  ],
  7: [
    {
      id: "exp-api-07-d1",
      title: "Practice Drill: OAuth2 Scope Guard",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `has_required_scopes(token_scopes, required_scopes)`: return `True` if every scope in `required_scopes` is present in `token_scopes` (or if `'*'` is in `token_scopes`), else `False`.",
      constraints: ["Wildcard `'*'` grants all scopes", "Empty `required_scopes` returns `True`"],
      examples: [{ input: "['read:users', 'write:posts'], ['read:users']", output: "True" }],
      initial_code: `def has_required_scopes(token_scopes, required_scopes):
    pass`,
      expected_output: "True",
      hidden_tests: `import json
results = []
try:
    r1 = has_required_scopes(["read:users", "write:posts"], ["read:users"])
    results.append({"id": 1, "input": "scope satisfied", "expected": "True", "actual": str(r1), "passed": r1 is True})
    r2 = has_required_scopes(["read:users"], ["read:users", "delete:users"])
    results.append({"id": 2, "input": "missing scope denied", "expected": "False", "actual": str(r2), "passed": r2 is False})
    r3 = has_required_scopes(["*"], ["delete:users"])
    results.append({"id": 3, "input": "wildcard grants all", "expected": "True", "actual": str(r3), "passed": r3 is True})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Convert `token_scopes` to a `set` and check `'*' in s or set(required_scopes).issubset(s)`."],
      xpReward: 30,
    },
    {
      id: "exp-api-07-d2",
      title: "Applied Challenge: Multi-Tenant Organization Isolation",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `filter_tenant_records(actor, records)`: given `actor = {'org_id': ..., 'role': ...}` and list of record dicts (`{'id': ..., 'org_id': ..., 'visibility': 'public'|'private'}`), return records in the same `org_id` that are either `'public'` OR accessible because `actor['role'] == 'admin'`.",
      constraints: ["NEVER leak records from another `org_id`, even for an org admin!"],
      examples: [{ input: "{'org_id': 1, 'role': 'member'}, [{'id': 1, 'org_id': 1, 'visibility': 'public'}, {'id': 2, 'org_id': 2, 'visibility': 'public'}]", output: "[{'id': 1, 'org_id': 1, 'visibility': 'public'}]" }],
      initial_code: `def filter_tenant_records(actor, records):
    pass`,
      expected_output: "[{'id': 1, 'org_id': 1, 'visibility': 'public'}]",
      hidden_tests: `import json
results = []
try:
    recs = [{"id": 1, "org_id": 1, "visibility": "public"}, {"id": 2, "org_id": 1, "visibility": "private"}, {"id": 3, "org_id": 2, "visibility": "public"}]
    r1 = filter_tenant_records({"org_id": 1, "role": "member"}, recs)
    results.append({"id": 1, "input": "member sees only own org public", "expected": "[id 1]", "actual": str(r1), "passed": isinstance(r1, list) and [x["id"] for x in r1] == [1]})
    r2 = filter_tenant_records({"org_id": 1, "role": "admin"}, recs)
    results.append({"id": 2, "input": "org admin sees org 1 only (no cross-tenant leak)", "expected": "[id 1, id 2]", "actual": str(r2), "passed": isinstance(r2, list) and [x["id"] for x in r2] == [1, 2]})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Require `r['org_id'] == actor['org_id']` AND `(r['visibility'] == 'public' or actor.get('role') == 'admin')`."],
      xpReward: 40,
    },
  ],
  8: [
    {
      id: "exp-api-08-d1",
      title: "Practice Drill: Sign an HS256 JWT Token",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `sign_jwt(payload, secret)`: encode header `{'alg': 'HS256', 'typ': 'JWT'}` and `payload` using compact JSON (`separators=(',', ':')`) + unpadded Base64URL, sign `f'{h}.{p}'` with HMAC-SHA256, and return `f'{h}.{p}.{sig}'`.",
      constraints: ["Strip trailing `'='` from all three Base64URL segments"],
      examples: [{ input: "{'sub': 'u1'}, 'sec'", output: "'eyJ...'" }],
      initial_code: `def sign_jwt(payload, secret):
    pass`,
      expected_output: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      hidden_tests: `import base64, hashlib, hmac, json
results = []
try:
    tok = sign_jwt({"sub": "u1"}, "sec")
    parts = tok.split(".") if isinstance(tok, str) else []
    ok_len = len(parts) == 3 and all("=" not in p for p in parts)
    exp_sig = base64.urlsafe_b64encode(hmac.new(b"sec", f"{parts[0]}.{parts[1]}".encode(), hashlib.sha256).digest()).rstrip(b"=").decode() if ok_len else ""
    results.append({"id": 1, "input": "3 unpadded segments + valid HMAC", "expected": "True", "actual": str(ok_len and parts[2] == exp_sig), "passed": ok_len and parts[2] == exp_sig})
    dec = json.loads(base64.urlsafe_b64decode(parts[1] + "=" * (-len(parts[1]) % 4))) if ok_len else None
    results.append({"id": 2, "input": "decoded payload matches", "expected": "{'sub': 'u1'}", "actual": str(dec), "passed": dec == {"sub": "u1"}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Use `base64.urlsafe_b64encode(json.dumps(obj, separators=(',', ':')).encode()).rstrip(b'=').decode()`."],
      xpReward: 30,
    },
    {
      id: "exp-api-08-d2",
      title: "Applied Challenge: Token Revocation & Clock-Skew Guard",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `is_token_active(claims, now_ts, revoked_jtis, skew_sec=30)`: return `True` if `claims.get('jti')` is NOT in `revoked_jtis`, `now_ts < claims['exp'] + skew_sec`, and (if `'nbf'` is present) `now_ts + skew_sec >= claims['nbf']`; else `False`.",
      constraints: ["Reject revoked `jti` IDs immediately", "Respect `skew_sec` tolerance on `exp` and optional `nbf`"],
      examples: [{ input: "{'jti': 't1', 'exp': 1000}, 1010, set(), 30", output: "True" }],
      initial_code: `def is_token_active(claims, now_ts, revoked_jtis, skew_sec=30):
    pass`,
      expected_output: "True",
      hidden_tests: `import json
results = []
try:
    r1 = is_token_active({"jti": "t1", "exp": 1000}, 1010, set(), 30)
    results.append({"id": 1, "input": "within clock skew allowed", "expected": "True", "actual": str(r1), "passed": r1 is True})
    r2 = is_token_active({"jti": "t1", "exp": 2000}, 1000, {"t1"}, 30)
    results.append({"id": 2, "input": "revoked jti blocked", "expected": "False", "actual": str(r2), "passed": r2 is False})
    r3 = is_token_active({"jti": "t2", "exp": 2000, "nbf": 1500}, 1400, set(), 30)
    results.append({"id": 3, "input": "not-before (nbf) future token blocked", "expected": "False", "actual": str(r3), "passed": r3 is False})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Check `jti in revoked_jtis`, then `now_ts >= claims['exp'] + skew_sec`, then optional `'nbf'`."],
      xpReward: 40,
    },
  ],
  9: [
    {
      id: "exp-api-09-d1",
      title: "Practice Drill: Mass-Assignment Field Allowlist",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `pick_allowed_fields(payload, allowed_keys)`: return a new dict containing ONLY keys present in both `payload` and `allowed_keys` (blocking attackers from injecting `is_admin: True` or `role: 'admin'`).",
      constraints: ["Ignore any key not in `allowed_keys`", "Do not mutate `payload`"],
      examples: [{ input: "{'name': 'Nova', 'is_admin': True}, ['name', 'bio']", output: "{'name': 'Nova'}" }],
      initial_code: `def pick_allowed_fields(payload, allowed_keys):
    pass`,
      expected_output: "{'name': 'Nova'}",
      hidden_tests: `import json
results = []
try:
    r1 = pick_allowed_fields({"name": "Nova", "is_admin": True}, ["name", "bio"])
    results.append({"id": 1, "input": "strips is_admin", "expected": "{'name': 'Nova'}", "actual": str(r1), "passed": r1 == {"name": "Nova"}})
    r2 = pick_allowed_fields({"role": "admin"}, ["name"])
    results.append({"id": 2, "input": "all blocked returns empty dict", "expected": "{}", "actual": str(r2), "passed": r2 == {}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Use `{k: v for k, v in payload.items() if k in allowed_set}`."],
      xpReward: 30,
    },
    {
      id: "exp-api-09-d2",
      title: "Applied Challenge: Idempotency Key Cache Guard",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `process_idempotent_charge(store, key, amount)`: if `key` is already in `store`, return `(True, store[key])` (replayed response, no duplicate charge); otherwise save `{'charged': amount}` under `store[key]` and return `(False, store[key])`.",
      constraints: ["Never overwrite an existing idempotency key entry", "Return `(replayed_bool, response_dict)`"],
      examples: [{ input: "{}, 'idem_1', 50", output: "(False, {'charged': 50})" }],
      initial_code: `def process_idempotent_charge(store, key, amount):
    pass`,
      expected_output: "(False, {'charged': 50})",
      hidden_tests: `import json
results = []
try:
    s = {}
    r1 = process_idempotent_charge(s, "k1", 50)
    r2 = process_idempotent_charge(s, "k1", 999)
    results.append({"id": 1, "input": "first charge executes", "expected": "(False, {'charged': 50})", "actual": str(r1), "passed": r1 == (False, {"charged": 50})})
    results.append({"id": 2, "input": "duplicate retry replays original 50", "expected": "(True, {'charged': 50})", "actual": str(r2), "passed": r2 == (True, {"charged": 50})})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Check `if key in store: return (True, store[key])` before writing `store[key] = {'charged': amount}`."],
      xpReward: 40,
    },
  ],
  10: [
    {
      id: "exp-api-10-d1",
      title: "Practice Drill: Cache-Control Header Builder",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `build_cache_control(is_private, max_age, must_revalidate=False)`: if `max_age <= 0`, return `'no-store'`; otherwise join `'private'` or `'public'`, `f'max-age={max_age}'`, and optional `'must-revalidate'` with `', '`.",
      constraints: ["Return `'no-store'` whenever `max_age <= 0`"],
      examples: [{ input: "False, 300, True", output: "'public, max-age=300, must-revalidate'" }],
      initial_code: `def build_cache_control(is_private, max_age, must_revalidate=False):
    pass`,
      expected_output: "public, max-age=300, must-revalidate",
      hidden_tests: `import json
results = []
try:
    r1 = build_cache_control(False, 300, True)
    results.append({"id": 1, "input": "public + revalidate", "expected": "public, max-age=300, must-revalidate", "actual": str(r1), "passed": r1 == "public, max-age=300, must-revalidate"})
    r2 = build_cache_control(True, 0, False)
    results.append({"id": 2, "input": "zero max_age -> no-store", "expected": "no-store", "actual": str(r2), "passed": r2 == "no-store"})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Build a `parts` list and return `', '.join(parts)`."],
      xpReward: 30,
    },
    {
      id: "exp-api-10-d2",
      title: "Applied Challenge: Optimistic Concurrency via If-Match",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `can_update_with_etag(current_etag, if_match_header)`: return `200` if `if_match_header` is `'*'` or matches `current_etag` (after stripping whitespace), `428` (Precondition Required) if `if_match_header` is missing/empty, and `412` (Precondition Failed) on mismatch.",
      constraints: ["Return `428` when `if_match_header` is `None` or blank", "Return `412` on version conflict"],
      examples: [{ input: "'\"v2\"', '\"v1\"'", output: "412" }],
      initial_code: `def can_update_with_etag(current_etag, if_match_header):
    pass`,
      expected_output: "412",
      hidden_tests: `import json
results = []
try:
    r1 = can_update_with_etag('"v2"', '"v2"')
    results.append({"id": 1, "input": "matching etag -> 200", "expected": "200", "actual": str(r1), "passed": r1 == 200})
    r2 = can_update_with_etag('"v2"', '"v1"')
    results.append({"id": 2, "input": "stale etag -> 412", "expected": "412", "actual": str(r2), "passed": r2 == 412})
    r3 = can_update_with_etag('"v2"', None)
    results.append({"id": 3, "input": "missing If-Match -> 428", "expected": "428", "actual": str(r3), "passed": r3 == 428})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Check `if not if_match_header or not if_match_header.strip(): return 428` first."],
      xpReward: 40,
    },
  ],
  11: [
    {
      id: "exp-api-11-d1",
      title: "Practice Drill: CORS Preflight Method Validator",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `is_preflight_allowed(origin, req_method, allowed_origins, allowed_methods)`: return `True` ONLY when `origin` is in `allowed_origins` (exact case-insensitive) AND `req_method.upper()` is in `allowed_methods`.",
      constraints: ["Reject missing origin or disallowed HTTP method"],
      examples: [{ input: "'https://devy.app', 'PATCH', ['https://devy.app'], ['GET', 'PATCH']", output: "True" }],
      initial_code: `def is_preflight_allowed(origin, req_method, allowed_origins, allowed_methods):
    pass`,
      expected_output: "True",
      hidden_tests: `import json
results = []
try:
    r1 = is_preflight_allowed("https://devy.app", "patch", ["https://devy.app"], ["GET", "PATCH"])
    results.append({"id": 1, "input": "origin & method allowed", "expected": "True", "actual": str(r1), "passed": r1 is True})
    r2 = is_preflight_allowed("https://devy.app", "DELETE", ["https://devy.app"], ["GET", "PATCH"])
    results.append({"id": 2, "input": "disallowed method blocked", "expected": "False", "actual": str(r2), "passed": r2 is False})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Normalize both allowlists into lowercase/uppercase sets and check membership."],
      xpReward: 30,
    },
    {
      id: "exp-api-11-d2",
      title: "Applied Challenge: Strict Content-Security-Policy (CSP) Builder",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `build_csp_header(directives)`: given a dict like `{'default-src': [\"'self'\"], 'img-src': [\"'self'\", 'https:']}`, format sorted directives as `\"default-src 'self'; img-src 'self' https:\"`.",
      constraints: ["Sort directive names alphabetically", "Separate directives with `'; '`"],
      examples: [{ input: "{'img-src': ['https:'], 'default-src': [\"'self'\"]}", output: "\"default-src 'self'; img-src https:\"" }],
      initial_code: `def build_csp_header(directives):
    pass`,
      expected_output: "default-src 'self'; img-src https:",
      hidden_tests: `import json
results = []
try:
    r1 = build_csp_header({"img-src": ["https:"], "default-src": ["'self'"]})
    results.append({"id": 1, "input": "sorted CSP policy", "expected": "default-src 'self'; img-src https:", "actual": str(r1), "passed": r1 == "default-src 'self'; img-src https:"})
    r2 = build_csp_header({"script-src": ["'self'", "https://cdn.devy.app"]})
    results.append({"id": 2, "input": "multiple sources joined by space", "expected": "script-src 'self' https://cdn.devy.app", "actual": str(r2), "passed": r2 == "script-src 'self' https://cdn.devy.app"})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Use `'; '.join(f\"{k} {' '.join(directives[k])}\" for k in sorted(directives))`."],
      xpReward: 40,
    },
  ],
  12: [
    {
      id: "exp-api-12-d1",
      title: "Practice Drill: Per-Tier Rate Quota Resolver",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `get_tier_limit(plan, is_burst=False)`: return requests/min limit: `'free'` -> `30`, `'pro'` -> `300`, `'enterprise'` -> `3000`, unknown -> `10`. If `is_burst` is `True`, double the limit.",
      constraints: ["Default unknown plans to `10`", "Double the base limit when `is_burst=True`"],
      examples: [{ input: "'pro', True", output: "600" }],
      initial_code: `def get_tier_limit(plan, is_burst=False):
    pass`,
      expected_output: "600",
      hidden_tests: `import json
results = []
try:
    r1 = get_tier_limit("pro", True)
    results.append({"id": 1, "input": "pro burst", "expected": "600", "actual": str(r1), "passed": r1 == 600})
    r2 = get_tier_limit("guest", False)
    results.append({"id": 2, "input": "unknown tier defaults to 10", "expected": "10", "actual": str(r2), "passed": r2 == 10})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Lookup in `{'free': 30, 'pro': 300, 'enterprise': 3000}.get(plan, 10)` and multiply by `2 if is_burst else 1`."],
      xpReward: 30,
    },
    {
      id: "exp-api-12-d2",
      title: "Applied Challenge: Fixed-Window Burst Counter",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `count_current_window(timestamps, now_ts, window_sec)`: compute the current bucket id `bucket = now_ts // window_sec` and count how many timestamps fall in that same bucket (`t // window_sec == bucket`).",
      constraints: ["Use integer floor division `//` for fixed window alignment"],
      examples: [{ input: "[59, 60, 61, 119], 100, 60", output: "3" }],
      initial_code: `def count_current_window(timestamps, now_ts, window_sec):
    pass`,
      expected_output: "3",
      hidden_tests: `import json
results = []
try:
    r1 = count_current_window([59, 60, 61, 119], 100, 60)
    results.append({"id": 1, "input": "bucket 1 has 3 hits", "expected": "3", "actual": str(r1), "passed": r1 == 3})
    r2 = count_current_window([10, 20], 100, 60)
    results.append({"id": 2, "input": "older bucket hits excluded", "expected": "0", "actual": str(r2), "passed": r2 == 0})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Return `sum(1 for t in timestamps if t // window_sec == now_ts // window_sec)`."],
      xpReward: 40,
    },
  ],
  13: [
    {
      id: "exp-api-13-d1",
      title: "Practice Drill: Safe Comment HTML Renderer",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `render_safe_comment(author, body)`: escape both `author` and `body` via `html.escape(..., quote=True)` and return `f'<p><strong>{safe_author}</strong>: {safe_body}</p>'`.",
      constraints: ["Escape `<`, `>`, `&`, `\"`, and `'`"],
      examples: [{ input: "'Ada', '<script>x()</script>'", output: "'<p><strong>Ada</strong>: &lt;script&gt;x()&lt;/script&gt;</p>'" }],
      initial_code: `def render_safe_comment(author, body):
    pass`,
      expected_output: "<p><strong>Ada</strong>: &lt;script&gt;x()&lt;/script&gt;</p>",
      hidden_tests: `import json
results = []
try:
    r1 = render_safe_comment("Ada", "<script>x()</script>")
    results.append({"id": 1, "input": "script tag escaped", "expected": "<p><strong>Ada</strong>: &lt;script&gt;x()&lt;/script&gt;</p>", "actual": str(r1), "passed": r1 == "<p><strong>Ada</strong>: &lt;script&gt;x()&lt;/script&gt;</p>"})
    r2 = render_safe_comment('A&B', '"hi"')
    results.append({"id": 2, "input": "ampersand & quotes escaped", "expected": "<p><strong>A&amp;B</strong>: &quot;hi&quot;</p>", "actual": str(r2), "passed": r2 == "<p><strong>A&amp;B</strong>: &quot;hi&quot;</p>"})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Import `html` and escape both inputs with `html.escape(..., quote=True)`."],
      xpReward: 30,
    },
    {
      id: "exp-api-13-d2",
      title: "Applied Challenge: Open Redirect Blocker",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `sanitize_redirect_path(next_url)`: return `next_url` ONLY if it is a safe relative internal path starting with a single `'/'` (NOT `'//'`, NOT containing `'\\\\'`, NOT starting with `'http'` or `'javascript:'`); otherwise return `'/'`.",
      constraints: ["Block protocol-relative `'//evil.com'` and backslash `'\\\\evil.com'` bypasses"],
      examples: [{ input: "'//evil.com/phish'", output: "'/'" }],
      initial_code: `def sanitize_redirect_path(next_url):
    pass`,
      expected_output: "/",
      hidden_tests: `import json
results = []
try:
    r1 = sanitize_redirect_path("/dashboard?tab=pro")
    results.append({"id": 1, "input": "safe relative path allowed", "expected": "/dashboard?tab=pro", "actual": str(r1), "passed": r1 == "/dashboard?tab=pro"})
    r2 = sanitize_redirect_path("//evil.com/phish")
    results.append({"id": 2, "input": "protocol-relative // blocked", "expected": "/", "actual": str(r2), "passed": r2 == "/"})
    r3 = sanitize_redirect_path("/\\evil.com")
    results.append({"id": 3, "input": "backslash bypass blocked", "expected": "/", "actual": str(r3), "passed": r3 == "/"})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Require `isinstance(next_url, str) and next_url.startswith('/') and not next_url.startswith('//') and '\\\\' not in next_url`."],
      xpReward: 40,
    },
  ],
  14: [
    {
      id: "exp-api-14-d1",
      title: "Practice Drill: Upload Extension & Double-Dot Guard",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `is_allowed_upload(filename, allowed_exts)`: strip directory prefixes via `posixpath.basename`, reject names starting with `'.'` or containing `'\\x00'`, extract the lowercase extension after the last `'.'`, and return whether it is in `allowed_exts`.",
      constraints: ["Reject hidden dotfiles like `'.env'` and extensionless files", "Match extension case-insensitively"],
      examples: [{ input: "'photo.PNG', ['png', 'jpg']", output: "True" }],
      initial_code: `def is_allowed_upload(filename, allowed_exts):
    pass`,
      expected_output: "True",
      hidden_tests: `import json
results = []
try:
    r1 = is_allowed_upload("photo.PNG", ["png", "jpg"])
    results.append({"id": 1, "input": "uppercase .PNG allowed", "expected": "True", "actual": str(r1), "passed": r1 is True})
    r2 = is_allowed_upload("shell.php", ["png", "jpg"])
    results.append({"id": 2, "input": ".php blocked", "expected": "False", "actual": str(r2), "passed": r2 is False})
    r3 = is_allowed_upload(".env", ["env"])
    results.append({"id": 3, "input": "hidden dotfile blocked", "expected": "False", "actual": str(r3), "passed": r3 is False})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Use `name = posixpath.basename(filename)` and check `'.' in name and not name.startswith('.')`."],
      xpReward: 30,
    },
    {
      id: "exp-api-14-d2",
      title: "Applied Challenge: Safe S3 Storage Key Normalizer",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `build_storage_key(tenant_id, rel_path)`: reject empty/null/absolute paths or any `'..'` traversal outside `f'tenants/{tenant_id}'`; return the normalized key `tenants/<tenant_id>/...` or `None`.",
      constraints: ["Prevent escaping `tenants/{tenant_id}/`", "Reject backslashes `'\\\\'` too"],
      examples: [{ input: "'t7', 'docs/report.pdf'", output: "'tenants/t7/docs/report.pdf'" }],
      initial_code: `def build_storage_key(tenant_id, rel_path):
    pass`,
      expected_output: "tenants/t7/docs/report.pdf",
      hidden_tests: `import json
results = []
try:
    r1 = build_storage_key("t7", "docs/report.pdf")
    results.append({"id": 1, "input": "safe tenant key", "expected": "tenants/t7/docs/report.pdf", "actual": str(r1), "passed": r1 == "tenants/t7/docs/report.pdf"})
    r2 = build_storage_key("t7", "../t8/secret.pdf")
    results.append({"id": 2, "input": "cross-tenant traversal blocked", "expected": "None", "actual": str(r2), "passed": r2 is None})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Normalize with `posixpath.normpath(posixpath.join(prefix, rel_path))` and assert `full.startswith(prefix + '/')`."],
      xpReward: 40,
    },
  ],
  15: [
    {
      id: "exp-api-15-d1",
      title: "Practice Drill: Private IPv4/IPv6 Classifier",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `is_public_ip(ip_str)`: parse `ip_str` using `ipaddress.ip_address` and return `True` if `ip.is_global` is `True`; return `False` for private/loopback/link-local/invalid IPs.",
      constraints: ["Handle invalid IP strings without raising `ValueError`"],
      examples: [{ input: "'8.8.8.8'", output: "True" }],
      initial_code: `def is_public_ip(ip_str):
    pass`,
      expected_output: "True",
      hidden_tests: `import json
results = []
try:
    r1 = is_public_ip("8.8.8.8")
    results.append({"id": 1, "input": "8.8.8.8 is public", "expected": "True", "actual": str(r1), "passed": r1 is True})
    r2 = is_public_ip("10.0.0.5")
    results.append({"id": 2, "input": "10.0.0.5 is private", "expected": "False", "actual": str(r2), "passed": r2 is False})
    r3 = is_public_ip("::1")
    results.append({"id": 3, "input": "IPv6 loopback blocked", "expected": "False", "actual": str(r3), "passed": r3 is False})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Wrap `ipaddress.ip_address(ip_str).is_global` in `try/except ValueError: return False`."],
      xpReward: 30,
    },
    {
      id: "exp-api-15-d2",
      title: "Applied Challenge: Outbound Port & Domain Allowlist Guard",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `is_allowed_outbound_url(url, allowed_domains)`: parse with `urlparse`; allow ONLY `https` URLs whose port is `None` or `443` and whose lowercase hostname is in `allowed_domains`.",
      constraints: ["Block non-443 ports like `https://api.stripe.com:8080`", "Require exact hostname match in `allowed_domains`"],
      examples: [{ input: "'https://api.stripe.com/v1/charges', ['api.stripe.com']", output: "True" }],
      initial_code: `def is_allowed_outbound_url(url, allowed_domains):
    pass`,
      expected_output: "True",
      hidden_tests: `import json
results = []
try:
    r1 = is_allowed_outbound_url("https://api.stripe.com/v1/charges", ["api.stripe.com"])
    results.append({"id": 1, "input": "allowed domain default port", "expected": "True", "actual": str(r1), "passed": r1 is True})
    r2 = is_allowed_outbound_url("https://api.stripe.com:8080/v1", ["api.stripe.com"])
    results.append({"id": 2, "input": "custom port 8080 blocked", "expected": "False", "actual": str(r2), "passed": r2 is False})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Check `parsed.scheme == 'https'`, `parsed.port in (None, 443)`, and `(parsed.hostname or '').lower() in allowed_set`."],
      xpReward: 40,
    },
  ],
  16: [
    {
      id: "exp-api-16-d1",
      title: "Practice Drill: Hardened Set-Cookie Attribute Builder",
      difficultyLabel: "PRACTICE DRILL",
      assignment:
        "Complete `build_session_cookie(name, value, max_age=3600)`: return `f'{name}={value}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age={max_age}'`.",
      constraints: ["Include `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, and `Max-Age` in exact order"],
      examples: [{ input: "'sid', 'abc123', 1800", output: "'sid=abc123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=1800'" }],
      initial_code: `def build_session_cookie(name, value, max_age=3600):
    pass`,
      expected_output: "sid=abc123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=1800",
      hidden_tests: `import json
results = []
try:
    r1 = build_session_cookie("sid", "abc123", 1800)
    results.append({"id": 1, "input": "hardened session cookie", "expected": "sid=abc123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=1800", "actual": str(r1), "passed": r1 == "sid=abc123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=1800"})
    r2 = build_session_cookie("csrf", "xyz")
    results.append({"id": 2, "input": "default Max-Age=3600", "expected": "csrf=xyz; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600", "actual": str(r2), "passed": r2 == "csrf=xyz; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600"})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Return a single formatted f-string with the required cookie flags."],
      xpReward: 30,
    },
    {
      id: "exp-api-16-d2",
      title: "Applied Challenge: Cookie Header Parser",
      difficultyLabel: "APPLIED CHALLENGE",
      assignment:
        "Complete `parse_cookie_header(cookie_header)`: parse an HTTP `Cookie` header like `'sid=abc; csrf=9f8e; theme=dark'` into a dict mapping stripped names to stripped values (ignore segments without `'='`).",
      constraints: ["Split on `';'` and then `'='` once (`split('=', 1)`)", "Handle empty or `None` header -> `{}`"],
      examples: [{ input: "'sid=abc; csrf=9f8e'", output: "{'sid': 'abc', 'csrf': '9f8e'}" }],
      initial_code: `def parse_cookie_header(cookie_header):
    pass`,
      expected_output: "{'sid': 'abc', 'csrf': '9f8e'}",
      hidden_tests: `import json
results = []
try:
    r1 = parse_cookie_header("sid=abc; csrf=9f8e; theme=dark")
    results.append({"id": 1, "input": "3 cookies parsed", "expected": "{'sid': 'abc', 'csrf': '9f8e', 'theme': 'dark'}", "actual": str(r1), "passed": r1 == {"sid": "abc", "csrf": "9f8e", "theme": "dark"}})
    r2 = parse_cookie_header(None)
    results.append({"id": 2, "input": "None header returns {}", "expected": "{}", "actual": str(r2), "passed": r2 == {}})
    print(json.dumps({"is_test_suite": True, "all_passed": all(x["passed"] for x in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`,
      hints: ["Loop over `(cookie_header or '').split(';')`; if `'=' in part`, split on `'='` once and strip both sides."],
      xpReward: 40,
    },
  ],
};

const SHIFTED_LEGACY_BACKEND_API_DRILLS: Record<number, PracticeChallenge[]> = {};
for (const [rawKey, drills] of Object.entries(
  LEGACY_BACKEND_API_PRACTICE_DRILLS,
)) {
  SHIFTED_LEGACY_BACKEND_API_DRILLS[Number(rawKey) + 8] = drills;
}

export const BACKEND_API_PRACTICE_DRILLS: Record<number, PracticeChallenge[]> = {
  ...BACKEND_API_BEGINNER_PRACTICE_DRILLS,
  ...SHIFTED_LEGACY_BACKEND_API_DRILLS,
};
