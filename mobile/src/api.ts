const API_BASE_URL = "http://127.0.0.1:3001";

export interface PupilBalance {
  pupilId: number;
  feeScheduleId: number;
  term: string;
  totalFee: number;
  totalPaid: number;
  installmentsUsed: number;
  installmentsAllowed: number;
  outstandingBalance: number;
  installmentsRemaining: number;
}

export interface PaymentInput {
  pupilId: number;
  feeScheduleId: number;
  amount: number;
  method: "cash" | "mobile_money";
  requestId: string;
}

export interface PaymentResult {
  payment: {
    id: number;
    pupilId: number;
    feeScheduleId: number;
    amount: number;
    method: string;
    requestId: string;
    recordedAt: string;
  };
  balance: {
    totalFee: number;
    totalPaid: number;
    remaining: number;
    installmentsUsed: number;
    installmentsAllowed: number;
    installmentsRemaining: number;
  };
}

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

async function readResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof data.error === "string"
        ? data.error
        : "The server could not complete the request.";

    throw new ApiError(message, response.status, data.code);
  }

  return data as T;
}

export async function getPupilBalance(
  pupilId: number,
  feeScheduleId: number,
  signal?: AbortSignal
): Promise<PupilBalance> {
  const response = await fetch(
    `${API_BASE_URL}/pupils/${pupilId}/balance?feeScheduleId=${feeScheduleId}`,
    { method: "GET", signal }
  );

  return readResponse<PupilBalance>(response);
}

export async function submitPayment(
  payment: PaymentInput,
  signal?: AbortSignal
): Promise<PaymentResult> {
  const response = await fetch(`${API_BASE_URL}/payments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payment),
    signal,
  });

  return readResponse<PaymentResult>(response);
}
