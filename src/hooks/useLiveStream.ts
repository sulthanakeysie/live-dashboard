
import { useCallback, useEffect, useRef, useState } from "react";
import { startStream } from "../services/streamClient";
import { validateEvent } from "../utils/validate";
import type { StreamEvent, ConnectionStatus } from "../types/event";

const MAX_EVENTS = 200;
const MAX_BUFFER = 1000;
const FLUSH_INTERVAL = 250;
const INITIAL_RETRY_DELAY = 1000;
const MAX_RETRY_DELAY = 10000;

export const useLiveStream = () => {
  const [events, setEvents] = useState<StreamEvent[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [isPaused, setIsPaused] = useState(false);

  const bufferRef = useRef<StreamEvent[]>([]);
  const pausedRef = useRef(false);
  const retryCountRef = useRef(0);

  useEffect(() => {
    let active = true;
    let stopStream: (() => void) | undefined;

    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let stabilityTimer: ReturnType<typeof setTimeout> | undefined;

    const connect = () => {
      if (!active) return;

      setStatus(pausedRef.current ? "paused" : "connecting");

      stopStream = startStream(
        (incomingEvent) => {
          if (!active || pausedRef.current) return;

          const event = validateEvent(incomingEvent);
          if (!event) return;

          if (bufferRef.current.length >= MAX_BUFFER) {
            bufferRef.current.shift();
          }

          bufferRef.current.push(event);
        },
        () => {
          if (!active) return;

          stopStream?.();
          stopStream = undefined;

          if (stabilityTimer) clearTimeout(stabilityTimer);

          const delay = Math.min(
            INITIAL_RETRY_DELAY * 2 ** retryCountRef.current,
            MAX_RETRY_DELAY,
          );

          retryCountRef.current += 1;

          setStatus(pausedRef.current ? "paused" : "reconnecting");

          retryTimer = setTimeout(connect, delay);
        },
      );

      if (!pausedRef.current) {
        setStatus("live");
      }

      // Reset retry count after a stable connection.
      stabilityTimer = setTimeout(() => {
        retryCountRef.current = 0;
      }, 10000);
    };

    connect();

    const flushInterval = setInterval(() => {
      if (bufferRef.current.length === 0) return;

      const batch = bufferRef.current;
      bufferRef.current = [];

      setEvents((previousEvents) =>
        [...previousEvents, ...batch].slice(-MAX_EVENTS),
      );
    }, FLUSH_INTERVAL);

    return () => {
      active = false;

      stopStream?.();

      if (retryTimer) clearTimeout(retryTimer);
      if (stabilityTimer) clearTimeout(stabilityTimer);

      clearInterval(flushInterval);
      bufferRef.current = [];
    };
  }, []);

  const pause = useCallback(() => {
    pausedRef.current = true;
    setIsPaused(true);
    setStatus("paused");
  }, []);

  const resume = useCallback(() => {
    pausedRef.current = false;
    setIsPaused(false);
    setStatus("live");
  }, []);

  return {
    events,
    status,
    isPaused,
    pause,
    resume,
  };
};
