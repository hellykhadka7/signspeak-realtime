import { useCallback, useEffect, useRef, useState } from 'react';

export type WebcamErrorType =
  | 'permission_denied'
  | 'device_not_found'
  | 'element_not_mounted'
  | 'overconstrained'
  | 'stream_ended'
  | 'unknown';

export type WebcamStatus =
  | 'idle'
  | 'requesting'
  | 'ready'
  | 'permission_denied'
  | 'unavailable'
  | 'interrupted';

export interface UseWebcamStreamOptions {
  constraints?: MediaStreamConstraints;
  autoStart?: boolean;
}

export interface UseWebcamStreamResult {
  videoCallbackRef: (node: HTMLVideoElement | null) => void;
  streamRef: React.MutableRefObject<MediaStream | null>;
  hasPermission: boolean | null;
  status: WebcamStatus;
  error: string | null;
  errorType: WebcamErrorType | null;
  debugInfo: string | null;
  needsUserGesture: boolean;
  isRetrying: boolean;
  start: () => Promise<void>;
  retry: () => Promise<void>;
  stop: () => void;
}

const defaultConstraints: MediaStreamConstraints = {
  video: {
    width: { ideal: 640 },
    height: { ideal: 480 },
    facingMode: { ideal: 'user' },
  },
  audio: false,
};

function getErrorMeta(err: unknown): { name: string; message: string } {
  if (err instanceof DOMException || err instanceof Error) {
    return { name: err.name || 'Error', message: err.message || String(err) };
  }
  return { name: 'Unknown', message: String(err) };
}

function categorizeError(err: unknown): { type: WebcamErrorType; message: string } {
  const { name, message } = getErrorMeta(err);

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return {
      type: 'permission_denied',
      message:
        'Camera access was denied. Allow camera permissions in your browser site settings, then retry.',
    };
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return {
      type: 'device_not_found',
      message: 'No camera device was detected. Connect a webcam and retry.',
    };
  }
  if (name === 'OverconstrainedError' || name === 'ConstraintNotSatisfiedError') {
    return {
      type: 'overconstrained',
      message: 'Your camera did not match the requested video constraints.',
    };
  }
  return {
    type: 'unknown',
    message: message || 'An unexpected error occurred while accessing the camera.',
  };
}

function deriveStatus(
  hasPermission: boolean | null,
  isRequesting: boolean,
  errorType: WebcamErrorType | null
): WebcamStatus {
  if (isRequesting) return 'requesting';
  if (hasPermission === true) return 'ready';
  if (errorType === 'permission_denied') return 'permission_denied';
  if (errorType === 'stream_ended') return 'interrupted';
  if (hasPermission === false) return 'unavailable';
  return 'idle';
}

export function useWebcamStream(options: UseWebcamStreamOptions = {}): UseWebcamStreamResult {
  const { constraints = defaultConstraints, autoStart = false } = options;

  const videoElementRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isRequesting, setIsRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<WebcamErrorType | null>(null);
  const [debugInfo, setDebugInfo] = useState<string | null>(null);
  const [needsUserGesture, setNeedsUserGesture] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  const startInFlightRef = useRef(false);
  const mountedRef = useRef(true);
  const autoStartAttemptedRef = useRef(false);

  const clearVideoListeners = useCallback((videoEl: HTMLVideoElement | null) => {
    if (!videoEl) return;
    videoEl.onloadedmetadata = null;
    videoEl.onplaying = null;
    videoEl.onpause = null;
    videoEl.onerror = null;
  }, []);

  // Stop all tracks and reset stream cleanly back to idle state
  const stop = useCallback(() => {
    const stream = streamRef.current;
    if (stream) {
      stream.getTracks().forEach((track) => {
        track.onended = null;
        track.stop();
      });
      streamRef.current = null;
      setDebugInfo('Camera stream stopped.');
    }
    if (videoElementRef.current) {
      clearVideoListeners(videoElementRef.current);
      videoElementRef.current.srcObject = null;
    }
    setNeedsUserGesture(false);
    setHasPermission(null);
    setError(null);
    setErrorType(null);
  }, [clearVideoListeners]);

  const attachStreamToVideo = useCallback(
    (stream: MediaStream) => {
      const videoEl = videoElementRef.current;

      if (!videoEl) {
        setError('Video display element failed to mount. Please retry.');
        setErrorType('element_not_mounted');
        setDebugInfo('Video element missing when trying to attach stream.');
        setHasPermission(false);
        stream.getTracks().forEach((t) => t.stop());
        return false;
      }

      setDebugInfo(`Attaching stream (readyState=${videoEl.readyState}).`);
      videoEl.srcObject = stream;
      streamRef.current = stream;

      const attemptPlay = () => {
        if (videoEl.readyState < 2) {
          setDebugInfo(`Waiting for video metadata (readyState=${videoEl.readyState}).`);
          return;
        }

        const playPromise = videoEl.play();
        if (playPromise) {
          playPromise
            .then(() => {
              if (!mountedRef.current) return;
              setDebugInfo('Video stream active.');
              setNeedsUserGesture(false);
            })
            .catch((e: unknown) => {
              if (!mountedRef.current) return;
              const { name, message } = getErrorMeta(e);
              if (name === 'AbortError') {
                setDebugInfo('Playback interrupted; retry to resume.');
              } else if (name === 'NotAllowedError') {
                setNeedsUserGesture(true);
                setDebugInfo('Playback requires user interaction.');
              } else {
                setDebugInfo(`Play failed: ${name} - ${message}`);
              }
            });
        }
      };

      videoEl.onloadedmetadata = () => {
        setDebugInfo('Video metadata loaded.');
        attemptPlay();
      };
      videoEl.onplaying = () => setDebugInfo('Video playing.');
      videoEl.onpause = () => setDebugInfo('Video paused.');
      videoEl.onerror = () => setDebugInfo('Video element encountered an error.');

      attemptPlay();

      stream.getVideoTracks().forEach((track) => {
        track.onended = () => {
          if (!mountedRef.current) return;
          streamRef.current = null;
          setError('Camera stream ended unexpectedly. Another app may be using the camera.');
          setErrorType('stream_ended');
          setDebugInfo('Video track ended unexpectedly.');
          setHasPermission(false);
        };
      });

      return true;
    },
    []
  );

  // Main start function with three-tier constraint fallback
  const start = useCallback(async () => {
    if (startInFlightRef.current) {
      setDebugInfo('Camera request already in progress.');
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setHasPermission(false);
      setError('Camera API is unavailable in this browser context. Use HTTPS or localhost.');
      setErrorType('unknown');
      setDebugInfo('navigator.mediaDevices.getUserMedia unavailable.');
      return;
    }

    if (!videoElementRef.current) {
      setHasPermission(false);
      setError('Video display element is not ready. Please retry.');
      setErrorType('element_not_mounted');
      setDebugInfo('Cannot start: video element not mounted.');
      return;
    }

    startInFlightRef.current = true;
    setIsRequesting(true);
    setNeedsUserGesture(false);
    setError(null);
    setErrorType(null);

    const requestStream = async (c: MediaStreamConstraints, label: string) => {
      setDebugInfo(`Requesting camera (${label})...`);
      return navigator.mediaDevices.getUserMedia(c);
    };

    try {
      let stream: MediaStream | null = null;

      // Tier 1: Preferred constraints
      try {
        stream = await requestStream(constraints, 'preferred constraints');
      } catch (e: unknown) {
        const { type } = categorizeError(e);

        if (type === 'overconstrained' || type === 'device_not_found') {
          setDebugInfo('Retrying with minimal constraints...');

          // Tier 2: Minimal video-only constraints
          try {
            stream = await requestStream({ video: true, audio: false }, 'minimal constraints');
          } catch (e2: unknown) {
            const { type: type2 } = categorizeError(e2);

            if (type2 === 'device_not_found') {
              // Tier 3: Enumerate devices and request first videoinput device
              setDebugInfo('Enumerating video devices...');
              const devices = await navigator.mediaDevices.enumerateDevices();
              const cameras = devices.filter((d) => d.kind === 'videoinput');

              if (cameras.length === 0) {
                throw e2;
              }

              setDebugInfo(`Found ${cameras.length} camera(s); trying primary device...`);
              stream = await requestStream(
                { video: { deviceId: { exact: cameras[0].deviceId } }, audio: false },
                'specific deviceId'
              );
            } else {
              throw e2;
            }
          }
        } else {
          throw e;
        }
      }

      if (!stream) {
        throw new Error('Failed to acquire camera stream.');
      }

      if (!mountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      setHasPermission(true);
      setDebugInfo('Stream acquired.');
      attachStreamToVideo(stream);
    } catch (err: unknown) {
      if (!mountedRef.current) return;

      const { type, message } = categorizeError(err);
      const { name, message: rawMessage } = getErrorMeta(err);
      setHasPermission(false);
      setError(message);
      setErrorType(type);
      setDebugInfo(`Failed: ${name} - ${rawMessage}`);
    } finally {
      startInFlightRef.current = false;
      if (mountedRef.current) {
        setIsRequesting(false);
      }
    }
  }, [constraints, attachStreamToVideo]);

  const retry = useCallback(async () => {
    setIsRetrying(true);
    setError(null);
    setErrorType(null);
    setDebugInfo('Retrying camera access...');

    stop();
    await new Promise((resolve) => setTimeout(resolve, 100));
    await start();
    if (mountedRef.current) {
      setIsRetrying(false);
    }
  }, [start, stop]);

  const videoCallbackRef = useCallback(
    (node: HTMLVideoElement | null) => {
      const previousNode = videoElementRef.current;
      videoElementRef.current = node;

      if (node && !previousNode) {
        setDebugInfo('Video display mounted.');
        if (autoStart && !autoStartAttemptedRef.current && !startInFlightRef.current) {
          autoStartAttemptedRef.current = true;
          requestAnimationFrame(() => {
            if (mountedRef.current && videoElementRef.current) {
              start();
            }
          });
        }
      } else if (!node && previousNode) {
        clearVideoListeners(previousNode);
        setDebugInfo('Video display unmounted.');
      }
    },
    [autoStart, start, clearVideoListeners]
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      const stream = streamRef.current;
      if (stream) {
        stream.getTracks().forEach((track) => {
          track.onended = null;
          track.stop();
        });
        streamRef.current = null;
      }
      if (videoElementRef.current) {
        clearVideoListeners(videoElementRef.current);
        videoElementRef.current.srcObject = null;
      }
    };
  }, [clearVideoListeners]);

  return {
    videoCallbackRef,
    streamRef,
    hasPermission,
    status: deriveStatus(hasPermission, isRequesting, errorType),
    error,
    errorType,
    debugInfo,
    needsUserGesture,
    isRetrying,
    start,
    retry,
    stop,
  };
}
