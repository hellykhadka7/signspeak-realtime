import type { RefObject } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

export interface UseWebcamStreamOptions {
  constraints?: MediaStreamConstraints;
  autoStart?: boolean;
}

export interface UseWebcamStreamResult {
  videoRef: RefObject<HTMLVideoElement>;
  streamRef: RefObject<MediaStream | null>;
  hasPermission: boolean | null;
  error: string | null;
  debugInfo: string | null;
  needsUserGesture: boolean;
  start: () => Promise<void>;
  stop: () => void;
}

const defaultConstraints: MediaStreamConstraints = {
  video: {
    width: { ideal: 640 },
    height: { ideal: 480 },
    facingMode: { ideal: "user" },
  },
  audio: false,
};

export function useWebcamStream(options: UseWebcamStreamOptions = {}): UseWebcamStreamResult {
  const { constraints = defaultConstraints, autoStart = true } = options;

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<string | null>(null);
  const [needsUserGesture, setNeedsUserGesture] = useState(false);
  const startInFlightRef = useRef(false);
  const mountedRef = useRef(true);

  const stop = useCallback(() => {
    const stream = streamRef.current;
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const start = useCallback(async () => {
    if (startInFlightRef.current) return;
    startInFlightRef.current = true;
    setNeedsUserGesture(false);

    const requestStream = async (c: MediaStreamConstraints) => {
      setDebugInfo(
        `Requesting getUserMedia... (${typeof c.video === "object" ? "constraints" : "video:true"})`
      );
      return navigator.mediaDevices.getUserMedia(c);
    };

    try {
      let stream: MediaStream | null = null;

      // 1) Try provided constraints first.
      try {
        stream = await requestStream(constraints);
      } catch (e: any) {
        const name = String(e?.name || "");
        const isRetryable = name === "NotFoundError" || name === "OverconstrainedError";
        if (!isRetryable) throw e;

        // 2) Retry with the loosest possible constraints.
        setDebugInfo(`getUserMedia failed: ${name}. Retrying with video:true...`);
        try {
          stream = await requestStream({ video: true, audio: false });
        } catch (e2: any) {
          const name2 = String(e2?.name || "");

          // 3) As a final attempt, pick the first available videoinput explicitly.
          setDebugInfo(`Retry failed: ${name2}. Enumerating devices...`);
          const devices = await navigator.mediaDevices.enumerateDevices();
          const cams = devices.filter((d) => d.kind === "videoinput");
          if (!cams.length) throw e2;

          setDebugInfo(`Found ${cams.length} camera(s). Trying first device...`);
          stream = await requestStream({
            video: { deviceId: { exact: cams[0].deviceId } },
            audio: false,
          });
        }
      }

      if (!stream) throw new Error("Unable to acquire camera stream");

      if (!mountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      setHasPermission(true);
      setError(null);
      setDebugInfo("Stream acquired. Attaching to video...");

      const videoEl = videoRef.current;
      if (!videoEl) {
        setDebugInfo("Video element missing (unexpected). ");
        return;
      }

      // Attach stream and try to play after metadata is ready.
      videoEl.srcObject = stream;

      const attemptPlay = () => {
        const p = videoEl.play();
        if (!p) return;
        p.then(() => {
          setDebugInfo("Video playing.");
        }).catch((e) => {
          // Some browsers require a user gesture to start playback even if getUserMedia succeeded.
          setNeedsUserGesture(true);
          setDebugInfo(`Video attached but play() blocked: ${String(e?.name || e)}`);
        });
      };

      // Ensure we retry when metadata is ready.
      videoEl.onloadedmetadata = () => {
        setDebugInfo("Video metadata loaded.");
        attemptPlay();
      };
      videoEl.onplaying = () => setDebugInfo("Video playing.");
      videoEl.onpause = () => setDebugInfo("Video paused.");
      videoEl.onerror = () => setDebugInfo("Video element error.");

      attemptPlay();

      // Watch for tracks ending.
      stream.getVideoTracks().forEach((track) => {
        track.onended = () => {
          if (!mountedRef.current) return;
          setError("Camera stream ended (another app/tab may be using the camera).");
          setDebugInfo("Track ended.");
          setHasPermission(false);
        };
      });
    } catch (err) {
      if (!mountedRef.current) return;
      setHasPermission(false);
      setError(
        err instanceof Error
          ? err.message
          : "Camera access denied. Please allow camera permissions and refresh."
      );
      setDebugInfo(`getUserMedia failed: ${String((err as any)?.name || err)}`);
    } finally {
      startInFlightRef.current = false;
    }
  }, [constraints]);

  useEffect(() => {
    mountedRef.current = true;
    if (autoStart) start();

    return () => {
      mountedRef.current = false;
      stop();
    };
  }, [autoStart, start, stop]);

  return {
    videoRef,
    streamRef,
    hasPermission,
    error,
    debugInfo,
    needsUserGesture,
    start,
    stop,
  };
}
