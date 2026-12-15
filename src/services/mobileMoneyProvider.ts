export interface MobileMoneyVerificationRequest {
  reference: string;
  amount: number;
}

export interface MobileMoneyVerificationResult {
  verified: boolean;
  transactionId?: string;
}

export interface MobileMoneyVerifier {
  verifyPayment(
    input: MobileMoneyVerificationRequest
  ): Promise<MobileMoneyVerificationResult>;
}
