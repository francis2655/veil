import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { Notification, useNotificationStore } from "@/store/notifications";

/**
 * Hook for subscribing to real-time notifications via Supabase
 */
export function useNotifications(userId: string | undefined) {
  const [isConnected, setIsConnected] = useState(false);
  const addNotification = useNotificationStore((state) => state.addNotification);

  useEffect(() => {
    if (!userId) return;

    // Subscribe to notifications for this user
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const notification = payload.new as any;
          addNotification(notification.message, "info");
          setIsConnected(true);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, addNotification]);

  return { isConnected };
}
