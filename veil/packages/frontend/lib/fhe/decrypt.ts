import { readContract } from "wagmi";

/**
 * Reveal a user's balance for a group
 * Requires EIP-712 signature authorization
 * @param groupId Group ID
 * @param userAddress User wallet address
 * @returns Decrypted balance in cents
 */
export async function revealBalance(
  groupId: number,
  userAddress: string
): Promise<number> {
  try {
    // In full implementation, this would:
    // 1. Create EIP-712 message for balance revelation
    // 2. Request signature from user's wallet
    // 3. Send signature to contract's revealBalance function
    // 4. Contract decrypts and returns plaintext balance

    const balance = await readContract({
      address: import.meta.env.VITE_BALANCE_MANAGER_ADDRESS as `0x${string}`,
      functionName: "revealBalance",
      args: [BigInt(groupId)],
    } as any);

    return Number(balance);
  } catch (error) {
    console.error("Error revealing balance:", error);
    throw error;
  }
}

/**
 * Get encrypted balance without decryption
 * Used for balance display when not yet revealed
 * @param groupId Group ID
 * @param userAddress User wallet address
 * @returns Encrypted balance handle
 */
export async function getEncryptedBalance(
  groupId: number,
  userAddress: string
): Promise<string> {
  try {
    const balance = await readContract({
      address: import.meta.env.VITE_BALANCE_MANAGER_ADDRESS as `0x${string}`,
      functionName: "getEncryptedBalance",
      args: [BigInt(groupId), userAddress],
    } as any);

    return String(balance);
  } catch (error) {
    console.error("Error getting encrypted balance:", error);
    throw error;
  }
}
