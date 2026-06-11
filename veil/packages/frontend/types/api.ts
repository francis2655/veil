/**
 * API request/response types
 */

export interface TwitterResolveRequest {
  handle: string;
}

export interface TwitterResolveResponse {
  address: string;
  handle: string;
}

export interface TwitterNotifyRequest {
  recipientTwitterId: string;
  message: string;
}

export interface NotificationDeliveryRequest {
  userId: string;
  type: "expense" | "settlement" | "dispute" | "payment";
  message: string;
}

export interface NotificationDeliveryResponse {
  id: string;
  delivered: boolean;
  timestamp: number;
}

export interface ErrorResponse {
  error: string;
  message: string;
  code: string;
}
