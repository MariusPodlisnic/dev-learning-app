import type { LessonEnrichment } from "../constants/curriculum";
import type { Lesson, PracticeChallenge } from "../types/lesson";
import { readLocalJson, writeLocalJson } from "./storage";

export const STORAGE_GUIDED_ASSIST_KEY = "devlearn_guided_assist_v1";

export function readGuidedAssistPreference(): boolean {
  const saved = readLocalJson<{ enabled?: boolean } | null>(
    STORAGE_GUIDED_ASSIST_KEY,
    null,
  );
  if (saved && typeof saved.enabled === "boolean") {
    return saved.enabled;
  }
  // Default ON for beginners so new learners never hit a blank-editor cliff
  return true;
}

export function writeGuidedAssistPreference(enabled: boolean): void {
  writeLocalJson(STORAGE_GUIDED_ASSIST_KEY, { enabled });
}

export interface ScaffoldBlankRange {
  start: number;
  end: number;
  lineNumber: number;
}

export interface RevealBlankResult {
  nextCode: string;
  revealedLineNumber: number;
  remainingBlanks: number;
}

export interface ScaffoldStep {
  stepNumber: number;
  instruction: string;
  syntaxClue: string;
}

export interface GuidedScaffoldPlan {
  scaffoldCode: string;
  steps: ScaffoldStep[];
  blankCount: number;
  sourceKind: "structure" | "constraints";
}

function stripStringLiteralsAndComments(line: string): string {
  let out = "";
  let quote: '"' | "'" | null = null;
  let escaped = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
      out += " ";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      out += " ";
      continue;
    }
    if (ch === "#") break;
    if (ch === "-" && line[i + 1] === "-") break;
    out += ch;
  }

  return out;
}

/**
 * Returns 1-based line numbers containing unfilled `___` scaffold blanks
 * outside string literals and comments.
 */
export function findUnfilledScaffoldLines(code: string): number[] {
  const result: number[] = [];
  const lines = (code || "").split("\n");
  lines.forEach((line, idx) => {
    const stripped = stripStringLiteralsAndComments(line);
    if (/\b___\b/.test(stripped)) {
      result.push(idx + 1);
    }
  });
  return result;
}

/**
 * Finds the character offset `{ start, end, lineNumber }` of the next `___`
 * scaffold blank after `cursorPos` (wrapping around to the first blank if none
 * remains after `cursorPos`). Ignores `___` inside strings and comments.
 */
export function findNextScaffoldBlankRange(
  code: string,
  cursorPos: number = 0,
): ScaffoldBlankRange | null {
  const source = code || "";
  const lines = source.split("\n");
  const allMatches: ScaffoldBlankRange[] = [];
  let lineStartOffset = 0;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const stripped = stripStringLiteralsAndComments(rawLine);
    const regex = /\b___\b/g;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(stripped)) !== null) {
      allMatches.push({
        start: lineStartOffset + m.index,
        end: lineStartOffset + m.index + 3,
        lineNumber: i + 1,
      });
    }
    lineStartOffset += rawLine.length + 1;
  }

  if (allMatches.length === 0) return null;
  const clampedCursor = Math.max(0, cursorPos);
  const nextAfter = allMatches.find((r) => r.start >= clampedCursor);
  return nextAfter || allMatches[0];
}

function isCommentOrBlankLine(line: string): boolean {
  const t = line.trim();
  return !t || t.startsWith("#") || t.startsWith("--");
}

/**
 * Fills ONLY the first remaining unfilled `___` blank line in `code` using the
 * corresponding line from `solutionCode` — never revealing the full solution.
 */
export function revealNextScaffoldBlank(
  code: string,
  solutionCode?: string | null,
): RevealBlankResult | null {
  if (!code || !solutionCode) return null;
  const blankLines = findUnfilledScaffoldLines(code);
  if (blankLines.length === 0) return null;

  const targetLineNum = blankLines[0];
  const codeLines = code.split("\n");
  const targetIdx = targetLineNum - 1;
  const rawTargetLine = codeLines[targetIdx] ?? "";

  const solLines = solutionCode
    .split("# 💡 HELPFUL EXAMPLE:")[0]
    .replace(/\\n/g, "\n")
    .trim()
    .split("\n");

  const nonCommentSolLines = solLines.filter((l) => !isCommentOrBlankLine(l));
  if (nonCommentSolLines.length === 0) return null;

  // Count how many non-comment code lines precede targetIdx in the editor
  let nonCommentRank = 0;
  for (let i = 0; i < targetIdx; i++) {
    if (!isCommentOrBlankLine(codeLines[i])) {
      nonCommentRank += 1;
    }
  }

  // Prefer matching by same leading token prefix (e.g. `return `, `if `, `WHERE `, `var = `)
  const targetTrim = rawTargetLine.trim();
  const targetPrefix = targetTrim.split("___")[0].trim();
  let replacementLine: string | null = null;

  if (
    nonCommentRank < nonCommentSolLines.length &&
    (!targetPrefix ||
      nonCommentSolLines[nonCommentRank].trim().startsWith(targetPrefix))
  ) {
    replacementLine = nonCommentSolLines[nonCommentRank];
  }

  if (!replacementLine && targetPrefix) {
    const existingSet = new Set(
      codeLines.filter((l) => !isCommentOrBlankLine(l)).map((l) => l.trim()),
    );
    const byPrefix = nonCommentSolLines.find(
      (sl) =>
        sl.trim().startsWith(targetPrefix) && !existingSet.has(sl.trim()),
    );
    if (byPrefix) {
      replacementLine = byPrefix;
    }
  }

  if (!replacementLine) {
    const clampedRank = Math.min(
      nonCommentRank,
      nonCommentSolLines.length - 1,
    );
    replacementLine = nonCommentSolLines[clampedRank];
  }

  if (!replacementLine) return null;

  const targetIndent = rawTargetLine.match(/^([ \t]*)/)?.[1] ?? "";
  const updatedLines = [...codeLines];
  updatedLines[targetIdx] = `${targetIndent}${replacementLine.trim()}`;
  const nextCode = updatedLines.join("\n");

  return {
    nextCode,
    revealedLineNumber: targetLineNum,
    remainingBlanks: findUnfilledScaffoldLines(nextCode).length,
  };
}

function deriveSyntaxClue(
  instruction: string,
  enrichment?: LessonEnrichment | null,
): string {
  const lower = instruction.toLowerCase();

  if (lower.includes("dict") || lower.includes("hash") || lower.includes("map") || lower.includes("seen")) {
    return "Initialize a dictionary (`seen = {}`) and check membership in O(1) with `if key in seen:`.";
  }
  if (lower.includes(".get(") || lower.includes("fallback") || lower.includes("default")) {
    return "Use `mapping.get(key, default_val)` so missing keys don't raise `KeyError`.";
  }
  if (lower.includes("set(") || lower.includes("unique") || lower.includes("duplicate")) {
    return "Convert to `set(items)` to deduplicate, or `sorted(set(items))` for a sorted list.";
  }
  if (lower.includes(".count(")) {
    return "Call `items.count(target)` to count matches cleanly in one step.";
  }
  if (lower.includes("pointer") || lower.includes("two pointer") || lower.includes("inward")) {
    return "Track `left = 0` and `right = len(items) - 1`, advancing inside `while left < right:`.";
  }
  if (lower.includes("loop") || lower.includes("iterate") || lower.includes("each") || lower.includes("every")) {
    return "Use `for item in items:` (or `for i, val in enumerate(items):` if you need indices).";
  }
  if (lower.includes("sort") || lower.includes("order")) {
    return "Use `sorted(items)` for a new sorted list or `items.sort(key=...)` for custom ordering.";
  }
  if (lower.includes("return")) {
    return "Make sure every execution path ends with `return <result>` (never `print()` only).";
  }
  if (lower.includes("if") || lower.includes("check") || lower.includes("guard") || lower.includes("empty")) {
    return "Add a boundary check (`if condition:` or `if not items:`) before indexing or updating state.";
  }
  if (lower.includes("try") || lower.includes("except") || lower.includes("error")) {
    return "Wrap risky conversion/division inside `try:` and handle failures in `except ValueError:` / `ZeroDivisionError:`.";
  }
  if (enrichment?.cheatSheet) {
    const firstNonComment = enrichment.cheatSheet
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l && !l.startsWith("#"));
    if (firstNonComment) {
      return `Pattern cue: \`${firstNonComment}\``;
    }
  }
  return "Translate this requirement into one concise Python statement at the indented level.";
}

function maskBodyLineForScaffold(
  rawLine: string,
  hintComment: string | null,
): string[] {
  const indentMatch = rawLine.match(/^([ \t]*)/);
  const indent = indentMatch ? indentMatch[1] : "";
  const trimmed = rawLine.trim();

  if (!trimmed) return [""];
  if (trimmed.startsWith("#")) return [rawLine];

  // Keep class/def signatures, decorators, and bare else/try/finally untouched
  if (
    trimmed.startsWith("def ") ||
    trimmed.startsWith("class ") ||
    trimmed.startsWith("@") ||
    trimmed === "else:" ||
    trimmed === "try:" ||
    trimmed === "finally:"
  ) {
    return [rawLine];
  }

  const linesOut: string[] = [];
  if (hintComment) {
    linesOut.push(`${indent}# TODO: ${hintComment}`);
  }

  // `for x, y in <iterable>:` -> keep loop header structure, mask iterable
  const forMatch = trimmed.match(/^for\s+(.+?)\s+in\s+(.+):$/);
  if (forMatch) {
    linesOut.push(`${indent}for ${forMatch[1]} in ___:`);
    return linesOut;
  }

  // `while <cond>:` -> mask condition
  if (/^while\s+.+:$/.test(trimmed)) {
    linesOut.push(`${indent}while ___:`);
    return linesOut;
  }

  // `if <cond>:` / `elif <cond>:` -> mask condition
  const ifMatch = trimmed.match(/^(if|elif)\s+(.+):$/);
  if (ifMatch) {
    linesOut.push(`${indent}${ifMatch[1]} ___:`);
    return linesOut;
  }

  // `except ...:` -> keep structure
  if (/^except\b.*:$/.test(trimmed)) {
    linesOut.push(rawLine);
    return linesOut;
  }

  // `return <expr>` -> mask returned value
  if (trimmed === "return") {
    linesOut.push(rawLine);
    return linesOut;
  }
  if (trimmed.startsWith("return ")) {
    linesOut.push(`${indent}return ___`);
    return linesOut;
  }

  // Compound assignment `x += ...`, `x -= ...` -> keep target variable
  const augMatch = trimmed.match(/^([a-zA-Z_][\w.\[\]]*)\s*(\+=|-=|\*=|\/=|\/\/=|%=)\s*(.+)$/);
  if (augMatch) {
    linesOut.push(`${indent}${augMatch[1]} ${augMatch[2]} ___`);
    return linesOut;
  }

  // Simple empty container initializer like `seen = {}` or `stack = []` -> keep variable, mask value
  const assignMatch = trimmed.match(/^([a-zA-Z_][\w., \[\]]*?)\s*=\s*(.+)$/);
  if (assignMatch && !assignMatch[1].includes("(")) {
    linesOut.push(`${indent}${assignMatch[1]} = ___`);
    return linesOut;
  }

  // Simple print(...) call -> keep print() wrapper so beginners see the call shape
  if (/^print\(.+\)$/.test(trimmed)) {
    linesOut.push(`${indent}print(___)`);
    return linesOut;
  }

  // Method call like `seen.append(...)` or `res.sort()` -> mask into TODO statement placeholder
  linesOut.push(`${indent}___`);
  return linesOut;
}

const MAX_GUIDED_PYTHON_BLANKS = 4;

function isTrivialBoilerplateLine(trimmed: string): boolean {
  if (
    /^return\s+(?:None|False|True|0|-1|\[\]|\{\}|""|'')$/.test(trimmed)
  ) {
    return true;
  }
  if (
    /^[a-zA-Z_]\w*\s*=\s*(?:\{\}|\[\]|set\(\)|deque\(\)|0|1|-1|""|''|None|False|True|float\(['"]-?inf['"]\))$/.test(
      trimmed,
    )
  ) {
    return true;
  }
  return false;
}

function scoreScaffoldCandidate(
  trimmed: string,
  lineIdx: number,
  totalLines: number,
): number {
  if (isTrivialBoilerplateLine(trimmed)) return 15;
  if (trimmed.startsWith("return ")) {
    // Prefer the final return or core computed return
    return lineIdx >= totalLines - 2 ? 98 : 84;
  }
  if (/^(?:if|elif|while)\s+.+:$/.test(trimmed)) return 88;
  if (/^for\s+.+\s+in\s+.+:$/.test(trimmed)) return 80;
  if (/\+=|-=|\*=|\/=|\/\/=|%=/.test(trimmed)) return 82;
  if (/^[a-zA-Z_][\w., \[\]]*?\s*=\s*.+$/.test(trimmed)) return 76;
  return 68;
}

function buildStructureScaffoldFromSolution(
  solutionSource: string,
  constraints: string[],
  enrichment?: LessonEnrichment | null,
): string | null {
  const clean = solutionSource
    .split("# 💡 HELPFUL EXAMPLE:")[0]
    .replace(/\\n/g, "\n")
    .trim();
  if (!clean) return null;

  const lines = clean.split("\n");

  // Pass 1: collect all maskable line indices and pick up to MAX_GUIDED_PYTHON_BLANKS
  // highest-signal lines so Easy Mode stays focused (2–4 blanks) instead of a 14-blank wall.
  const candidates: { idx: number; score: number }[] = [];
  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const isHeader =
      trimmed.startsWith("def ") ||
      trimmed.startsWith("class ") ||
      trimmed.startsWith("import ") ||
      trimmed.startsWith("from ") ||
      trimmed.startsWith("@") ||
      trimmed === "else:" ||
      trimmed === "try:" ||
      trimmed === "finally:" ||
      /^except\b.*:$/.test(trimmed) ||
      trimmed === "return";
    if (isHeader) continue;
    candidates.push({
      idx: i,
      score: scoreScaffoldCandidate(trimmed, i, lines.length),
    });
  }

  if (candidates.length === 0) return null;

  const targetBlankBudget = Math.min(MAX_GUIDED_PYTHON_BLANKS, candidates.length);
  const selectedIndices = new Set<number>(
    [...candidates]
      .sort((a, b) => b.score - a.score || a.idx - b.idx)
      .slice(0, targetBlankBudget)
      .map((c) => c.idx),
  );

  // Pass 2: emit full readable structure, masking only selected high-signal lines
  const resultLines: string[] = [];
  let constraintIdx = 0;
  let maskedBodyLines = 0;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();
    if (!trimmed) {
      resultLines.push("");
      continue;
    }

    if (trimmed.startsWith("# 👉")) {
      resultLines.push(rawLine.replace("# 👉", "# TODO:"));
      continue;
    }

    if (!selectedIndices.has(i)) {
      resultLines.push(rawLine);
      continue;
    }

    const hint =
      constraintIdx < constraints.length ? constraints[constraintIdx++] : null;
    const masked = maskBodyLineForScaffold(rawLine, hint);
    if (masked.some((l) => /\b___\b/.test(l))) maskedBodyLines++;
    resultLines.push(...masked);
  }

  // Fallback check: make sure at least one blank exists and we didn't produce the exact solution
  const joined = resultLines.join("\n").trim();
  if (!joined || maskedBodyLines === 0 || joined === clean) {
    if (enrichment?.guidedCode && enrichment.guidedCode.includes("# 👉")) {
      return null;
    }
    return null;
  }

  return joined;
}

function buildSqlScaffoldFromSolution(
  solutionSource: string,
  constraints: string[],
): string | null {
  const clean = solutionSource.replace(/\\n/g, "\n").trim();
  if (!clean) return null;

  const lines = clean.split("\n");
  const resultLines: string[] = [];
  let constraintIdx = 0;
  let maskedLines = 0;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("--")) {
      resultLines.push(rawLine);
      continue;
    }
    const indent = rawLine.match(/^([ \t]*)/)?.[1] ?? "";
    const clauseMatch = trimmed.match(
      /^(SELECT|WHERE|HAVING|ORDER BY|GROUP BY|LIMIT|ON|AND)\s+(.+)$/i,
    );
    if (clauseMatch && maskedLines < 3) {
      const hint =
        constraintIdx < constraints.length ? constraints[constraintIdx++] : null;
      if (hint) {
        resultLines.push(`${indent}-- TODO: ${hint}`);
      }
      const trailingSemi = trimmed.endsWith(";") ? ";" : "";
      resultLines.push(`${indent}${clauseMatch[1].toUpperCase()} ___${trailingSemi}`);
      maskedLines += 1;
      continue;
    }
    resultLines.push(rawLine);
  }

  const joined = resultLines.join("\n").trim();
  if (!joined || maskedLines === 0 || joined === clean) {
    return null;
  }
  return joined;
}

function buildConstraintsScaffoldFromStarter(
  starterCode: string,
  constraints: string[],
  isSql: boolean = false,
): string {
  const cleanStarter = (starterCode || "").replace(/\\n/g, "\n").trimEnd();
  const lines = cleanStarter.split("\n");
  const todos =
    constraints.length > 0
      ? constraints
      : ["Implement the logic described in the mission briefing"];

  if (isSql) {
    const sqlTodos = todos.map((c, idx) => `-- TODO 0${idx + 1}: ${c}`);
    return [...sqlTodos, "SELECT ___", "FROM ___;"].join("\n");
  }

  // Find the first `pass` line to replace with indented TODO plan + derived variable blanks
  const passIdx = lines.findIndex((l) => l.trim() === "pass");
  if (passIdx !== -1) {
    const indent = lines[passIdx].match(/^([ \t]*)/)?.[1] || "    ";
    const paramMatch = cleanStarter.match(/def\s+\w+\(([^)]*)\)/);
    const paramNames = new Set(
      (paramMatch?.[1] || "")
        .split(",")
        .map((p) => p.split("=")[0].split(":")[0].trim())
        .filter(Boolean),
    );
    const derivedVars: string[] = [];
    const block: string[] = [];

    todos.forEach((c, idx) => {
      block.push(`${indent}# TODO 0${idx + 1}: ${c}`);
      if (derivedVars.length < 2) {
        const assignInBackticks = c.match(/`([a-zA-Z_][a-zA-Z0-9_]*)\s*=/);
        const candidateVar = assignInBackticks?.[1];
        if (
          candidateVar &&
          !paramNames.has(candidateVar) &&
          !derivedVars.includes(candidateVar) &&
          !/^(?:True|False|None|return|if|for|while)$/.test(candidateVar)
        ) {
          derivedVars.push(candidateVar);
          block.push(`${indent}${candidateVar} = ___`);
        }
      }
    });
    block.push(`${indent}return ___  # Fill in your result expression`);
    const nextLines = [
      ...lines.slice(0, passIdx),
      ...block,
      ...lines.slice(passIdx + 1),
    ];
    return nextLines.join("\n");
  }

  const fallbackTodos = todos.map((c, idx) => `# TODO 0${idx + 1}: ${c}`);
  if (!cleanStarter) {
    return [...fallbackTodos, "___"].join("\n");
  }
  return [...lines, ...fallbackTodos, "    ___"].join("\n");
}

function extractSignatureName(code: string): string | null {
  const match = (code || "").match(/(?:class|def)\s+([a-zA-Z_]\w*)/);
  return match ? match[1] : null;
}

/**
 * Generates a non-spoiling Guided Scaffolding plan (fill-in-the-blank skeleton +
 * step-by-step syntax clues) for any lesson or practice challenge.
 * Never marks `peekedSolutions` as true.
 */
export function buildGuidedScaffoldPlan(
  lesson: Lesson,
  enrichment?: LessonEnrichment | null,
  activePractice?: PracticeChallenge,
): GuidedScaffoldPlan {
  const targetStarter = activePractice?.initial_code || lesson.initial_code || "";
  const constraints =
    activePractice?.constraints?.length
      ? activePractice.constraints
      : lesson.constraints || [];

  const steps: ScaffoldStep[] = (
    constraints.length > 0
      ? constraints
      : ["Break down the input, core logic, and returned output step by step."]
  ).map((instruction, idx) => ({
    stepNumber: idx + 1,
    instruction,
    syntaxClue: deriveSyntaxClue(instruction, enrichment),
  }));

  // Only derive structural fill-in-blanks from solutionCode when on the core stage
  // (or if activePractice explicitly provides its own guidedCode) and signatures match.
  const candidateSolution = activePractice
    ? activePractice.guidedCode || null
    : enrichment?.solutionCode || enrichment?.guidedCode || null;

  let scaffoldCode: string | null = null;
  let sourceKind: "structure" | "constraints" = "constraints";

  const isSql = lesson.track === "sql_databases";

  if (candidateSolution) {
    if (isSql) {
      scaffoldCode = buildSqlScaffoldFromSolution(candidateSolution, constraints);
      if (scaffoldCode) {
        sourceKind = "structure";
      }
    } else {
      const starterSym = extractSignatureName(targetStarter);
      const solutionSym = extractSignatureName(candidateSolution);
      if (!starterSym || starterSym === solutionSym) {
        scaffoldCode = buildStructureScaffoldFromSolution(
          candidateSolution,
          constraints,
          enrichment,
        );
        if (scaffoldCode) {
          sourceKind = "structure";
        }
      }
    }
  }

  if (!scaffoldCode) {
    scaffoldCode = buildConstraintsScaffoldFromStarter(
      targetStarter,
      constraints,
      isSql,
    );
    sourceKind = "constraints";
  }

  const blankCount = Math.max(1, findUnfilledScaffoldLines(scaffoldCode).length);

  return {
    scaffoldCode,
    steps,
    blankCount,
    sourceKind,
  };
}
