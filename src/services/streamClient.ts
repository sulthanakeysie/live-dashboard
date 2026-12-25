import type { StreamEvent } from "../types/event";

type EventListener = (event: unknown) => void;
type DisconnectListener = () => void;
type ErrorListener = (error: Error) => void;

interface StreamOptions {
  intervalMs?: number;
  disconnectAfterMs?: number;
  simulateError?: boolean;
}

const EVENT_TYPES: StreamEvent["type"][] = ["success", "warning", "error"];

export const startStream = (
  onEvent: EventListener,
  onDisconnect: DisconnectListener,
  onError: ErrorListener,
  options: StreamOptions = {},
): (() => void) => {
  const {
    intervalMs = 500,
    disconnectAfterMs = 15000,
    simulateError = false,
  } = options;

  let stopped = false;

  const generateEvent = (): StreamEvent => ({
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    type: EVENT_TYPES[Math.floor(Math.random() * EVENT_TYPES.length)],
    message: "New monitoring event received",
    value: Math.floor(Math.random() * 101),
  });

  const intervalId = setInterval(() => {
    if (stopped) return;
    onEvent(generateEvent());
  }, intervalMs);

  const disconnectTimer = setTimeout(() => {
    if (stopped) return;

    stopped = true;
    clearInterval(intervalId);
    if (simulateError) {
      onError(new Error("FATAL"));
      return;
    }

    onDisconnect();
  }, disconnectAfterMs);

  return () => {
    stopped = true;
    clearInterval(intervalId);
    clearTimeout(disconnectTimer);
  };
};
