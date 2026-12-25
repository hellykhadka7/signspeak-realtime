import { SIGNSPEAK_STATS } from '@/data/signspeakCatalog';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

export const StatsStrip = () => {
  const { tokens } = useSignSpeakTheme();

  return (
    <section aria-label="Technical specifications" className={`border-b ${tokens.border} ${tokens.surface}`}>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px ${tokens.borderBg} border-x ${tokens.border}`}>
          {SIGNSPEAK_STATS.map((stat, idx) => (
            <div
              key={stat.label}
              className={`p-4 sm:p-6 ${tokens.surface} ${
                idx === SIGNSPEAK_STATS.length - 1 ? 'col-span-2 sm:col-span-1' : ''
              }`}
            >
              <div className={`ss-font-display ss-tabular text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight ${tokens.accentText}`}>
                {stat.value}
              </div>
              <div className="text-sm font-medium mt-1">{stat.label}</div>
              <p className={`text-xs mt-1.5 leading-relaxed ${tokens.textMuted}`}>{stat.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
