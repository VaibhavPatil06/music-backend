export async function sendPayout({ user, amount, currency }) {
  // This is a stub. Replace with integration to payment rails.
  throw new Error('Payment adapter not implemented');
}

export default { sendPayout };
