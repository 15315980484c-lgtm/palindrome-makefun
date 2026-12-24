// Longest palindromic substring length per input line.
//
// Input is printable ASCII, one string per LF-terminated line. Characters
// are compared exactly as written: letter case, spaces and punctuation all
// count, and nothing is trimmed or folded. An empty line answers 0.
//
// Algorithm: Manacher's algorithm, O(n) time and O(n) extra space per line.
// Odd-length and even-length palindromes are handled by two separate
// radius arrays computed directly on the line's bytes, so no sentinel or
// separator characters are ever inserted (input lines may themselves
// contain characters such as ^, # or $ that sentinel-based variants use).

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Length of the longest palindromic substring of buf[start .. start+len).
 * `radii` is caller-provided scratch space with room for at least `len`
 * entries, reused across lines to avoid repeated allocation.
 */
export function longestPalindromeInBytes(
  buf: Uint8Array,
  start: number,
  len: number,
  radii: Int32Array,
): number {
  if (len <= 1) return len;
  let best = 1;

  // Odd lengths: radii[i] = radius count k such that
  // buf[start+i-k+1 .. start+i+k-1] is a palindrome of length 2k-1.
  let left = 0;
  let right = -1; // rightmost reached palindrome is [left, right]
  for (let i = 0; i < len; i++) {
    let k = i > right ? 1 : Math.min(radii[left + right - i], right - i + 1);
    while (
      i - k >= 0 &&
      i + k < len &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    radii[i] = k;
    const length = 2 * k - 1;
    if (length > best) best = length;
    if (i + k - 1 > right) {
      left = i - k + 1;
      right = i + k - 1;
    }
  }
  if (best === len) return best;

  // Even lengths: radii[i] = radius k such that
  // buf[start+i-k .. start+i+k-1] is a palindrome of length 2k.
  left = 0;
  right = -1;
  for (let i = 0; i < len; i++) {
    let k = i > right ? 0 : Math.min(radii[left + right - i + 1], right - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < len &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    radii[i] = k;
    const length = 2 * k;
    if (length > best) best = length;
    if (i + k - 1 > right) {
      left = i - k;
      right = i + k - 1;
    }
  }
  return best;
}

/** Convenience wrapper for a single string (used by the tests). */
export function longestPalindromeLength(line: string): number {
  const bytes = Buffer.from(line, "utf8");
  return longestPalindromeInBytes(
    bytes,
    0,
    bytes.length,
    new Int32Array(bytes.length),
  );
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const inputName = readdirSync(inputDir).find((name) =>
    name.endsWith(".in"),
  );
  if (!inputName) return;
  const id = inputName.slice(0, -".in".length);
  const data = readFileSync(join(inputDir, inputName));

  const answers: string[] = [];
  const radii = new Int32Array(5000);
  let lineStart = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 0x0a) {
      const len = i - lineStart;
      const scratch = len <= radii.length ? radii : new Int32Array(len);
      answers.push(
        String(longestPalindromeInBytes(data, lineStart, len, scratch)),
      );
      lineStart = i + 1;
    }
  }
  // A final line without a trailing LF still counts; the empty piece
  // after a trailing LF does not. An empty file has no lines.
  if (lineStart < data.length) {
    const len = data.length - lineStart;
    const scratch = len <= radii.length ? radii : new Int32Array(len);
    answers.push(
      String(longestPalindromeInBytes(data, lineStart, len, scratch)),
    );
  }

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(
    join(outputDir, `${id}.out`),
    answers.length === 0 ? "" : answers.join("\n") + "\n",
  );
}

const invokedAs = process.argv[1] ?? "";
if (invokedAs.endsWith("main.ts") || invokedAs.endsWith("main.js")) {
  main();
}
