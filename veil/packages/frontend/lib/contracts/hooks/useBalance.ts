import { useReadContract, useWaitForTransactionReceipt } from "wagmi";
import { getContractAddress } from "../addresses";
import BalanceManagerABI from "../abis/BalanceManager.json";

/**
 * Hook for reading a user's balance
 */
export function useBalance(groupId: number) {
  const contractAddress = getContractAddress("BalanceManager") as `0x${string}`;

  return useReadContract({
    address: contractAddress,
    abi: BalanceManagerABI,
    functionName: "revealBalance",
    args: [BigInt(groupId)],
  });
}

/**
 * Hook for getting encrypted balance
 */
export function useEncryptedBalance(groupId: number, address: string) {
  const contractAddress = getContractAddress("BalanceManager") as `0x${string}`;

  return useReadContract({
    address: contractAddress,
    abi: BalanceManagerABI,
    functionName: "getEncryptedBalance",
    args: [BigInt(groupId), address],
  });
}
