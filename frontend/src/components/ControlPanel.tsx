import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RefreshCw,
  Settings2,
  Trash2,
} from 'lucide-react';
import { BackendStatus } from '@/hooks/usePrediction';
import { WebcamStatus } from '@/hooks/useWebcamStream';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

interface ControlPanelProps {
  isCapturing: boolean;
  onToggleCapture: () => void;
  webcamStatus: WebcamStatus;
  backendStatus: BackendStatus;
  needsUserGesture: boolean;
  onEnableCamera: () => void;
  onRetryBackend: () => void;
}

export const ControlPanel = ({
  isCapturing,
  onToggleCapture,
  webcamStatus,
  backendStatus,
  needsUserGesture,
  onEnableCamera,
  onRetryBackend,
}: ControlPanelProps) => {
  const { isDark, tokens } = useSignSpeakTheme();

  const cameraReady = webcamStatus === 'ready' && !needsUserGesture;
  const backendReady = backendStatus === 'connected';
  const canStart = cameraReady && backendReady;

  let blockedReason: string | null = null;
  let recoveryAction: { label: string; onClick: () => void } | null = null;

  if (!isCapturing && !canStart) {
    if (!cameraReady && !backendReady) {
      blockedReason =
        'Enable your camera in the viewport and connect the inference backend via the status strip above to start.';
      // Keep error-recovery button only when the camera has previously failed (not while the viewport's primary Enable Camera CTA is already shown).
      if (webcamStatus !== 'idle' && webcamStatus !== 'requesting') {
        recoveryAction = {
          label: 'Retry Camera',
          onClick: onEnableCamera,
        };
      }
    } else if (!cameraReady) {
      blockedReason =
        webcamStatus === 'requesting'
          ? 'Waiting for browser camera permission.'
          : 'Enable your camera in the viewport before starting recognition.';
      if (webcamStatus !== 'idle' && webcamStatus !== 'requesting') {
        recoveryAction = {
          label: 'Retry Camera',
          onClick: onEnableCamera,
        };
      }
    } else if (backendStatus === 'checking') {
      blockedReason = 'Checking connection to the inference service…';
    } else {
      blockedReason = 'Inference backend is disconnected. Retry or update the backend URL.';
      recoveryAction = {
        label: 'Retry Connection',
        onClick: onRetryBackend,
      };
    }
  }

  return (
    <section
      aria-labelledby="recognition-controls-heading"
      className={`border ${tokens.borderStrong} ${tokens.surface} p-4 space-y-3`}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="recognition-controls-heading" className="text-sm font-semibold">
          Recognition Controls
        </h2>
        <span className={`text-xs ${tokens.textDim}`}>
          {isCapturing ? 'Sending frames' : canStart ? 'Ready' : 'Blocked'}
        </span>
      </div>

      <button
        type="button"
        onClick={onToggleCapture}
        disabled={!isCapturing && !canStart}
        aria-pressed={isCapturing}
        className={`w-full min-h-[48px] px-4 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${tokens.focusRing} ${
          isCapturing
            ? isDark
              ? 'bg-[#EF4444] text-[#0A0B0D] hover:bg-[#F87171]'
              : 'bg-[#B91C1C] text-[#FFFFFF] hover:bg-[#991B1B]'
            : tokens.btnPrimary
        }`}
      >
        {isCapturing ? (
          <>
            <Pause className="w-4 h-4" aria-hidden="true" />
            <span>Stop Recognition</span>
          </>
        ) : (
          <>
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>Start Recognition</span>
          </>
        )}
      </button>

      {blockedReason && (
        <div
          className={`p-3 border text-xs space-y-2 ${tokens.border} ${tokens.raised} ${tokens.textMuted}`}
        >
          <p>{blockedReason}</p>
          {recoveryAction && (
            <button
              type="button"
              onClick={recoveryAction.onClick}
              className={`min-h-[36px] px-3 py-1.5 border font-medium transition-colors ${tokens.borderStrong} ${tokens.textPrimary} ${tokens.hoverAccentBorder} ${tokens.focusRing}`}
            >
              {recoveryAction.label}
            </button>
          )}
        </div>
      )}
    </section>
  );
};

interface AdvancedSettingsProps {
  captureInterval: number;
  onIntervalChange: (value: number) => void;
  backendUrl: string;
  onBackendUrlChange: (url: string) => void;
  onRetryBackend: () => void;
  onClearHistory: () => void;
  historyCount: number;
  isCheckingBackend: boolean;
  isOpen?: boolean;
  onToggleOpen?: () => void;
}

export const AdvancedSettingsPanel = ({
  captureInterval,
  onIntervalChange,
  backendUrl,
  onBackendUrlChange,
  onRetryBackend,
  onClearHistory,
  historyCount,
  isCheckingBackend,
  isOpen: controlledOpen,
  onToggleOpen,
}: AdvancedSettingsProps) => {
  const { isDark, tokens } = useSignSpeakTheme();
  const [internalOpen, setInternalOpen] = useState(false);

  const isOpen = controlledOpen ?? internalOpen;
  const toggleOpen = onToggleOpen ?? (() => setInternalOpen((v) => !v));

  return (
    <section
      aria-labelledby="advanced-settings-heading"
      className={`border ${tokens.borderStrong} ${tokens.surface}`}
    >
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={isOpen}
        aria-controls="advanced-settings-panel"
        className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors ${tokens.hoverTextPrimary} ${tokens.focusRingInset}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Settings2 className={`w-4 h-4 shrink-0 ${tokens.accentText}`} aria-hidden="true" />
          <h2 id="advanced-settings-heading" className="text-sm font-semibold">
            Advanced Settings
          </h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`ss-font-mono ss-tabular text-xs ${tokens.textDim}`}>
            {captureInterval} ms
          </span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </div>
      </button>

      {isOpen && (
        <div
          id="advanced-settings-panel"
          className={`p-4 border-t ${tokens.border} space-y-5 text-sm`}
        >
          {/* Capture Interval */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="capture-interval-range" className="text-xs font-semibold">
                Capture Interval
              </label>
              <span className={`ss-font-mono ss-tabular text-xs ${tokens.accentText}`}>
                {captureInterval} ms
              </span>
            </div>
            <input
              id="capture-interval-range"
              type="range"
              min={200}
              max={2000}
              step={100}
              value={captureInterval}
              onChange={(e) => onIntervalChange(Number(e.target.value))}
              aria-valuetext={`${captureInterval} milliseconds`}
              className={`w-full h-2 cursor-pointer accent-[#00E5FF] ${
                !isDark ? 'accent-[#007A87]' : ''
              } ${tokens.focusRing}`}
            />
            <div className={`flex justify-between ss-font-mono ss-tabular text-[11px] ${tokens.textDim}`}>
              <span>200 ms (faster)</span>
              <span>2000 ms (lighter)</span>
            </div>
          </div>

          {/* Backend URL */}
          <div className="space-y-2">
            <label htmlFor="backend-url-input" className="block text-xs font-semibold">
              Backend URL
            </label>
            <input
              id="backend-url-input"
              type="url"
              value={backendUrl}
              onChange={(e) => onBackendUrlChange(e.target.value)}
              placeholder="http://localhost:8000"
              className={`w-full min-h-[40px] px-3 py-2 border ${tokens.borderStrong} ${tokens.raised} ss-font-mono text-xs ${tokens.textPrimary} ${tokens.focusRing}`}
            />
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className={`text-[11px] ${tokens.textDim}`}>
                Uses <code className="ss-font-mono">GET /health</code> &amp;{' '}
                <code className="ss-font-mono">POST /predict</code>
              </span>
              <button
                type="button"
                onClick={onRetryBackend}
                disabled={isCheckingBackend}
                className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 border text-xs font-medium transition-colors disabled:opacity-60 ${tokens.borderStrong} ${tokens.hoverAccentBorder} ${tokens.focusRing}`}
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    isCheckingBackend ? 'animate-spin motion-reduce:animate-none' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>{isCheckingBackend ? 'Checking…' : 'Check Health'}</span>
              </button>
            </div>
          </div>

          {/* Session History Reset */}
          <div className={`pt-3 border-t ${tokens.border}`}>
            <button
              type="button"
              onClick={onClearHistory}
              disabled={historyCount === 0}
              className={`w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-3 py-2 border text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${tokens.borderStrong} ${tokens.textMuted} ${tokens.hoverTextPrimary} ${tokens.hoverAccentBorder} ${tokens.focusRing}`}
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Session History ({historyCount})</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
