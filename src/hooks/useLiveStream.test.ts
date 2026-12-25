import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useLiveStream } from "./useLiveStream";
import { startStream } from "../services/streamClient";
import type { StreamEvent } from "../types/event";

vi.mock("../services/streamClient", () => ({
  startStream: vi.fn(),
}));

const startStreamMock = vi.mocked(startStream);

let emitEvent: ((event: StreamEvent) => void) | undefined;
let disconnectStream: (() => void) | undefined;

const createEvent = (id: string): StreamEvent => ({
  id,
  timestamp: Date.now(),
  type: "success",
  message: "Test event",
  value: 75,
});

beforeEach(() => {
  vi.useFakeTimers();

  startStreamMock.mockImplementation((onEvent, onDisconnect) => {
    emitEvent = onEvent;
    disconnectStream = onDisconnect;

    return vi.fn();
  });
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.resetAllMocks();
});

describe("useLiveStream", () => {
  it("starts with live connection status", () => {
    const { result } = renderHook(() => useLiveStream());

    expect(result.current.status).toBe("live");
    expect(result.current.events).toHaveLength(0);
  });

  it("keeps only the latest 200 events when the incoming buffer overflows", () => {
    const { result } = renderHook(() => useLiveStream());

    act(() => {
      for (let i = 0; i < 1200; i++) {
        emitEvent?.({
          id: `event-${i}`,
          timestamp: Date.now(),
          type: "success",
          message: "Stress test event",
          value: 50,
        });
      }

      vi.advanceTimersByTime(250);
    });

    expect(result.current.events).toHaveLength(200);
    expect(result.current.events[0].id).toBe("event-1000");
    expect(result.current.events[199].id).toBe("event-1199");
  });

  it("receives and adds valid events", () => {
    const { result } = renderHook(() => useLiveStream());

    act(() => {
      emitEvent?.(createEvent("event-1"));
      vi.advanceTimersByTime(250);
    });

    expect(result.current.events).toHaveLength(1);
    expect(result.current.events[0].id).toBe("event-1");
  });

  it("does not add events while paused", () => {
    const { result } = renderHook(() => useLiveStream());

    act(() => {
      result.current.pause();
      emitEvent?.(createEvent("event-1"));
      vi.advanceTimersByTime(250);
    });

    expect(result.current.status).toBe("paused");
    expect(result.current.events).toHaveLength(0);
  });

  it("resumes receiving events", () => {
    const { result } = renderHook(() => useLiveStream());

    act(() => {
      result.current.pause();
      result.current.resume();
      emitEvent?.(createEvent("event-1"));
      vi.advanceTimersByTime(250);
    });

    expect(result.current.status).toBe("live");
    expect(result.current.events).toHaveLength(1);
  });

  it("reconnects after a disconnect", () => {
    renderHook(() => useLiveStream());

    act(() => {
      disconnectStream?.();
    });

    expect(startStreamMock).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(startStreamMock).toHaveBeenCalledTimes(2);
  });

  it("keeps only the latest 200 events", () => {
    const { result } = renderHook(() => useLiveStream());

    act(() => {
      for (let i = 0; i < 250; i++) {
        emitEvent?.(createEvent(`event-${i}`));
      }

      vi.advanceTimersByTime(250);
    });

    expect(result.current.events).toHaveLength(200);
    expect(result.current.events[199].id).toBe("event-249");
  });
});
