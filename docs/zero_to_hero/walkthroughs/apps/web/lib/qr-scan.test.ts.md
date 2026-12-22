---
fingerprint: e2086aaba476da0c
---
Unit tests for **`isSecureQrText`** (§7.16), the one pure part of `qr-scan.ts`. ZXing itself is tested in a real browser, by the end-to-end test that gives the page a made-up Aadhaar QR code.

@@ 1-3
Vitest's tools, and the function under test.

@@ 5-8
**Test — a long run of digits is taken**, as a Secure QR's 5,000-odd digit number is.

@@ 10-15
**Test — what isn't a Secure QR's text is refused**: a web address, exactly 256 digits (no more than a signature alone), and 400 Devanagari digits ("१"), which look like numbers but aren't the ASCII digits a QR code's numeric mode holds.
