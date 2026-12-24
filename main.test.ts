import assert from "node:assert/strict";
import { test } from "node:test";
import { longestPalindromeLength } from "./main.ts";

/** O(n^3) reference: check every substring. Only used on small inputs. */
function bruteForce(line: string): number {
  let best = 0;
  for (let i = 0; i < line.length; i++) {
    for (let j = i; j < line.length; j++) {
      let ok = true;
      for (let a = i, b = j; a < b; a++, b--) {
        if (line[a] !== line[b]) {
          ok = false;
          break;
        }
      }
      if (ok && j - i + 1 > best) best = j - i + 1;
    }
  }
  return best;
}

/** Deterministic PRNG so the random cross-check is reproducible. */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("brief examples", () => {
  assert.equal(longestPalindromeLength("babad"), 3);
  assert.equal(longestPalindromeLength("cbbd"), 2);
  assert.equal(longestPalindromeLength("forgeeksskeegfor"), 10);
  assert.equal(longestPalindromeLength("a"), 1);
  assert.equal(longestPalindromeLength(""), 0);
});

test("empty, single and repeated characters", () => {
  assert.equal(longestPalindromeLength(""), 0);
  assert.equal(longestPalindromeLength("x"), 1);
  assert.equal(longestPalindromeLength(" "), 1);
  assert.equal(longestPalindromeLength("aa"), 2);
  assert.equal(longestPalindromeLength("aaa"), 3);
  assert.equal(longestPalindromeLength("ab"), 1);
  assert.equal(longestPalindromeLength("a".repeat(5000)), 5000);
  assert.equal(longestPalindromeLength(" ".repeat(5000)), 5000);
  assert.equal(longestPalindromeLength("~".repeat(4999)), 4999);
});

test("case, spaces and punctuation count exactly as written", () => {
  assert.equal(longestPalindromeLength("Abba"), 2); // "bb", not case-folded
  assert.equal(longestPalindromeLength(" aba "), 5);
  assert.equal(longestPalindromeLength("A man, a plan, a canal: Panama"), 3);
  assert.equal(longestPalindromeLength("racecar"), 7);
  assert.equal(longestPalindromeLength("xyz"), 1);
  assert.equal(longestPalindromeLength("  "), 2);
  assert.equal(longestPalindromeLength(" a b "), 3);
  assert.equal(longestPalindromeLength("noon at noon"), 4);
  assert.equal(longestPalindromeLength("^a$"), 1);
  assert.equal(longestPalindromeLength("^a^"), 3);
  assert.equal(longestPalindromeLength("abcCBA"), 1);
  assert.equal(longestPalindromeLength("#aa#"), 4);
});

test("long lines", () => {
  // 4,999-character whole-line palindrome.
  const half = "ab".repeat(1249) + "c";
  const whole = half + "Z" + [...half].reverse().join("");
  assert.equal(whole.length, 4999);
  assert.equal(longestPalindromeLength(whole), 4999);

  // One different character inside a run of repeats.
  const run = "M".repeat(1500) + "N" + "M".repeat(3499);
  assert.equal(run.length, 5000);
  assert.equal(longestPalindromeLength(run), 3499);

  // Alternating characters: longest palindrome is one short of the line.
  assert.equal(longestPalindromeLength("ab".repeat(2500)), 4999);
  assert.equal(longestPalindromeLength("ab".repeat(2499) + "a"), 4999);
});

test("sentinel-looking and periodic lines", () => {
  // Lines may contain the ^, # and $ markers sentinel-based Manacher
  // variants insert; this implementation inserts none.
  assert.equal(longestPalindromeLength("##^##"), 5);
  assert.equal(longestPalindromeLength("$#$"), 3);
  assert.equal(longestPalindromeLength("a#b#a"), 5);
  assert.equal(longestPalindromeLength("aab".repeat(1000)), 2999);
  assert.equal(longestPalindromeLength("abcb".repeat(1000)), 3999);
});

test("matches brute force on random small strings", () => {
  const rand = mulberry32(0xc0ffee);
  const alphabets = ["a", "ab", "abc", "aAbB ", "ab ^$#~", "abcd"];
  for (const alphabet of alphabets) {
    for (let trial = 0; trial < 400; trial++) {
      const len = Math.floor(rand() * 26);
      let line = "";
      for (let i = 0; i < len; i++) {
        line += alphabet[Math.floor(rand() * alphabet.length)];
      }
      assert.equal(
        longestPalindromeLength(line),
        bruteForce(line),
        `mismatch on ${JSON.stringify(line)}`,
      );
    }
  }
});

test("matches brute force on planted palindromes", () => {
  const rand = mulberry32(12345);
  const alphabet = "abcXYZ 09^$#";
  const pick = () => alphabet[Math.floor(rand() * alphabet.length)];
  for (let trial = 0; trial < 300; trial++) {
    const halfLen = Math.floor(rand() * 12);
    let half = "";
    for (let i = 0; i < halfLen; i++) half += pick();
    const middle = rand() < 0.5 ? pick() : "";
    const palindrome = half + middle + [...half].reverse().join("");
    let prefix = "";
    let suffix = "";
    const preLen = Math.floor(rand() * 6);
    const sufLen = Math.floor(rand() * 6);
    for (let i = 0; i < preLen; i++) prefix += pick();
    for (let i = 0; i < sufLen; i++) suffix += pick();
    const line = prefix + palindrome + suffix;
    assert.equal(
      longestPalindromeLength(line),
      bruteForce(line),
      `mismatch on ${JSON.stringify(line)}`,
    );
    assert.ok(longestPalindromeLength(line) >= palindrome.length);
  }
});
