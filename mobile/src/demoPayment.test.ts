
import { describe, expect, it } from "vitest";
import {
  calculateDemoBalance,
  validateDemoPayment,
  type DemoBalance,
} from "./demoPayment";

const initialBalance: DemoBalance = {
  totalFee: 90000,
  totalPaid: 30000,
  outstandingBalance: 60000,
  installmentsUsed: 1,
  installmentsAllowed: 3,
  installmentsRemaining: 2,
};

describe("validateDemoPayment", () => {
  it("accepts a valid payment", () => {
    expect(validateDemoPayment(30000, initialBalance)).toEqual({
      valid: true,
    });
  });

  it("rejects a zero payment", () => {
    expect(validateDemoPayment(0, initialBalance).valid).toBe(false);
  });

  it("rejects a negative payment", () => {
    expect(validateDemoPayment(-1000, initialBalance).valid).toBe(false);
  });

  it("rejects a decimal payment", () => {
    expect(validateDemoPayment(1000.5, initialBalance).valid).toBe(false);
  });

  it("rejects an amount greater than the outstanding balance", () => {
    const result = validateDemoPayment(70000, initialBalance);

    expect(result.valid).toBe(false);

    if (!result.valid) {
      expect(result.message).toContain("greater than");
    }
  });

  it("rejects a partial payment on the final installment", () => {
    const secondInstallmentBalance: DemoBalance = {
      totalFee: 90000,
      totalPaid: 60000,
      outstandingBalance: 30000,
      installmentsUsed: 2,
      installmentsAllowed: 3,
      installmentsRemaining: 1,
    };

    const result = validateDemoPayment(10000, secondInstallmentBalance);

    expect(result.valid).toBe(false);

    if (!result.valid) {
      expect(result.message).toContain("final allowed installment");
    }
  });

  it("accepts exact settlement on the final installment", () => {
    const secondInstallmentBalance: DemoBalance = {
      totalFee: 90000,
      totalPaid: 60000,
      outstandingBalance: 30000,
      installmentsUsed: 2,
      installmentsAllowed: 3,
      installmentsRemaining: 1,
    };

    expect(validateDemoPayment(30000, secondInstallmentBalance)).toEqual({
      valid: true,
    });
  });
});

describe("calculateDemoBalance", () => {
  it("updates the balance after a valid payment", () => {
    const updated = calculateDemoBalance(initialBalance, 30000);

    expect(updated.totalPaid).toBe(60000);
    expect(updated.outstandingBalance).toBe(30000);
    expect(updated.installmentsUsed).toBe(2);
    expect(updated.installmentsRemaining).toBe(1);
  });

  it("sets the balance to zero after final settlement", () => {
    const secondInstallmentBalance: DemoBalance = {
      totalFee: 90000,
      totalPaid: 60000,
      outstandingBalance: 30000,
      installmentsUsed: 2,
      installmentsAllowed: 3,
      installmentsRemaining: 1,
    };

    const updated = calculateDemoBalance(secondInstallmentBalance, 30000);

    expect(updated.totalPaid).toBe(90000);
    expect(updated.outstandingBalance).toBe(0);
    expect(updated.installmentsUsed).toBe(3);
    expect(updated.installmentsRemaining).toBe(0);
  });
});
