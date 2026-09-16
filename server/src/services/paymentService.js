/**
 * Payment abstraction for future eSewa / Khalti integration.
 */
export async function initiatePayment(_payload) {
  return { stub: true, status: 'UNPAID' };
}

export async function verifyPayment(_payload) {
  return { stub: true, verified: false };
}

export async function refundPayment(_payload) {
  return { stub: true, refunded: false };
}
