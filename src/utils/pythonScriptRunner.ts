export type ScriptAstConstruct =
  | "print"
  | "input"
  | "int"
  | "str"
  | "if"
  | "elif"
  | "else"
  | "while"
  | "for"
  | "list"
  | "dict"
  | "assign"
  | "binop"
  | "compare";

export interface PythonScriptTestCase {
  label: string;
  inputs?: string[];
  expectedStdout?: string;
  expectedVars?: Record<string, unknown>;
  expectedVarTypes?: Record<string, string>;
  requiredConstructs?: ScriptAstConstruct[];
}

export function isPythonScriptHarness(hiddenTests?: string | null): boolean {
  return Boolean(hiddenTests && hiddenTests.includes("__devy_code__"));
}

export function buildPythonScriptVerificationScript(
  userCode: string,
  hiddenTests: string,
): string {
  const escapedCode = JSON.stringify(String(userCode || ""));
  return `__devy_code__ = ${escapedCode}\n${hiddenTests}`;
}

/**
 * Extracts the first test case's sample `inputs` queue from a script-mode
 * lesson's `hidden_tests` so Play (`▶ RUN`) and Live Trace never block on `input()`.
 */
export function extractSampleScriptInputs(hiddenTests?: string | null): string[] {
  if (!isPythonScriptHarness(hiddenTests)) return [];
  const raw = hiddenTests || "";
  const match = raw.match(/__script_cases__\s*=\s*json\.loads\(("(?:\\.|[^"\\])*")\)/);
  if (!match) return [];
  try {
    const innerJson = JSON.parse(match[1]);
    const parsedCases = JSON.parse(innerJson);
    if (Array.isArray(parsedCases)) {
      for (const c of parsedCases) {
        if (c && Array.isArray(c.inputs) && c.inputs.length > 0) {
          return c.inputs.map((v: unknown) => String(v));
        }
      }
    }
  } catch {
    return [];
  }
  return [];
}

/**
 * Wraps user Python code for Playground (`▶ RUN`) when a beginner script lesson
 * calls `input()`, automatically feeding sample inputs so browser Pyodide never
 * triggers blocking `window.prompt()` popups.
 */
export function buildPythonScriptPlaygroundScript(
  userCode: string,
  sampleInputs: string[],
): string {
  if (!sampleInputs || sampleInputs.length === 0) {
    return userCode;
  }
  const serializedCode = JSON.stringify(String(userCode || ""));
  const serializedInputs = JSON.stringify(sampleInputs);
  return `import builtins as __devy_builtins__

__devy_sample_inputs__ = ${serializedInputs}
__devy_input_idx__ = 0

def __devy_playground_input__(prompt=""):
    global __devy_input_idx__
    if prompt:
        print(prompt, end="")
    if __devy_input_idx__ < len(__devy_sample_inputs__):
        val = str(__devy_sample_inputs__[__devy_input_idx__])
        __devy_input_idx__ += 1
        return val
    return ""

__devy_ns__ = {"__name__": "__main__", "input": __devy_playground_input__}
exec(compile(${serializedCode}, "<student>", "exec"), __devy_ns__, __devy_ns__)
`;
}

/**
 * Builds a deterministic, self-contained Python test harness reading `__devy_code__`
 * so beginner Python lessons (Chapters I–III, before Functions) let students write
 * pure top-level Python (`print`, variables, `input`, loops, lists, dicts) without
 * any `def ...: pass` boilerplate.
 */
export function buildPythonScriptHarness(cases: PythonScriptTestCase[]): string {
  const casesJson = JSON.stringify(cases);
  return `import ast, io, json
from contextlib import redirect_stdout

__script_cases__ = json.loads(${JSON.stringify(casesJson)})

def __collect_constructs__(tree):
    found = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
            if node.func.id in ("print", "input", "int", "str"):
                found.add(node.func.id)
        elif isinstance(node, ast.If):
            found.add("if")
            if node.orelse:
                if len(node.orelse) == 1 and isinstance(node.orelse[0], ast.If):
                    found.add("elif")
                else:
                    found.add("else")
        elif isinstance(node, ast.While):
            found.add("while")
        elif isinstance(node, ast.For):
            found.add("for")
        elif isinstance(node, ast.List):
            found.add("list")
        elif isinstance(node, ast.Dict):
            found.add("dict")
        elif isinstance(node, (ast.Assign, ast.AugAssign)):
            found.add("assign")
            if isinstance(node, ast.AugAssign):
                found.add("binop")
        elif isinstance(node, ast.BinOp):
            found.add("binop")
        elif isinstance(node, ast.Compare):
            found.add("compare")
    return found

def __norm_stdout__(txt):
    return "\\n".join(line.rstrip() for line in txt.replace("\\r\\n", "\\n").splitlines()).strip()

def __strict_equal__(a, b):
    if isinstance(a, bool) or isinstance(b, bool):
        return type(a) is type(b) and a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return type(a) is type(b) and a == b
    if isinstance(a, list) and isinstance(b, list):
        return len(a) == len(b) and all(__strict_equal__(x, y) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        return set(a.keys()) == set(b.keys()) and all(__strict_equal__(a[k], b[k]) for k in a)
    return a == b

def __format_expected__(c):
    parts = []
    if c.get("expectedStdout") is not None:
        parts.append(str(c["expectedStdout"]))
    if c.get("expectedVars"):
        vars_txt = ", ".join(f"{k}={repr(v)}" for k, v in c["expectedVars"].items())
        parts.append(vars_txt)
    if c.get("expectedVarTypes"):
        types_txt = ", ".join(f"{k}: {t}" for k, t in c["expectedVarTypes"].items())
        parts.append(types_txt)
    if not parts and c.get("requiredConstructs"):
        parts.append("uses " + ", ".join(c["requiredConstructs"]))
    return " | ".join(parts) if parts else "OK"

results = []
try:
    __src__ = str(__devy_code__ or "")
    try:
        __tree__ = ast.parse(__src__, filename="<student>", mode="exec")
    except SyntaxError as se:
        for idx, c in enumerate(__script_cases__, 1):
            results.append({"id": idx, "input": c["label"], "expected": __format_expected__(c), "actual": f"SyntaxError (line {se.lineno or 1}): {se.msg}", "passed": False})
        print(json.dumps({"is_test_suite": True, "all_passed": False, "results": results}))
        __tree__ = None

    if __tree__ is not None:
        __constructs__ = __collect_constructs__(__tree__)
        __compiled__ = compile(__tree__, "<student>", "exec")
        for idx, c in enumerate(__script_cases__, 1):
            exp_str = __format_expected__(c)
            if not __tree__.body:
                results.append({"id": idx, "input": c["label"], "expected": exp_str, "actual": "(no code written yet)", "passed": False})
                continue
            __inputs__ = list(c.get("inputs") or [])
            __in_pos__ = [0]
            def __mock_input__(prompt=""):
                if __in_pos__[0] < len(__inputs__):
                    v = str(__inputs__[__in_pos__[0]])
                    __in_pos__[0] += 1
                    return v
                raise RuntimeError("Called input() more times than inputs provided")
            __buf__ = io.StringIO()
            __ns__ = {"__name__": "__main__", "input": __mock_input__}
            try:
                with redirect_stdout(__buf__):
                    exec(__compiled__, __ns__, __ns__)
            except Exception as err:
                results.append({"id": idx, "input": c["label"], "expected": exp_str, "actual": f"{type(err).__name__}: {err}", "passed": False})
                continue

            __actual_out__ = __norm_stdout__(__buf__.getvalue())
            __issues__ = []
            __actual_parts__ = []

            if c.get("expectedStdout") is not None:
                __exp_out__ = __norm_stdout__(str(c["expectedStdout"]))
                __actual_parts__.append(__actual_out__ if __actual_out__ else "(nothing printed)")
                if __actual_out__ != __exp_out__:
                    __issues__.append("stdout mismatch")

            if c.get("expectedVars"):
                __var_actuals__ = []
                for k, ev in c["expectedVars"].items():
                    if k not in __ns__:
                        __var_actuals__.append(f"{k}=<missing>")
                        __issues__.append(f"missing {k}")
                    else:
                        av = __ns__[k]
                        __var_actuals__.append(f"{k}={repr(av)}")
                        if not __strict_equal__(av, ev):
                            __issues__.append(f"{k} mismatch")
                __actual_parts__.append(", ".join(__var_actuals__))

            if c.get("expectedVarTypes"):
                __type_actuals__ = []
                for k, et in c["expectedVarTypes"].items():
                    if k not in __ns__:
                        __type_actuals__.append(f"{k}: <missing>")
                        __issues__.append(f"missing {k}")
                    else:
                        at = type(__ns__[k]).__name__
                        __type_actuals__.append(f"{k}: {at}")
                        if at != et:
                            __issues__.append(f"{k} type {at} != {et}")
                __actual_parts__.append(", ".join(__type_actuals__))

            if c.get("requiredConstructs"):
                __missing_c__ = [rc for rc in c["requiredConstructs"] if rc not in __constructs__]
                if __missing_c__:
                    __issues__.append("missing " + ", ".join(__missing_c__))
                    __actual_parts__.append("missing: " + ", ".join(__missing_c__))
                elif not __actual_parts__:
                    __actual_parts__.append("uses " + ", ".join(c["requiredConstructs"]))

            __passed__ = len(__issues__) == 0
            __actual_str__ = " | ".join(__actual_parts__) if __actual_parts__ else (__actual_out__ or "OK")
            results.append({"id": idx, "input": c["label"], "expected": exp_str, "actual": __actual_str__, "passed": __passed__})

        print(json.dumps({"is_test_suite": True, "all_passed": all(r["passed"] for r in results), "results": results}))
except Exception as e:
    print(json.dumps({"is_test_suite": True, "error": str(e)}))`;
}
