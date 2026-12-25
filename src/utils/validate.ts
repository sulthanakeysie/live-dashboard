import type { StreamEvent } from "../types/event";

export const validateEvent = (data: unknown): StreamEvent | null => {
  if (typeof data !== "object" || data === null) {
    return null;
  }

  const event = data as Record<string, unknown>;

  if (
    // Type validation
    typeof event.id !== "string" ||
    typeof event.timestamp !== "number" ||
    typeof event.type !== "string" ||
    typeof event.message !== "string" ||
    typeof event.value !== "number" ||
    // Content validation
    event.id.length === 0 ||
    event.id.length > 100 ||
    event.timestamp <= 0 ||
    !Number.isFinite(event.timestamp) ||
    !["success", "warning", "error"].includes(event.type) ||
    event.message.length === 0 ||
    event.message.length > 500 ||
    !Number.isFinite(event.value) ||
    event.value < 0 ||
    event.value > 100
  ) {
    return null;
  }

  return event as unknown as StreamEvent;
};
