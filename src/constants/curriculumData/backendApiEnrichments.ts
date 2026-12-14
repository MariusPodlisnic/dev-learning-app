import { BACKEND_API_BEGINNER_ENRICHMENTS } from "./backendApiBeginnerModules";
import type { EnrichedLessonData } from "./types";

const LEGACY_BACKEND_API_ENRICHMENTS: EnrichedLessonData[] = [
  {
    matchTrack: "backend_apis",
    matchOrder: 1,
    matchKeywords: ["rest envelope", "status", "json response"],
    realWorldUse:
      "Every mobile & web SDK expects a single predictable JSON response envelope across 2xx successes and 4xx/5xx failures.",
    analogyTitle: "Shipping Boxes with Standardized Labels",
    analogyText:
      "Whether an order succeeds or bounces back, every envelope prints the exact same four stamps (`status`, `ok`, `data`, `error`) so clients never crash on missing keys.",
    cheatSheet: `# Sibling pattern: standardize a job result envelope
def make_job_result(code, output=None, err=None):
    passed = 200 <= code < 300
    return {
        "code": code,
        "passed": passed,
        "output": output if passed else None,
        "err": None if passed else (err or "Job failed"),
    }`,
    commonPitfall: {
      title: "Leaking partial data alongside 4xx/5xx error responses",
      wrongCode: "return {'status': status_code, 'ok': ok, 'data': data, 'error': error}",
      rightCode: "return {'status': status_code, 'ok': ok, 'data': data if ok else None, 'error': None if ok else (error or 'Request failed')}",
      explanation:
        "Returning internal `data` when `status_code >= 400` can leak private objects even when the request was denied!",
    },
    quiz: {
      question: "Which HTTP status range indicates a successful response (`ok = True`)?",
      options: ["200 to 299 (2xx)", "100 to 399", "Only 200"],
      correctIndex: 0,
      explanation:
        "All 2xx codes (200 OK, 201 Created, 204 No Content) represent success.",
    },
    solutionCode: `def build_json_response(status_code, data=None, error=None):
    ok = 200 <= status_code < 300
    return {
        "status": status_code,
        "ok": ok,
        "data": data if ok else None,
        "error": None if ok else (error or "Request failed"),
    }`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 2,
    matchKeywords: ["route", "matcher", "path parameter"],
    realWorldUse:
      "Powers URL routing tables in FastAPI, Flask, Express, and API Gateways to extract IDs like `/users/:id` cleanly.",
    analogyTitle: "Matching Stencils Against Street Addresses",
    analogyText:
      "A route template is a stencil with fixed words (`users`, `posts`) and labeled windows (`:id`, `:post_id`) that capture whatever appears in that exact slot.",
    cheatSheet: `# Sibling pattern: match colon-prefixed keys in dot paths
def parse_topic(tpl, actual):
    a, b = tpl.split("."), actual.split(".")
    if len(a) != len(b):
        return None
    out = {}
    for x, y in zip(a, b):
        if x.startswith(":"):
            out[x[1:]] = y
        elif x != y:
            return None
    return out`,
    commonPitfall: {
      title: "Forgetting trailing slash normalization",
      wrongCode: "p_segs = pattern.split('/')",
      rightCode: "p_segs = [s for s in pattern.strip('/').split('/') if s]",
      explanation:
        "Without `.strip('/')`, `'/users/42/'` produces a trailing `''` segment and fails to match `'/users/:id'`.",
    },
    quiz: {
      question: "What should a route matcher return for `/users/:id` when given `/users/42/extra`?",
      options: [
        "None (segment count mismatch)",
        "{'id': '42'}",
        "{'id': '42/extra'}",
      ],
      correctIndex: 0,
      explanation:
        "Standard path params match a single segment; extra segments must fail to match unless a wildcard route is declared.",
    },
    solutionCode: `def match_route(pattern, path):
    p_segs = [s for s in pattern.strip("/").split("/") if s]
    u_segs = [s for s in path.strip("/").split("/") if s]
    if len(p_segs) != len(u_segs):
        return None
    params = {}
    for p, u in zip(p_segs, u_segs):
        if p.startswith(":"):
            if not u:
                return None
            params[p[1:]] = u
        elif p != u:
            return None
    return params`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 3,
    matchKeywords: ["query", "pagination", "sort", "whitelist"],
    realWorldUse:
      "Prevents memory-exhaustion scraping (`?limit=10000000`) and SQL injection inside dynamic `ORDER BY` clauses on public endpoints.",
    analogyTitle: "Guardrails on a Self-Serve Buffet",
    analogyText:
      "Clamping `limit` caps plate size at 100 items, while allowlisting `sort` guarantees guests only pick columns on the printed menu.",
    cheatSheet: `# Sibling pattern: parse bounded int with safe default
def safe_bounded_int(raw, default, lo, hi):
    try:
        val = int(raw)
    except (TypeError, ValueError):
        val = default
    return max(lo, min(hi, val))`,
    commonPitfall: {
      title: "Interpolating raw `?sort=` directly into SQL `ORDER BY`",
      wrongCode: "sort = params.get('sort', allowed_sorts[0])",
      rightCode: "raw_sort = params.get('sort')\nsort = raw_sort if raw_sort in allowed_sorts else allowed_sorts[0]",
      explanation:
        "SQL parameters (`?`) cannot bind column names, so unwhitelisted `sort` values are a classic SQL injection vector!",
    },
    quiz: {
      question: "If `page=3` and `limit=50`, what is the SQL `OFFSET`?",
      options: ["100 ((3 - 1) * 50)", "150 (3 * 50)", "50"],
      correctIndex: 0,
      explanation:
        "Page 1 starts at offset 0, page 2 at 50, and page 3 at `(3 - 1) * 50 = 100`.",
    },
    solutionCode: `def parse_list_query(params, allowed_sorts):
    try:
        page = int(params.get("page", 1))
    except (TypeError, ValueError):
        page = 1
    try:
        limit = int(params.get("limit", 20))
    except (TypeError, ValueError):
        limit = 20
    page = max(1, page)
    limit = max(1, min(100, limit))
    raw_sort = params.get("sort")
    sort = raw_sort if raw_sort in allowed_sorts else allowed_sorts[0]
    return {
        "page": page,
        "limit": limit,
        "offset": (page - 1) * limit,
        "sort": sort,
    }`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 4,
    matchKeywords: ["middleware", "pipeline", "short-circuit"],
    realWorldUse:
      "Every ASGI/WSGI/Express web framework runs auth, CORS, compression, and request-ID logging as nested onion middleware.",
    analogyTitle: "Airport Security Checkpoints (Onion Layers)",
    analogyText:
      "Each checkpoint wraps the next: logging stamps entry time, auth can turn you back early with 401, and on the way out logging stamps the final response.",
    cheatSheet: `# Sibling pattern: recursive pipeline dispatch
def invoke_chain(idx, payload, stages, terminal):
    if idx == len(stages):
        return terminal(payload)
    return stages[idx](payload, lambda p: invoke_chain(idx + 1, p, stages, terminal))`,
    commonPitfall: {
      title: "Running middleware in a flat for-loop that cannot wrap responses or short-circuit",
      wrongCode: "for mw in middlewares:\n    mw(request, handler)",
      rightCode: "def dispatch(i, req):\n    if i == len(middlewares):\n        return handler(req)\n    return middlewares[i](req, lambda r: dispatch(i + 1, r))",
      explanation:
        "A flat loop runs every stage even after an auth failure and prevents outer middleware from modifying the returned response!",
    },
    quiz: {
      question: "What happens when an auth middleware returns a 401 dict without calling `next_fn`?",
      options: [
        "Inner middlewares and the route handler are skipped (short-circuited)",
        "The route handler still executes afterward",
        "Python raises a StopIteration error",
      ],
      correctIndex: 0,
      explanation:
        "Returning directly unwinds back through outer middlewares without invoking inner layers or the handler.",
    },
    solutionCode: `def run_middleware(request, middlewares, handler):
    def dispatch(idx, req):
        if idx == len(middlewares):
            return handler(req)
        return middlewares[idx](req, lambda next_req: dispatch(idx + 1, next_req))
    return dispatch(0, request)`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 5,
    matchKeywords: ["bearer", "authorization", "header"],
    realWorldUse:
      "Extracts OAuth2 / JWT access tokens cleanly across proxies, CDNs, and HTTP/2 gateways that lowercase all header names.",
    analogyTitle: "VIP Wristband Inspection at the Door",
    analogyText:
      "HTTP/2 turns `'Authorization'` into `'authorization'` automatically — checking header names case-insensitively ensures valid VIP tokens are never rejected.",
    cheatSheet: `# Sibling pattern: extract a case-insensitive header value
def find_header_ci(headers, name):
    target = name.lower()
    for k, v in headers.items():
        if k.lower() == target:
            return v
    return None`,
    commonPitfall: {
      title: "Case-sensitive dict lookup `headers.get('Authorization')`",
      wrongCode: "val = headers.get('Authorization')",
      rightCode: "val = next((v for k, v in headers.items() if k.lower() == 'authorization'), None)",
      explanation:
        "HTTP/2 and NGINX routinely lowercase headers to `'authorization'`, breaking exact-case lookups in production!",
    },
    quiz: {
      question: "Why should Bearer tokens be sent in the `Authorization` header instead of URL query strings?",
      options: [
        "URLs are logged in plaintext by proxies, CDNs, and browser history",
        "Query strings cannot hold dots or dashes",
        "HTTP GET requests do not support headers",
      ],
      correctIndex: 0,
      explanation:
        "Putting tokens in `?token=...` leaks credentials into server access logs, Referer headers, and browser history.",
    },
    solutionCode: `def extract_bearer_token(headers):
    if not isinstance(headers, dict):
        return None
    raw = None
    for k, v in headers.items():
        if isinstance(k, str) and k.lower() == "authorization":
            raw = v
            break
    if not isinstance(raw, str):
        return None
    parts = raw.strip().split()
    if len(parts) != 2 or parts[0].lower() != "bearer" or not parts[1]:
        return None
    return parts[1]`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 6,
    matchKeywords: ["password", "pbkdf2", "salt", "compare_digest"],
    realWorldUse:
      "Django, Werkzeug, and NIST-compliant auth servers use salted PBKDF2/Argon2 + constant-time comparison to protect user credentials even if the DB leaks.",
    analogyTitle: "Unique Spice + Slow-Simmered Vault Key",
    analogyText:
      "Each user's random salt ensures two users with `'password123'` produce totally different hashes, while 10,000+ iterations make brute-force guessing painfully slow.",
    cheatSheet: `# Sibling pattern: constant-time check of two hex digests
import hmac

def digests_match(a_hex, b_hex):
    return hmac.compare_digest(a_hex, b_hex)`,
    commonPitfall: {
      title: "Using `==` instead of `hmac.compare_digest` for secrets",
      wrongCode: "return computed_hex == stored_hex",
      rightCode: "return hmac.compare_digest(computed_hex, stored_hex)",
      explanation:
        "Standard string `==` short-circuits on the first mismatching byte, leaking timing side-channel clues to attackers.",
    },
    quiz: {
      question: "What attack does a unique per-user random salt defeat?",
      options: [
        "Precomputed rainbow tables and spotting identical passwords across users",
        "Cross-Site Scripting (XSS)",
        "SQL syntax errors",
      ],
      correctIndex: 0,
      explanation:
        "A unique salt forces an attacker to crack every user's password individually instead of using one precomputed table.",
    },
    solutionCode: `import hashlib
import hmac

def verify_password(password, salt, stored_hex, iterations=10000):
    if not password or not salt or not stored_hex:
        return False
    derived = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        iterations,
    ).hex()
    return hmac.compare_digest(derived, stored_hex)`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 7,
    matchKeywords: ["rbac", "idor", "ownership", "authorize"],
    realWorldUse:
      "Stops Broken Object Level Authorization (IDOR) — the #1 vulnerability on the OWASP API Security Top 10.",
    analogyTitle: "Hotel Keycard + Manager Master Key",
    analogyText:
      "Being a checked-in guest (authenticated) lets you into the lobby, not into room 704 — you must verify the guest's ID owns room 704 unless they hold a manager key!",
    cheatSheet: `# Sibling pattern: default-deny permission matrix
def can_access(role, is_owner, op):
    if role == "superadmin":
        return True
    if op == "view":
        return role in ("staff", "guest")
    return is_owner`,
    commonPitfall: {
      title: "Forgetting default-deny for unknown roles or typos",
      wrongCode: "if role == 'member' and not is_owner: return False\nreturn True",
      rightCode: "if role == 'admin': return True\n... # explicit allow rules only, ending in return False",
      explanation:
        "Returning `True` by default means a typo like `role='membr'` accidentally gains full admin privileges!",
    },
    quiz: {
      question: "What is an IDOR (Broken Object Level Authorization) vulnerability?",
      options: [
        "An authenticated user accesses or deletes another user's record by changing an ID in the URL",
        "A missing CORS header on a public GET route",
        "An expired TLS certificate",
      ],
      correctIndex: 0,
      explanation:
        "IDOR happens whenever an endpoint verifies login status but forgets to check resource ownership or role permissions.",
    },
    solutionCode: `def authorize_action(user, action, resource_owner_id):
    if not isinstance(user, dict) or action not in ("read", "write", "delete"):
        return False
    role = user.get("role")
    is_owner = user.get("id") == resource_owner_id
    if role == "admin":
        return True
    if role == "editor":
        return action in ("read", "write") or is_owner
    if role == "member":
        return action == "read" or is_owner
    return False`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 8,
    matchKeywords: ["jwt", "hs256", "hmac", "expiry"],
    realWorldUse:
      "Stateless session verification used by Supabase Auth, Auth0, Firebase, and microservices gateways worldwide.",
    analogyTitle: "Tamper-Evident Wax-Sealed Passport",
    analogyText:
      "Anyone can read the Base64URL claims inside a JWT, **but** only the server holding the secret key can forge the HMAC wax seal — and expired passports are rejected at the gate.",
    cheatSheet: `# Sibling pattern: unpadded Base64URL decode helper
import base64, json

def decode_b64u_json(segment):
    padded = segment + "=" * (-len(segment) % 4)
    return json.loads(base64.urlsafe_b64decode(padded.encode("ascii")))`,
    commonPitfall: {
      title: "Trusting the JWT header's `alg` field without checking `alg == 'HS256'`",
      wrongCode: "# Skipping header['alg'] check lets alg:'none' bypasses slip in",
      rightCode: "if header.get('alg') != 'HS256':\n    return None",
      explanation:
        "Historically, libraries that trusted `header['alg'] == 'none'` allowed attackers to forge admin tokens with empty signatures!",
    },
    quiz: {
      question: "Are claims inside a standard signed JWT (JWS) encrypted or merely Base64URL-encoded?",
      options: [
        "Base64URL-encoded (readable by anyone, tamper-proof via signature)",
        "Encrypted with AES-256 so clients cannot read them",
        "Hashed one-way like passwords",
      ],
      correctIndex: 0,
      explanation:
        "Standard JWTs are signed, NOT encrypted — never store passwords or secrets inside JWT payloads!",
    },
    solutionCode: `import base64
import hashlib
import hmac
import json

def verify_jwt(token, secret, now_ts):
    if not isinstance(token, str):
        return None
    parts = token.split(".")
    if len(parts) != 3:
        return None
    h_b64, p_b64, sig_b64 = parts
    expected_sig = (
        base64.urlsafe_b64encode(
            hmac.new(
                secret.encode("utf-8"),
                f"{h_b64}.{p_b64}".encode("utf-8"),
                hashlib.sha256,
            ).digest()
        )
        .rstrip(b"=")
        .decode("ascii")
    )
    if not hmac.compare_digest(expected_sig, sig_b64):
        return None
    try:
        header = json.loads(
            base64.urlsafe_b64decode((h_b64 + "=" * (-len(h_b64) % 4)).encode("ascii"))
        )
        payload = json.loads(
            base64.urlsafe_b64decode((p_b64 + "=" * (-len(p_b64) % 4)).encode("ascii"))
        )
    except Exception:
        return None
    if not isinstance(header, dict) or header.get("alg") != "HS256":
        return None
    if not isinstance(payload, dict):
        return None
    if "exp" in payload and now_ts >= payload["exp"]:
        return None
    return payload`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 9,
    matchKeywords: ["validation", "422", "schema", "payload"],
    realWorldUse:
      "FastAPI (Pydantic), Rails, and Zod return aggregated 422 field-error maps so UI forms highlight every mistake at once.",
    analogyTitle: "Complete Checklist vs. One-Error-At-A-Time Nagging",
    analogyText:
      "Collecting all field errors in one dictionary gives users a single clear fix list instead of forcing three frustrating form resubmissions.",
    cheatSheet: `# Sibling pattern: reject Python bool masquerading as int
def is_strict_int(val):
    return isinstance(val, int) and not isinstance(val, bool)`,
    commonPitfall: {
      title: "Forgetting that `isinstance(True, int)` is `True` in Python!",
      wrongCode: "if not isinstance(age, int):",
      rightCode: "if isinstance(age, bool) or not isinstance(age, int):",
      explanation:
        "In Python `bool` subclasses `int` (`True == 1`), so JSON `\"age\": true` sneaks past plain `isinstance(age, int)` checks!",
    },
    quiz: {
      question: "What does `isinstance(True, int)` evaluate to in Python?",
      options: ["True (bool is a subclass of int)", "False", "Raises TypeError"],
      correctIndex: 0,
      explanation:
        "Always guard numeric JSON validators with `not isinstance(val, bool)`!",
    },
    solutionCode: `def validate_signup_payload(body):
    errors = {}
    email = body.get("email")
    if (
        not isinstance(email, str)
        or "@" not in email
        or "." not in email.split("@", 1)[1]
        or not email.split("@", 1)[0]
    ):
        errors["email"] = "invalid_email"
    password = body.get("password")
    if not isinstance(password, str) or len(password) < 8:
        errors["password"] = "too_short"
    if "age" in body and body["age"] is not None:
        age = body["age"]
        if isinstance(age, bool) or not isinstance(age, int) or not (13 <= age <= 120):
            errors["age"] = "invalid_age"
    return errors`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 10,
    matchKeywords: ["etag", "304", "cache", "if-none-match"],
    realWorldUse:
      "GitHub API, Stripe, and Cloudflare cut bandwidth by 90%+ using `ETag` + `If-None-Match` -> `304 Not Modified` revalidation.",
    analogyTitle: "Checking a Book's Edition Number Before Re-Downloading",
    analogyText:
      "If your browser already cached edition `\"4f9a...\"` and the server confirms nothing changed, a tiny 304 nod saves sending megabytes of JSON.",
    cheatSheet: `# Sibling pattern: strip optional weak ETag prefix W/
def normalize_etag(raw):
    val = (raw or "").strip()
    return val[2:] if val.startswith("W/") else val`,
    commonPitfall: {
      title: "Returning the full body alongside HTTP 304 Not Modified",
      wrongCode: "return (304, etag, body_str)",
      rightCode: "return (304, etag, '')",
      explanation:
        "RFC 9110 forbids a message body on `304 Not Modified` — sending an empty body is the entire point of bandwidth savings!",
    },
    quiz: {
      question: "What HTTP status and body should a server return when `If-None-Match` matches the current `ETag`?",
      options: [
        "304 Not Modified with an empty body",
        "200 OK with an empty body",
        "409 Conflict with the cached body",
      ],
      correctIndex: 0,
      explanation:
        "304 tells the client its cached representation is still fresh, avoiding redundant payload transfer.",
    },
    solutionCode: `import hashlib

def check_etag_cache(body_str, if_none_match=None):
    digest = hashlib.sha256(body_str.encode("utf-8")).hexdigest()[:16]
    etag = f'"{digest}"'
    if if_none_match:
        candidate = if_none_match.strip()
        if candidate.startswith("W/"):
            candidate = candidate[2:]
        if candidate == "*" or candidate == etag:
            return (304, etag, "")
    return (200, etag, body_str)`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 11,
    matchKeywords: ["cors", "origin", "allowlist", "vary"],
    realWorldUse:
      "Protects authenticated browser APIs from cross-origin data exfiltration while allowing trusted frontend domains cleanly.",
    analogyTitle: "Exact Guestlist vs. Partial Name Match",
    analogyText:
      "Checking `origin.startswith('https://devy.app')` is like letting `'Alice Evil'` into the club just because `'Alice'` is on the guestlist — always require an exact match!",
    cheatSheet: `# Sibling pattern: exact case-insensitive set check
def is_exact_member(value, allowlist):
    return bool(value) and value.lower() in {x.lower() for x in allowlist}`,
    commonPitfall: {
      title: "Using `.startswith()` or unvalidated `Origin` reflection",
      wrongCode: "if origin.startswith('https://devy.app'): ...",
      rightCode: "if origin.lower() in {a.lower() for a in allowed_origins}: ...",
      explanation:
        "An attacker can register `https://devy.app.evil.com` and bypass `.startswith('https://devy.app')` completely!",
    },
    quiz: {
      question: "Why must a dynamic CORS allowlist include `Vary: Origin`?",
      options: [
        "So shared CDNs/caches don't serve one origin's CORS header to a different origin",
        "To enable HTTP/3 compression",
        "To replace Access-Control-Allow-Credentials",
      ],
      correctIndex: 0,
      explanation:
        "Without `Vary: Origin`, a CDN might cache an allowed origin's response headers and serve them to other origins.",
    },
    solutionCode: `def build_cors_headers(origin, allowed_origins):
    if not isinstance(origin, str) or not origin:
        return {}
    allowed_set = {a.lower() for a in allowed_origins}
    if origin.lower() not in allowed_set:
        return {}
    return {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Credentials": "true",
        "Vary": "Origin",
    }`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 12,
    matchKeywords: ["rate limit", "sliding window", "retry-after", "429"],
    realWorldUse:
      "Protects login, AI completion, and billing endpoints from credential stuffing and accidental infinite client loops.",
    analogyTitle: "Moving 60-Second Turnstile Window",
    analogyText:
      "Once the turnstile counts 3 entries in the last 60 seconds, the display tells the next visitor the exact seconds until the oldest entry ages out.",
    cheatSheet: `# Sibling pattern: compute time remaining until oldest event expires
def seconds_until_slot(oldest_ts, window_sec, now_ts):
    return max(0, oldest_ts + window_sec - now_ts)`,
    commonPitfall: {
      title: "Forgetting to subtract 1 from `remaining` for the current allowed request",
      wrongCode: "'remaining': limit - len(active)",
      rightCode: "'remaining': limit - len(active) - 1",
      explanation:
        "If `limit=1` and `active=[]`, letting this request through consumes the last slot, leaving `0` remaining!",
    },
    quiz: {
      question: "If `window_sec=60`, `limit=3`, `now_ts=125`, and active timestamps are `[100, 110, 120]`, what is `Retry-After`?",
      options: ["35 seconds (100 + 60 - 125)", "55 seconds (120 + 60 - 125)", "60 seconds"],
      correctIndex: 0,
      explanation:
        "A slot opens as soon as the *oldest* timestamp (100) expires at `100 + 60 = 160`, which is `35` seconds from `125`.",
    },
    solutionCode: `def evaluate_rate_limit(timestamps, now_ts, limit, window_sec):
    cutoff = now_ts - window_sec
    active = [t for t in timestamps if t > cutoff]
    if len(active) < limit:
        return {
            "allowed": True,
            "remaining": limit - len(active) - 1,
            "retry_after": 0,
        }
    oldest = min(active)
    return {
        "allowed": False,
        "remaining": 0,
        "retry_after": oldest + window_sec - now_ts,
    }`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 13,
    matchKeywords: ["xss", "html escape", "javascript:", "sanitize"],
    realWorldUse:
      "Defends user profiles, Markdown renderers, and support portals against Stored & Reflected Cross-Site Scripting (XSS).",
    analogyTitle: "Defusing Both the Text AND the Link Target",
    analogyText:
      "Escaping `<script>` protects the body text, while allowlisting `https://` / `http://` prevents sneaky `javascript:alert(1)` traps inside `href`.",
    cheatSheet: `# Sibling pattern: check safe web URL scheme
def is_http_scheme(url):
    cleaned = (url or "").strip().lower()
    return cleaned.startswith(("https://", "http://"))`,
    commonPitfall: {
      title: "Escaping HTML without validating the URL scheme",
      wrongCode: "return f'<a href=\"{html.escape(url, quote=True)}\">{html.escape(label)}</a>'",
      rightCode: "if not clean_url.lower().startswith(('https://', 'http://')): return None",
      explanation:
        "`javascript:alert(1)` contains NO angle brackets or quotes, so `html.escape` leaves it 100% executable inside `href`!",
    },
    quiz: {
      question: "Does `html.escape('javascript:alert(1)', quote=True)` prevent XSS when placed inside `<a href=\"...\">`?",
      options: [
        "No — it has no special HTML characters, so the browser still executes JS on click!",
        "Yes — html.escape blocks javascript: URLs automatically",
        "Yes — browsers ignore javascript: in anchor tags",
      ],
      correctIndex: 0,
      explanation:
        "Always enforce an explicit `http://` / `https://` scheme allowlist in addition to HTML escaping.",
    },
    solutionCode: `import html

def sanitize_link(label, url):
    if not isinstance(url, str) or not isinstance(label, str):
        return None
    clean_url = url.strip()
    if not clean_url.lower().startswith(("https://", "http://")):
        return None
    safe_url = html.escape(clean_url, quote=True)
    safe_label = html.escape(label, quote=True)
    return f'<a href="{safe_url}">{safe_label}</a>'`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 14,
    matchKeywords: ["path traversal", "normpath", "posixpath", "etc/passwd"],
    realWorldUse:
      "Prevents arbitrary file read/overwrite vulnerabilities in avatar uploads, PDF export endpoints, and static asset servers.",
    analogyTitle: "Canonicalizing Before Checking the Fence",
    analogyText:
      "Resolve every `..` turn first with `normpath`, then verify the final destination lies strictly behind the fence (`base + '/'`) — never trust naive string replacement!",
    cheatSheet: `# Sibling pattern: canonical containment check
import posixpath

def stays_under(root, sub):
    base = posixpath.normpath(root)
    target = posixpath.normpath(posixpath.join(base, sub))
    return target.startswith(base + "/")`,
    commonPitfall: {
      title: "Checking `full.startswith(base)` WITHOUT the trailing slash `'/'`",
      wrongCode: "if full.startswith(base): return full",
      rightCode: "if full.startswith(base + '/'): return full",
      explanation:
        "Without `base + '/'`, a sibling folder like `'/var/uploads_secret/key.pem'` matches `startswith('/var/uploads')`!",
    },
    quiz: {
      question: "Why does `user_path.replace('../', '')` fail to prevent Path Traversal?",
      options: [
        "An attacker can send `'....//'` which collapses into `'../'` after one replacement",
        "Python strings do not support `.replace()`",
        "Paths only use single dots",
      ],
      correctIndex: 0,
      explanation:
        "Always canonicalize with `normpath` / `realpath` and verify prefix containment with `base + '/'`.",
    },
    solutionCode: `import posixpath

def resolve_safe_file_path(base_dir, user_path):
    if (
        not isinstance(user_path, str)
        or not user_path
        or "\\x00" in user_path
        or user_path.startswith("/")
    ):
        return None
    base = posixpath.normpath(base_dir)
    full = posixpath.normpath(posixpath.join(base, user_path))
    if not full.startswith(base + "/"):
        return None
    return full`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 15,
    matchKeywords: ["ssrf", "webhook", "ipaddress", "169.254.169.254"],
    realWorldUse:
      "Protects Slack/Stripe-style outbound webhook runners, link preview fetchers, and PDF renderers from AWS IMDSv1 credential theft.",
    analogyTitle: "Keeping Your Server from Calling Inside the House",
    analogyText:
      "Your backend sits inside your private VPC — without an SSRF guard, an attacker can make it fetch `169.254.169.254` or `127.0.0.1` and hand back cloud secrets!",
    cheatSheet: `# Sibling pattern: check if an IP literal is globally routable
import ipaddress

def is_global_ip(host):
    try:
        return ipaddress.ip_address(host).is_global
    except ValueError:
        return True`,
    commonPitfall: {
      title: "Blocking only `'127.0.0.1'` and `'localhost'` as strings",
      wrongCode: "if host in ('localhost', '127.0.0.1'): return False",
      rightCode: "ip = ipaddress.ip_address(host)\nif not ip.is_global: return False",
      explanation:
        "Hardcoded string checks miss `169.254.169.254`, `10.0.0.1`, `192.168.x.x`, and IPv6 `::1` — `ipaddress.is_global` blocks them all!",
    },
    quiz: {
      question: "What makes `169.254.169.254` a prime SSRF target in cloud environments?",
      options: [
        "It hosts the cloud instance metadata service (IAM credentials & tokens)",
        "It is a public DNS resolver",
        "It is the default PostgreSQL port",
      ],
      correctIndex: 0,
      explanation:
        "AWS, GCP, and Azure expose instance metadata on link-local `169.254.169.254`, making it the #1 SSRF target.",
    },
    solutionCode: `import ipaddress
from urllib.parse import urlparse

def is_safe_webhook_url(url):
    if not isinstance(url, str):
        return False
    parsed = urlparse(url)
    if parsed.scheme != "https":
        return False
    host = (parsed.hostname or "").lower()
    if not host or host == "localhost" or host.endswith(".local") or host.endswith(".internal"):
        return False
    try:
        return ipaddress.ip_address(host).is_global
    except ValueError:
        return True`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 16,
    matchKeywords: ["csrf", "double-submit", "cookie", "compare_digest"],
    realWorldUse:
      "Django, Rails, and Next.js API routes pair SameSite cookies with double-submit CSRF tokens to block cross-site form attacks.",
    analogyTitle: "Two Matching Halves of a Secret Ticket",
    analogyText:
      "The browser auto-mails the cookie half on every request, **but** only JavaScript running on your own origin can read it and copy it into `X-CSRF-Token`!",
    cheatSheet: `# Sibling pattern: check if an HTTP method mutates state
SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}
def is_mutating(method):
    return (method or "").upper() not in SAFE_METHODS`,
    commonPitfall: {
      title: "Accepting empty or short CSRF tokens (or skipping `compare_digest`)",
      wrongCode: "return cookie_token == header_token",
      rightCode: "return isinstance(cookie_token, str) and len(cookie_token) >= 16 and hmac.compare_digest(cookie_token, header_token)",
      explanation:
        "`None == None` or `'' == ''` evaluates to `True`, letting attackers bypass CSRF completely when both values are missing!",
    },
    quiz: {
      question: "Why can't a malicious third-party website forge the `X-CSRF-Token` header in double-submit protection?",
      options: [
        "The browser's Same-Origin Policy prevents third-party JS from reading your site's CSRF cookie",
        "Browsers never send cookies on POST requests",
        "HTTP POST requests cannot carry custom headers",
      ],
      correctIndex: 0,
      explanation:
        "While browsers attach cookies automatically, cross-origin pages cannot read your cookies to mirror the token into a custom header.",
    },
    solutionCode: `import hmac

def verify_csrf(method, cookie_token, header_token):
    if (method or "").upper() in ("GET", "HEAD", "OPTIONS"):
        return True
    if (
        not isinstance(cookie_token, str)
        or not isinstance(header_token, str)
        or len(cookie_token) < 16
    ):
        return False
    return hmac.compare_digest(cookie_token, header_token)`,
  },
  // =========================================================================
  // 4 CHAPTER BOSS RECAPS (matchOrder 101..104)
  // =========================================================================
  {
    matchTrack: "backend_apis",
    matchOrder: 101,
    matchKeywords: ["recap", "dispatch_api_request", "porta"],
    realWorldUse:
      "Combines route matching, query pagination sanitization, and JSON response envelopes — the exact core of a real Python micro-framework!",
    analogyTitle: "The Complete Front-Desk Request Router",
    analogyText:
      "Every incoming request passes through 3 clean gates: match the route path, clamp pagination parameters, and wrap the result in a uniform JSON envelope.",
    cheatSheet: `# Sibling pattern: route lookup + standardized 404 fallback
def route_or_404(matched_params, payload):
    if matched_params is None:
        return {"status": 404, "ok": False, "data": None, "error": "Not found"}
    return {"status": 200, "ok": True, "data": payload, "error": None}`,
    commonPitfall: {
      title: "Forgetting to return a 404 envelope when no route matches",
      wrongCode: "return None",
      rightCode: "return {'status': 404, 'ok': False, 'data': None, 'error': 'Route not found'}",
      explanation:
        "APIs should always return a structured 404 JSON envelope instead of crashing or returning empty responses.",
    },
    quiz: {
      question: "In a REST dispatcher, what status code should be returned when a path matches no registered route?",
      options: ["404 Not Found", "200 OK with empty dict", "500 Internal Server Error"],
      correctIndex: 0,
      explanation:
        "404 cleanly informs clients that the requested resource route does not exist.",
    },
    solutionCode: `def dispatch_api_request(path, query_params, routes, allowed_sorts):
    u_segs = [s for s in path.strip("/").split("/") if s]
    matched_handler = None
    captured = {}
    for pattern, handler_name in routes:
        p_segs = [s for s in pattern.strip("/").split("/") if s]
        if len(p_segs) != len(u_segs):
            continue
        params = {}
        ok = True
        for p, u in zip(p_segs, u_segs):
            if p.startswith(":"):
                params[p[1:]] = u
            elif p != u:
                ok = False
                break
        if ok:
            matched_handler = handler_name
            captured = params
            break
    if matched_handler is None:
        return {"status": 404, "ok": False, "data": None, "error": "Route not found"}
    try:
        limit = int(query_params.get("limit", 20))
    except (TypeError, ValueError):
        limit = 20
    limit = max(1, min(100, limit))
    raw_sort = query_params.get("sort")
    sort = raw_sort if raw_sort in allowed_sorts else allowed_sorts[0]
    return {
        "status": 200,
        "ok": True,
        "data": {"handler": matched_handler, "params": captured, "limit": limit, "sort": sort},
        "error": None,
    }`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 102,
    matchKeywords: ["recap", "guard_api_endpoint", "clavis"],
    realWorldUse:
      "Unites Bearer extraction, HS256 JWT verification, and RBAC+ownership IDOR defense into one zero-trust endpoint guard.",
    analogyTitle: "Authentication (401) Before Authorization (403)",
    analogyText:
      "First ask *Who are you?* (Bearer + JWT -> 401 if invalid). Only once identity is cryptographically proven, ask *Are you allowed?* (RBAC + owner -> 403 if denied).",
    cheatSheet: `# Sibling pattern: distinct 401 vs 403 outcomes
def gate(identity, permitted):
    if identity is None:
        return (401, "Unauthorized")
    if not permitted:
        return (403, "Forbidden")
    return (200, "OK")`,
    commonPitfall: {
      title: "Returning 403 for missing/invalid tokens instead of 401",
      wrongCode: "if not claims: return (403, None)",
      rightCode: "if not claims: return (401, None)",
      explanation:
        "401 means unauthenticated (bad/missing credentials); 403 means authenticated but lacking permission!",
    },
    quiz: {
      question: "What is the difference between HTTP 401 and HTTP 403?",
      options: [
        "401 = not authenticated (bad/missing token); 403 = authenticated but forbidden by RBAC/ownership",
        "401 = forbidden; 403 = rate limited",
        "They are interchangeable",
      ],
      correctIndex: 0,
      explanation:
        "Clients trigger re-login flows on 401, whereas 403 indicates insufficient permissions for the current user.",
    },
    solutionCode: `import base64
import hashlib
import hmac
import json

def guard_api_endpoint(headers, secret, now_ts, action, resource_owner_id):
    raw = None
    for k, v in headers.items():
        if isinstance(k, str) and k.lower() == "authorization":
            raw = v
            break
    if not isinstance(raw, str):
        return (401, None)
    parts = raw.strip().split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return (401, None)
    jwt_parts = parts[1].split(".")
    if len(jwt_parts) != 3:
        return (401, None)
    h_b64, p_b64, sig_b64 = jwt_parts
    exp_sig = (
        base64.urlsafe_b64encode(
            hmac.new(secret.encode(), f"{h_b64}.{p_b64}".encode(), hashlib.sha256).digest()
        )
        .rstrip(b"=")
        .decode("ascii")
    )
    if not hmac.compare_digest(exp_sig, sig_b64):
        return (401, None)
    try:
        header = json.loads(base64.urlsafe_b64decode((h_b64 + "=" * (-len(h_b64) % 4)).encode("ascii")))
        claims = json.loads(base64.urlsafe_b64decode((p_b64 + "=" * (-len(p_b64) % 4)).encode("ascii")))
    except Exception:
        return (401, None)
    if header.get("alg") != "HS256" or ("exp" in claims and now_ts >= claims["exp"]):
        return (401, None)
    role = claims.get("role")
    is_owner = claims.get("sub") == resource_owner_id
    allowed = (
        action in ("read", "write", "delete")
        and (
            role == "admin"
            or (role == "editor" and (action in ("read", "write") or is_owner))
            or (role == "member" and (action == "read" or is_owner))
        )
    )
    if not allowed:
        return (403, claims.get("sub"))
    return (200, claims.get("sub"))`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 103,
    matchKeywords: ["recap", "handle_gateway_request", "scutum"],
    realWorldUse:
      "Models a production API edge gateway enforcing rate limits (429), exact CORS allowlists, and ETag 304 cache hits in one pass.",
    analogyTitle: "The Three-Layer Edge Shield",
    analogyText:
      "First block abusive traffic with 429, next stamp strict CORS headers only for trusted origins, and finally skip resending unchanged bodies via 304 ETag!",
    cheatSheet: `# Sibling pattern: check rate limit before expensive cache/origin work
def check_quota_first(active_count, limit):
    return active_count < limit`,
    commonPitfall: {
      title: "Emitting CORS headers for untrusted origins or skipping rate limiting",
      wrongCode: "headers['Access-Control-Allow-Origin'] = origin",
      rightCode: "if origin and origin.lower() in allowed_set: headers['Access-Control-Allow-Origin'] = origin",
      explanation:
        "Always check exact origin membership and enforce sliding-window rate limits before serving content.",
    },
    quiz: {
      question: "In an API gateway, why should rate limiting execute BEFORE running heavy origin queries?",
      options: [
        "To shed excess traffic early in O(1)/O(k) before exhausting DB or CPU resources",
        "Because ETags cannot be computed after rate limiting",
        "Because 429 responses cannot include headers",
      ],
      correctIndex: 0,
      explanation:
        "Rejecting rate-limited requests at the edge protects downstream databases from overload.",
    },
    solutionCode: `import hashlib

def handle_gateway_request(origin, allowed_origins, timestamps, now_ts, limit, window_sec, body_str, if_none_match=None):
    headers = {}
    if isinstance(origin, str) and origin.lower() in {a.lower() for a in allowed_origins}:
        headers["Access-Control-Allow-Origin"] = origin
        headers["Vary"] = "Origin"
    active = [t for t in timestamps if t > now_ts - window_sec]
    if len(active) >= limit:
        headers["Retry-After"] = str(min(active) + window_sec - now_ts)
        return {"status": 429, "headers": headers, "body": ""}
    etag = '"' + hashlib.sha256(body_str.encode("utf-8")).hexdigest()[:16] + '"'
    headers["ETag"] = etag
    inm = (if_none_match or "").strip()
    if inm.startswith("W/"):
        inm = inm[2:]
    if inm == "*" or inm == etag:
        return {"status": 304, "headers": headers, "body": ""}
    return {"status": 200, "headers": headers, "body": body_str}`,
  },
  {
    matchTrack: "backend_apis",
    matchOrder: 104,
    matchKeywords: ["recap", "process_secure_mutation", "aegis"],
    realWorldUse:
      "The Backend Security Capstone combining CSRF defense, path-traversal canonicalization, SSRF blocking, and XSS HTML escaping in one endpoint!",
    analogyTitle: "Defense in Depth — Every OWASP Gate Locked",
    analogyText:
      "A single mutation endpoint often touches cookies, file paths, outbound webhooks, and user text — locking all four gates guarantees zero weak links.",
    cheatSheet: `# Sibling pattern: fail-fast ordered security pipeline
def check_gates(csrf_ok, path_ok, url_ok):
    if not csrf_ok: return (403, "csrf_failed")
    if not path_ok: return (400, "bad_path")
    if not url_ok: return (400, "bad_url")
    return (200, "ok")`,
    commonPitfall: {
      title: "Skipping CSRF verification or SSRF IP checks on internal admin endpoints",
      wrongCode: "# Assuming POST body JSON alone prevents CSRF or SSRF",
      rightCode: "Check CSRF -> Safe Path -> Safe Webhook URL -> HTML Escape bio in strict order",
      explanation:
        "Attackers chain vulnerabilities — every single trust boundary must be validated explicitly!",
    },
    quiz: {
      question: "Which security check prevents a forged cross-site POST from triggering a user's authenticated session?",
      options: [
        "Double-submit CSRF token verification with hmac.compare_digest",
        "posixpath.normpath",
        "ETag caching",
      ],
      correctIndex: 0,
      explanation:
        "Double-submit CSRF verification proves the request came from your own origin's script, not a third-party form.",
    },
    solutionCode: `import hmac
import html
import ipaddress
import posixpath
from urllib.parse import urlparse

def process_secure_mutation(method, csrf_cookie, csrf_header, base_dir, avatar_path, webhook_url, bio_text):
    if (method or "").upper() not in ("GET", "HEAD", "OPTIONS"):
        if (
            not isinstance(csrf_cookie, str)
            or not isinstance(csrf_header, str)
            or len(csrf_cookie) < 16
            or not hmac.compare_digest(csrf_cookie, csrf_header)
        ):
            return {"status": 403, "error": "csrf_failed"}
    if (
        not isinstance(avatar_path, str)
        or not avatar_path
        or "\\x00" in avatar_path
        or avatar_path.startswith("/")
    ):
        return {"status": 400, "error": "unsafe_path"}
    base = posixpath.normpath(base_dir)
    safe_path = posixpath.normpath(posixpath.join(base, avatar_path))
    if not safe_path.startswith(base + "/"):
        return {"status": 400, "error": "unsafe_path"}
    parsed = urlparse(webhook_url or "")
    host = (parsed.hostname or "").lower()
    if parsed.scheme != "https" or not host or host == "localhost" or host.endswith((".local", ".internal")):
        return {"status": 400, "error": "unsafe_webhook"}
    try:
        if not ipaddress.ip_address(host).is_global:
            return {"status": 400, "error": "unsafe_webhook"}
    except ValueError:
        pass
    return {
        "status": 200,
        "avatar_path": safe_path,
        "webhook_url": webhook_url,
        "safe_bio": html.escape(bio_text or "", quote=True),
    }`,
  },
];

export const BACKEND_API_ENRICHMENTS: EnrichedLessonData[] = [
  ...BACKEND_API_BEGINNER_ENRICHMENTS,
  ...LEGACY_BACKEND_API_ENRICHMENTS.map((item) => ({
    ...item,
    matchOrder:
      item.matchOrder === undefined
        ? undefined
        : item.matchOrder >= 100
          ? item.matchOrder + 2
          : item.matchOrder + 8,
  })),
];
