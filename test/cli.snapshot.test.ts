import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";

const repoRoot = path.join(import.meta.dirname, "..");
const cli = path.join(repoRoot, "bin", "index.ts");

for (const [name, message] of [
  ["ReferenceError", "ReferenceError: foo is not defined"],
  ["TypeError", "TypeError: Cannot read properties of undefined"],
] as const) {
  test(`analyze preserves the ${name} CLI report`, (t) => {
    const env: NodeJS.ProcessEnv = { ...process.env, NO_COLOR: "1" };
    delete env.FORCE_COLOR;
    const result = spawnSync(
      process.execPath,
      [cli, "analyze", message, "--lang", "en"],
      { cwd: repoRoot, encoding: "utf8", env }
    );

    assert.equal(result.error, undefined);
    assert.equal(result.status, 1);
    assert.equal(result.stderr, "");
    // Keep layout and all text, normalizing only platform-specific newlines.
    t.assert.snapshot(result.stdout.replace(/\r\n/g, "\n"), {
      serializers: [String],
    });
  });
}
