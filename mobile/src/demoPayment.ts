
export type DemoBalance = {
  totalFee: number;
  totalPaid: number;
  outstandingBalance: number;
  installmentsUsed: number;
  installmentsAllowed: number;
  installmentsRemaining: number;
};

export type PaymentValidation =
  | { valid: true }
  | { valid: false; message: string };

export function validateDemoPayment(
  amount: number,
  balance: DemoBalance
): PaymentValidation {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return {
      valid: false,
      message: "Enter a positive whole-number payment amount in XOF.",
    };
  }

  if (amount > balance.outstandingBalance) {
    return {
      valid: false,
      message: "The amount is greater than the displayed outstanding balance.",
    };
  }

  if (
    balance.installmentsUsed + 1 === balance.installmentsAllowed &&
    amount !== balance.outstandingBalance
  ) {
    return {
      valid: false,
      message:
        "The final allowed installment must settle the remaining balance exactly.",
    };
  }

  return { valid: true };
}

export function calculateDemoBalance(
  balance: DemoBalance,
  amount: number
): DemoBalance {
  const totalPaid = balance.totalPaid + amount;
  const installmentsUsed = balance.installmentsUsed + 1;

  return {
    ...balance,
    totalPaid,
    outstandingBalance: Math.max(0, balance.totalFee - totalPaid),
    installmentsUsed,
    installmentsRemaining: Math.max(
      0,
      balance.installmentsAllowed - installmentsUsed
    ),
  };
}
