import { AlertTriangle, Hand } from 'lucide-react';
import { BackendStatus } from '@/hooks/usePrediction';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

interface PredictionDisplayProps {
  gesture: string | null;
  confidence: number | null;
  backendStatus: BackendStatus;
  isCapturing: boolean;
  isLoading: boolean;
  error: string | null;
}

export const PredictionDisplay = ({
  gesture,
  confidence,
  backendStatus,
  isCapturing,
  isLoading,
  error,
}: PredictionDisplayProps) => {
  const { isDark, tokens } = useSignSpeakTheme();

  const hasValidGesture = Boolean(gesture && gesture !== 'None');
  const hasConfidence = hasValidGesture && typeof confidence === 'number';
  const confidencePercent = hasConfidence ? Math.round(confidence * 100) : null;
  const isLowConfidence = confidencePercent !== null && confidencePercent < 70;

  const stateTag = error
    ? 'Error'
    : isCapturing && isLoading
    ? 'Processing'
    : isCapturing
    ? 'Live Input'
    : 'Idle';

  return (
    <section
      aria-labelledby="prediction-heading"
      className={`border ${tokens.borderStrong} ${tokens.surface}`}
    >
      <div
        className={`px-4 py-2.5 border-b ${tokens.border} flex items-center justify-between gap-2`}
      >
        <h2 id="prediction-heading" className="text-sm font-semibold">
          Current Prediction
        </h2>
        <span
          className={`text-xs font-medium px-2 py-0.5 border ${
            error
              ? isDark
                ? 'border-[#F87171]/60 text-[#FCA5A5]'
                : 'border-[#DC2626]/50 text-[#B91C1C]'
              : isCapturing
              ? `${tokens.accentBorder} ${tokens.accentText}`
              : `${tokens.borderStrong} ${tokens.textDim}`
          }`}
        >
          {stateTag}
        </span>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Error state when inference fails */}
        {error && (
          <div
            role="alert"
            className={`p-3 border text-xs leading-relaxed flex items-start gap-2 ${
              isDark
                ? 'border-[#F87171]/50 bg-[#F87171]/10 text-[#FECACA]'
                : 'border-[#DC2626]/40 bg-[#FEF2F2] text-[#991B1B]'
            }`}
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Dominant Gesture Readout */}
        <div
          className={`min-h-[124px] p-4 border flex flex-col items-center justify-center text-center ${
            hasValidGesture && isCapturing
              ? `${tokens.accentBorder} ${tokens.raised}`
              : `${tokens.border} ${tokens.raised}`
          }`}
        >
          {hasValidGesture ? (
            <>
              <span
                className={`ss-font-display font-semibold tracking-tight leading-none ${
                  gesture && gesture.length > 2 ? 'text-2xl sm:text-3xl' : 'text-5xl sm:text-6xl'
                } ${tokens.accentText}`}
              >
                {gesture}
              </span>
              <span className={`text-xs mt-2 ${tokens.textMuted}`}>
                {isCapturing ? 'Live API prediction' : 'Last predicted gesture'}
              </span>
            </>
          ) : isCapturing && isLoading ? (
            <>
              <span className="text-sm font-medium">Analyzing frame…</span>
              <span className={`text-xs mt-1 ${tokens.textDim}`}>
                Waiting for response from /predict
              </span>
            </>
          ) : isCapturing ? (
            <>
              <Hand className={`w-7 h-7 mb-2 ${tokens.textDim}`} aria-hidden="true" />
              <span className="text-sm font-semibold">No hand detected</span>
              <span className={`text-xs mt-1 ${tokens.textDim}`}>
                Position one hand clearly inside the frame.
              </span>
            </>
          ) : (
            <>
              <span className={`text-sm font-semibold ${tokens.textMuted}`}>
                Recognition paused
              </span>
              <span className={`text-xs mt-1 ${tokens.textDim}`}>
                {backendStatus !== 'connected'
                  ? 'Connect the inference backend to classify live frames.'
                  : 'Start recognition when your camera is ready.'}
              </span>
            </>
          )}
        </div>

        {/* Confidence Readout (strictly API-supplied; never fabricated) */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className={tokens.textMuted}>Confidence</span>
            <span className="ss-font-mono ss-tabular text-sm font-semibold">
              {confidencePercent !== null ? `${confidencePercent}%` : '--'}
            </span>
          </div>
          <div className={`h-2 w-full border ${tokens.border} ${tokens.raised} overflow-hidden`}>
            <div
              className={`h-full transition-[width] duration-150 motion-reduce:transition-none ${tokens.accentBg}`}
              style={{ width: `${confidencePercent ?? 0}%` }}
            />
          </div>
          {!hasValidGesture && (
            <p className={`text-[11px] ${tokens.textDim}`}>
              Model confidence appears only when returned by <code className="ss-font-mono">/predict</code>.
            </p>
          )}
        </div>

        {/* Low confidence guidance */}
        {isCapturing && isLowConfidence && (
          <div
            className={`p-3 border text-xs flex items-start gap-2 ${
              isDark
                ? 'border-[#FBBF24]/50 bg-[#FBBF24]/10 text-[#FDE68A]'
                : 'border-[#D97706]/50 bg-[#FEF3C7] text-[#92400E]'
            }`}
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>Low confidence — adjust lighting, distance, or hand orientation.</span>
          </div>
        )}
      </div>
    </section>
  );
};
