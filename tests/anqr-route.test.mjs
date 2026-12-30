import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { globSync, readFileSync, readdirSync } from "node:fs";
import { relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const sourceTests = globSync("tests/**/*.test.ts", { cwd: root });
const packageFiles = globSync("packages/*/tests", { cwd: root })
  .flatMap((path) => readdirSync(resolve(root, path), { recursive: true, withFileTypes: true }))
  .filter((entry) => !entry.isDirectory())
  .map((entry) => {
    assert.ok(entry.isFile(), `Expected a regular package test input: ${entry.name}`);
    return relative(root, resolve(entry.parentPath, entry.name));
  }).sort();
const packageManifest = packageFiles.map((file) => [file, digest(readFileSync(resolve(root, file)))]);
const packageTests = packageManifest.map(([file]) => file).filter((file) => file.endsWith(".test.ts"));

// UIF pins tests/ but package test inputs live outside that root.
assert.equal(digest(JSON.stringify(packageManifest)),
  "f0f0a71c9f61ca70d01df02dc857b5f0b9be318d6ccbabcb057e13ecc5ac73f9",
  "Package test inputs differ from the reviewed manifest");
assert.ok(sourceTests.some((file) => !file.startsWith("tests/conformance/")), "No source tests");
assert.ok(sourceTests.some((file) => file.startsWith("tests/conformance/")), "No conformance tests");
assert.ok(packageTests.length > 0, "No package tests");

for (const file of [...sourceTests, ...packageTests].sort()) {
  await import(pathToFileURL(resolve(root, file)).href);
}
