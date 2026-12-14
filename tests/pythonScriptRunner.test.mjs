import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { resolvePythonBinary } from "../scripts/contentAuditCore.mjs";
import { loadTsModule } from "./helpers/loadTs.mjs";

const {
  buildPythonScriptHarness,
  buildPythonScriptPlaygroundScript,
  buildPythonScriptVerificationScript,
  extractSampleScriptInputs,
  isPythonScriptHarness,
} = loadTsModule("src/utils/pythonScriptRunner.ts");

function runPy(script) {
  const proc = spawnSync(resolvePythonBinary(), ["-c", script], {
    encoding: "utf8",
  });
  assert.equal(proc.status, 0, proc.stderr || proc.stdout);
  return proc.stdout.trim();
}

test("buildPythonScriptHarness validates stdout, strict types, mocked input(), and AST constructs", () => {
  const harness = buildPythonScriptHarness([
    {
      label: "reads name & age, adds 1",
      inputs: ["Aria", "20"],
      expectedStdout: "Aria will be 21",
      expectedVars: { next_age: 21 },
      expectedVarTypes: { next_age: "int", name: "str" },
      requiredConstructs: ["input", "int", "str", "print"],
    },
    {
      label: "reads second input pair",
      inputs: ["Kai", "9"],
      expectedStdout: "Kai will be 10",
    },
  ]);

  assert.equal(isPythonScriptHarness(harness), true);
  assert.deepEqual(extractSampleScriptInputs(harness), ["Aria", "20"]);

  // Empty comment-only starter fails cleanly without top-level runtime errors
  const emptyOut = JSON.parse(
    runPy(buildPythonScriptVerificationScript("# Write code here", harness)),
  );
  assert.equal(emptyOut.is_test_suite, true);
  assert.equal(emptyOut.all_passed, false);
  assert.equal(emptyOut.results.length, 2);

  // Valid beginner top-level script passes both input queues
  const validCode = `name = input()
age = int(input())
next_age = age + 1
print(name + " will be " + str(next_age))`;
  const passOut = JSON.parse(
    runPy(buildPythonScriptVerificationScript(validCode, harness)),
  );
  assert.equal(passOut.is_test_suite, true);
  assert.equal(passOut.all_passed, true);

  // Playground script feeds sample inputs without blocking on real stdin
  const playScript = buildPythonScriptPlaygroundScript(
    validCode,
    extractSampleScriptInputs(harness),
  );
  assert.equal(runPy(playScript), "Aria will be 21");
});

test("buildPythonScriptHarness distinguishes bool from int and catches syntax errors gracefully", () => {
  const harness = buildPythonScriptHarness([
    {
      label: "exact bool check (not int 1)",
      expectedVars: { flag: true },
      expectedVarTypes: { flag: "bool" },
    },
  ]);

  const wrongType = JSON.parse(
    runPy(buildPythonScriptVerificationScript("flag = 1", harness)),
  );
  assert.equal(wrongType.all_passed, false);

  const syntaxBad = JSON.parse(
    runPy(buildPythonScriptVerificationScript("if flag == 1\n    print(1)", harness)),
  );
  assert.equal(syntaxBad.all_passed, false);
  assert.ok(syntaxBad.results[0].actual.includes("SyntaxError"));
});
