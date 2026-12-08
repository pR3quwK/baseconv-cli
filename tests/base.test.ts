import test from "node:test";
import assert from "node:assert/strict";
import { BaseError, convert, formatInteger, groupDigits, parseInteger, validateBase } from "../src/base.ts";

test("parses decimal", () => {
  assert.equal(parseInteger("255", 10), 255);
});

test("parses binary with separators", () => {
  assert.equal(parseInteger("1111_1111", 2), 255);
});

test("parses base 36 in mixed case", () => {
  assert.equal(parseInteger("Zz", 36), 35 * 36 + 35);
});

test("keeps the sign", () => {
  assert.equal(parseInteger("-1010", 2), -10);
  assert.equal(parseInteger("+17", 8), 15);
});

test("rejects digits outside the base", () => {
  assert.throws(() => parseInteger("19", 8), BaseError);
});

test("rejects unknown characters", () => {
  assert.throws(() => parseInteger("12x", 10), BaseError);
});

test("rejects empty input", () => {
  assert.throws(() => parseInteger("   ", 10), BaseError);
});

test("rejects bases out of range", () => {
  assert.throws(() => validateBase(1), BaseError);
  assert.throws(() => validateBase(37), BaseError);
  assert.throws(() => validateBase(2.5), BaseError);
});

test("formats zero in every base", () => {
  for (let base = 2; base <= 36; base += 1) {
    assert.equal(formatInteger(0, base), "0");
  }
});

test("formats negative values", () => {
  assert.equal(formatInteger(-255, 16), "-ff");
});

test("uppercases output", () => {
  assert.equal(formatInteger(255, 16, 0, true), "FF");
});

test("groups output from the right", () => {
  assert.equal(formatInteger(255, 2, 4), "1111 1111");
});

test("groups short output without padding", () => {
  assert.equal(groupDigits("101", 4), "101");
});

test("rejects bad group sizes", () => {
  assert.throws(() => groupDigits("1010", 0), BaseError);
});

test("converts between bases", () => {
  assert.equal(convert("255", 10, 16), "ff");
  assert.equal(convert("ff", 16, 2), "11111111");
});
