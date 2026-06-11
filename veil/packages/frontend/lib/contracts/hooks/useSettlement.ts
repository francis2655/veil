import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { getContractAddress } from "../addresses";
import SettlementEngineABI from "../abis/SettlementEngine.json";

/**
 * Hook for reading settlements
 */
export function useSettlements(groupId: number) {
  const contractAddress = getContractAddress("SettlementEngine") as `0x${string}`;

  return useReadContract({
    address: contractAddress,
    abi: SettlementEngineABI,
    functionName: "getSettlementCount",
    args: [BigInt(groupId)],
  });
}

/**
 * Hook for creating a settlement
 */
export function useCreateSettlement() {
  const contractAddress = getContractAddress("SettlementEngine") as `0x${string}`;

  const { writeContract, data: hash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const createSettlement = async (groupId: number, cutoffTimestamp: number) => {
    writeContract({
      address: contractAddress,
      abi: SettlementEngineABI,
      functionName: "createSettlement",
      args: [BigInt(groupId), BigInt(cutoffTimestamp)],
    } as any);
  };

  return { createSettlement, isConfirming, isConfirmed, hash };
}

/**
 * Hook for recording a payment
 */
export function useRecordPayment() {
  const contractAddress = getContractAddress("SettlementEngine") as `0x${string}`;

  const { writeContract, data: hash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const recordPayment = async (
    groupId: number,
    from: string,
    to: string,
    amount: number
  ) => {
    writeContract({
      address: contractAddress,
      abi: SettlementEngineABI,
      functionName: "recordPayment",
      args: [BigInt(groupId), from, to, BigInt(amount)],
    } as any);
  };

  return { recordPayment, isConfirming, isConfirmed, hash };
}
