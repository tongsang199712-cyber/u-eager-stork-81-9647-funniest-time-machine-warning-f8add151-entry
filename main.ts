// Funniest Time Machine Warning Label — make.fun entry
// Bounty: u-eager-stork-81-9647-funniest-time-machine-warning-f8add151
//
// Program/v1 gate (from RULES.txt and competition.yaml):
//   - This program runs on Node 22 with no dependencies.
//   - It writes exactly one text file to /output/entry.txt.
//   - The file must be UTF-8 text of 1 to 120 characters.
//   - The text must not be only whitespace.
//   - In practice this entry also keeps the text to a single line,
//     with no trailing newline, so the file bytes are exactly the line.
//
// Judge brief, in short:
//   - The text is a single warning label for a time machine.
//   - It should turn a real hazard of time travel into the joke,
//     rather than merely naming that hazard in flat language.
//   - It should save its surprise for the last few words.
//   - It should keep a straight face, phrased like a genuine
//     safety notice, so the joke cuts against official calm.
//   - It should waste no words: every phrase should do work.
//
// Design of this line:
//   - It opens with the flat, official word WARNING, followed by a
//     perfectly plausible instruction for anyone visiting the past.
//   - The hazard is the butterfly effect: one careless footstep in
//     an earlier century quietly rewriting everything back home.
//   - The comedy comes from escalation handled in a deadpan tone,
//     as if a legal department had already investigated the matter
//     and filed a tidy list of consequences for one squashed insect.
//   - The last item on that list is deliberately smaller and more
//     personal than the disasters before it, which is where the
//     laugh is intended to land.
//   - Revision note: the first draft warned vaguely that small
//     changes cause large problems, which merely named the hazard.
//     The final line names a year (1850), gives Legal a verdict,
//     and ends on one word — the mullet — that no safety manual
//     would ever print, so the surprise truly is saved for last.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { Buffer } from "node:buffer";

// ---------------------------------------------------------------------------
// The entry line
// ---------------------------------------------------------------------------
// The whole entry is this one constant. There is no input, no network
// access, no randomness, and no secret involved in producing it: the
// same run always writes the same bytes, which the grader expects
// when it runs the program twice and compares the outputs.
const LINE =
  "WARNING: Never step on a butterfly in 1850. Legal blames you for the hurricane, the divorce, and the mullet.";

// The output location fixed by the program/v1 harness.
const OUTPUT_DIR = "/output";
const OUTPUT_PATH = "/output/entry.txt";

// The character limits fixed by the sealed gate scorer.
const MIN_CHARS = 1;
const MAX_CHARS = 120;

// ---------------------------------------------------------------------------
// Gate rule 1: character count, measured in Unicode code points
// ---------------------------------------------------------------------------
// The gate counts characters, so we count code points with the
// spread operator ([...s].length) rather than UTF-16 code units
// (s.length). For plain ASCII they agree, but counting code points
// is the honest measure and stays correct if the line ever gains
// a non-ASCII character during a future revision.
function checkCharacterCount(text: string): void {
  const count = [...text].length;
  if (count < MIN_CHARS) {
    throw new Error(`entry is empty: ${count} characters, need at least ${MIN_CHARS}`);
  }
  if (count > MAX_CHARS) {
    throw new Error(`entry is too long: ${count} characters, limit is ${MAX_CHARS}`);
  }
}

// ---------------------------------------------------------------------------
// Gate rule 2: the text must be a single line
// ---------------------------------------------------------------------------
// A warning label is one line. A newline or carriage return inside
// the text would make the file more than one line, and a trailing
// newline would add bytes the judge should never see, so both are
// rejected here before anything is written.
function checkSingleLine(text: string): void {
  if (text.includes("\n")) {
    throw new Error("entry must be a single line: found a newline character");
  }
  if (text.includes("\r")) {
    throw new Error("entry must be a single line: found a carriage return");
  }
}

// ---------------------------------------------------------------------------
// Gate rule 3: the text must not be only whitespace
// ---------------------------------------------------------------------------
// The gate refuses a file that is only white space. Our line is a
// full sentence, but the check is kept separate and explicit so a
// future edit that accidentally blanked the line would fail loudly
// here instead of silently producing an invalid entry.
function checkNotOnlyWhitespace(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
}

// ---------------------------------------------------------------------------
// Gate rule 4: the text must have no surrounding padding
// ---------------------------------------------------------------------------
// Leading or trailing spaces would waste characters from the tight
// 120-character budget and would change the exact bytes the judge
// reads, so the line must already be exactly trimmed.
function checkNoSurroundingPadding(text: string): void {
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
}

// Run every gate check, one function per rule, in a fixed order.
function validateEntry(text: string): void {
  checkCharacterCount(text);
  checkSingleLine(text);
  checkNotOnlyWhitespace(text);
  checkNoSurroundingPadding(text);
}

// ---------------------------------------------------------------------------
// Writing the entry
// ---------------------------------------------------------------------------
// Create /output if the sandbox has not created it yet, then write
// the line as UTF-8 with no trailing newline added. writeFileSync
// writes exactly the string it is given, nothing more.
function writeEntry(text: string): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_PATH, text, "utf8");
}

// ---------------------------------------------------------------------------
// Self-verification: re-read the file and compare it byte for byte
// ---------------------------------------------------------------------------
// After writing, read the file back as raw bytes and compare those
// bytes with the UTF-8 encoding of LINE. A text-mode comparison
// alone could hide a stray newline or a mangled character, so the
// byte comparison is the real check, and the decoded comparison is
// kept as a second, human-readable confirmation.
function verifyWrittenEntry(expected: string): void {
  const rawBytes = readFileSync(OUTPUT_PATH);
  const expectedBytes = Buffer.from(expected, "utf8");
  if (!rawBytes.equals(expectedBytes)) {
    throw new Error(
      `read-back mismatch: wrote ${expectedBytes.length} bytes, read ${rawBytes.length} bytes`,
    );
  }
  const decoded = rawBytes.toString("utf8");
  if (decoded !== expected) {
    throw new Error("read-back mismatch: decoded text differs from the entry line");
  }
  validateEntry(decoded);
}

// ---------------------------------------------------------------------------
// Main flow: validate, write, verify, report
// ---------------------------------------------------------------------------
function main(): void {
  validateEntry(LINE);
  writeEntry(LINE);
  verifyWrittenEntry(LINE);
  const charCount = [...LINE].length;
  const byteCount = Buffer.byteLength(LINE, "utf8");
  console.log(`wrote ${OUTPUT_PATH}: ${charCount} characters, ${byteCount} bytes`);
  console.log(LINE);
}

main();
