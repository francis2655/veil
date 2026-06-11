import axios from "axios";

/**
 * Resolve Twitter handle to wallet address
 * @param handle Twitter handle (without @)
 * @returns Wallet address
 */
export async function resolveTwitterHandle(handle: string): Promise<string> {
  try {
    const response = await axios.get("/api/twitter/resolve", {
      params: { handle },
    });

    return response.data.address;
  } catch (error) {
    console.error("Error resolving Twitter handle:", error);
    throw error;
  }
}

/**
 * Send Twitter DM notification
 * @param recipientTwitterId Twitter user ID
 * @param message Message to send
 */
export async function sendTwitterNotification(
  recipientTwitterId: string,
  message: string
): Promise<void> {
  try {
    await axios.post("/api/twitter/notify", {
      recipientTwitterId,
      message,
    });
  } catch (error) {
    console.error("Error sending Twitter notification:", error);
    throw error;
  }
}
