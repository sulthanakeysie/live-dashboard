import type { StreamEvent } from "../types/event";

type EventListener = (event: StreamEvent) => void;
type DisconnectListener = () => void;

export const startStream = (
  onEvent: EventListener,
  onDisconnect: DisconnectListener,
): (() => void) => {
  const intervalId = setInterval(() => {
    const event: StreamEvent = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      type: ["success", "warning", "error"][
        Math.floor(Math.random() * 3)
      ] as StreamEvent["type"],
      message: "New monitoring event received",
      value: Math.floor(Math.random() * 100),
    };

    onEvent(event);
  }, 500);

  // Simulate a connection drop after 15 seconds.
  const disconnectTimer = setTimeout(() => {
    clearInterval(intervalId);
    onDisconnect();
  }, 15000);

  return () => {
    clearInterval(intervalId);
    clearTimeout(disconnectTimer);
  };
};
