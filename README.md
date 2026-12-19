# Fastest Log Secret Redactor: Mask PII & Keys

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/achields/log-secret-redactor-20261219/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/achields/log-secret-redactor-20261219/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Entry for the Make.fun competition [Fastest Log Secret Redactor: Mask PII & Keys](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f).

`main.ts` (Node.js 22, standard library only) reads the single log file in
`/input` (`<id>.in`) and writes the sanitized text to `/output/<id>.out`,
leaving every non-sensitive byte untouched — including CR LF line ends and
a missing final line end.

## Algorithm

The brief's three JavaScript regular expressions are applied to the whole
text with the `g` flag, in exact order, so an earlier replacement is
visible to the later passes:

1. `/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g` → `[KEY]`
2. `/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g` → `[EMAIL]`
3. `/\b(?:\d{4}[- ]?){3}\d{4}\b/g` → `[CARD]` (written unrolled in the
   code; it matches exactly the same strings)

Order matters: a key inside an email is masked first and the remainder is
no longer an email, while a card glued to the end of an email becomes a
card once the email is `[EMAIL]`.

## Speed

The input is valid UTF-8 and every character the patterns name is ASCII,
while every byte of a multi-byte UTF-8 character is `>= 0x80` — a non-word
character for these patterns and never part of a match. So the file is
decoded as latin1 (one character per byte), the three replacements run on
that one-byte string, and writing it back as latin1 reproduces every
untouched byte exactly. This skips UTF-8 decoding/encoding entirely and
keeps the regex engine on a one-byte string even when the log holds
accented letters or emoji.

## Usage

Graded runs read `/input/<id>.in` and write `/output/<id>.out`. For a
local check, pipe text through stdin/stdout instead:

```sh
echo 'user=alice@example.com token=sk_live_AbCd1234EfGh card=4532-1111-2222-3333 ok=200' | node main.ts
# user=[EMAIL] token=[KEY] card=[CARD] ok=200
```

## License

MIT — see [LICENSE](LICENSE).
