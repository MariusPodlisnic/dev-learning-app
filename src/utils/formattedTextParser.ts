export type FormattedBlock =
  | { type: "code"; lang: string; code: string }
  | { type: "paragraph"; text: string }
  | { type: "bullet-list"; items: string[] }
  | { type: "numbered-list"; items: { marker: string; text: string }[] };

export type InlineSegment =
  | { type: "text"; value: string }
  | { type: "code"; value: string }
  | { type: "bold"; value: string };

const BULLET_LINE_RE = /^[-•]\s+(.+)$/;
const NUMBERED_LINE_RE = /^(\d+)[.)]\s+(.+)$/;

/**
 * Splits markdown-flavored lesson copy into structured blocks:
 * fenced code blocks, plain paragraphs, bullet lists, and numbered lists.
 * Handles mixed paragraphs (e.g., an intro sentence followed immediately by
 * numbered steps or bullets without an intervening blank line).
 */
export function parseFormattedBlocks(rawText?: string): FormattedBlock[] {
  if (!rawText) return [];
  const normalized = rawText.replace(/\\n/g, "\n");
  const rawSections = normalized.split(/(```[\s\S]*?```)/g);
  const blocks: FormattedBlock[] = [];

  for (const section of rawSections) {
    const trimmed = section.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith("```") && trimmed.endsWith("```")) {
      const inner = trimmed.slice(3, -3);
      const langMatch = inner.match(/^([a-zA-Z]+)\n/);
      const lang = langMatch ? langMatch[1].toUpperCase() : "PYTHON";
      const code = inner.replace(/^[a-zA-Z]+\n/, "").trim();
      blocks.push({ type: "code", lang, code });
      continue;
    }

    const paragraphs = trimmed.split(/\n\s*\n/);
    for (const para of paragraphs) {
      const lines = para
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0);
      if (lines.length === 0) continue;

      let textBuf: string[] = [];
      let bulletBuf: string[] = [];
      let numberedBuf: { marker: string; text: string }[] = [];

      const flushText = () => {
        if (textBuf.length > 0) {
          blocks.push({ type: "paragraph", text: textBuf.join("\n") });
          textBuf = [];
        }
      };
      const flushBullets = () => {
        if (bulletBuf.length > 0) {
          blocks.push({ type: "bullet-list", items: bulletBuf });
          bulletBuf = [];
        }
      };
      const flushNumbered = () => {
        if (numberedBuf.length > 0) {
          blocks.push({ type: "numbered-list", items: numberedBuf });
          numberedBuf = [];
        }
      };

      for (const line of lines) {
        const bulletMatch = line.match(BULLET_LINE_RE);
        if (bulletMatch) {
          flushText();
          flushNumbered();
          bulletBuf.push(bulletMatch[1].trim());
          continue;
        }

        const numberedMatch = line.match(NUMBERED_LINE_RE);
        if (numberedMatch) {
          flushText();
          flushBullets();
          numberedBuf.push({
            marker: numberedMatch[1],
            text: numberedMatch[2].trim(),
          });
          continue;
        }

        flushBullets();
        flushNumbered();
        textBuf.push(line);
      }

      flushText();
      flushBullets();
      flushNumbered();
    }
  }

  return blocks;
}

const ALNUM_RE = /[A-Za-z0-9_]/;

function isMathExponentStars(text: string, idx: number): boolean {
  const prev = idx > 0 ? text[idx - 1] : "";
  const next = idx + 2 < text.length ? text[idx + 2] : "";
  return ALNUM_RE.test(prev) && ALNUM_RE.test(next);
}

/**
 * Finds the matching closing `**` on the same line while skipping over
 * inline `` `code` `` spans and math exponents like `2**2`.
 */
function findClosingBold(text: string, startIdx: number): number {
  let i = startIdx;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "\n") return -1;
    if (ch === "`") {
      const closeTick = text.indexOf("`", i + 1);
      if (closeTick === -1) return -1;
      i = closeTick + 1;
      continue;
    }
    if (ch === "*" && text[i + 1] === "*" && !isMathExponentStars(text, i)) {
      if (i > startIdx) return i;
    }
    i += 1;
  }
  return -1;
}

function scanInline(
  text: string,
  bold: boolean,
  out: InlineSegment[],
): void {
  let i = 0;
  let buf = "";

  const flush = () => {
    if (buf) {
      out.push({ type: bold ? "bold" : "text", value: buf });
      buf = "";
    }
  };

  while (i < text.length) {
    if (text[i] === "`") {
      const closeTick = text.indexOf("`", i + 1);
      if (closeTick > i + 1) {
        flush();
        out.push({ type: "code", value: text.slice(i + 1, closeTick) });
        i = closeTick + 1;
        continue;
      }
    }

    if (
      !bold &&
      text[i] === "*" &&
      text[i + 1] === "*" &&
      !isMathExponentStars(text, i)
    ) {
      const closeBold = findClosingBold(text, i + 2);
      if (closeBold !== -1) {
        flush();
        scanInline(text.slice(i + 2, closeBold), true, out);
        i = closeBold + 2;
        continue;
      }
    }

    buf += text[i];
    i += 1;
  }

  flush();
}

/**
 * Splits a single line/paragraph into plain text, `inline code`, and **bold** spans.
 * Supports nested inline code inside **bold** (e.g., `**Delete \`pass\`**` and
 * `**\`hmac.compare_digest\`**`) while keeping math exponents like `2**2` untouched.
 */
export function parseInlineSegments(text: string): InlineSegment[] {
  if (!text) return [];
  const segments: InlineSegment[] = [];
  scanInline(text, false, segments);
  return segments;
}
