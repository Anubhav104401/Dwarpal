---
fingerprint: 1a53d796e0be2241
---
**Finding an Aadhaar QR code in the browser** (22 Dec, book §7.16). Before this, a picture went to the server at a guess: if its QR code was too blurred to read, the person learnt it only after a selfie and a used try. Now the verify page looks for the code itself, with **ZXing** — the same reader the inference service tries first (§7.16), compiled to **WebAssembly** (a compact program format browsers run at nearly native speed). The document camera uses it to take the photo the moment the code is readable; the file chooser uses it to warn before sending.

!!! key "Key idea — only a yes or no leaves"
    A Secure QR holds the person's name and address. This module reads the code, but hands back only one word: found, missing or unavailable. The text is dropped as the function returns, and is never sent anywhere — the server still reads the code itself, from the picture, as before.

@@ 1-3
The module's comment: what it does, with which reader, and the privacy rule above.

@@ 5
From the **`zxing-wasm`** package (MIT licence; ZXing itself is Apache-2.0), only its *reader* half: `prepareZXingModule`, which says where the WebAssembly file is, and `readBarcodes`, which reads codes from a picture. The reader half is about 1 MB, loaded only when a picture is first searched.

@@ 7-9
**`WASM`** — where the browser fetches ZXing's WebAssembly from: this very site, where `scripts/mediapipe.mjs` copies it at build time. Left alone, the package would fetch it from a public CDN (jsDelivr); that would tell the CDN who is having an age check, and let it serve whatever code it liked — and the page's security policy (`proxy.ts`) would refuse it anyway.

@@ 11-12
**`SIGNATURE_BYTES`** — a Secure QR ends with a 256-byte signature, so its number has more digits than that: the same test as the server's (`dwarpal_vision/aadhaar.py`).

@@ 14-15
**`Sighting`** — the three answers. *Unavailable* matters: if ZXing couldn't load (an old browser, say), the page must not block anyone — it carries on as it did before this module existed.

@@ 17-28
**`prepare`** — tell the package, once, where its WebAssembly is. `locateFile` is asked for each file the package needs; for the `.wasm` file it answers with this site's address, for anything else the package's own. `prepared` makes sure this happens only once however many pictures are searched.

@@ 30-33
**`isSecureQrText`** — whether a code's text could be a Secure QR's: more than 256 characters, all of them the digits 0–9. The pattern `/^[0-9]+$/` names the ten ASCII digits on purpose: `\d` in some settings also matches digits of other scripts, such as Devanagari's.

@@ 35-37
**`findSecureQr`** — search a picture (a whole file, or the pixels of the camera's square) and answer with a `Sighting`.

@@ 38-43
Ask ZXing for QR codes only, trying harder (more ways of telling black from white, at more sizes), and stopping at the first code found.

@@ 44
*Found* if a code was read whole (`isValid`: its error correction checked out) and its text could be a Secure QR's; otherwise *missing*. Here the text is looked at for the last time.

@@ 45-48
Anything that went wrong — the WebAssembly didn't load, the picture couldn't be decoded — is *unavailable*, never an error shown to the person.
