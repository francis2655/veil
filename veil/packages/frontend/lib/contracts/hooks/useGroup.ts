import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { getContractAddress } from "../addresses";
import GroupRegistryABI from "../abis/GroupRegistry.json";

/**
 * Hook for reading group data
 */
export function useGroup(groupId: number) {
  const contractAddress = getContractAddress("GroupRegistry") as `0x${string}`;

  return useReadContract({
    address: contractAddress,
    abi: GroupRegistryABI,
    functionName: "getGroup",
    args: [BigInt(groupId)],
  });
}

/**
 * Hook for creating a new group
 */
export function useCreateGroup() {
  const contractAddress = getContractAddress("GroupRegistry") as `0x${string}`;

  const { writeContract, data: hash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    });

  const createGroup = async (name: string, description: string) => {
    writeContract({
      address: contractAddress,
      abi: GroupRegistryABI,
      functionName: "createGroup",
      args: [name, description],
    });
  };

  return { createGroup, isConfirming, isConfirmed, hash };
}

/**
 * Hook for checking group membership
 */
export function useGroupMembership(groupId: number, address: string) {
  const contractAddress = getContractAddress("GroupRegistry") as `0x${string}`;

  return useReadContract({
    address: contractAddress,
    abi: GroupRegistryABI,
    functionName: "isMember",
    args: [BigInt(groupId), address],
  });
}
