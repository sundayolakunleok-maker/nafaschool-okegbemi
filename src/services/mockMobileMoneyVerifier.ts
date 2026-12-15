import type { MobileMoneyVerifier } from "./mobileMoneyProvider.js";

/**
 * LOCAL DEMONSTRATION ONLY.
 * This mock does not contact a payment provider and is not suitable
 * for real payments or production use.
 */
export function createMockMobileMoneyVerifier(
  configuredReference?: string,
  configuredAmount?: number
): MobileMoneyVerifier {
  return {
    async verifyPayment({ reference, amount }) {
      const verified =
        typeof configuredReference === "string" &&
        configuredReference.length > 0 &&
        Number.isSafeInteger(configuredAmount) &&
        configuredAmount! > 0 &&
        reference === configuredReference &&
        amount === configuredAmount;

      return { verified };
    },
  };
}
