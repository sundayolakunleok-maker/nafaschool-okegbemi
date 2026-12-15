# NafaSchool Task 3: Honest Screen Specification

## 1. Screen purpose

Build one React Native screen for the NafaSchool administrator to check a pupil's fee balance and record a payment.

The screen must remain clear and safe when the network is slow, interrupted or unavailable.

## 2. Screen states

### Idle
- Show the pupil selection or pupil ID input.
- Allow the administrator to request the pupil's fee balance.
- Provide the payment amount and payment method fields when a valid balance is available.
- Do not display an assumed balance.

### Loading
- Display a clear message such as "Loading pupil balance..."
- Disable repeated balance requests while a request is in progress.
- For payment submission, display "Submitting payment..." and prevent repeated taps.

### Success
- Display the pupil's fee information returned by the backend:
  - Total fee
  - Total amount paid
  - Outstanding balance
  - Installments used and remaining
- After a payment, display the server-confirmed payment result and updated balance.
- Show "Paid" only when the backend confirms that the fee has been fully settled.

### Empty
- Explain when no pupil or fee information is available.
- Tell the administrator what to check or do next.
- Do not show a blank screen or invent financial figures.

### Error
- Display a clear message when a request fails.
- Provide a Retry action.
- Preserve entered information where safe.
- If the payment request times out or the connection drops, show its status as uncertain or pending until the result is checked. Do not automatically submit a new payment with a different request ID.

## 3. Payment rules

- Accept only a positive payment amount.
- Use the backend as the authority for payment validation and outstanding balance.
- Do not allow the client to calculate or decide the final payment result.
- Prevent repeated submissions while a request is in progress.
- Use a stable request ID when retrying the same payment.
- Display payment success only after a confirmed backend response.
- Display rejected payments using the error returned by the backend.

## 4. Network behaviour

Test the screen under:
- A slow connection.
- A connection interrupted while loading a balance.
- A connection interrupted during payment submission.
- A failed request followed by a successful retry.

The screen must never leave the administrator with a misleading success message or unexplained blank page.

## 5. Security and trust

- Do not include database credentials or private server API keys in the mobile application.
- The backend must validate payment details and calculate the authoritative balance.
- The mobile application must not independently confirm mobile-money payment settlement.
- Payment-provider verification must happen on the trusted server side.

## 6. Acceptance criteria

- All five states are implemented: idle, loading, success, empty and error.
- Balance figures come from the backend.
- Payment submission cannot be triggered repeatedly by accidental taps.
- A payment is not shown as successful before server confirmation.
- Failed and interrupted requests provide a clear recovery path.
- Manual testing must cover delayed balance retrieval, failed balance retrieval, empty results and recovery after a failed request.
- Automated mobile UI end-to-end testing for delayed or interrupted network requests remains a release requirement and must not be reported as complete until it passes.
- Payment interruption testing must confirm that retries reuse the original request ID and that the screen never displays success before server confirmation.
