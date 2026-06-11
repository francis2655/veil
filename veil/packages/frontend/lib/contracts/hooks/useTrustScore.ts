import { useReadContract } from "wagmi";
import { getContractAddress } from "../addresses";
import TrustScoreABI from "../abis/TrustScore.json";

/**
 * Hook for reading trust score
 */
export function useTrustScore(address: string) {
  const contractAddress = getContractAddress("TrustScore") as `0x${string}`;

  return useReadContract({
    address: contractAddress,
    abi: TrustScoreABI,
    functionName: "getScore",
    args: [address],
  });
}

/**
 * Hook for reading trust score history
 */
export function useTrustScoreHistory(address: string) {
  const contractAddress = getContractAddress("TrustScore") as `0x${string}`;

  return useReadContract({
    address: contractAddress,
    abi: TrustScoreABI,
    functionName: "getScoreHistory",
    args: [address],
  });
}
