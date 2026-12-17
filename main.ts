import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// The grader puts exactly one log file in /input and expects the sanitized
// copy in /output under the same id with a .out suffix.
const name = readdirSync('/input')[0];

// Read and write as latin1: every byte becomes exactly one character, so the
// output bytes are the input bytes except where a match was replaced. All
// three patterns only name ASCII characters, and bytes >= 0x80 are non-word
// characters in JavaScript just like the non-ASCII characters they encode,
// so matching on the latin1 view gives the same matches as matching on the
// decoded UTF-8 text -- while keeping the string one-byte for the regex
// engine, which is measurably faster on multi-megabyte logs.
let text = readFileSync('/input/' + name, 'latin1');

// Character classes of the email pattern, by char code. The text is latin1,
// so every code is a byte and anything >= 0x80 fails all three tests, exactly
// as a non-ASCII character fails the pattern's ASCII classes.
const isAlnum = (c) =>
  (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
const isLocal = (c) => isAlnum(c) || c === 46 || c === 95 || c === 37 || c === 43 || c === 45;
const isDomain = (c) => isAlnum(c) || c === 46 || c === 45;
const isLetter = (c) => (c >= 65 && c <= 90) || (c >= 97 && c <= 122);

// Mask emails exactly as /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g
// would, but without asking the regex engine to try that pattern at every
// position of a multi-megabyte log (its local part backtracks over every
// word that turns out to hold no '@', which dominates the whole runtime).
// Instead jump from '@' to '@' with indexOf and settle each candidate:
//   - the match starts at the beginning of the run of local-part characters
//     ending just before the '@', never reaching back before the end of the
//     previous match, because the pattern's local part is greedy and the
//     search resumes after each match;
//   - the domain part first takes the whole run of domain characters after
//     the '@', then gives characters back until a dot followed by at least
//     two letters can end the match, so the ending dot is the rightmost dot
//     in the run with two letters after it and at least one domain character
//     before it, and the match ends after the full run of letters there.
// That is what makes a@b.co1 mask to [EMAIL]1, a@b.com.x@y.org mask to two
// [EMAIL]s back to back, and x@y@z.com mask only y@z.com: the first '@'
// there has no usable dot in its domain run, so it is skipped and the
// second candidate is settled on its own.
function maskEmails(t) {
  let parts = null;
  let last = 0;
  let resume = 0;
  for (let p = t.indexOf('@'); p !== -1; p = t.indexOf('@', p + 1)) {
    if (p < resume) continue;
    let a = p;
    while (a > resume && isLocal(t.charCodeAt(a - 1))) a--;
    if (a === p) continue;
    let b = p + 1;
    while (b < t.length && isDomain(t.charCodeAt(b))) b++;
    let end = -1;
    for (let i = b - 1; i >= p + 2; i--) {
      if (t.charCodeAt(i) !== 46) continue;
      if (i + 2 < b && isLetter(t.charCodeAt(i + 1)) && isLetter(t.charCodeAt(i + 2))) {
        let e = i + 3;
        while (e < b && isLetter(t.charCodeAt(e))) e++;
        end = e;
        break;
      }
    }
    if (end === -1) continue;
    if (parts === null) parts = [];
    parts.push(t.slice(last, a), '[EMAIL]');
    last = end;
    resume = end;
  }
  if (parts === null) return t;
  parts.push(t.slice(last));
  return parts.join('');
}

// Pass order is part of the spec: keys first, then emails on the text with
// keys already masked, then cards on the text with both already masked.
// What an earlier pass writes can create or destroy a later match (a key
// inside an email breaks the email; a card glued to an email's last letter
// becomes a card once the email is [EMAIL]), so the passes must stay
// separate and in this order.
// The key and card patterns are written in a cheaper but equivalent shape:
// [sp]k covers sk and pk in one branch instead of two, and the card's four
// groups of four digits are unrolled instead of repeating a group, which
// saves the engine a loop counter and a capture check per group. Both match
// exactly the same text as the brief's patterns, including where a match may
// start inside a word (keys) and the word boundaries a card needs on both
// sides (so a card glued to a letter or underscore is left alone, while one
// after a non-ASCII byte or after the ']' of an earlier mask is taken).
text = text.replace(/(?:[sp]k|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');
text = maskEmails(text);
text = text.replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '[CARD]');

// The input name always ends in .in; swapping the suffix by slicing avoids
// running a fourth regex over it. Nothing is added or trimmed: a final line
// with no line end stays that way, and CR LF ends keep their CR.
writeFileSync('/output/' + name.slice(0, -3) + '.out', text, 'latin1');
