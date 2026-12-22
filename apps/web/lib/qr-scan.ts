/** Looking for an Aadhaar Secure QR in the browser (book §7.16), with ZXing — the same reader the inference service
 * tries first — built as WebAssembly. Only whether a code is there leaves this module: its text, which holds the
 * person's name and address, is dropped at once and never sent anywhere. The server still reads the code itself. */

import { prepareZXingModule, readBarcodes } from "zxing-wasm/reader";

/** Where the browser loads ZXing's WebAssembly from: this site, copied there at build time — never a CDN, which would
 * learn who is being checked and could serve other code. */
const WASM = "/zxing/zxing_reader.wasm";

/** An RSA-2048 signature is 256 bytes: a Secure QR's number has more digits than that. */
const SIGNATURE_BYTES = 256;

/** What a look for the code found: a Secure QR, none, or nothing could be said (ZXing didn't load). */
export type Sighting = "found" | "missing" | "unavailable";

let prepared = false;

function prepare() {
  if (!prepared) {
    prepareZXingModule({
      overrides: {
        locateFile: (path: string, prefix: string) => (path.endsWith(".wasm") ? WASM : prefix + path),
      },
    });
    prepared = true;
  }
}

/** Whether a QR code's text could be a Secure QR's: digits only, and more of them than a signature alone. */
export function isSecureQrText(text: string): boolean {
  return text.length > SIGNATURE_BYTES && /^[0-9]+$/.test(text);
}

/** Whether a picture holds a Secure QR that ZXing can read. */
export async function findSecureQr(picture: Blob | ImageData): Promise<Sighting> {
  prepare();
  try {
    const found = await readBarcodes(picture, {
      formats: ["QRCode"],
      tryHarder: true,
      maxNumberOfSymbols: 1,
    });
    return found.some((code) => code.isValid && isSecureQrText(code.text)) ? "found" : "missing";
  } catch {
    return "unavailable";
  }
}
