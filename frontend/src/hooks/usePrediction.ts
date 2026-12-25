import { useState, useCallback, useRef, useEffect } from 'react';

export interface PredictionResult {
  gesture: string;
  confidence: number | null;
}

export interface GestureRecord {
  id: string;
  gesture: string;
  confidence: number | null;
  timestamp: Date;
}

export type BackendStatus = 'checking' | 'connected' | 'disconnected';

export function normalizeBackendUrl(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parsePredictionResponse(data: unknown): PredictionResult {
  if (!isRecord(data) || typeof data.gesture !== 'string') {
    throw new Error('Unexpected response format from /predict.');
  }

  let confidence: number | null = null;
  if (typeof data.confidence === 'number' && Number.isFinite(data.confidence)) {
    confidence = Math.max(0, Math.min(1, data.confidence));
  }

  return {
    gesture: data.gesture,
    confidence,
  };
}

export const usePrediction = (backendUrl: string) => {
  const normalizedUrl = normalizeBackendUrl(backendUrl);

  const [currentPrediction, setCurrentPrediction] = useState<PredictionResult | null>(null);
  const [status, setStatus] = useState<BackendStatus>('checking');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<GestureRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  const lastGestureRef = useRef<string | null>(null);
  const consecutiveCountRef = useRef(0);
  const statusRef = useRef<BackendStatus>('checking');
  const inFlightPredictRef = useRef(false);
  const predictAbortRef = useRef<AbortController | null>(null);
  const healthAbortRef = useRef<AbortController | null>(null);
  const sessionEpochRef = useRef(0);
  const healthEpochRef = useRef(0);
  const recordSeqRef = useRef(0);
  const mountedRef = useRef(true);

  const updateStatus = useCallback((next: BackendStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const cancelPendingPredictions = useCallback(() => {
    sessionEpochRef.current += 1;
    if (predictAbortRef.current) {
      predictAbortRef.current.abort();
      predictAbortRef.current = null;
    }
    inFlightPredictRef.current = false;
    if (mountedRef.current) {
      setIsLoading(false);
    }
  }, []);

  // Reset in-flight state cleanly when backend URL changes or on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      sessionEpochRef.current += 1;
      healthEpochRef.current += 1;
      predictAbortRef.current?.abort();
      healthAbortRef.current?.abort();
      predictAbortRef.current = null;
      healthAbortRef.current = null;
      inFlightPredictRef.current = false;
    };
  }, []);

  useEffect(() => {
    cancelPendingPredictions();
    setError(null);
    setCurrentPrediction(null);
    updateStatus('checking');
  }, [normalizedUrl, cancelPendingPredictions, updateStatus]);

  const predict = useCallback(
    async (imageBase64: string): Promise<boolean> => {
      // Do not send inference frames while disconnected, unverified, or while a previous request is in flight
      if (!normalizedUrl || statusRef.current !== 'connected' || inFlightPredictRef.current) {
        return false;
      }

      const epoch = sessionEpochRef.current;
      const controller = new AbortController();
      predictAbortRef.current = controller;
      inFlightPredictRef.current = true;

      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(`${normalizedUrl}/predict`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ image: imageBase64 }),
          signal: controller.signal,
        });

        // Disregard stale responses after stop, URL change, or unmount
        if (!mountedRef.current || epoch !== sessionEpochRef.current) {
          return false;
        }

        if (!response.ok) {
          const errorBody = await response.json().catch(() => null);
          const detail =
            isRecord(errorBody) && typeof errorBody.detail === 'string'
              ? errorBody.detail
              : `Inference request failed (HTTP ${response.status}).`;
          throw new Error(detail);
        }

        const raw: unknown = await response.json();
        if (!mountedRef.current || epoch !== sessionEpochRef.current) {
          return false;
        }

        const data = parsePredictionResponse(raw);
        setCurrentPrediction(data);
        updateStatus('connected');

        // Existing frontend history stabilization: add when same valid gesture appears 2+ consecutive frames
        // with confidence > 0.5 (when confidence is returned by the API).
        const meetsConfidence = data.confidence === null || data.confidence > 0.5;
        if (data.gesture !== 'None' && meetsConfidence) {
          if (data.gesture === lastGestureRef.current) {
            consecutiveCountRef.current += 1;
            if (consecutiveCountRef.current >= 2) {
              setHistory((prev) => {
                const now = new Date();
                const lastRecord = prev[0];
                if (
                  lastRecord &&
                  lastRecord.gesture === data.gesture &&
                  now.getTime() - lastRecord.timestamp.getTime() < 2000
                ) {
                  return prev;
                }
                recordSeqRef.current += 1;
                const newRecord: GestureRecord = {
                  id: `${now.getTime()}-${recordSeqRef.current}`,
                  gesture: data.gesture,
                  confidence: data.confidence,
                  timestamp: now,
                };
                return [newRecord, ...prev].slice(0, 50);
              });
            }
          } else {
            lastGestureRef.current = data.gesture;
            consecutiveCountRef.current = 1;
          }
        } else if (data.gesture === 'None') {
          lastGestureRef.current = null;
          consecutiveCountRef.current = 0;
        }

        return true;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return false;
        }
        if (!mountedRef.current || epoch !== sessionEpochRef.current) {
          return false;
        }

        const message =
          err instanceof Error
            ? err.message === 'Failed to fetch'
              ? `Cannot reach inference service at ${normalizedUrl}.`
              : err.message
            : 'Inference request failed.';

        updateStatus('disconnected');
        setError(message);
        setCurrentPrediction(null);
        return false;
      } finally {
        if (epoch === sessionEpochRef.current) {
          predictAbortRef.current = null;
          inFlightPredictRef.current = false;
          if (mountedRef.current) {
            setIsLoading(false);
          }
        }
      }
    },
    [normalizedUrl, updateStatus]
  );

  const checkHealth = useCallback(
    async (options?: { silent?: boolean }) => {
      const silent = options?.silent ?? false;

      if (!normalizedUrl) {
        updateStatus('disconnected');
        setError('Enter a valid backend URL to connect.');
        return false;
      }

      if (silent && healthAbortRef.current) {
        return false;
      }

      healthAbortRef.current?.abort();
      const controller = new AbortController();
      healthAbortRef.current = controller;
      const epoch = (healthEpochRef.current += 1);
      let timedOut = false;
      const timeoutId = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, 3000);

      try {
        if (!silent && statusRef.current === 'disconnected') {
          updateStatus('checking');
        }
        const response = await fetch(`${normalizedUrl}/health`, {
          signal: controller.signal,
        });

        if (!mountedRef.current || epoch !== healthEpochRef.current) {
          return false;
        }

        if (response.ok) {
          updateStatus('connected');
          setError(null);
          return true;
        }

        updateStatus('disconnected');
        setError(`Health check returned HTTP ${response.status} from ${normalizedUrl}/health.`);
        return false;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError' && !timedOut) {
          return false;
        }
        if (!mountedRef.current || epoch !== healthEpochRef.current) {
          return false;
        }
        updateStatus('disconnected');
        setError(null);
        return false;
      } finally {
        window.clearTimeout(timeoutId);
        if (epoch === healthEpochRef.current) {
          healthAbortRef.current = null;
        }
      }
    },
    [normalizedUrl, updateStatus]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    lastGestureRef.current = null;
    consecutiveCountRef.current = 0;
  }, []);

  return {
    currentPrediction,
    status,
    isConnected: status === 'connected',
    isChecking: status === 'checking',
    isLoading,
    history,
    error,
    normalizedUrl,
    predict,
    checkHealth,
    cancelPendingPredictions,
    clearHistory,
  };
};
