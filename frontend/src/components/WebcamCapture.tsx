import { useRef, useEffect, useCallback } from 'react';
import {
  Camera,
  CameraOff,
  MonitorX,
  RefreshCw,
  ShieldAlert,
  Video,
  VideoOff,
  Webcam,
} from 'lucide-react';
import { useWebcamStream, WebcamErrorType, WebcamStatus } from '@/hooks/useWebcamStream';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

export interface WebcamStateSnapshot {
  status: WebcamStatus;
  hasPermission: boolean | null;
  error: string | null;
  errorType: WebcamErrorType | null;
  debugInfo: string | null;
  needsUserGesture: boolean;
  isRetrying: boolean;
  enable: () => Promise<void>;
  retry: () => Promise<void>;
  disable: () => void;
}

interface WebcamCaptureProps {
  onCapture: (imageData: string) => void;
  isCapturing: boolean;
  canSendFrames: boolean;
  captureInterval?: number;
  onStateChange?: (snapshot: WebcamStateSnapshot) => void;
}

function getErrorMeta(errorType: WebcamErrorType | null, errorMessage: string | null) {
  switch (errorType) {
    case 'permission_denied':
      return {
        Icon: ShieldAlert,
        title: 'Camera Access Denied',
        message:
          errorMessage ||
          'Camera permission was denied. Allow camera access in your browser site settings, then retry.',
        hint: 'Use the camera/site-permissions icon in your browser address bar.',
      };
    case 'device_not_found':
      return {
        Icon: Webcam,
        title: 'No Camera Found',
        message: errorMessage || 'No camera device was detected on this system.',
        hint: 'Connect a webcam and select Retry Camera.',
      };
    case 'element_not_mounted':
      return {
        Icon: MonitorX,
        title: 'Display Initialization Error',
        message: errorMessage || 'The video preview element failed to initialize.',
        hint: 'Select Retry Camera or reload this page.',
      };
    case 'stream_ended':
      return {
        Icon: CameraOff,
        title: 'Camera Stream Interrupted',
        message: errorMessage || 'The camera stream ended unexpectedly.',
        hint: 'Close other apps using the camera, then select Retry Camera.',
      };
    default:
      return {
        Icon: CameraOff,
        title: 'Camera Unavailable',
        message: errorMessage || 'Unable to access the camera.',
        hint: 'Verify camera availability and HTTPS/localhost context, then retry.',
      };
  }
}

export const WebcamCapture = ({
  onCapture,
  isCapturing,
  canSendFrames,
  captureInterval = 500,
  onStateChange,
}: WebcamCaptureProps) => {
  const { isDark, tokens } = useSignSpeakTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoElementRef = useRef<HTMLVideoElement | null>(null);

  const {
    videoCallbackRef,
    hasPermission,
    status,
    error,
    errorType,
    debugInfo,
    needsUserGesture,
    isRetrying,
    start,
    retry,
    stop,
  } = useWebcamStream({
    autoStart: false,
  });

  useEffect(() => {
    onStateChange?.({
      status,
      hasPermission,
      error,
      errorType,
      debugInfo,
      needsUserGesture,
      isRetrying,
      enable: start,
      retry,
      disable: stop,
    });
  }, [
    onStateChange,
    status,
    hasPermission,
    error,
    errorType,
    debugInfo,
    needsUserGesture,
    isRetrying,
    start,
    retry,
    stop,
  ]);

  const combinedVideoRef = useCallback(
    (node: HTMLVideoElement | null) => {
      videoElementRef.current = node;
      videoCallbackRef(node);
    },
    [videoCallbackRef]
  );

  const captureFrame = useCallback(() => {
    const video = videoElementRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx || video.readyState < 4 || video.videoWidth === 0 || video.videoHeight === 0) {
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Mirror horizontally to match the preview orientation
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    const imageData = canvas.toDataURL('image/jpeg', 0.8);
    const base64Data = imageData.split(',')[1];
    if (base64Data) {
      onCapture(base64Data);
    }
  }, [onCapture]);

  useEffect(() => {
    if (!isCapturing || !canSendFrames || status !== 'ready' || needsUserGesture) return;

    const intervalId = window.setInterval(captureFrame, captureInterval);
    return () => window.clearInterval(intervalId);
  }, [isCapturing, canSendFrames, status, needsUserGesture, captureFrame, captureInterval]);

  const errorMeta = getErrorMeta(errorType, error);
  const showVideo = status === 'ready';
  const showIdle = status === 'idle';
  const showRequesting = status === 'requesting';
  const showError =
    status === 'permission_denied' || status === 'unavailable' || status === 'interrupted';

  const badgeLabel =
    status === 'ready' && isCapturing && !needsUserGesture
      ? 'Recognition Active'
      : status === 'ready'
      ? 'Camera Ready'
      : status === 'requesting'
      ? 'Requesting Permission'
      : status === 'permission_denied'
      ? 'Permission Denied'
      : status === 'interrupted'
      ? 'Stream Interrupted'
      : status === 'unavailable'
      ? 'Camera Unavailable'
      : 'Camera Off';

  const badgeColor =
    status === 'ready' && isCapturing
      ? tokens.accentText
      : status === 'ready'
      ? isDark
        ? 'text-[#34D399]'
        : 'text-[#047857]'
      : showError
      ? isDark
        ? 'text-[#F87171]'
        : 'text-[#B91C1C]'
      : tokens.textDim;

  const dotColor =
    status === 'ready' && isCapturing
      ? tokens.accentBg
      : status === 'ready'
      ? isDark
        ? 'bg-[#34D399]'
        : 'bg-[#047857]'
      : showError
      ? isDark
        ? 'bg-[#F87171]'
        : 'bg-[#B91C1C]'
      : tokens.borderBg;

  return (
    <section
      aria-labelledby="camera-viewport-heading"
      className={`border ${tokens.borderStrong} ${tokens.surface}`}
    >
      {/* Viewport Header Bar */}
      <div
        className={`px-4 py-2.5 border-b ${tokens.border} flex flex-wrap items-center justify-between gap-2`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Video className={`w-4 h-4 shrink-0 ${tokens.accentText}`} aria-hidden="true" />
          <h2 id="camera-viewport-heading" className="text-sm font-semibold">
            Camera Viewport
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium">
          <span className={`w-2 h-2 shrink-0 ${dotColor}`} aria-hidden="true" />
          <span className={badgeColor}>{badgeLabel}</span>
        </div>
      </div>

      {/* 16:9 Video Stage (expands cleanly on narrow mobile for non-video states) */}
      <div
        className={`relative w-full overflow-hidden ${tokens.raised} ${
          showVideo ? 'aspect-video' : 'min-h-[296px] flex flex-col justify-center sm:min-h-0 sm:aspect-video'
        }`}
      >
        <video
          ref={combinedVideoRef}
          autoPlay
          playsInline
          muted
          aria-label="Mirrored live webcam feed"
          className={`w-full h-full object-cover ${showVideo ? 'block' : 'hidden'}`}
          style={{ transform: 'scaleX(-1)' }}
        />
        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

        {/* State 1: Camera Not Enabled (explicit opt-in) */}
        {showIdle && (
          <div className="relative sm:absolute sm:inset-0 flex flex-col items-center justify-center px-5 py-8 text-center">
            <div
              className={`w-12 h-12 mb-4 border ${tokens.borderStrong} ${tokens.surface} flex items-center justify-center`}
            >
              <Camera className={`w-6 h-6 ${tokens.accentText}`} aria-hidden="true" />
            </div>
            <p className="ss-font-display text-lg font-semibold">Camera not enabled</p>
            <p className={`text-sm mt-1.5 max-w-md ${tokens.textMuted}`}>
              Enable your webcam for a local browser preview. Video frames are transmitted to the
              configured inference backend only while recognition is active.
            </p>
            <button
              type="button"
              onClick={start}
              className={`mt-5 min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold transition-colors ${tokens.btnPrimary} ${tokens.focusRing}`}
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>Enable Camera</span>
            </button>
          </div>
        )}

        {/* State 2: Requesting Permission */}
        {showRequesting && (
          <div
            role="status"
            aria-live="polite"
            className="relative sm:absolute sm:inset-0 flex flex-col items-center justify-center px-5 py-8 text-center"
          >
            <div
              className={`w-10 h-10 mb-4 border-2 ${tokens.borderStrong} border-t-current ${tokens.accentText} animate-spin motion-reduce:animate-none`}
              aria-hidden="true"
            />
            <p className="ss-font-display text-lg font-semibold">Requesting camera permission…</p>
            <p className={`text-sm mt-1.5 max-w-sm ${tokens.textMuted}`}>
              Approve the browser camera prompt to activate the preview.
            </p>
          </div>
        )}

        {/* States 4, 5, 7: Permission Denied / Unavailable / Interrupted */}
        {showError && (
          <div
            role="alert"
            className="relative sm:absolute sm:inset-0 flex flex-col items-center justify-center px-5 py-8 text-center"
          >
            <div
              className={`w-12 h-12 mb-4 border ${
                isDark ? 'border-[#F87171]/50 bg-[#F87171]/10' : 'border-[#DC2626]/40 bg-[#FEF2F2]'
              } flex items-center justify-center`}
            >
              <errorMeta.Icon
                className={`w-6 h-6 ${isDark ? 'text-[#F87171]' : 'text-[#B91C1C]'}`}
                aria-hidden="true"
              />
            </div>
            <p className="ss-font-display text-lg font-semibold">{errorMeta.title}</p>
            <p className={`text-sm mt-1.5 max-w-md ${tokens.textMuted}`}>{errorMeta.message}</p>
            <p className={`text-xs mt-1 max-w-md ${tokens.textDim}`}>{errorMeta.hint}</p>
            <button
              type="button"
              onClick={retry}
              disabled={isRetrying}
              className={`mt-5 min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${tokens.btnSecondary} ${tokens.focusRing}`}
            >
              <RefreshCw
                className={`w-4 h-4 ${isRetrying ? 'animate-spin motion-reduce:animate-none' : ''}`}
                aria-hidden="true"
              />
              <span>{isRetrying ? 'Retrying…' : 'Retry Camera'}</span>
            </button>
          </div>
        )}

        {/* Autoplay / User-Gesture Fallback */}
        {showVideo && needsUserGesture && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0A0B0D]/80 text-[#F4F5F7]">
            <Camera className="w-10 h-10 mb-3 text-[#00E5FF]" aria-hidden="true" />
            <p className="text-sm mb-4">Browser playback requires a click to resume the preview.</p>
            <button
              type="button"
              onClick={start}
              className={`min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#F4F5F7] text-[#0A0B0D] hover:bg-[#00E5FF] transition-colors ${tokens.focusRing}`}
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>Resume Preview</span>
            </button>
          </div>
        )}

        {/* Clean Live Indicator Chip (no debug clutter on video) */}
        {showVideo && isCapturing && !needsUserGesture && (
          <div
            className="absolute top-3 left-3 px-2.5 py-1 border border-[#00E5FF] bg-[#0A0B0D]/85 text-[#F4F5F7] flex items-center gap-2 text-xs font-medium"
            aria-hidden="true"
          >
            <span className="w-2 h-2 bg-[#00E5FF] animate-pulse motion-reduce:animate-none" />
            <span>Live</span>
          </div>
        )}
      </div>

      {/* Viewport Control Bar */}
      <div
        className={`px-4 py-2.5 border-t ${tokens.border} flex flex-wrap items-center justify-between gap-2 text-xs`}
      >
        <span className={tokens.textDim}>
          {showVideo && isCapturing
            ? `Sending mirrored frames every ${captureInterval} ms to inference backend`
            : showVideo
            ? 'Local mirrored preview only · Recognition paused'
            : 'Local preview only · No frames transmitted'}
        </span>

        <div className="flex items-center gap-2">
          {showVideo && (
            <button
              type="button"
              onClick={stop}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 border font-medium transition-colors ${tokens.borderStrong} ${tokens.textMuted} ${tokens.hoverTextPrimary} ${tokens.hoverAccentBorder} ${tokens.focusRing}`}
            >
              <VideoOff className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Disable Camera</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
