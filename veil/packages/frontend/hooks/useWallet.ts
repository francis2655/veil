import { useEffect } from "react";
import { useAccount, useConnect, useDisconnect } from "wagmi";

/**
 * Extended wagmi wallet helpers
 */
export function useWallet() {
  const { address, isConnected, status } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();

  useEffect(() => {
    // Auto-connect on mount if previously connected
    if (typeof window !== "undefined") {
      const lastConnectedWallet = localStorage.getItem("lastConnectedWallet");
      if (lastConnectedWallet && !isConnected) {
        // Optionally auto-reconnect
      }
    }
  }, [isConnected]);

  return {
    address,
    isConnected,
    status,
    connect,
    disconnect,
  };
}

/**
 * Check if address is valid Ethereum address
 */
export function isValidAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}
