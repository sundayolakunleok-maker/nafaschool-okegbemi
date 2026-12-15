import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  ApiError,
  getPupilBalance,
  submitPayment,
  type PupilBalance,
} from "./src/api";

type ScreenState = "idle" | "loading" | "success" | "empty" | "error";
type NetworkMode = "normal" | "slow" | "fail" | "empty";

const money = (amount: number) => `${amount.toLocaleString("en-US")} XOF`;

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export default function App() {
  const [pupilId, setPupilId] = useState("1");
  const [feeScheduleId, setFeeScheduleId] = useState("1");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"cash" | "mobile_money">("cash");
  const [screenState, setScreenState] = useState<ScreenState>("idle");
  const [networkMode, setNetworkMode] = useState<NetworkMode>("normal");
  const [balance, setBalance] = useState<PupilBalance | null>(null);
  const [message, setMessage] = useState(
    "Enter the pupil and fee schedule IDs, then check the balance."
  );
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentPending, setPaymentPending] = useState(false);
  const [paymentBusy, setPaymentBusy] = useState(false);

  const requestIdRef = useRef<string | null>(null);
  const pendingDetailsRef = useRef<string | null>(null);

  const isBusy = screenState === "loading" || paymentBusy;

  function newRequestId() {
    return `nafaschool-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 12)}`;
  }

  async function loadBalance() {
    if (isBusy) return;

    if (
      !/^[1-9]\d*$/.test(pupilId) ||
      !/^[1-9]\d*$/.test(feeScheduleId)
    ) {
      setScreenState("error");
      setMessage("Enter valid positive pupil and fee schedule IDs.");
      return;
    }

    setScreenState("loading");
    setMessage("Retrieving the pupil's balance from the test database.");
    setPaymentMessage("");

    try {
      if (networkMode === "slow") {
        await wait(3500);
      } else if (networkMode === "fail") {
        throw new Error("SIMULATED_NETWORK_FAILURE");
      }

      const result = await getPupilBalance(
        Number(pupilId),
        Number(feeScheduleId)
      );

      setBalance(result);
      setScreenState("success");
      setMessage(
        `Balance retrieved from the server for ${result.term}.`
      );
    } catch (error) {
      setBalance(null);

      if (error instanceof ApiError && error.status === 404) {
        setScreenState("empty");
        setMessage(
          "No matching pupil or fee schedule was found. Check the IDs and try again."
        );
      } else {
        setScreenState("error");
        setMessage(
          "The balance could not be retrieved. Check the connection and retry. No balance has been assumed."
        );
      }
    }
  }

  async function submitPaymentRequest() {
    if (paymentBusy || screenState !== "success" || !balance) return;

    const numericAmount = Number(amount);

    if (
      !Number.isSafeInteger(numericAmount) ||
      numericAmount <= 0
    ) {
      setPaymentMessage("Enter a valid positive whole-number payment.");
      return;
    }

    if (numericAmount > balance.outstandingBalance) {
      setPaymentMessage(
        "The amount exceeds the outstanding balance. The server will not accept an overpayment."
      );
      return;
    }

    if (method === "mobile_money") {
      setPaymentMessage(
        "Mobile-money provider verification has not yet been configured. Please use cash for now."
      );
      return;
    }

    const details = JSON.stringify({
      pupilId: Number(pupilId),
      feeScheduleId: Number(feeScheduleId),
      amount: numericAmount,
      method,
    });

    if (paymentPending && pendingDetailsRef.current !== details) {
      setPaymentMessage(
        "This payment has an uncertain status. Keep the original amount and method when retrying with the same request ID."
      );
      return;
    }

    if (!requestIdRef.current) {
      requestIdRef.current = newRequestId();
      pendingDetailsRef.current = details;
    }

    const requestId = requestIdRef.current;

    setPaymentBusy(true);
    setPaymentMessage("Sending payment request to the server.");

    try {
      if (networkMode === "slow") {
        await wait(3500);
      }

      if (networkMode === "fail") {
        throw new Error("SIMULATED_NETWORK_FAILURE");
      }

      const result = await submitPayment({
        pupilId: Number(pupilId),
        feeScheduleId: Number(feeScheduleId),
        amount: numericAmount,
        method,
        requestId,
      });

      const updatedBalance: PupilBalance = {
        ...balance,
        totalFee: result.balance.totalFee,
        totalPaid: result.balance.totalPaid,
        outstandingBalance: result.balance.remaining,
        installmentsUsed: result.balance.installmentsUsed,
        installmentsAllowed: result.balance.installmentsAllowed,
        installmentsRemaining: result.balance.installmentsRemaining,
      };

      setBalance(updatedBalance);
      setAmount("");
      setPaymentPending(false);
      setPaymentMessage(
        `Server confirmed payment of ${money(result.payment.amount)}. Reference: ${result.payment.requestId}`
      );

      requestIdRef.current = null;
      pendingDetailsRef.current = null;
    } catch (error) {
      if (error instanceof ApiError && error.status < 500) {
        setPaymentPending(false);
        requestIdRef.current = null;
        pendingDetailsRef.current = null;
        setPaymentMessage(
          `The server rejected the payment: ${error.message}. No successful payment confirmation was received.`
        );
      } else {
        setPaymentPending(true);
        setPaymentMessage(
          `Payment status is uncertain. Do not create a new payment. Retry with the same request ID: ${requestId}`
        );
      }
    } finally {
      setPaymentBusy(false);
    }
  }

  function resetScreen() {
    if (isBusy || paymentPending) return;

    setBalance(null);
    setAmount("");
    setPaymentMessage("");
    setScreenState("idle");
    setMessage(
      "Enter the pupil and fee schedule IDs, then check the balance."
    );
    requestIdRef.current = null;
    pendingDetailsRef.current = null;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.school}>NafaSchool</Text>
          <Text style={styles.subtitle}>
            Pupil fee and payment screen
          </Text>
          <Text style={styles.demoTag}>LOCAL TEST DATABASE</Text>
        </View>

        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            Connected to the local Task 3 test API. Balance information
            comes from the test database. Do not use this screen for
            actual school payments.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Pupil information</Text>

        <Text style={styles.label}>Pupil ID</Text>
        <TextInput
          style={styles.input}
          value={pupilId}
          onChangeText={setPupilId}
          keyboardType="number-pad"
          editable={!isBusy && !paymentPending}
          placeholder="Enter pupil ID"
        />

        <Text style={styles.label}>Fee schedule ID</Text>
        <TextInput
          style={styles.input}
          value={feeScheduleId}
          onChangeText={setFeeScheduleId}
          keyboardType="number-pad"
          editable={!isBusy && !paymentPending}
          placeholder="Enter fee schedule ID"
        />

        <Text style={styles.label}>Network test mode</Text>

        <View style={styles.modeRow}>
          {(
            [
              ["normal", "Normal"],
              ["slow", "Slow"],
              ["fail", "Failure"],
              ["empty", "Empty"],
            ] as const
          ).map(([value, label]) => (
            <TouchableOpacity
              key={value}
              style={[
                styles.modeButton,
                networkMode === value && styles.modeSelected,
              ]}
              disabled={isBusy}
              onPress={() => setNetworkMode(value)}
            >
              <Text
                style={[
                  styles.modeText,
                  networkMode === value && styles.modeTextSelected,
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.primaryButton, isBusy && styles.disabled]}
          onPress={loadBalance}
          disabled={isBusy || paymentPending}
        >
          <Text style={styles.primaryButtonText}>
            Check pupil balance
          </Text>
        </TouchableOpacity>

        <View style={styles.statusCard}>
          <Text style={styles.sectionTitle}>Screen status</Text>

          {screenState === "loading" && (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#176B45" />
              <Text style={styles.statusText}>{message}</Text>
            </View>
          )}

          {screenState !== "loading" && (
            <Text
              style={[
                styles.statusText,
                screenState === "error" && styles.errorText,
                screenState === "success" && styles.successText,
              ]}
            >
              {message}
            </Text>
          )}

          {screenState === "error" && (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={loadBalance}
            >
              <Text style={styles.secondaryButtonText}>
                Retry balance request
              </Text>
            </TouchableOpacity>
          )}

          {screenState === "empty" && (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={resetScreen}
            >
              <Text style={styles.secondaryButtonText}>
                Check another pupil
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {screenState === "success" && balance && (
          <>
            <Text style={styles.sectionTitle}>Fee balance</Text>

            <View style={styles.balanceCard}>
              <Text style={styles.balanceCaption}>{balance.term}</Text>
              <Text style={styles.balanceCaption}>Total school fee</Text>
              <Text style={styles.total}>{money(balance.totalFee)}</Text>

              <View style={styles.divider} />

              <View style={styles.balanceRow}>
                <Text style={styles.balanceLabel}>Amount paid</Text>
                <Text style={styles.balanceValue}>
                  {money(balance.totalPaid)}
                </Text>
              </View>

              <View style={styles.balanceRow}>
                <Text style={styles.balanceLabel}>
                  Outstanding balance
                </Text>
                <Text style={styles.outstanding}>
                  {money(balance.outstandingBalance)}
                </Text>
              </View>

              <View style={styles.balanceRow}>
                <Text style={styles.balanceLabel}>Installments used</Text>
                <Text style={styles.balanceValue}>
                  {balance.installmentsUsed} of {balance.installmentsAllowed}
                </Text>
              </View>

              <View style={styles.balanceRow}>
                <Text style={styles.balanceLabel}>
                  Installments remaining
                </Text>
                <Text style={styles.balanceValue}>
                  {balance.installmentsRemaining}
                </Text>
              </View>

              {balance.outstandingBalance === 0 && (
                <Text style={styles.successText}>
                  Paid in full, confirmed by the server.
                </Text>
              )}
            </View>

            {balance.outstandingBalance > 0 && (
              <>
                <Text style={styles.sectionTitle}>Record a payment</Text>

                <Text style={styles.label}>Amount (XOF)</Text>
                <TextInput
                  style={styles.input}
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="number-pad"
                  editable={!paymentBusy && !paymentPending}
                  placeholder="Enter payment amount"
                />

                <Text style={styles.label}>Payment method</Text>

                <View style={styles.modeRow}>
                  <TouchableOpacity
                    style={[
                      styles.modeButton,
                      method === "cash" && styles.modeSelected,
                    ]}
                    onPress={() => setMethod("cash")}
                    disabled={paymentBusy || paymentPending}
                  >
                    <Text
                      style={[
                        styles.modeText,
                        method === "cash" && styles.modeTextSelected,
                      ]}
                    >
                      Cash
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.modeButton,
                      method === "mobile_money" && styles.modeSelected,
                    ]}
                    onPress={() => setMethod("mobile_money")}
                    disabled={paymentBusy || paymentPending}
                  >
                    <Text
                      style={[
                        styles.modeText,
                        method === "mobile_money" && styles.modeTextSelected,
                      ]}
                    >
                      Mobile money
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    paymentBusy && styles.disabled,
                  ]}
                  onPress={submitPaymentRequest}
                  disabled={paymentBusy}
                >
                  <Text style={styles.primaryButtonText}>
                    {paymentBusy ? "Submitting..." : "Submit payment"}
                  </Text>
                </TouchableOpacity>

                {!!paymentMessage && (
                  <View style={styles.statusCard}>
                    <Text
                      style={[
                        styles.statusText,
                        paymentPending && styles.errorText,
                      ]}
                    >
                      {paymentMessage}
                    </Text>

                    {paymentPending && !paymentBusy && (
                      <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={submitPaymentRequest}
                      >
                        <Text style={styles.secondaryButtonText}>
                          Retry same payment request
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </>
            )}
          </>
        )}

        <TouchableOpacity
          style={styles.resetButton}
          onPress={resetScreen}
          disabled={isBusy || paymentPending}
        >
          <Text style={styles.resetText}>Reset screen</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>
          NafaSchool Task 3 | Honest Screen and Quality Gate
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F4F7F5",
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 18,
  },
  school: {
    fontSize: 30,
    fontWeight: "800",
    color: "#174B35",
  },
  subtitle: {
    fontSize: 15,
    color: "#5D6B63",
    marginTop: 4,
  },
  demoTag: {
    alignSelf: "flex-start",
    marginTop: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: "#FFF0C2",
    color: "#755300",
    fontSize: 11,
    fontWeight: "800",
  },
  notice: {
    backgroundColor: "#FFF7DF",
    borderWidth: 1,
    borderColor: "#EAD99D",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
  },
  noticeText: {
    color: "#654F12",
    fontSize: 13,
    lineHeight: 19,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#243B30",
    marginTop: 16,
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#526158",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderColor: "#D7E0DA",
    borderWidth: 1,
    borderRadius: 9,
    padding: 13,
    fontSize: 16,
    marginBottom: 13,
    color: "#17251D",
  },
  modeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  modeButton: {
    borderWidth: 1,
    borderColor: "#CBD7CF",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 13,
    backgroundColor: "#FFFFFF",
  },
  modeSelected: {
    backgroundColor: "#174B35",
    borderColor: "#174B35",
  },
  modeText: {
    color: "#34463B",
    fontWeight: "600",
    fontSize: 13,
  },
  modeTextSelected: {
    color: "#FFFFFF",
  },
  primaryButton: {
    backgroundColor: "#176B45",
    padding: 15,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 4,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },
  disabled: {
    opacity: 0.5,
  },
  statusCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE5DF",
    borderRadius: 10,
    padding: 14,
    marginTop: 18,
  },
  statusText: {
    color: "#405047",
    fontSize: 14,
    lineHeight: 21,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  errorText: {
    color: "#A12D2D",
    fontWeight: "600",
  },
  successText: {
    color: "#176B45",
    fontWeight: "700",
    marginTop: 10,
  },
  secondaryButton: {
    backgroundColor: "#EAF2ED",
    borderRadius: 8,
    padding: 11,
    alignItems: "center",
    marginTop: 12,
  },
  secondaryButtonText: {
    color: "#174B35",
    fontWeight: "700",
  },
  balanceCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 17,
    borderWidth: 1,
    borderColor: "#DCE5DF",
  },
  balanceCaption: {
    color: "#65736A",
    fontSize: 13,
  },
  total: {
    fontSize: 30,
    fontWeight: "800",
    color: "#174B35",
    marginTop: 5,
  },
  divider: {
    height: 1,
    backgroundColor: "#E4EAE6",
    marginVertical: 14,
  },
  balanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 7,
    gap: 10,
  },
  balanceLabel: {
    color: "#58675E",
    fontSize: 13,
    flex: 1,
  },
  balanceValue: {
    color: "#26382D",
    fontWeight: "700",
    fontSize: 14,
  },
  outstanding: {
    color: "#A15B13",
    fontWeight: "800",
    fontSize: 15,
  },
  resetButton: {
    alignItems: "center",
    padding: 15,
    marginTop: 12,
  },
  resetText: {
    color: "#526158",
    fontWeight: "600",
  },
  footer: {
    textAlign: "center",
    color: "#89958D",
    fontSize: 11,
    marginTop: 10,
  },
});
