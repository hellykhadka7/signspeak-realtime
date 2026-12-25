import { KeyboardEvent, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCw } from 'lucide-react';
import { GESTURE_CLASSES, HERO_PRESET_DETAILS } from '@/data/signspeakCatalog';
import { HandLandmarkVisualizer } from '@/components/signspeak/HandLandmarkVisualizer';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

export const HeroSection = () => {
  const { isDark, tokens } = useSignSpeakTheme();
  const [presetIndex, setPresetIndex] = useState(0);
  const [showBoundingBox, setShowBoundingBox] = useState(true);
  const [showDistanceRays, setShowDistanceRays] = useState(true);
  const [showIndices, setShowIndices] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const meta = HERO_PRESET_DETAILS[presetIndex];
  const gesture = GESTURE_CLASSES.find((g) => g.id === meta.id) ?? GESTURE_CLASSES[0];

  const handleCyclePreset = () => {
    setPresetIndex((prev) => (prev + 1) % HERO_PRESET_DETAILS.length);
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % HERO_PRESET_DETAILS.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + HERO_PRESET_DETAILS.length) % HERO_PRESET_DETAILS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = HERO_PRESET_DETAILS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setPresetIndex(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section className={`border-b ${tokens.border} ${tokens.gridClass}`}>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column — Product Identity & Core CTAs */}
          <div className="lg:col-span-6 min-w-0 space-y-6">
            <h1 className="ss-font-display ss-hero-title font-semibold">
              From hand gestures to{' '}
              <span className={`inline-block mt-1 border-2 ${tokens.accentBorder} px-2.5 py-0.5`}>
                digital text.
              </span>
            </h1>

            <p className={`text-base sm:text-lg leading-relaxed max-w-xl ${tokens.textMuted}`}>
              SignSpeak explores real-time ASL gesture recognition through computer vision,
              geometric hand features and a custom-trained machine learning model.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/app"
                className={`inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold transition-colors ${tokens.btnPrimary} ${tokens.focusRing}`}
              >
                <span>Launch Detector</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className={`inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold transition-colors ${tokens.btnSecondary} ${tokens.focusRing}`}
              >
                <span>Explore the Technology</span>
              </a>
            </div>

            <p className={`text-xs sm:text-sm ss-tabular ${tokens.textDim}`}>
              28 trained ASL classes · 4,093 custom samples · 21 landmarks · 35 geometric features · single-hand pose classification
            </p>
          </div>

          {/* Right Column — Signature Interactive Landmark Demonstration */}
          <div
            id="hero-landmark-visualizer"
            className={`lg:col-span-6 min-w-0 border ${tokens.borderStrong} ${tokens.surface}`}
          >
            {/* Honest Demonstration Header */}
            <div className={`border-b ${tokens.border} px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2`}>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 ${tokens.accentBg}`} aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Interactive Landmark Preset
                </span>
              </div>
              <span className={`text-xs ${tokens.textDim}`}>
                Illustrative simulation · Camera off
              </span>
            </div>

            {/* Preset Tabs */}
            <div
              role="tablist"
              aria-label="Sample ASL hand-pose presets"
              className={`border-b ${tokens.border} flex overflow-x-auto`}
            >
              {HERO_PRESET_DETAILS.map((item, idx) => {
                const active = idx === presetIndex;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`hero-tab-${idx}`}
                    type="button"
                    role="tab"
                    tabIndex={active ? 0 : -1}
                    aria-selected={active}
                    aria-controls="hero-preset-panel"
                    onClick={() => setPresetIndex(idx)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`min-h-[40px] px-4 py-2 text-xs whitespace-nowrap border-r ${tokens.border} transition-colors ${tokens.focusRingInset} ${
                      active
                        ? `${tokens.raised} ${tokens.accentText} font-semibold border-b-2 ${tokens.accentBorder}`
                        : `${tokens.textMuted} font-medium ${tokens.hoverTextPrimary}`
                    }`}
                  >
                    {item.id}
                  </button>
                );
              })}
            </div>

            {/* Main Visualizer Body */}
            <div
              id="hero-preset-panel"
              role="tabpanel"
              aria-labelledby={`hero-tab-${presetIndex}`}
              className="p-4 sm:p-6 grid sm:grid-cols-12 gap-5 items-center"
            >
              {/* Larger Landmark Stage */}
              <div className={`sm:col-span-7 border ${tokens.border} ${tokens.raised} p-4 flex flex-col items-center justify-between`}>
                <div className="w-full flex items-center justify-between mb-2 ss-font-mono ss-tabular text-[11px]">
                  <span className={tokens.textDim}>MEDIAPIPE_HANDS[0]</span>
                  <span className={tokens.accentText}>21 LANDMARKS</span>
                </div>

                <div className="py-1 w-full flex justify-center">
                  <HandLandmarkVisualizer
                    gesture={gesture}
                    accentColor={tokens.accentHex}
                    boneColor={tokens.svgBone}
                    nodeFill={tokens.svgNodeFill}
                    nodeStroke={tokens.svgNodeStroke}
                    badgeTextColor={isDark ? '#0A0B0D' : '#FFFFFF'}
                    showDistances={showDistanceRays}
                    showBoundingBox={showBoundingBox}
                    showLandmarkIndices={showIndices}
                  />
                </div>

                {/* Discoverable Overlay Controls */}
                <div className={`w-full flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t ${tokens.border} text-xs`}>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowBoundingBox((v) => !v)}
                      aria-pressed={showBoundingBox}
                      className={`min-h-[36px] px-2.5 py-1.5 border font-medium transition-colors ${tokens.focusRing} ${
                        showBoundingBox ? `${tokens.accentBorder} ${tokens.accentText}` : `${tokens.borderStrong} ${tokens.textMuted} ${tokens.hoverTextPrimary}`
                      }`}
                    >
                      BBox: {showBoundingBox ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDistanceRays((v) => !v)}
                      aria-pressed={showDistanceRays}
                      className={`min-h-[36px] px-2.5 py-1.5 border font-medium transition-colors ${tokens.focusRing} ${
                        showDistanceRays ? `${tokens.accentBorder} ${tokens.accentText}` : `${tokens.borderStrong} ${tokens.textMuted} ${tokens.hoverTextPrimary}`
                      }`}
                    >
                      Rays: {showDistanceRays ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowIndices((v) => !v)}
                      aria-pressed={showIndices}
                      className={`min-h-[36px] px-2.5 py-1.5 border font-medium transition-colors ${tokens.focusRing} ${
                        showIndices ? `${tokens.accentBorder} ${tokens.accentText}` : `${tokens.borderStrong} ${tokens.textMuted} ${tokens.hoverTextPrimary}`
                      }`}
                    >
                      IDs: {showIndices ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleCyclePreset}
                    className={`min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1.5 border font-medium transition-colors ${tokens.borderStrong} ${tokens.textMuted} ${tokens.hoverTextPrimary} ${tokens.hoverAccentBorder} ${tokens.focusRing}`}
                  >
                    <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Next</span>
                  </button>
                </div>
              </div>

              {/* Telemetry & Illustrative Output */}
              <div className="sm:col-span-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="ss-font-display font-semibold text-base">{gesture.label}</span>
                    <span className={`text-[11px] font-medium uppercase px-1.5 py-0.5 border ${tokens.borderStrong} ${tokens.textDim}`}>
                      {gesture.category}
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed ${tokens.textMuted}`}>{gesture.postureNote}</p>
                  {gesture.motionCaveat && (
                    <p
                      className={`text-[11px] mt-1.5 leading-snug ${
                        isDark ? 'text-[#FBBF24]' : 'text-[#92400E]'
                      }`}
                    >
                      Note: {gesture.motionCaveat}
                    </p>
                  )}
                </div>

                <div className={`border ${tokens.border} ${tokens.raised} p-3 space-y-1.5 ss-font-mono ss-tabular text-[11px]`}>
                  <div className={`${tokens.textDim} text-[10px] uppercase tracking-wider`}>
                    Sample 35-D Feature Slice
                  </div>
                  {meta.sampleAnglesDeg.map(([name, val]) => (
                    <div key={name} className="flex justify-between gap-2">
                      <span className={`${tokens.textMuted} truncate`}>{name}</span>
                      <span className="shrink-0">{val}°</span>
                    </div>
                  ))}
                  {meta.sampleDistancesNorm.map(([name, val]) => (
                    <div key={name} className="flex justify-between gap-2">
                      <span className={`${tokens.textMuted} truncate`}>{name}</span>
                      <span className={`${tokens.accentText} shrink-0`}>{val.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={`font-medium uppercase tracking-wider ${tokens.textDim}`}>Illustrative Output</span>
                    <span className={`ss-font-mono ss-tabular ${tokens.textDim}`}>400-TREE RF</span>
                  </div>
                  {meta.illustrativeScores.map((c) => (
                    <div key={c.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium">{c.label}</span>
                        <span className="ss-font-mono ss-tabular">{Math.round(c.score * 100)}%</span>
                      </div>
                      <div className={`h-1.5 w-full ${tokens.raised} border ${tokens.border}`}>
                        <div
                          className={`h-full ${tokens.accentBg}`}
                          style={{ width: `${Math.round(c.score * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Disclaimer Bar */}
            <div className={`border-t ${tokens.border} px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs ${tokens.textDim}`}>
              <span>Preset example · not live camera inference</span>
              <Link to="/app" className={`min-h-[32px] inline-flex items-center font-medium ${tokens.accentText} hover:underline ${tokens.focusRing}`}>
                Open live detector →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
