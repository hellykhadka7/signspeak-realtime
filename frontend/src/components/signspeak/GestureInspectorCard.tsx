import { useState } from 'react';
import { GestureSpec } from '@/data/signspeakCatalog';
import { HandLandmarkVisualizer } from '@/components/signspeak/HandLandmarkVisualizer';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

interface GestureInspectorCardProps {
  gesture: GestureSpec;
  compact?: boolean;
}

/** Reusable selected-gesture visual inspector (structured for both / and Phase 3C /app). */
export const GestureInspectorCard = ({ gesture, compact = false }: GestureInspectorCardProps) => {
  const { isDark, tokens } = useSignSpeakTheme();
  const [showIndices, setShowIndices] = useState(false);

  return (
    <div className={`border ${tokens.borderStrong} ${tokens.raised} ${compact ? 'p-4' : 'p-5 sm:p-6'} space-y-4`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs font-semibold uppercase tracking-wider ${tokens.accentText}`}>
          Gesture Inspector
        </span>
        <span className={`text-[11px] font-medium uppercase px-2 py-0.5 border ${tokens.borderStrong} ${tokens.textDim}`}>
          {gesture.category}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <h3 className="ss-font-display text-3xl font-semibold tracking-tight">{gesture.label}</h3>
        <button
          type="button"
          onClick={() => setShowIndices((v) => !v)}
          aria-pressed={showIndices}
          className={`min-h-[36px] text-xs font-medium px-3 py-1.5 border transition-colors ${tokens.focusRing} ${
            showIndices
              ? `${tokens.accentBorder} ${tokens.accentText}`
              : `${tokens.borderStrong} ${tokens.textMuted} ${tokens.hoverTextPrimary} ${tokens.hoverAccentBorder}`
          }`}
        >
          Tip/Wrist IDs: {showIndices ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* 21-point MediaPipe Landmark Reference */}
      <div className={`border ${tokens.border} ${tokens.surface} p-4 flex flex-col items-center`}>
        <HandLandmarkVisualizer
          gesture={gesture}
          accentColor={tokens.accentHex}
          boneColor={tokens.svgBone}
          nodeFill={tokens.svgNodeFill}
          nodeStroke={tokens.svgNodeStroke}
          badgeTextColor={isDark ? '#0A0B0D' : '#FFFFFF'}
          showDistances={false}
          showBoundingBox
          showLandmarkIndices={showIndices}
          compact={compact}
        />
        {gesture.depthNote && (
          <p className={`text-xs text-center mt-2 ${tokens.textDim}`}>
            {gesture.depthNote}
          </p>
        )}
      </div>

      <p className={`text-sm leading-relaxed ${tokens.textMuted}`}>{gesture.postureNote}</p>

      {gesture.motionCaveat && (
        <div
          className={`border p-3 text-xs leading-relaxed ${
            isDark
              ? 'border-[#FBBF24]/50 bg-[#FBBF24]/10 text-[#FDE68A]'
              : 'border-[#D97706]/60 bg-[#FEF3C7] text-[#92400E]'
          }`}
        >
          <strong>Motion requirement &amp; scope:</strong> {gesture.motionCaveat}
        </div>
      )}

      {/* 5-Finger Articulation Breakdown */}
      <div className={`border-t ${tokens.border} pt-3 space-y-1.5 text-xs`}>
        <div className={`${tokens.textDim} text-[11px] font-semibold uppercase tracking-wider mb-1`}>
          Finger Articulation Reference
        </div>
        {Object.entries(gesture.fingerSummary).map(([finger, state]) => (
          <div key={finger} className="flex justify-between gap-3">
            <span className={`capitalize ${tokens.textDim}`}>{finger}</span>
            <span className="ss-font-mono font-medium">{state}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
