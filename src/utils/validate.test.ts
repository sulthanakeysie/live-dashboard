import { describe, it, expect } from "vitest";
import { validateEvent } from "./validate";

describe("validateEvent", () => {
  it("accepts a valid event", () => {
    const event = {
      id: "event-1",
      timestamp: Date.now(),
      type: "success",
      message: "User logged in",
      value: 80,
    };

    expect(validateEvent(event)).toEqual(event);
  });

  it("rejects null", () => {
    expect(validateEvent(null)).toBeNull();
  });

  it("rejects an invalid event type", () => {
    const event = {
      id: "event-1",
      timestamp: Date.now(),
      type: "unknown",
      message: "Test",
      value: 50,
    };

    expect(validateEvent(event)).toBeNull();
  });

  it("rejects an invalid metric value", () => {
    const event = {
      id: "event-1",
      timestamp: Date.now(),
      type: "success",
      message: "Test",
      value: 150,
    };

    expect(validateEvent(event)).toBeNull();
  });

  it("rejects an excessively long message", () => {
    const event = {
      id: "event-1",
      timestamp: Date.now(),
      type: "success",
      message: "A".repeat(501),
      value: 50,
    };

    expect(validateEvent(event)).toBeNull();
  });

  it("rejects arrays and primitive values", () => {
    expect(validateEvent([])).toBeNull();
    expect(validateEvent("hello")).toBeNull();
    expect(validateEvent(123)).toBeNull();
    expect(validateEvent(undefined)).toBeNull();
  });

  it("rejects missing required fields", () => {
    expect(
      validateEvent({
        id: "event-1",
        timestamp: Date.now(),
        type: "success",
        message: "Test",
      }),
    ).toBeNull();
  });

  it("rejects empty and whitespace-only IDs", () => {
    expect(
      validateEvent({
        id: "   ",
        timestamp: Date.now(),
        type: "success",
        message: "Test",
        value: 50,
      }),
    ).toBeNull();
  });

  it("rejects non-finite metric values", () => {
    const base = {
      id: "event-1",
      timestamp: Date.now(),
      type: "success",
      message: "Test",
    };

    expect(validateEvent({ ...base, value: NaN })).toBeNull();
    expect(validateEvent({ ...base, value: Infinity })).toBeNull();
  });

  it("rejects invalid timestamps", () => {
    const base = {
      id: "event-1",
      type: "success",
      message: "Test",
      value: 50,
    };

    expect(validateEvent({ ...base, timestamp: -1 })).toBeNull();
    expect(validateEvent({ ...base, timestamp: Infinity })).toBeNull();
    expect(
      validateEvent({
        ...base,
        timestamp: Date.now() + 10 * 60 * 1000,
      }),
    ).toBeNull();
  });

  it("discards unexpected properties", () => {
    const event = {
      id: "event-1",
      timestamp: Date.now(),
      type: "success",
      message: "Test",
      value: 50,
      secret: "unexpected-data",
    };

    const result = validateEvent(event);

    expect(result).not.toHaveProperty("secret");
  });
});
