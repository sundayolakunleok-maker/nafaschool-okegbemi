import { describe, expect, it } from "vitest";
import { createMockMobileMoneyVerifier } from "../src/services/mockMobileMoneyVerifier";

describe("local mock mobile-money verifier", () => {
  it("accepts the configured reference and amount", async () => {
    const verifier = createMockMobileMoneyVerifier("DEMO-123", 30000);
    await expect(
      verifier.verifyPayment({ reference: "DEMO-123", amount: 30000 })
    ).resolves.toEqual({ verified: true });
  });

  it("rejects an incorrect reference", async () => {
    const verifier = createMockMobileMoneyVerifier("DEMO-123", 30000);
    await expect(
      verifier.verifyPayment({ reference: "WRONG", amount: 30000 })
    ).resolves.toEqual({ verified: false });
  });

  it("rejects an incorrect amount", async () => {
    const verifier = createMockMobileMoneyVerifier("DEMO-123", 30000);
    await expect(
      verifier.verifyPayment({ reference: "DEMO-123", amount: 20000 })
    ).resolves.toEqual({ verified: false });
  });
});
