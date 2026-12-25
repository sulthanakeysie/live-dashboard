
import type { StreamEvent } from "../types/event";

const MAX_ID_LENGTH = 100;
const MAX_MESSAGE_LENGTH = 500;
const MAX_FUTURE_OFFSET = 5 * 60 * 1000;

const VALID_TYPES = ["success", "warning", "error"];

export const validateEvent = (data: unknown): StreamEvent | null => {
  if (
    typeof data !== "object" ||
    data === null ||
    Array.isArray(data)
  ) {
    return null;
  }

  const event = data as Record<string, unknown>;

  if (
    typeof event.id !== "string" ||
    event.id.trim().length === 0 ||
    event.id.length > MAX_ID_LENGTH
  ) {
    return null;
  }

  if (
    typeof event.timestamp !== "number" ||
    !Number.isFinite(event.timestamp) ||
    event.timestamp <= 0 ||
    event.timestamp > Date.now() + MAX_FUTURE_OFFSET
  ) {
    return null;
  }

  if (
    typeof event.type !== "string" ||
    !VALID_TYPES.includes(event.type)
  ) {
    return null;
  }

  if (
    typeof event.message !== "string" ||
    event.message.trim().length === 0 ||
    event.message.length > MAX_MESSAGE_LENGTH
  ) {
    return null;
  }

  if (
    typeof event.value !== "number" ||
    !Number.isFinite(event.value) ||
    event.value < 0 ||
    event.value > 100
  ) {
    return null;
  }

  // Return only the expected fields.
  // Unexpected properties from the incoming payload are discarded.
  return {
    id: event.id,
    timestamp: event.timestamp,
    type: event.type as StreamEvent["type"],
    message: event.message,
    value: event.value,
  };
};
