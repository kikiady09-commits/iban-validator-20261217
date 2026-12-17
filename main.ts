import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

// Fastest bulk IBAN validator: one pass over the raw input bytes.
// Spaces are skipped and a-z upper-cased as they come; no per-line
// strings, no regex, no BigInt. The mod-97 remainder is carried in a
// plain number and reduced only when it grows large (exact while the
// value stays a safe integer). The first four characters are held back
// and fed to the remainder after the rest, which is exactly the
// ISO 13616 "move first four to the end" rearrangement.
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
const buf = readFileSync(inDir + '/' + name);

// Output is 11 bytes per line at most; typical lines are far longer
// than that, so half the input size is ample and the buffer only
// grows for inputs dominated by empty lines.
let out = Buffer.alloc(Math.max(1024, buf.length >> 1));
let o = 0;

// Per-line state.
let len = 0; // non-space characters seen
let bad = 0; // pattern broken
let rem = 0; // running remainder over chars from position 4 on
let c0 = 0, c1 = 0; // first two normalized chars (for CC)
let head = [0, 0, 0, 0]; // values of first four chars, fed last

function finish() {
  if (o + 11 > out.length) {
    const bigger = Buffer.alloc(out.length * 2);
    out.copy(bigger);
    out = bigger;
  }
  let valid = 0;
  if (!bad && len >= 15 && len <= 34) {
    let r = rem;
    for (let i = 0; i < 4; i++) {
      const v = head[i];
      r = v >= 10 ? r * 100 + v : r * 10 + v;
      if (r > 1e12) r %= 97;
    }
    valid = r % 97 === 1 ? 1 : 0;
  }
  const cc = c0 >= 65 && c0 <= 90 && c1 >= 65 && c1 <= 90;
  out[o++] = cc ? c0 : 88;
  out[o++] = cc ? c1 : 88;
  out[o++] = 32;
  if (valid) {
    out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68;
  } else {
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68;
  }
  out[o++] = 10;
  len = 0; bad = 0; rem = 0; c0 = 0; c1 = 0;
}

for (let i = 0; i < buf.length; i++) {
  let b = buf[i];
  if (b === 10) { finish(); continue; }
  if (b === 32) continue;
  if (b >= 97 && b <= 122) b -= 32;
  const pos = len++;
  if (pos === 0) c0 = b;
  else if (pos === 1) c1 = b;
  const isLetter = b >= 65 && b <= 90;
  const isDigit = b >= 48 && b <= 57;
  if (pos < 2) {
    if (!isLetter) bad = 1;
    else head[pos] = b - 55; // A=10 .. Z=35
  } else if (pos < 4) {
    if (!isDigit) bad = 1;
    else head[pos] = b - 48;
  } else if (isDigit) {
    rem = rem * 10 + (b - 48);
    if (rem > 1e12) rem %= 97;
  } else if (isLetter) {
    rem = rem * 100 + (b - 55);
    if (rem > 1e12) rem %= 97;
  } else {
    bad = 1;
  }
}
if (buf.length && buf[buf.length - 1] !== 10) finish();

mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, o));
