import { KeyboardEvent, useRef, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { GESTURE_CLASSES, GestureSpec } from '@/data/signspeakCatalog';
import { GestureInspectorCard } from '@/components/signspeak/GestureInspectorCard';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

type RefFilter = 'all' | 'alphabet' | 'vocabulary' | 'motion';

const filterGestures = (filter: RefFilter): GestureSpec[] => {
  if (filter === 'alphabet') return GESTURE_CLASSES.filter((g) => g.category === 'alphabet');
  if (filter === 'vocabulary') return GESTURE_CLASSES.filter((g) => g.category === 'vocabulary');
  if (filter === 'motion') return GESTURE_CLASSES.filter((g) => Boolean(g.motionCaveat));
  return GESTURE_CLASSES;
};

export const WorkspaceGestureReference = () => {
  const { isDark, tokens } = useSignSpeakTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<RefFilter>('all');
  const [selectedId, setSelectedId] = useState('A');
  const filterRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const filtered = filterGestures(filter);
  const selectedGesture =
    filtered.find((g) => g.id === selectedId) ?? filtered[0] ?? GESTURE_CLASSES[0];

  const tabs: [RefFilter, string][] = [
    ['all', 'All (28)'],
    ['alphabet', 'A–Z (26)'],
    ['vocabulary', 'Vocab (2)'],
    ['motion', 'Motion Scope (3)'],
  ];

  const handleFilterChange = (next: RefFilter) => {
    setFilter(next);
    const nextList = filterGestures(next);
    if (nextList.length > 0 && !nextList.some((g) => g.id === selectedId)) {
      setSelectedId(nextList[0].id);
    }
  };

  const handleFilterKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      handleFilterChange(tabs[nextIdx][0]);
      filterRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section
      aria-labelledby="gesture-ref-heading"
      className={`border ${tokens.borderStrong} ${tokens.surface}`}
    >
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-controls="workspace-gesture-reference-panel"
        className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors ${tokens.hoverTextPrimary} ${tokens.focusRingInset}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className={`w-4 h-4 shrink-0 ${tokens.accentText}`} aria-hidden="true" />
          <h2 id="gesture-ref-heading" className="text-sm font-semibold">
            Gesture Reference Library (28 Trained Classes)
          </h2>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
        )}
      </button>

      {isOpen && (
        <div
          id="workspace-gesture-reference-panel"
          className={`p-4 border-t ${tokens.border} space-y-4`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="group" aria-label="Filter reference gesture classes" className="flex flex-wrap gap-1.5">
              {tabs.map(([key, label], idx) => {
                const active = filter === key;
                return (
                  <button
                    key={key}
                    ref={(el) => {
                      filterRefs.current[idx] = el;
                    }}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleFilterChange(key)}
                    onKeyDown={(e) => handleFilterKeyDown(e, idx)}
                    className={`min-h-[36px] px-2.5 py-1.5 text-xs font-medium ss-tabular border transition-colors ${tokens.focusRing} ${
                      active
                        ? `${tokens.accentBg} ${tokens.accentBorder} font-semibold`
                        : `${tokens.borderStrong} ${tokens.textMuted} ${tokens.hoverTextPrimary} ${tokens.hoverAccentBorder}`
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <p className={`text-[11px] ${tokens.textDim}`}>
              Trained class list only; connected API model version is not automatically verified.
            </p>
          </div>

          <p role="status" aria-live="polite" className="sr-only">
            Showing {filtered.length} reference classes; selected {selectedGesture.label}.
          </p>

          <div className="grid md:grid-cols-12 gap-4 items-start">
            <div className={`${filtered.length <= 4 ? 'md:col-span-5' : 'md:col-span-7'} space-y-3`}>
              <div
                className={`grid gap-1.5 ${
                  filtered.length <= 4
                    ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-1'
                    : 'grid-cols-4 sm:grid-cols-6'
                }`}
              >
                {filtered.map((g) => {
                  const selected = g.id === selectedGesture.id;
                  const wide = g.label.length > 2 && filtered.length > 4;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedId(g.id)}
                      className={`${wide ? 'col-span-2' : ''} min-h-[44px] ${
                        filtered.length <= 4 ? 'px-3 py-2.5' : 'p-2'
                      } border text-left transition-colors ${tokens.focusRing} ${
                        selected
                          ? `${tokens.accentBorder} ${tokens.raised}`
                          : `${tokens.border} ${tokens.canvas} ${tokens.hoverBorderStrong}`
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="ss-font-display font-semibold text-xs sm:text-sm">
                          {g.label}
                        </span>
                        {g.motionCaveat && (
                          <span
                            title={g.motionCaveat}
                            aria-label="Motion scope note"
                            className={`w-1.5 h-1.5 shrink-0 ${
                              isDark ? 'bg-[#FBBF24]' : 'bg-[#D97706]'
                            }`}
                          />
                        )}
                      </div>
                      {filtered.length <= 4 && (
                        <p className={`text-[11px] mt-1 leading-snug ${tokens.textDim}`}>
                          {g.postureNote}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {filtered.length <= 4 && (
                <div className={`border ${tokens.border} ${tokens.raised} p-3 text-[11px] leading-relaxed ${tokens.textMuted}`}>
                  Showing {filtered.length} filtered {filtered.length === 1 ? 'class' : 'classes'}. Select{' '}
                  <strong className={tokens.textPrimary}>All (28)</strong> to browse the complete A–Z alphabet and core vocabulary.
                </div>
              )}
            </div>

            <div className={`${filtered.length <= 4 ? 'md:col-span-7' : 'md:col-span-5'} min-w-0`}>
              <GestureInspectorCard gesture={selectedGesture} compact />
            </div>
          </div>

          <p className={`text-[11px] leading-relaxed ${tokens.textDim}`}>
            Scope note: J, Z, and THANK YOU are included as trained classes via frame-by-frame pose
            features, not dynamic motion-trajectory recognition.
          </p>
        </div>
      )}
    </section>
  );
};
