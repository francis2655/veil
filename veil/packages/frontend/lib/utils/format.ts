/**
 * Format utilities for display
 */

/**
 * Format amount in cents to USD string
 * @param cents Amount in cents
 * @returns Formatted USD string (e.g., "$100.50")
 */
export function formatUSD(cents: number): string {
  const dollars = cents / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(dollars);
}

/**
 * Format Ethereum address to shortened format
 * @param address Full address
 * @returns Shortened address (0x1234...5678)
 */
export function formatAddress(address: string): string {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Format date to readable string
 * @param timestamp Unix timestamp or Date
 * @returns Formatted date (e.g., "Jan 15, 2024")
 */
export function formatDate(timestamp: number | Date): string {
  const date = typeof timestamp === "number" ? new Date(timestamp * 1000) : timestamp;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

/**
 * Format date and time
 * @param timestamp Unix timestamp or Date
 * @returns Formatted datetime (e.g., "Jan 15, 2024 at 2:30 PM")
 */
export function formatDateTime(timestamp: number | Date): string {
  const date = typeof timestamp === "number" ? new Date(timestamp * 1000) : timestamp;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Format balance for display
 * Encrypted balance shows as "****"
 * @param cents Amount in cents or "encrypted"
 * @returns Formatted balance
 */
export function formatBalance(cents: number | "encrypted"): string {
  if (cents === "encrypted") return "****";
  return formatUSD(cents);
}
