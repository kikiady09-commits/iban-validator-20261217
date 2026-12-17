# iban-validator-20261217

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/kikiady09-commits/iban-validator-20261217/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/kikiady09-commits/iban-validator-20261217/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

A lean Node.js 22 bulk IBAN validator (`main.ts`): one pass over the raw
input bytes, spaces skipped and a-z upper-cased as they come, no per-line
strings, no regex, no BigInt. The ISO 13616 mod-97 remainder is carried in
a plain number, reduced only when it grows large; the first four
characters are held back and fed last, which is the rearrangement the
checksum defines. Each input line gets exactly one `<CC> VALID` or
`<CC> INVALID` answer line (`XX` when the first two characters are not
both ASCII letters). Entry for the make.fun bounty above.

## Run it

```sh
MAKEFUN_INPUT_DIR=input MAKEFUN_OUTPUT_DIR=output node main.ts
```
