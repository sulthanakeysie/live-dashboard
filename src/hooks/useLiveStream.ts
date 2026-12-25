import { useCallback, useEffect, useRef, useState } from "react";
import { startStream } from "../services/streamClient";
import { validateEvent } from "../utils/validate";
import type { StreamEvent, ConnectionStatus } from "../types/event";

const MAX_EVENTS = 200;
const MAX_BUFFER = 1000;
const FLUSH_INTERVAL = 250;
const INITIAL_RETRY_DELAY = 1000;
const MAX_RETRY_DELAY = 10000;
const MAX_RETRIES = 5;
const STABILITY_DURATION = 10000;

export const useLiveStream = () => {
  const [events, setEvents] = useState<StreamEvent[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [isPaused, setIsPaused] = useState(false);

  const bufferRef = useRef<StreamEvent[]>([]);
  const pausedRef = useRef(false);
  const retryCountRef = useRef(0);
  const connectedRef = useRef(false);

  const connectRef = useRef<(() => void) | null>(null);
  const stopStreamRef = useRef<(() => void) | null>(null);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stabilityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;

    const clearRetryTimer = () => {
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };

    const clearStabilityTimer = () => {
      if (stabilityTimerRef.current) {
        clearTimeout(stabilityTimerRef.current);
        stabilityTimerRef.current = null;
      }
    };

    const scheduleReconnect = () => {
      if (!active || pausedRef.current) return;

      if (retryCountRef.current >= MAX_RETRIES) {
        setStatus("error");
        return;
      }

      const delay = Math.min(
        INITIAL_RETRY_DELAY * 2 ** retryCountRef.current,
        MAX_RETRY_DELAY,
      );

      retryCountRef.current += 1;
      setStatus("reconnecting");

      retryTimerRef.current = setTimeout(() => {
        retryTimerRef.current = null;

        if (!active || pausedRef.current) return;

        connectRef.current?.();
      }, delay);
    };

    const connect = () => {
      if (!active || pausedRef.current || connectedRef.current) return;

      clearRetryTimer();
      setStatus("connecting");

      connectedRef.current = true;

      stopStreamRef.current = startStream(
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

          connectedRef.current = false;

          stopStreamRef.current?.();
          stopStreamRef.current = null;

          clearStabilityTimer();

          scheduleReconnect();
        },

        (error) => {
          if (!active) return;

          connectedRef.current = false;

          stopStreamRef.current?.();
          stopStreamRef.current = null;

          clearStabilityTimer();
          if (error.message === "FATAL") {
            setStatus("error");
            return;
          }

          scheduleReconnect();
        },

        {
          intervalMs: 500,
          disconnectAfterMs: 15000,
        },
      );

      setStatus("live");

      stabilityTimerRef.current = setTimeout(() => {
        retryCountRef.current = 0;
      }, STABILITY_DURATION);
    };

    connectRef.current = connect;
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

      stopStreamRef.current?.();
      stopStreamRef.current = null;

      connectedRef.current = false;

      clearRetryTimer();
      clearStabilityTimer();

      clearInterval(flushInterval);

      bufferRef.current = [];
      connectRef.current = null;
    };
  }, []);

  const pause = useCallback(() => {
    pausedRef.current = true;

    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }

    setIsPaused(true);
    setStatus("paused");
  }, []);

  const resume = useCallback(() => {
    pausedRef.current = false;
    setIsPaused(false);

    if (connectedRef.current) {
      setStatus("live");
    } else {
      connectRef.current?.();
    }
  }, []);

  return {
    events,
    status,
    isPaused,
    pause,
    resume,
  };
};
