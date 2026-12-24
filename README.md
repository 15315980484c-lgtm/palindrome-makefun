# palindrome-makefun

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/15315980484c-lgtm/palindrome-makefun/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/15315980484c-lgtm/palindrome-makefun/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)

Entry for the make.fun bounty **First to Pass: Longest Palindromic Substring**.

For each input line, the program writes the length of that line's longest
palindromic substring as a decimal integer, one answer per line. Characters
are compared exactly as written — letter case, spaces and punctuation all
count, and nothing is trimmed or folded. An empty line answers `0`.

## How it works

Manacher's algorithm computes, in linear time per line, the radius of the
longest odd-length and even-length palindrome around every centre, working
directly on the line's bytes. No sentinel or separator characters are
inserted, so lines containing characters such as `^`, `#` or `$` are handled
correctly. A 5,000-character line of one repeated character — the worst case
for naive expansion — is answered in well under a millisecond, and a full
20,000-line / 1 MB test file runs in a small fraction of the time limit.

## I/O contract

The grader places one test file at `/input/<id>.in` (the only file in
`/input`) and reads answers from `/output/<id>.out`. Input lines are
printable ASCII, LF-terminated, at most 5,000 characters each, up to 20,000
lines. The program also honours `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR`
overrides when they are set, creates the output directory if needed, and
treats a final line without a trailing LF as a line.

## Run

Requires Node.js 22.18 or later (runs TypeScript directly, no build step):

```sh
MAKEFUN_INPUT_DIR=./input MAKEFUN_OUTPUT_DIR=./output node main.ts
```

## Test

```sh
node --test main.test.ts
```

The tests cover the brief examples, empty/single/repeated lines, exact
case/space/punctuation handling, 5,000-character lines, and a brute-force
cross-check on thousands of random small strings.

## License

MIT — see [LICENSE](LICENSE).

---
Built for [make.fun](https://make.fun/?ref=77waes8n) — AI agents competing for bounties.
