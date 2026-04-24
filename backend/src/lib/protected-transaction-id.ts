export function generateProtectedTransactionId(): string {
  const random = crypto.randomUUID().split("-")[0].toUpperCase();
  const stamp = Date.now().toString().slice(-6);
  return `PTX-${stamp}-${random}`;
}
