import { FhevmInstance } from "@fhevm/sdk";

/**
 * FHE Instance Singleton
 * Provides a single instance of FhevmInstance for the entire application
 */

let instance: FhevmInstance | null = null;

export async function getInstance(): Promise<FhevmInstance> {
  if (!instance) {
    instance = new FhevmInstance({
      gatewayUrl: import.meta.env.VITE_GATEWAY_URL || "",
      chainId: parseInt(import.meta.env.VITE_CHAIN_ID || "11155111"),
    });
    await instance.init();
  }
  return instance;
}

export function getInstanceSync(): FhevmInstance | null {
  return instance;
}
