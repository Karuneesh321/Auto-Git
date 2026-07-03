import { useEffect } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";

export const useRealtime = (userId?: string) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userId) return;
    const socket = io(import.meta.env.VITE_SOCKET_URL ?? "http://localhost:8080");
    socket.emit("join:user", userId);
    socket.on("event:received", () => {
      toast.success("Webhook event received");
      queryClient.invalidateQueries();
    });
    socket.on("event:processed", () => {
      toast.success("Automation processed");
      queryClient.invalidateQueries();
    });
    return () => {
      socket.disconnect();
    };
  }, [queryClient, userId]);
};
