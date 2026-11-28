import { useCallback, useEffect, useRef, useState } from 'react';

interface UseCountdownOptions {
  initialSeconds: number;
  autoStart?: boolean;
  onExpire?: () => void;
}

export function useCountdown({ initialSeconds, autoStart = false, onExpire }: UseCountdownOptions) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(autoStart);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsRunning(false);
          onExpireRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  const start = useCallback(() => setIsRunning(true), []);
  const pause = useCallback(() => setIsRunning(false), []);
  const reset = useCallback(
    (nextSeconds?: number) => {
      setIsRunning(false);
      setSecondsLeft(nextSeconds ?? initialSeconds);
    },
    [initialSeconds]
  );

  return {
    secondsLeft,
    elapsedSeconds: Math.max(0, initialSeconds - secondsLeft),
    isRunning,
    start,
    pause,
    reset,
    setSecondsLeft,
  };
}
