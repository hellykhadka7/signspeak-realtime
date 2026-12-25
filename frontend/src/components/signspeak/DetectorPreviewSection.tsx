import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Sliders } from 'lucide-react';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

export const DetectorPreviewSection = () => {
  const { tokens } = useSignSpeakTheme();

  return (
    <section id="detector-preview" className={`scroll-mt-20 border-b ${tokens.border} ${tokens.surface}`}>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-20 grid lg:grid-cols-12 gap-8 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-6 min-w-0 space-y-4">
          <h2 className="ss-font-display text-3xl sm:text-4xl font-semibold tracking-tight">
            Launch the live gesture detector.
          </h2>
          <p className={`text-sm sm:text-base leading-relaxed ${tokens.textMuted}`}>
            On <code className="ss-font-mono text-xs">/app</code>, click <strong>Enable Camera</strong> for a local
            mirrored preview, connect a reachable FastAPI backend, and start recognition to send frames at your selected
            capture interval (<span className="ss-font-mono ss-tabular text-xs">200–2000 ms</span>).
          </p>
          <p className={`text-xs leading-relaxed ${tokens.textDim}`}>
            No webcam permission is requested on route entry, and frames leave your browser only while recognition is
            active. Live inference defaults to <code className="ss-font-mono">http://localhost:8000</code> (or{' '}
            <code className="ss-font-mono">VITE_BACKEND_URL</code>); when unreachable, the workspace displays{' '}
            <strong>Backend Disconnected</strong> with retry and local setup guidance.
          </p>
          <div className="pt-2">
            <Link
              to="/app"
              className={`inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold transition-colors ${tokens.btnPrimary} ${tokens.focusRing}`}
            >
              <span>Launch Detector</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Honest Preview of Redesigned /app Workspace */}
        <div className={`lg:col-span-6 min-w-0 border ${tokens.borderStrong} ${tokens.canvas} p-4 sm:p-5 space-y-3`}>
          <div className={`flex flex-wrap items-center justify-between gap-2 border-b ${tokens.border} pb-3 text-xs`}>
            <span className="font-semibold uppercase tracking-wider">Redesigned /app Workspace Layout</span>
            <span className={`ss-font-mono text-[11px] ${tokens.textDim}`}>http://localhost:8000</span>
          </div>

          <div className={`border ${tokens.border} ${tokens.surface} px-3 py-2 flex items-center justify-between gap-2 text-[11px]`}>
            <span className="font-medium">Status Strip: Connected / Checking / Disconnected</span>
            <span className={tokens.textDim}>Retry · Configure URL</span>
          </div>

          <div className="grid sm:grid-cols-12 gap-3">
            {/* Dominant left camera & text column */}
            <div className="sm:col-span-7 space-y-2.5">
              <div className={`border ${tokens.border} ${tokens.surface} p-3 space-y-2`}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 font-semibold uppercase tracking-wider">
                    <Camera className={`w-3.5 h-3.5 ${tokens.accentText}`} aria-hidden="true" />
                    Camera Viewport
                  </span>
                  <span className={tokens.textDim}>opt-in</span>
                </div>
                <div className={`h-24 border ${tokens.borderStrong} ${tokens.raised} flex items-center justify-center text-center px-2 text-xs ${tokens.textDim}`}>
                  Explicit Enable Camera · Local preview first
                </div>
              </div>
              <div className={`border ${tokens.border} ${tokens.surface} p-3 flex flex-wrap items-center justify-between gap-1 text-xs`}>
                <span className={tokens.textDim}>Detected Text</span>
                <span className="font-medium">Space · Backspace · Copy · Clear</span>
              </div>
            </div>

            {/* Secondary right controls & prediction column */}
            <div className="sm:col-span-5 space-y-2.5">
              <div className={`border ${tokens.border} ${tokens.surface} p-3 space-y-1.5`}>
                <div className={`text-[11px] font-semibold uppercase tracking-wider ${tokens.textDim}`}>
                  Recognition Controls
                </div>
                <div className="text-xs font-medium">Start / Stop Recognition</div>
                <div className={`text-[11px] ${tokens.textMuted}`}>Gated on camera &amp; backend</div>
              </div>
              <div className={`border ${tokens.border} ${tokens.surface} p-3 space-y-1.5`}>
                <div className={`text-[11px] font-semibold uppercase tracking-wider ${tokens.textDim}`}>
                  Current Prediction
                </div>
                <div className="text-xs font-medium">Gesture Label &amp; Confidence %</div>
                <div className={`text-xs font-medium flex items-center gap-1.5 pt-1 ${tokens.accentText}`}>
                  <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
                  <span><span className="ss-font-mono ss-tabular">200–2000 ms</span> in Settings</span>
                </div>
              </div>
            </div>
          </div>

          <div className={`border ${tokens.border} ${tokens.surface} px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] ${tokens.textDim}`}>
            <span>28-Class Gesture Reference (collapsed)</span>
            <span>Setup &amp; Diagnostics (collapsed)</span>
          </div>
        </div>
      </div>
    </section>
  );
};
