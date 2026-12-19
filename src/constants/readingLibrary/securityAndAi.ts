import type { ReadingArticle } from "./types";

export const SECURITY_AND_AI_ARTICLES: readonly ReadingArticle[] = [
  // ── SUBJECT 5: SECURITY & AUTH ESSENTIALS (3) ──
  {
    id: "sessions-jwt-oauth",
    subjectId: "security",
    title: "Sessions vs JWTs vs OAuth 2.0",
    readMinutes: 5,
    tldr: "Sessions store login state on your server (easy instant logout), JWTs are signed self-contained tokens (great for stateless APIs), and OAuth 2.0 is a delegation protocol ('Sign in with Google') — not a token format.",
    sections: [
      {
        heading: "Authentication vs Authorization",
        body: "Authentication answers 'Who are you?' (logging in). Authorization answers 'What are you allowed to do?' (can user #42 delete post #99?). Mixing the two up is the root of many broken access-control bugs.",
      },
      {
        heading: "Picking Between Sessions and JWTs",
        body: "Cookie-based sessions store a random opaque ID in an HttpOnly cookie and look up user state in Redis/DB — making instant revocation trivial. Signed JWTs carry claims (`sub`, `role`, `exp`) inside the token so any service can verify them without a DB call, paired with short lifetimes (5–15 min) plus revocable refresh tokens.",
      },
    ],
    diagram: {
      kind: "matrix_grid",
      title: "Auth Mechanism Comparison",
      subtitle: "Select an auth pattern to inspect how revocation, scaling, and use cases differ.",
      options: [
        {
          id: "sessions",
          title: "Server Sessions",
          badge: "INSTANT LOGOUT",
          bestFor: "Traditional web apps & SaaS dashboards with HttpOnly cookies",
          tradeoff: "Requires a fast session lookup (Redis/DB) on each request",
          highlight: "Pick when instant session revocation & simple security are top priority.",
        },
        {
          id: "jwt",
          title: "Signed JWTs",
          badge: "STATELESS",
          bestFor: "Mobile apps, multi-service APIs, short-lived access tokens",
          tradeoff: "Hard to revoke before expiry without short TTL + refresh rotation",
          highlight: "Pick for cross-service verification — never put secrets in the payload!",
        },
        {
          id: "oauth",
          title: "OAuth 2.0 / OIDC",
          badge: "DELEGATION",
          bestFor: "'Sign in with Google/GitHub' & third-party API permissions",
          tradeoff: "Multi-step redirect + PKCE flow to implement carefully",
          highlight: "Pick to delegate identity or scoped access without handling user passwords.",
        },
      ],
    },
    whyItMatters:
      "Auth is the front door of every app — understanding HttpOnly cookies, short-lived JWTs, and PKCE keeps user accounts safe without frustrating UX.",
    commonMyth:
      "JWT payloads are NOT encrypted — they are only Base64URL-encoded! Anyone with the token can decode and read its JSON claims; the signature only prevents tampering.",
    keywords: ["jwt", "oauth", "sessions", "auth", "cookies", "pkce", "security"],
  },
  {
    id: "password-hashing-salting",
    subjectId: "security",
    title: "Password Hashing, Salting & Why Encryption ≠ Hashing",
    readMinutes: 4,
    tldr: "Encryption is two-way (with a key); hashing is one-way. Passwords must ALWAYS be stored with a unique random salt and a deliberately slow hash like Argon2id, bcrypt, or PBKDF2.",
    sections: [
      {
        heading: "Why Fast Hashes (SHA-256) Fail for Passwords",
        body: "SHA-256 is brilliant for verifying file integrity because GPUs can compute billions of SHA-256 hashes per second. That exact speed is a disaster for passwords: if your database leaks, an attacker can brute-force weak passwords in minutes.",
      },
      {
        heading: "Salt + Slow Work Factor",
        body: "A unique random salt per user guarantees that two users with the same password produce completely different hashes (defeating precomputed rainbow tables). Slow, memory-hard algorithms like Argon2id intentionally take ~100 ms per guess — invisible to one human logging in, devastating to a brute-force rig.",
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "How a Safe Password Verification Works",
      subtitle: "Trace what happens at signup and login without ever storing plain text.",
      steps: [
        {
          label: "Random Salt",
          badge: "STEP 01",
          detail:
            "Generates 16+ cryptographically random bytes unique to this user so identical passwords hash differently.",
          metric: "128-bit salt",
        },
        {
          label: "Argon2id / PBKDF2",
          badge: "STEP 02",
          detail:
            "Mixes password + salt through thousands of memory-hard iterations so GPU cracking crawls.",
          metric: "~100 ms / try",
        },
        {
          label: "Store Digest",
          badge: "STEP 03",
          detail:
            "Saves algorithm params, salt, and final hash string in DB — original password is discarded immediately.",
          metric: "One-way only",
        },
        {
          label: "Constant-Time Check",
          badge: "STEP 04",
          detail:
            "On login, re-hashes input with stored salt and compares bytes in constant time to stop timing attacks.",
          metric: "Zero leaks",
        },
      ],
    },
    whyItMatters:
      "Even if a backup leaks, properly salted Argon2id/PBKDF2 hashes give users time and protection against credential stuffing across other sites.",
    commonMyth:
      "Encrypting passwords with AES is worse than hashing — if an attacker steals both the DB and the server key, every single user's plain-text password is exposed.",
    keywords: ["hashing", "salting", "argon2", "bcrypt", "pbkdf2", "encryption", "passwords"],
  },
  {
    id: "web-attacks-visually",
    subjectId: "security",
    title: "CORS, CSRF, XSS & SQL Injection Explained Visually",
    readMinutes: 5,
    tldr: "Most critical web vulnerabilities share one root cause: mixing untrusted user input directly into code (HTML for XSS, SQL queries for SQLi) or trusting ambient browser cookies (CSRF).",
    sections: [
      {
        heading: "Injection: Never Glue Untrusted Strings Into Code",
        body: "XSS happens when user text like `<script>steal()</script>` is rendered as raw HTML instead of escaped text. SQL Injection happens when user input is concatenated into a SQL string instead of passed through parameterized placeholders (`?` or `$1`).",
      },
      {
        heading: "Browser Boundaries: CORS & CSRF",
        body: "Browsers enforce the Same-Origin Policy so evil.com can't read your bank's API response unless the bank explicitly allows it via CORS headers. CSRF abuses the fact that browsers attach cookies automatically — stopped cleanly by `SameSite=Lax/Strict` cookies and CSRF tokens.",
      },
    ],
    diagram: {
      kind: "toggle_compare",
      title: "Vulnerable Pattern vs Hardened Defense",
      subtitle: "Toggle between the unsafe shortcut and the production-safe fix.",
      modes: [
        {
          id: "vuln",
          label: "Vulnerable",
          badge: "UNSAFE",
          summary:
            "Untrusted input flows straight into SQL/DOM interpreters and cookies fire cross-site without verification.",
          blocks: [
            { title: "SQLi Risk", value: `"WHERE email = '" + input + "'"`, tone: "warn" },
            { title: "XSS Risk", value: "innerHTML = userBio (runs scripts)", tone: "warn" },
            { title: "CSRF Risk", value: "Cookie sent on cross-site POST", tone: "warn" },
          ],
          metric: "High breach risk",
        },
        {
          id: "safe",
          label: "Defended",
          badge: "OWASP SAFE",
          summary:
            "Data stays strictly separated from executable code, and cross-origin cookie requests are locked down.",
          blocks: [
            { title: "Parameterized SQL", value: "WHERE email = $1  (bound data)", tone: "accent" },
            { title: "Escaped + CSP", value: "textContent + strict Content-Security-Policy", tone: "accent" },
            { title: "SameSite + CORS", value: "SameSite=Lax + explicit origin allowlist", tone: "accent" },
          ],
          metric: "Defense in depth",
        },
      ],
    },
    whyItMatters:
      "Memorizing these 4 mechanisms covers the majority of real-world OWASP web security reviews and backend interview questions.",
    commonMyth:
      "CORS is NOT a server-side firewall against curl or scripts — it is a browser rule that protects logged-in users from malicious websites reading cross-origin responses.",
    keywords: ["cors", "csrf", "xss", "sql injection", "owasp", "csp", "security"],
  },

  // ── SUBJECT 6: AI & MODERN TECH (3) ──
  {
    id: "llm-internals",
    subjectId: "ai_modern",
    title: "How LLMs Work: Tokens, Embeddings & Attention",
    readMinutes: 5,
    tldr: "Large Language Models chop text into subword tokens, turn them into meaning-rich vectors (embeddings), use Self-Attention to weigh relationships across context, and predict the next token one step at a time.",
    sections: [
      {
        heading: "Tokens & Vector Meaning Space",
        body: "An LLM doesn't see letters or whole words — a tokenizer splits text into common chunks (~3–4 characters each). Each token maps to a high-dimensional vector (embedding) where related concepts sit close together in math space.",
      },
      {
        heading: "Self-Attention & Sampling",
        body: "Inside Transformer layers, Self-Attention lets every token look at every other token in the context window to resolve meaning (like knowing 'bank' means river vs money). Finally, the model outputs probabilities over its entire vocabulary and samples the next token.",
        bullets: [
          "Lower temperature = sharper, more deterministic answers.",
          "Context window = working memory; everything outside it is forgotten.",
        ],
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "Inside One Forward Pass of an LLM",
      subtitle: "Click each step to see how your prompt becomes the next generated word.",
      steps: [
        {
          label: "Tokenize",
          badge: "STEP 01",
          detail:
            "Splits prompt text into integer token IDs (e.g. 'unbelievable' -> ['un', 'believ', 'able']).",
          metric: "~0.75 words/tok",
        },
        {
          label: "Embed Vectors",
          badge: "STEP 02",
          detail:
            "Looks up a dense floating-point vector per token and adds positional encoding for word order.",
          metric: "4,096+ dims",
        },
        {
          label: "Self-Attention",
          badge: "STEP 03",
          detail:
            "Dozens of Transformer layers mix context so pronouns, code variables, and instructions connect.",
          metric: "Q · Kᵀ / √d",
        },
        {
          label: "Sample Next",
          badge: "STEP 04",
          detail:
            "Computes softmax probabilities across 100k+ vocabulary tokens, picks 1 token, and loops.",
          metric: "1 token / pass",
        },
      ],
    },
    whyItMatters:
      "Understanding tokens, attention, and context windows immediately makes you better at prompting, estimating API costs, and knowing why LLMs can hallucinate plausible-sounding facts.",
    commonMyth:
      "LLMs do not search a hidden database of memorized sentences — they compress statistical patterns into neural weights and synthesize each output token from scratch.",
    keywords: ["llm", "ai", "tokens", "embeddings", "transformer", "attention", "context window"],
  },
  {
    id: "vector-db-rag",
    subjectId: "ai_modern",
    title: "Vector Databases & RAG in 5 Minutes",
    readMinutes: 4,
    tldr: "RAG (Retrieval-Augmented Generation) gives an LLM an open-book cheat sheet: you embed your private docs into a vector index, retrieve the closest passages at query time, and stuff them into the prompt.",
    sections: [
      {
        heading: "Keyword Search vs Semantic Similarity",
        body: "Classic keyword search misses 'reset login' if your help doc says 'recover password'. Embedding models convert sentences into vectors so semantically similar ideas land near each other, letting a vector index (like pgvector or HNSW) find them by cosine similarity.",
      },
      {
        heading: "Why RAG Beats Fine-Tuning for Fresh Knowledge",
        body: "Fine-tuning bakes style into weights slowly and expensively, whereas RAG updates in seconds — add a new doc chunk to your index and the AI can cite it immediately with verifiable sources.",
      },
    ],
    diagram: {
      kind: "pipeline_steps",
      title: "The RAG Open-Book Pipeline",
      subtitle: "Follow how a user question pulls exact private docs into an LLM answer.",
      steps: [
        {
          label: "Chunk & Embed",
          badge: "INDEX TIME",
          detail:
            "Split docs into ~300-word overlapping chunks, generate embedding vectors, and store them in a vector DB.",
          metric: "Offline prep",
        },
        {
          label: "Vector Search",
          badge: "QUERY STEP 1",
          detail:
            "Embed the user's question and run ANN (HNSW) similarity search + optional keyword hybrid ranking.",
          metric: "Top-5 chunks",
        },
        {
          label: "Augment Prompt",
          badge: "QUERY STEP 2",
          detail:
            "Inject retrieved passages into the system prompt with clear instructions to cite only provided facts.",
          metric: "Grounded context",
        },
        {
          label: "Cited Answer",
          badge: "QUERY STEP 3",
          detail:
            "LLM synthesizes a concise answer grounded in your live docs instead of guessing from stale training data.",
          metric: "Low hallucination",
        },
      ],
    },
    whyItMatters:
      "RAG is the backbone behind almost every production AI assistant over company wikis, customer support docs, and personal knowledge bases.",
    commonMyth:
      "Vector search alone isn't always best — hybrid search (combining vector similarity with exact BM25 keyword match) dramatically improves results for IDs, error codes, and proper nouns.",
    keywords: ["rag", "vector database", "embeddings", "hnsw", "pgvector", "semantic search", "ai"],
  },
  {
    id: "video-streaming-compression",
    subjectId: "ai_modern",
    title: "How Video Streaming (HLS) & Compression Work",
    readMinutes: 4,
    tldr: "Uncompressed 4K video would need ~12 Gbps of bandwidth. Modern streaming shrinks it 500× by encoding only frame-to-frame changes, then slices video into 4-second chunks so your player seamlessly shifts quality as Wi-Fi fluctuates.",
    sections: [
      {
        heading: "How Codecs Shrink Gigabytes Into Megabytes",
        body: "Most video frames look 95% identical to the frame before them. Codecs like H.264, H.265, and AV1 save one full 'Keyframe' (I-frame) every few seconds, then store only tiny motion vectors and pixel deltas for all frames in between.",
      },
      {
        heading: "Adaptive Bitrate Streaming (HLS / DASH)",
        body: "Instead of streaming one giant `.mp4`, servers transcode video into a ladder of qualities (360p, 720p, 1080p, 4K) chopped into tiny 2–6 second segments served over standard HTTP CDNs. Your video player measures download speed on every chunk and smoothly switches rungs without re-buffering.",
      },
    ],
    diagram: {
      kind: "layered_stack",
      title: "From Raw Camera Pixels to Smooth 4K Streaming",
      subtitle: "Click each stage to see how streaming platforms cut bandwidth by 99.8%.",
      layers: [
        {
          label: "Raw Uncompressed 4K60",
          badge: "IMPOSSIBLE OVER WIFI",
          scalePct: 100,
          detail:
            "Every pixel's full RGB color saved 60 times a second — massive data rate only used inside studio cameras.",
          metric: "~12,000 Mbps",
        },
        {
          label: "Inter-Frame Codec (AV1/H.265)",
          badge: "KEYFRAMES + DELTAS",
          scalePct: 58,
          detail:
            "Exploits human color perception and motion vectors between frames to compress video 500× with crisp detail.",
          metric: "~15–25 Mbps",
        },
        {
          label: "HLS / DASH Chunks",
          badge: "2–6 SEC SEGMENTS",
          scalePct: 36,
          detail:
            "Slices encoded stream into tiny cacheable HTTP files listed in a `.m3u8` manifest served from global CDN edges.",
          metric: "CDN-cached",
        },
        {
          label: "Adaptive Player Buffer",
          badge: "AUTO QUALITY",
          scalePct: 18,
          detail:
            "Measures throughput on every chunk — drops to 720p in a tunnel and jumps back to 4K on fiber without pausing.",
          metric: "Zero stutter",
        },
      ],
    },
    whyItMatters:
      "Streaming video accounts for over half of all internet traffic — understanding chunked HTTP delivery and codecs unlocks media apps, WebRTC calls, and image optimization.",
    commonMyth:
      "YouTube and Netflix don't use a mysterious custom transport protocol for regular playback — adaptive HLS/DASH runs over plain cacheable HTTP requests.",
    keywords: ["video", "hls", "dash", "streaming", "compression", "av1", "h264", "codec"],
  },
];
