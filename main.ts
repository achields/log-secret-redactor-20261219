// Fastest Log Secret Redactor: Mask PII & Keys
//
// Reads the single log file in /input (<id>.in), replaces API keys,
// email addresses and 16-digit card sequences (in exactly that
// order, so an earlier replacement is visible to the later passes),
// and writes the sanitized text to /output/<id>.out. Every other
// character is left untouched, including CR LF line ends and a
// missing final line end.
//
// The three patterns are the brief's own JavaScript regular
// expressions, applied to the whole text with the g flag, in order:
//   1. /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g            -> [KEY]
//   2. /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g -> [EMAIL]
//   3. /\b(?:\d{4}[- ]?){3}\d{4}\b/g                -> [CARD]
// (the card pattern is written unrolled below; it matches exactly
// the same strings, and the key alternation is non-capturing).
//
// Speed: the input is valid UTF-8 and every character the patterns
// name is ASCII, while every byte of a multi-byte UTF-8 character
// is >= 0x80, hence a non-word character for these patterns and
// never part of a match. So the file is decoded as latin1 -- one
// character per byte -- the replacements run on that one-byte
// string, and writing it back as latin1 reproduces every untouched
// byte exactly. That skips UTF-8 decoding/encoding entirely and
// keeps the regex engine on a one-byte string even when the log
// holds accented letters or emoji.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";

function redact(text) {
  return text
    .replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, "[KEY]")
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[EMAIL]")
    .replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, "[CARD]");
}

let inputName = null;
try {
  for (const name of readdirSync("/input")) {
    if (name.endsWith(".in")) {
      inputName = name;
      break;
    }
  }
} catch {
  inputName = null;
}

if (inputName !== null) {
  const text = readFileSync("/input/" + inputName).toString("latin1");
  writeFileSync(
    "/output/" + inputName.slice(0, -3) + ".out",
    redact(text),
    "latin1",
  );
} else {
  // Local sample check: log text on stdin, sanitized text on stdout.
  const text = readFileSync(0).toString("latin1");
  process.stdout.write(Buffer.from(redact(text), "latin1"));
}
