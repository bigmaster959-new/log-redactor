# Fastest Log Secret Redactor: Mask PII & Keys

[![make.fun competition](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/bigmaster959-new/log-redactor/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/bigmaster959-new/log-redactor/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Reads the single log in `/input`, masks API keys, email addresses and
16-digit card numbers in that exact order, and writes the sanitized log to
`/output` with every other byte untouched. The text is handled as latin1 so
each byte maps to one character: the patterns only name ASCII, so non-ASCII
bytes pass through unchanged and the regex engine works on a one-byte string.

Run `node main.ts`.

Referral: https://make.fun/?ref=3y5654gr
