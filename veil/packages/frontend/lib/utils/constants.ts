/**
 * Application constants
 */

export const CHAIN_ID = parseInt(import.meta.env.VITE_CHAIN_ID || "11155111");

export const SEPOLIA_CHAIN_ID = 11155111;
export const MAINNET_CHAIN_ID = 1;

// Balance reveal timeout (5 minutes)
export const BALANCE_REVEAL_TIMEOUT = 300000;

// FHE settings
export const FHE_GATEWAY_URL = import.meta.env.VITE_GATEWAY_URL || "";

// Timeouts
export const API_TIMEOUT = 10000; // 10 seconds
export const TX_TIMEOUT = 120000; // 2 minutes

// Token settings
export const USDC_ADDRESS = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
export const USDC_DECIMALS = 6;

// Supabase settings
export const REALTIME_SUBSCRIBE_INTERVAL = 1000; // 1 second

export const NETWORKS = {
  [SEPOLIA_CHAIN_ID]: {
    name: "Sepolia Testnet",
    rpc: `https://sepolia.infura.io/v3/${import.meta.env.VITE_INFURA_KEY}`,
    explorer: "https://sepolia.etherscan.io",
  },
};

export const PAGES = {
  home: "/",
  onboarding: "/onboarding",
  dashboard: "/dashboard",
  groups: "/groups",
  group: (id: string | number) => `/groups/${id}`,
  groupExpenses: (id: string | number) => `/groups/${id}/expenses`,
  groupSettle: (id: string | number) => `/groups/${id}/settle`,
  groupMembers: (id: string | number) => `/groups/${id}/members`,
  profile: "/profile",
};
