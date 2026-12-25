import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { PIPELINE_STAGES, PLAIN_THREE_STAGES } from '@/data/signspeakCatalog';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

export const HowItWorksSection = () => {
  const { tokens } = useSignSpeakTheme();
  const [activeStep, setActiveStep] = useState(2);
  const [showPipelineDetail, setShowPipelineDetail] = useState(false);

  return (
    <section id="how-it-works" className={`scroll-mt-20 border-b ${tokens.border}`}>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-20 lg:py-24 space-y-10">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="ss-font-display text-3xl sm:text-4xl font-semibold tracking-tight">
              Geometric hand coordinates, not raw pixel guessing.
            </h2>
          </div>
          <p className={`text-sm sm:text-base max-w-lg ${tokens.textMuted}`}>
            Three straightforward steps take a webcam image from raw pixels to a stabilized gesture prediction.
          </p>
        </div>

        {/* Wispr-inspired Plain-Language 3 Primary Stages */}
        <div className={`grid md:grid-cols-3 gap-px ${tokens.borderBg} border ${tokens.borderStrong}`}>
          {PLAIN_THREE_STAGES.map((stage) => (
            <div
              key={stage.number}
              className={`p-6 sm:p-7 space-y-3 ${tokens.surface}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-semibold uppercase tracking-wider ${tokens.accentText}`}>
                  {stage.number} · {stage.verb}
                </span>
                <span className={`text-xs px-2 py-0.5 border ${tokens.borderStrong} ${tokens.textDim}`}>
                  {stage.technicalChip}
                </span>
              </div>
              <h3 className="ss-font-display text-xl font-semibold">{stage.title}</h3>
              <p className={`text-sm leading-relaxed ${tokens.textMuted}`}>{stage.summary}</p>
            </div>
          ))}
        </div>

        {/* Progressive-Disclosure 5-Stage Pipeline Inspector */}
        <div className={`border ${tokens.borderStrong} ${tokens.surface}`}>
          <button
            type="button"
            onClick={() => setShowPipelineDetail((v) => !v)}
            aria-expanded={showPipelineDetail}
            aria-controls="pipeline-inspector-panel"
            className={`w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left border-b transition-colors ${
              showPipelineDetail ? tokens.border : 'border-transparent'
            } ${tokens.hoverTextPrimary} ${tokens.focusRingInset}`}
          >
            <div>
              <span className={`text-xs font-semibold uppercase tracking-wider ${tokens.accentText}`}>
                Technical Pipeline Inspector
              </span>
              <p className="text-sm font-medium mt-0.5">
                Inspect all 5 underlying stages: Webcam → 21 landmarks → 35 features → 400-tree Random Forest → 7-vote smoothing
              </p>
            </div>
            {showPipelineDetail ? (
              <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
          </button>

          {showPipelineDetail && (
            <div id="pipeline-inspector-panel" className="grid lg:grid-cols-12">
              <div className={`lg:col-span-5 divide-y ${tokens.divideBorder} border-b lg:border-b-0 lg:border-r ${tokens.border}`}>
                {PIPELINE_STAGES.map((stage, idx) => {
                  const active = idx === activeStep;
                  return (
                    <button
                      key={stage.step}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setActiveStep(idx)}
                      className={`w-full text-left p-4 sm:px-5 flex items-center justify-between gap-3 transition-colors ${tokens.focusRingInset} ${
                        active ? tokens.raised : tokens.hoverTextPrimary
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-1.5 h-1.5 shrink-0 ${active ? tokens.accentBg : tokens.borderBg}`}
                          aria-hidden="true"
                        />
                        <span className={`ss-font-mono ss-tabular text-xs shrink-0 ${active ? tokens.accentText : tokens.textDim}`}>
                          {stage.step}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm truncate">{stage.title}</div>
                          <div className={`text-xs truncate ${tokens.textMuted}`}>{stage.shortLabel}</div>
                        </div>
                      </div>
                      <span className={`ss-font-mono ss-tabular text-[11px] px-2 py-0.5 border ${tokens.borderStrong} shrink-0`}>
                        {stage.specBadge}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`ss-font-mono ss-tabular text-xs ${tokens.accentText}`}>
                      STAGE {PIPELINE_STAGES[activeStep].step} / 05
                    </span>
                    <span className={`ss-font-mono ss-tabular text-xs px-2 py-0.5 border ${tokens.borderStrong}`}>
                      {PIPELINE_STAGES[activeStep].specBadge}
                    </span>
                  </div>
                  <h3 className="ss-font-display text-2xl font-semibold">
                    {PIPELINE_STAGES[activeStep].title}
                  </h3>
                  <p className={`text-sm sm:text-base leading-relaxed ${tokens.textMuted}`}>
                    {PIPELINE_STAGES[activeStep].summary}
                  </p>
                </div>

                <div className={`border ${tokens.border} ${tokens.raised} p-4 ss-font-mono ss-tabular text-xs space-y-2`}>
                  <div className={tokens.textDim}>VERIFIED DATAFLOW</div>
                  <div className="flex flex-wrap items-center gap-1.5 leading-relaxed">
                    <span>Webcam</span>
                    <span className={tokens.accentText}>→</span>
                    <span>MediaPipe (21 landmarks)</span>
                    <span className={tokens.accentText}>→</span>
                    <span>15 angles + 20 normalized distances</span>
                    <span className={tokens.accentText}>→</span>
                    <span>35-D vector</span>
                    <span className={tokens.accentText}>→</span>
                    <span>400-tree Random Forest</span>
                    <span className={tokens.accentText}>→</span>
                    <span>7-prediction smoothing</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
