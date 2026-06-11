import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { getContractAddress } from "../addresses";
import ExpenseTrackerABI from "../abis/ExpenseTracker.json";

/**
 * Hook for reading expenses in a group
 */
export function useExpenses(groupId: number) {
  const contractAddress = getContractAddress("ExpenseTracker") as `0x${string}`;

  return useReadContract({
    address: contractAddress,
    abi: ExpenseTrackerABI,
    functionName: "getExpenseCount",
    args: [BigInt(groupId)],
  });
}

/**
 * Hook for adding an expense
 */
export function useAddExpense() {
  const contractAddress = getContractAddress("ExpenseTracker") as `0x${string}`;

  const { writeContract, data: hash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const addExpense = async (
    groupId: number,
    inputHandle: string,
    inputProof: string,
    description: string,
    participants: string[]
  ) => {
    writeContract({
      address: contractAddress,
      abi: ExpenseTrackerABI,
      functionName: "addExpense",
      args: [groupId, inputHandle, inputProof, description, participants],
    } as any);
  };

  return { addExpense, isConfirming, isConfirmed, hash };
}

/**
 * Hook for flagging an expense
 */
export function useFlagExpense() {
  const contractAddress = getContractAddress("ExpenseTracker") as `0x${string}`;

  const { writeContract, data: hash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const flagExpense = async (groupId: number, expenseIndex: number) => {
    writeContract({
      address: contractAddress,
      abi: ExpenseTrackerABI,
      functionName: "flagExpense",
      args: [BigInt(groupId), BigInt(expenseIndex)],
    } as any);
  };

  return { flagExpense, isConfirming, isConfirmed, hash };
}
