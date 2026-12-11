import test from "node:test";
import assert from "node:assert/strict";
import { parseArgs, run, USAGE } from "../src/cli.ts";

function capture(argv: string[]) {
  const out: string[] = [];
  const err: string[] = [];
  const code = run(argv, (line) => out.push(line), (line) => err.push(line));
  return { code, out, err };
}

test("converts with explicit bases", () => {
  const result = capture(["255", "--from", "10", "--to", "16"]);
  assert.equal(result.code, 0);
  assert.deepEqual(result.out, ["ff"]);
});

test("defaults both bases to ten", () => {
  const result = capture(["42"]);
  assert.deepEqual(result.out, ["42"]);
});

test("applies grouping and uppercase", () => {
  const result = capture(["255", "--from", "10", "--to", "16", "--group", "1", "--upper"]);
  assert.deepEqual(result.out, ["F F"]);
});

test("prints usage on help", () => {
  const result = capture(["--help"]);
  assert.equal(result.code, 0);
  assert.deepEqual(result.out, [USAGE]);
});

test("rejects unknown flags with exit code two", () => {
  const result = capture(["255", "--wat"]);
  assert.equal(result.code, 2);
  assert.equal(result.err.at(-1), USAGE);
});

test("rejects bad digits with exit code one", () => {
  const result = capture(["9", "--from", "8", "--to", "10"]);
  assert.equal(result.code, 1);
  assert.equal(result.out.length, 0);
});

test("parseArgs keeps positional input", () => {
  const options = parseArgs(["ff", "--from", "16", "--to", "2"]);
  assert.equal(options.input, "ff");
  assert.equal(options.from, 16);
  assert.equal(options.to, 2);
  assert.equal(options.upper, false);
});
