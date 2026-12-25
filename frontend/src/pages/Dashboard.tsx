import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Moon, RefreshCw, Sun } from 'lucide-react';
import { WebcamCapture, WebcamStateSnapshot } from '@/components/WebcamCapture';
import { PredictionDisplay } from '@/components/PredictionDisplay';
import { GestureHistory } from '@/components/GestureHistory';
import { AdvancedSettingsPanel, ControlPanel } from '@/components/ControlPanel';
import { SetupInstructions } from '@/components/SetupInstructions';
import { GestureTextField } from '@/components/GestureTextField';
import { WorkspaceGestureReference } from '@/components/signspeak/WorkspaceGestureReference';
import { usePrediction } from '@/hooks/usePrediction';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

const INITIAL_WEBCAM_STATE: WebcamStateSnapshot = {
  status: 'idle',
  hasPermission: null,
  error: null,
  errorType: null,
  debugInfo: null,
  needsUserGesture: false,
  isRetrying: false,
  enable: async () => {},
  retry: async () => {},
  disable: () => {},
};

const Dashboard = () => {
  const { isDark, toggleTheme, tokens } = useSignSpeakTheme();
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureInterval, setCaptureInterval] = useState(500);
  const [backendUrl, setBackendUrl] = useState(
    import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [webcam, setWebcam] = useState<WebcamStateSnapshot>(INITIAL_WEBCAM_STATE);
  const [announcement, setAnnouncement] = useState('');
  const prevBackendStatusRef = useRef<string | null>(null);
  const prevWebcamStatusRef = useRef<string | null>(null);

  const {
    currentPrediction,
    status: backendStatus,
    isConnected,
    isChecking,
    isLoading,
    history,
    error: predictionError,
    normalizedUrl,
    predict,
    checkHealth,
    cancelPendingPredictions,
    clearHistory,
  } = usePrediction(backendUrl);

  // Scope legacy body gradient/grain suppression to /app cleanly without touching /
  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-signspeak-surface', 'app');
    return () => {
      if (document.documentElement.getAttribute('data-signspeak-surface') === 'app') {
        document.documentElement.removeAttribute('data-signspeak-surface');
      }
    };
  }, []);

  // Poll backend health cleanly while mounted or when URL changes
  useEffect(() => {
    void checkHealth();
    const interval = window.setInterval(() => {
      void checkHealth({ silent: true });
    }, 5000);
    return () => window.clearInterval(interval);
  }, [checkHealth]);

  // Stop capturing immediately if backend disconnects or camera leaves ready state
  useEffect(() => {
    if (isCapturing && (backendStatus !== 'connected' || webcam.status !== 'ready' || webcam.needsUserGesture)) {
      setIsCapturing(false);
      cancelPendingPredictions();
      if (backendStatus !== 'connected') {
        setAnnouncement('Recognition paused because the backend disconnected.');
      } else {
        setAnnouncement('Recognition paused because the camera is not active.');
      }
    }
  }, [isCapturing, backendStatus, webcam.status, webcam.needsUserGesture, cancelPendingPredictions]);

  // Announce meaningful state transitions only (never rapid frame predictions)
  useEffect(() => {
    if (prevBackendStatusRef.current !== null && prevBackendStatusRef.current !== backendStatus) {
      if (backendStatus === 'connected') {
        setAnnouncement('Inference backend connected.');
      } else if (backendStatus === 'disconnected') {
        setAnnouncement('Inference backend disconnected.');
      }
    }
    prevBackendStatusRef.current = backendStatus;
  }, [backendStatus]);

  useEffect(() => {
    if (prevWebcamStatusRef.current !== null && prevWebcamStatusRef.current !== webcam.status) {
      if (webcam.status === 'ready') {
        setAnnouncement('Camera ready.');
      } else if (webcam.status === 'permission_denied') {
        setAnnouncement('Camera permission denied.');
      } else if (webcam.status === 'interrupted') {
        setAnnouncement('Camera stream interrupted.');
      } else if (webcam.status === 'idle') {
        setAnnouncement('Camera disabled.');
      }
    }
    prevWebcamStatusRef.current = webcam.status;
  }, [webcam.status]);

  const handleCapture = useCallback(
    (imageData: string) => {
      void predict(imageData);
    },
    [predict]
  );

  const handleToggleCapture = useCallback(() => {
    setIsCapturing((prev) => {
      if (prev) {
        cancelPendingPredictions();
        setAnnouncement('Recognition stopped.');
        return false;
      }
      if (backendStatus !== 'connected' || webcam.status !== 'ready' || webcam.needsUserGesture) {
        return false;
      }
      setAnnouncement('Recognition started.');
      return true;
    });
  }, [backendStatus, webcam.status, webcam.needsUserGesture, cancelPendingPredictions]);

  const handleOpenSettings = useCallback(() => {
    setSettingsOpen(true);
    window.requestAnimationFrame(() => {
      const input = document.getElementById('backend-url-input');
      input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input?.focus();
    });
  }, []);

  const handleEnableOrRetryCamera = useCallback(() => {
    if (webcam.status === 'idle') {
      void webcam.enable();
    } else {
      void webcam.retry();
    }
  }, [webcam]);

  const connectionDotClass = isConnected
    ? isDark
      ? 'bg-[#34D399]'
      : 'bg-[#047857]'
    : isChecking
    ? tokens.accentBg
    : isDark
    ? 'bg-[#F87171]'
    : 'bg-[#B91C1C]';

  const connectionText = isConnected
    ? 'Backend Connected'
    : isChecking
    ? 'Checking Backend…'
    : 'Backend Disconnected';

  return (
    <div
      className={`ss-root ss-font-sans min-h-screen flex flex-col ${tokens.canvas} ${tokens.selection}`}
    >
      <a
        href="#workspace-main"
        className={`sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium ${tokens.accentBg} ${tokens.focusRing}`}
      >
        Skip to workspace
      </a>

      {/* Compact Application Header */}
      <header
        className={`sticky top-0 z-40 border-b ${tokens.border} ${tokens.navBg} backdrop-blur-md`}
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              aria-label="Back to SignSpeak landing page"
              className={`min-h-[36px] inline-flex items-center gap-2 ss-font-display font-semibold tracking-tight text-base shrink-0 ${tokens.focusRing}`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect x="1" y="1" width="18" height="18" stroke={tokens.accentHex} strokeWidth="1.5" />
                <line x1="10" y1="15" x2="6" y2="9" stroke="currentColor" strokeWidth="1.4" />
                <line x1="10" y1="15" x2="10" y2="5" stroke="currentColor" strokeWidth="1.4" />
                <line x1="10" y1="15" x2="14" y2="7" stroke="currentColor" strokeWidth="1.4" />
                <circle cx="10" cy="15" r="1.6" fill={tokens.accentHex} />
                <circle cx="6" cy="9" r="1.3" fill={tokens.accentHex} />
                <circle cx="10" cy="5" r="1.3" fill={tokens.accentHex} />
                <circle cx="14" cy="7" r="1.3" fill={tokens.accentHex} />
              </svg>
              <span>SignSpeak</span>
            </Link>

            <span className={`hidden sm:inline ${tokens.textDim}`} aria-hidden="true">
              /
            </span>
            <h1 className="hidden sm:block text-sm font-medium truncate">
              Recognition Workspace
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              className={`hidden md:inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 text-xs font-medium ${tokens.textMuted} ${tokens.hoverTextPrimary} transition-colors ${tokens.focusRing}`}
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Overview</span>
            </Link>

            <div
              className={`hidden sm:flex items-center gap-2 min-h-[36px] px-2.5 border ${tokens.borderStrong} ${tokens.surface} text-xs font-medium`}
            >
              <span className={`w-2 h-2 shrink-0 ${connectionDotClass}`} aria-hidden="true" />
              <span className="whitespace-nowrap">{connectionText}</span>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className={`min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] inline-flex items-center justify-center border ${tokens.borderStrong} ${tokens.surface} ${tokens.hoverAccentBorder} transition-colors ${tokens.focusRing}`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main
        id="workspace-main"
        className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 space-y-4"
      >
        {/* Mobile-only compact H1 + Home link */}
        <div className="sm:hidden flex items-center justify-between gap-2">
          <h1 className="text-base font-semibold">Recognition Workspace</h1>
          <Link
            to="/"
            className={`min-h-[36px] inline-flex items-center gap-1 text-xs font-medium ${tokens.textMuted} ${tokens.hoverTextPrimary} ${tokens.focusRing}`}
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Overview</span>
          </Link>
        </div>

        {/* Step 1: Compact Connection & Readiness Status Strip */}
        <div
          aria-live="polite"
          className={`border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs ${
            isConnected
              ? `${tokens.border} ${tokens.surface}`
              : isChecking
              ? `${tokens.borderStrong} ${tokens.surface}`
              : isDark
              ? 'border-[#F87171]/50 bg-[#F87171]/10'
              : 'border-[#DC2626]/40 bg-[#FEF2F2]'
          }`}
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
            <span className="inline-flex items-center gap-2 font-semibold">
              <span className={`w-2 h-2 shrink-0 ${connectionDotClass}`} aria-hidden="true" />
              <span>{connectionText}</span>
            </span>
            <span className={`ss-font-mono truncate max-w-[260px] sm:max-w-none ${tokens.textMuted}`}>
              {normalizedUrl || 'No URL configured'}
            </span>
            {!isConnected && !isChecking && (
              <span className={tokens.textMuted}>
                Live prediction requires a reachable FastAPI server.
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!isConnected && (
              <>
                <button
                  type="button"
                  onClick={() => void checkHealth()}
                  disabled={isChecking}
                  className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 border font-medium transition-colors disabled:opacity-60 ${tokens.borderStrong} ${tokens.surface} ${tokens.hoverAccentBorder} ${tokens.focusRing}`}
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      isChecking ? 'animate-spin motion-reduce:animate-none' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span>{isChecking ? 'Checking…' : 'Retry'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenSettings}
                  className={`min-h-[36px] px-2.5 py-1.5 font-medium underline underline-offset-4 ${tokens.accentText} ${tokens.focusRing}`}
                >
                  Configure URL
                </button>
              </>
            )}
            {isConnected && (
              <span className={tokens.textDim}>
                Camera:{' '}
                <strong className={tokens.textPrimary}>
                  {webcam.status === 'ready'
                    ? 'Ready'
                    : webcam.status === 'requesting'
                    ? 'Requesting'
                    : webcam.status === 'idle'
                    ? 'Off'
                    : 'Needs attention'}
                </strong>
              </span>
            )}
          </div>
        </div>

        {/* Workspace Grid: strict mobile task ordering + dominant desktop 8/4 split */}
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-5 lg:items-start">
          {/* Left Dominant Column (lg:col-span-8) */}
          <div className="contents lg:flex lg:flex-col lg:gap-5 lg:col-span-8 lg:min-w-0">
            <div className="order-1 lg:order-none">
              <WebcamCapture
                onCapture={handleCapture}
                isCapturing={isCapturing}
                canSendFrames={isConnected}
                captureInterval={captureInterval}
                onStateChange={setWebcam}
              />
            </div>

            <div className="order-4 lg:order-none">
              <GestureTextField
                currentGesture={currentPrediction?.gesture || null}
                isCapturing={isCapturing}
              />
            </div>

            <div className="order-5 lg:order-none">
              <WorkspaceGestureReference />
            </div>

            <div className="order-8 lg:order-none">
              <SetupInstructions debugInfo={webcam.debugInfo} backendUrl={normalizedUrl} />
            </div>
          </div>

          {/* Right Secondary Column (lg:col-span-4) */}
          <div className="contents lg:flex lg:flex-col lg:gap-5 lg:col-span-4 lg:min-w-0">
            <div className="order-2 lg:order-none">
              <ControlPanel
                isCapturing={isCapturing}
                onToggleCapture={handleToggleCapture}
                webcamStatus={webcam.status}
                backendStatus={backendStatus}
                needsUserGesture={webcam.needsUserGesture}
                onEnableCamera={handleEnableOrRetryCamera}
                onRetryBackend={() => void checkHealth()}
              />
            </div>

            <div className="order-3 lg:order-none">
              <PredictionDisplay
                gesture={currentPrediction?.gesture || null}
                confidence={currentPrediction?.confidence ?? null}
                backendStatus={backendStatus}
                isCapturing={isCapturing}
                isLoading={isLoading}
                error={predictionError}
              />
            </div>

            <div className="order-6 lg:order-none">
              <GestureHistory history={history} />
            </div>

            <div className="order-7 lg:order-none">
              <AdvancedSettingsPanel
                captureInterval={captureInterval}
                onIntervalChange={setCaptureInterval}
                backendUrl={backendUrl}
                onBackendUrlChange={setBackendUrl}
                onRetryBackend={() => void checkHealth()}
                onClearHistory={clearHistory}
                historyCount={history.length}
                isCheckingBackend={isChecking}
                isOpen={settingsOpen}
                onToggleOpen={() => setSettingsOpen((v) => !v)}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Polite transition-only screen reader announcer */}
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {/* Compact Workspace Footer */}
      <footer className={`border-t ${tokens.border} ${tokens.surface} mt-6`}>
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
          <p className={tokens.textDim}>
            SignSpeak · MediaPipe + Random Forest · 28 trained model classes · 35 geometric features
          </p>
          <Link
            to="/"
            className={`min-h-[32px] inline-flex items-center font-medium ${tokens.accentText} hover:underline underline-offset-4 ${tokens.focusRing}`}
          >
            Back to Landing Page
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
