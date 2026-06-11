import { getInstance } from "./instance";

/**
 * Encrypt an amount (in cents) using FHE
 * @param amountInCents Amount in cents to encrypt
 * @returns Encrypted value with handle and proof
 */
export async function encryptAmount(amountInCents: number) {
  const fhevm = await getInstance();

  const encrypted = fhevm.encrypt64(amountInCents);

  return {
    handle: encrypted.handle,
    proof: encrypted.inputProof,
  };
}

/**
 * Create an encrypted value for FHE operations
 * @param value Value to encrypt
 * @returns Encrypted value handle
 */
export async function createEncrypted(value: number) {
  const fhevm = await getInstance();
  const encrypted = fhevm.encrypt64(value);

  return {
    handle: encrypted.handle,
    proof: encrypted.inputProof,
  };
}
