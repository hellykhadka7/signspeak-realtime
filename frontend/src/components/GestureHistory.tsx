import { History } from 'lucide-react';
import { GestureRecord } from '@/hooks/usePrediction';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

interface GestureHistoryProps {
  history: GestureRecord[];
}

export const GestureHistory = ({ history }: GestureHistoryProps) => {
  const { tokens } = useSignSpeakTheme();

  return (
    <section
      aria-labelledby="session-history-heading"
      className={`border ${tokens.borderStrong} ${tokens.surface}`}
    >
      <div
        className={`px-4 py-2.5 border-b ${tokens.border} flex items-center justify-between gap-2`}
      >
        <div className="flex items-center gap-2">
          <History className={`w-4 h-4 shrink-0 ${tokens.accentText}`} aria-hidden="true" />
          <h2 id="session-history-heading" className="text-sm font-semibold">
            Recent Detections
          </h2>
        </div>
        <span className={`ss-font-mono ss-tabular text-xs ${tokens.textDim}`}>
          {history.length} / 50
        </span>
      </div>

      {history.length === 0 ? (
        <div className="p-4 text-xs leading-relaxed">
          <p className={tokens.textDim}>
            Stabilized detections (2+ consecutive frames with confidence above 50%) appear here.
          </p>
        </div>
      ) : (
        <ul className={`divide-y ${tokens.divideBorder} max-h-60 overflow-y-auto`}>
          {history.slice(0, 10).map((record) => (
            <li
              key={record.id}
              className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`min-w-[34px] px-2 py-1 border text-center ss-font-display font-semibold text-sm ${tokens.borderStrong} ${tokens.raised} ${tokens.accentText}`}
                >
                  {record.gesture}
                </span>
                <span className={`ss-font-mono ss-tabular ${tokens.textDim}`}>
                  {record.timestamp.toLocaleTimeString()}
                </span>
              </div>
              <span className="ss-font-mono ss-tabular font-medium shrink-0">
                {typeof record.confidence === 'number'
                  ? `${Math.round(record.confidence * 100)}%`
                  : '--'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
