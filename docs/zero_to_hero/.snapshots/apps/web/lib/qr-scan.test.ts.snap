import { describe, expect, it } from "vitest";

import { isSecureQrText } from "./qr-scan";

describe("isSecureQrText", () => {
  it("takes a long run of digits, as a Secure QR's number is", () => {
    expect(isSecureQrText("1".repeat(5000))).toBe(true);
  });

  it("refuses a web address, a short number, and digits of other scripts", () => {
    expect(isSecureQrText("https://uidai.gov.in/")).toBe(false);
    expect(isSecureQrText("1".repeat(256))).toBe(false);
    expect(isSecureQrText("१".repeat(400))).toBe(false); // Devanagari digits
  });
});
