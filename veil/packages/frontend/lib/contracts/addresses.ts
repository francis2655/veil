/**
 * Contract addresses by network
 * Must match deployed contract addresses
 */

const addresses: Record<number, Record<string, string>> = {
  11155111: {
    // Sepolia testnet
    GroupRegistry: import.meta.env.VITE_GROUP_REGISTRY_ADDRESS || "",
    ExpenseTracker: import.meta.env.VITE_EXPENSE_TRACKER_ADDRESS || "",
    BalanceManager: import.meta.env.VITE_BALANCE_MANAGER_ADDRESS || "",
    SettlementEngine: import.meta.env.VITE_SETTLEMENT_ENGINE_ADDRESS || "",
    DisputeResolver: import.meta.env.VITE_DISPUTE_RESOLVER_ADDRESS || "",
    TrustScore: import.meta.env.VITE_TRUST_SCORE_ADDRESS || "",
  },
};

export function getContractAddress(contractName: string): string {
  const chainId = parseInt(import.meta.env.VITE_CHAIN_ID || "11155111");
  const networkAddresses = addresses[chainId];

  if (!networkAddresses) {
    throw new Error(`Network ${chainId} not supported`);
  }

  const address = networkAddresses[contractName];

  if (!address) {
    throw new Error(
      `Contract ${contractName} not found for network ${chainId}`
    );
  }

  return address;
}

export default addresses;
