import { useState, useEffect, useCallback, useRef } from 'react';
import { Check, Copy, Delete, Space, Trash2, Type } from 'lucide-react';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

interface GestureTextFieldProps {
  currentGesture: string | null;
  isCapturing: boolean;
}

export const GestureTextField = ({ currentGesture, isCapturing }: GestureTextFieldProps) => {
  const { tokens } = useSignSpeakTheme();
  const [text, setText] = useState('');
  const [lastAddedGesture, setLastAddedGesture] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Preserve existing deduplication behavior: append when a new non-'None' gesture differs from lastAddedGesture
  useEffect(() => {
    if (!isCapturing || !currentGesture || currentGesture === 'None') return;
    if (currentGesture !== lastAddedGesture) {
      setText((prev) => prev + currentGesture);
      setLastAddedGesture(currentGesture);
    }
  }, [currentGesture, isCapturing, lastAddedGesture]);

  // Reset duplicate guard once hand leaves frame
  useEffect(() => {
    if (!currentGesture || currentGesture === 'None') {
      setLastAddedGesture(null);
    }
  }, [currentGesture]);

  const handleSpace = useCallback(() => {
    setText((prev) => prev + ' ');
    setStatusMessage('Space added.');
  }, []);

  const handleBackspace = useCallback(() => {
    setText((prev) => prev.slice(0, -1));
    setStatusMessage('Last character removed.');
  }, []);

  const handleClear = useCallback(() => {
    setText('');
    setLastAddedGesture(null);
    setStatusMessage('Detected text cleared.');
  }, []);

  const handleCopy = useCallback(async () => {
    if (!text) return;
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setStatusMessage('Detected text copied to clipboard.');
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setStatusMessage('Unable to copy text automatically.');
    }
  }, [text]);

  return (
    <section
      aria-labelledby="detected-text-heading"
      className={`border ${tokens.borderStrong} ${tokens.surface}`}
    >
      <div
        className={`px-4 py-2.5 border-b ${tokens.border} flex flex-wrap items-center justify-between gap-2`}
      >
        <div className="flex items-center gap-2">
          <Type className={`w-4 h-4 shrink-0 ${tokens.accentText}`} aria-hidden="true" />
          <h2 id="detected-text-heading" className="text-sm font-semibold">
            Detected Text Output
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleSpace}
            aria-label="Insert space"
            className={`min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1.5 border text-xs font-medium transition-colors ${tokens.borderStrong} ${tokens.textMuted} ${tokens.hoverTextPrimary} ${tokens.hoverAccentBorder} ${tokens.focusRing}`}
          >
            <Space className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Space</span>
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            disabled={!text}
            aria-label="Backspace last character"
            className={`min-h-[36px] min-w-[36px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 border text-xs font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${tokens.borderStrong} ${tokens.textMuted} ${tokens.hoverTextPrimary} ${tokens.hoverAccentBorder} ${tokens.focusRing}`}
          >
            <Delete className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Backspace</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!text}
            aria-label={copied ? 'Detected text copied' : 'Copy detected text'}
            className={`min-h-[36px] min-w-[36px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 border text-xs font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${tokens.borderStrong} ${tokens.textMuted} ${tokens.hoverTextPrimary} ${tokens.hoverAccentBorder} ${tokens.focusRing}`}
          >
            {copied ? (
              <Check className={`w-3.5 h-3.5 ${tokens.accentText}`} aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={!text}
            aria-label="Clear detected text"
            className={`min-h-[36px] min-w-[36px] inline-flex items-center justify-center gap-1 px-2.5 py-1.5 border text-xs font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${tokens.borderStrong} ${tokens.textMuted} ${tokens.hoverTextPrimary} ${tokens.hoverAccentBorder} ${tokens.focusRing}`}
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      <div className="p-4 space-y-2.5">
        <div
          className={`min-h-[72px] p-3.5 border ${tokens.border} ${tokens.raised} flex items-center`}
        >
          {text ? (
            <p className="ss-font-mono text-lg sm:text-xl tracking-wide whitespace-pre-wrap break-words w-full">
              {text}
            </p>
          ) : (
            <p className={`text-sm ${tokens.textDim}`}>
              {isCapturing
                ? 'Hold a supported sign to append its label here. Use Space to separate words.'
                : 'No text captured yet. Start recognition to accumulate frame-by-frame gesture labels.'}
            </p>
          )}
        </div>

        <div className={`flex flex-wrap items-center justify-between gap-2 text-xs ${tokens.textDim}`}>
          <span>
            Accumulated label output (not grammatical ASL sentence translation).
          </span>
          <span className="ss-font-mono ss-tabular">
            {text.length} {text.length === 1 ? 'char' : 'chars'}
          </span>
        </div>

        <span role="status" aria-live="polite" className="sr-only">
          {statusMessage}
        </span>
      </div>
    </section>
  );
};
