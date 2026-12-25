import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, Terminal } from 'lucide-react';
import {
  ENGINEERING_ITEMS,
  QUALIFIED_EVALUATION,
  TECH_STACK,
} from '@/data/signspeakCatalog';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

export const EngineeringSection = () => {
  const { tokens } = useSignSpeakTheme();
  const [setupOpen, setSetupOpen] = useState(false);
  const [copiedTarget, setCopiedTarget] = useState<'api' | 'cmd' | null>(null);
  const [copyStatus, setCopyStatus] = useState('');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const setupCommands = `cd backend
python -m venv venv
# Windows: venv\\Scripts\\activate | macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
# Use --host 0.0.0.0 only when LAN/network access is explicitly required`;

  const apiPayloadSnippet = `POST /predict
Content-Type: application/json
{ "image": "<base64-encoded-jpeg>" }

200 OK
{ "gesture": "I LOVE YOU", "confidence": 0.96 }

GET /health  ->  { "status": "healthy" }`;

  const handleCopy = async (text: string, target: 'api' | 'cmd', label: string) => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      setCopyStatus(`${label} copied to clipboard.`);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedTarget(null);
      }, 1800);
    } catch {
      setCopiedTarget(null);
      setCopyStatus(`Unable to copy ${label.toLowerCase()} automatically.`);
    }
  };

  return (
    <section id="engineering" className={`scroll-mt-20 border-b ${tokens.border}`}>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-20 lg:py-24 space-y-10">
        {/* Heading + Controlled Holdout Evaluation */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="ss-font-display text-3xl sm:text-4xl font-semibold tracking-tight">
              Custom dataset, feature engineering, and FastAPI inference.
            </h2>
            <p className={`text-sm sm:text-base leading-relaxed max-w-2xl ${tokens.textMuted}`}>
              SignSpeak pairs MediaPipe landmark coordinates with an explicit 35-feature geometric vector
              and a scikit-learn Random Forest classifier—keeping inference transparent and inspectable.
            </p>
          </div>

          {/* Qualified Holdout Benchmark Card */}
          <div className={`lg:col-span-5 border ${tokens.accentBorder} ${tokens.surface} p-5 sm:p-6 space-y-2.5`}>
            <div className="flex items-baseline justify-between gap-4">
              <span className={`ss-font-display ss-tabular text-3xl sm:text-4xl font-semibold ${tokens.accentText}`}>
                {QUALIFIED_EVALUATION.score}
              </span>
              <span className={`ss-font-mono ss-tabular text-[11px] px-2 py-0.5 border ${tokens.borderStrong} ${tokens.textDim}`}>
                80:20 STRATIFIED SPLIT
              </span>
            </div>
            <div className="text-sm font-semibold">{QUALIFIED_EVALUATION.headline}</div>
            <p className={`text-xs leading-relaxed ${tokens.textMuted}`}>{QUALIFIED_EVALUATION.note}</p>
          </div>
        </div>

        {/* Consolidated 6-Card Technical Grid */}
        <div className={`grid md:grid-cols-2 lg:grid-cols-3 gap-px ${tokens.borderBg} border ${tokens.borderStrong}`}>
          {ENGINEERING_ITEMS.map((item) => (
            <div
              key={item.id}
              className={`p-6 ${tokens.surface}`}
            >
              <div className={`ss-font-mono ss-tabular text-xs mb-2.5 ${tokens.accentText}`}>{item.metric}</div>
              <h3 className="ss-font-display font-semibold text-lg mb-2">{item.title}</h3>
              <p className={`text-sm leading-relaxed ${tokens.textMuted}`}>{item.description}</p>
            </div>
          ))}
        </div>

        <span role="status" aria-live="polite" className="sr-only">
          {copyStatus}
        </span>

        {/* Hex-inspired FastAPI Payload & Local Backend Setup Disclosure */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* API Contract Card */}
          <div className={`lg:col-span-6 min-w-0 max-w-full border ${tokens.borderStrong} ${tokens.surface} p-5 space-y-3`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Terminal className={`w-4 h-4 shrink-0 ${tokens.accentText}`} aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider truncate">
                  FastAPI Inference Contract
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(apiPayloadSnippet, 'api', 'FastAPI inference contract')}
                aria-label={copiedTarget === 'api' ? 'FastAPI inference contract copied' : 'Copy FastAPI inference contract'}
                className={`min-h-[36px] text-xs font-medium px-3 py-1.5 border shrink-0 transition-colors ${tokens.borderStrong} ${tokens.hoverAccentBorder} ${tokens.focusRing} inline-flex items-center gap-1.5`}
              >
                {copiedTarget === 'api' ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{copiedTarget === 'api' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className={`border ${tokens.border} ${tokens.raised} p-4 ss-font-mono ss-tabular text-xs overflow-x-auto max-w-full whitespace-pre-wrap break-words sm:whitespace-pre sm:break-normal leading-relaxed`}>
              {apiPayloadSnippet}
            </pre>
            <p className={`text-xs ${tokens.textMuted}`}>
              Matches the existing frontend <code className="ss-font-mono">usePrediction</code> hook (
              <code className="ss-font-mono">POST /predict</code> &amp;{' '}
              <code className="ss-font-mono">GET /health</code>).
              Trained model version loaded by any external deployment should be verified on the connected backend.
            </p>
          </div>

          {/* Local Backend Setup Disclosure (moved out of hero) */}
          <div className={`lg:col-span-6 min-w-0 max-w-full border ${tokens.borderStrong} ${tokens.surface}`}>
            <button
              type="button"
              onClick={() => setSetupOpen((v) => !v)}
              aria-expanded={setupOpen}
              aria-controls="local-backend-setup-panel"
              className={`w-full p-5 flex items-center justify-between gap-4 text-left transition-colors ${tokens.hoverTextPrimary} ${tokens.focusRingInset}`}
            >
              <div>
                <div className={`text-xs font-semibold uppercase tracking-wider ${tokens.accentText}`}>
                  Local Backend Setup
                </div>
                <div className="font-semibold text-sm sm:text-base mt-1">
                  Run the Python FastAPI server locally (port 8000)
                </div>
                <p className={`text-xs mt-1 ${tokens.textMuted}`}>
                  Expand for environment setup and Uvicorn startup commands.
                </p>
              </div>
              {setupOpen ? (
                <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
            </button>

            {setupOpen && (
              <div id="local-backend-setup-panel" className={`border-t ${tokens.border} p-5 space-y-3`}>
                <div className="flex justify-between items-center gap-3">
                  <span className={`ss-font-mono text-[11px] ${tokens.textDim}`}>
                    backend/main.py + gesture_model.pkl
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(setupCommands, 'cmd', 'Backend setup commands')}
                    aria-label={copiedTarget === 'cmd' ? 'Backend setup commands copied' : 'Copy backend setup commands'}
                    className={`min-h-[36px] text-xs font-medium px-3 py-1.5 border shrink-0 transition-colors ${tokens.borderStrong} ${tokens.hoverAccentBorder} ${tokens.focusRing} inline-flex items-center gap-1.5`}
                  >
                    {copiedTarget === 'cmd' ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{copiedTarget === 'cmd' ? 'Copied' : 'Copy commands'}</span>
                  </button>
                </div>
                <pre className={`border ${tokens.border} ${tokens.raised} p-4 ss-font-mono text-xs overflow-x-auto max-w-full whitespace-pre-wrap break-words sm:whitespace-pre sm:break-normal leading-relaxed`}>
                  {setupCommands}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Technology Stack */}
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <span className={`text-xs font-semibold uppercase tracking-wider mr-2 ${tokens.textDim}`}>Stack:</span>
          {TECH_STACK.map((tech) => (
            <span
              key={tech}
              className={`text-xs font-medium px-2.5 py-1 border ${tokens.borderStrong} ${tokens.surface}`}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
