import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, Terminal } from 'lucide-react';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

interface SetupInstructionsProps {
  debugInfo?: string | null;
  backendUrl?: string;
}

export const SetupInstructions = ({
  debugInfo = null,
  backendUrl = 'http://localhost:8000',
}: SetupInstructionsProps) => {
  const { tokens } = useSignSpeakTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const startupCommands = `cd backend
python -m venv venv
# Windows: venv\\Scripts\\activate | macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
# Use --host 0.0.0.0 only when LAN/network access is explicitly required`;

  const handleCopy = async () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(startupCommands);
      setCopied(true);
      setCopyStatus('Setup commands copied to clipboard.');
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyStatus('Unable to copy setup commands automatically.');
    }
  };

  return (
    <section
      aria-labelledby="setup-heading"
      className={`border ${tokens.borderStrong} ${tokens.surface}`}
    >
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-controls="backend-setup-panel"
        className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors ${tokens.hoverTextPrimary} ${tokens.focusRingInset}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className={`w-4 h-4 shrink-0 ${tokens.accentText}`} aria-hidden="true" />
          <h2 id="setup-heading" className="text-sm font-semibold">
            Backend Setup &amp; Technical Diagnostics
          </h2>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
        )}
      </button>

      {isOpen && (
        <div id="backend-setup-panel" className={`p-4 border-t ${tokens.border} space-y-4 text-xs`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className={tokens.textMuted}>
              Start the local FastAPI service bound to loopback (<code className="ss-font-mono">127.0.0.1:8000</code>)
              with <code className="ss-font-mono">backend/gesture_model.pkl</code> present.
            </p>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? 'Setup commands copied' : 'Copy backend setup commands'}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 border font-medium transition-colors ${tokens.borderStrong} ${tokens.hoverAccentBorder} ${tokens.focusRing}`}
            >
              {copied ? (
                <Check className={`w-3.5 h-3.5 ${tokens.accentText}`} aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy Commands'}</span>
            </button>
          </div>

          <pre
            className={`border ${tokens.border} ${tokens.raised} p-3.5 ss-font-mono text-[11px] overflow-x-auto leading-relaxed whitespace-pre-wrap break-words sm:whitespace-pre sm:break-normal`}
          >
            {startupCommands}
          </pre>

          <p className={`leading-relaxed ${tokens.textDim}`}>
            Endpoint check: open <code className="ss-font-mono">{backendUrl}/health</code> to confirm{' '}
            <code className="ss-font-mono">{`{"status":"healthy"}`}</code>. Inference uses{' '}
            <code className="ss-font-mono">POST /predict</code> with{' '}
            <code className="ss-font-mono">{`{"image":"<base64-jpeg>"}`}</code>. Verify the loaded
            model version directly on any external backend deployment.
          </p>

          <div className={`pt-3 border-t ${tokens.border} space-y-2`}>
            <button
              type="button"
              onClick={() => setShowDiagnostics((v) => !v)}
              aria-expanded={showDiagnostics}
              className={`min-h-[36px] inline-flex items-center gap-1.5 font-medium ${tokens.accentText} hover:underline ${tokens.focusRing}`}
            >
              <span>{showDiagnostics ? 'Hide camera diagnostics' : 'Show camera diagnostics'}</span>
            </button>
            {showDiagnostics && (
              <div className={`border ${tokens.border} ${tokens.raised} p-3 ss-font-mono text-[11px] ${tokens.textMuted}`}>
                {debugInfo || 'No camera diagnostic events recorded yet.'}
              </div>
            )}
          </div>

          <span role="status" aria-live="polite" className="sr-only">
            {copyStatus}
          </span>
        </div>
      )}
    </section>
  );
};
