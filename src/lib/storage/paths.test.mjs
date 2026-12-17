import assert from "node:assert/strict";
import test from "node:test";
import { isValidStoragePath } from "./paths.ts";

test("accepts valid relative PDF storage paths", () => {
  assert.equal(isValidStoragePath("java/unit-1/notes.pdf"), true);
  assert.equal(isValidStoragePath("notes.pdf"), true);
  assert.equal(isValidStoragePath(`${"a".repeat(296)}.pdf`), true);
});

test("rejects empty, non-string, and overly long paths", () => {
  assert.equal(isValidStoragePath(""), false);
  assert.equal(isValidStoragePath("   "), false);
  assert.equal(isValidStoragePath(null), false);
  assert.equal(isValidStoragePath(undefined), false);
  assert.equal(isValidStoragePath(`${"a".repeat(297)}.pdf`), false);
});

test("rejects leading slash, traversal, backslashes, double slashes, and whitespace", () => {
  assert.equal(isValidStoragePath("/java/notes.pdf"), false);
  assert.equal(isValidStoragePath("../secret.pdf"), false);
  assert.equal(isValidStoragePath("java/../notes.pdf"), false);
  assert.equal(isValidStoragePath("java\\notes.pdf"), false);
  assert.equal(isValidStoragePath("java//notes.pdf"), false);
  assert.equal(isValidStoragePath(" java/notes.pdf"), false);
  assert.equal(isValidStoragePath("java/notes.pdf "), false);
});

test("rejects control characters and non-pdf extensions", () => {
  assert.equal(isValidStoragePath("java/\u0000notes.pdf"), false);
  assert.equal(isValidStoragePath("java/\nnotes.pdf"), false);
  assert.equal(isValidStoragePath("java/\u007fnotes.pdf"), false);
  assert.equal(isValidStoragePath("java/notes.txt"), false);
  assert.equal(isValidStoragePath("java/notes.PDF"), false);
});
