import { KeyboardEvent, useRef, useState } from 'react';
import { GESTURE_CLASSES, GestureSpec } from '@/data/signspeakCatalog';
import { GestureInspectorCard } from '@/components/signspeak/GestureInspectorCard';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

type LibraryFilter = 'all' | 'alphabet' | 'vocabulary' | 'motion';

const filterGestureClasses = (filter: LibraryFilter): GestureSpec[] => {
  if (filter === 'alphabet') return GESTURE_CLASSES.filter((item) => item.category === 'alphabet');
  if (filter === 'vocabulary') return GESTURE_CLASSES.filter((item) => item.category === 'vocabulary');
  if (filter === 'motion') return GESTURE_CLASSES.filter((item) => Boolean(item.motionCaveat));
  return GESTURE_CLASSES;
};

export const GestureLibrarySection = () => {
  const { isDark, tokens } = useSignSpeakTheme();
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const [selectedId, setSelectedId] = useState('I LOVE YOU');
  const filterRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const filteredGestures = filterGestureClasses(filter);

  const selectedGesture =
    filteredGestures.find((g) => g.id === selectedId) ?? filteredGestures[0] ?? GESTURE_CLASSES[0];

  const filterTabs: [LibraryFilter, string][] = [
    ['all', 'All (28)'],
    ['alphabet', 'Alphabet A–Z (26)'],
    ['vocabulary', 'Vocabulary (2)'],
    ['motion', 'Motion Scope Note (3)'],
  ];

  const handleFilterChange = (nextFilter: LibraryFilter) => {
    setFilter(nextFilter);
    const nextList = filterGestureClasses(nextFilter);
    if (nextList.length > 0 && !nextList.some((g) => g.id === selectedId)) {
      setSelectedId(nextList[0].id);
    }
  };

  const handleFilterKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % filterTabs.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + filterTabs.length) % filterTabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = filterTabs.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      handleFilterChange(filterTabs[nextIdx][0]);
      filterRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section id="gesture-library" className={`scroll-mt-20 border-b ${tokens.border} ${tokens.surface}`}>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-20 lg:py-24 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="ss-font-display text-3xl sm:text-4xl font-semibold tracking-tight">
              ASL Alphabet (A–Z) &amp; Core Vocabulary
            </h2>
            <p className={`text-sm max-w-2xl ${tokens.textMuted}`}>
              Select any of the 28 trained classes to inspect its 21-point hand landmark geometry, finger posture,
              and scope notes.
            </p>
          </div>

          <div role="group" aria-label="Filter gesture classes" className="flex flex-wrap gap-2">
            {filterTabs.map(([key, label], idx) => {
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
                  className={`min-h-[36px] px-3 py-1.5 text-xs font-medium ss-tabular border transition-colors ${tokens.focusRing} ${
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
        </div>

        <p role="status" aria-live="polite" className="sr-only">
          Showing {filteredGestures.length} classes; selected {selectedGesture.label}.
        </p>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Compact Class Selector */}
          <div className="lg:col-span-7 min-w-0 space-y-4">
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-7 gap-2">
              {filteredGestures.map((g) => {
                const selected = g.id === selectedGesture.id;
                const wide = g.label.length > 2;
                return (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedId(g.id)}
                    className={`${wide ? 'col-span-2' : ''} p-3 border text-left transition-colors ${tokens.focusRing} ${
                      selected
                        ? `${tokens.accentBorder} ${tokens.raised}`
                        : `${tokens.border} ${tokens.canvas} ${tokens.hoverBorderStrong}`
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="ss-font-display font-semibold text-sm sm:text-base">
                        {g.label}
                      </span>
                      {g.motionCaveat && (
                        <span
                          title={g.motionCaveat}
                          aria-label="Motion scope note"
                          className={`w-1.5 h-1.5 shrink-0 ${isDark ? 'bg-[#FBBF24]' : 'bg-[#D97706]'}`}
                        />
                      )}
                    </div>
                    <div className={`text-[11px] font-medium uppercase mt-1 ${tokens.textDim}`}>
                      {g.category === 'vocabulary' ? 'Vocab' : 'A–Z'}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Honest Asset & Scope Documentation */}
            <div className={`border ${tokens.border} ${tokens.raised} p-4 text-xs leading-relaxed ${tokens.textMuted} space-y-1.5`}>
              <p>
                <strong className={tokens.textPrimary}>Visual reference note:</strong> Hand diagrams show
                21-point MediaPipe landmark projections and finger articulation states rather than photographic ASL artwork.
                Dashed segments indicate fingers tucked behind the palm in 2D projection (E, M, N, T).
              </p>
              <p>
                <strong className={tokens.textPrimary}>Motion scope:</strong> J, Z, and THANK YOU are included in the
                28 trained classes via frame-by-frame pose features, though genuine motion-trajectory recognition is not implemented
                in the supplied recognition script.
              </p>
            </div>
          </div>

          {/* Reusable Selected-Gesture Inspector */}
          <div className="lg:col-span-5 min-w-0">
            <GestureInspectorCard gesture={selectedGesture} />
          </div>
        </div>
      </div>
    </section>
  );
};
