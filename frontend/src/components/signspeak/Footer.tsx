import { Link } from 'react-router-dom';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

export const Footer = () => {
  const { tokens } = useSignSpeakTheme();

  return (
    <footer className={`${tokens.canvas}`}>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs">
        <div className="space-y-1.5">
          <div className="ss-font-display font-semibold text-base">SignSpeak</div>
          <p className={tokens.textDim}>
            Real-time ASL hand gesture classification · 28 classes · 4,093 samples · MediaPipe + Random Forest
          </p>
        </div>

        <nav aria-label="Footer navigation" className={`flex flex-wrap items-center gap-x-5 gap-y-2 ${tokens.textMuted}`}>
          <a
            href="#how-it-works"
            className={`min-h-[36px] inline-flex items-center py-1.5 ${tokens.hoverTextPrimary} hover:underline underline-offset-4 transition-colors ${tokens.focusRing}`}
          >
            How It Works
          </a>
          <a
            href="#gesture-library"
            className={`min-h-[36px] inline-flex items-center py-1.5 ${tokens.hoverTextPrimary} hover:underline underline-offset-4 transition-colors ${tokens.focusRing}`}
          >
            Gesture Library
          </a>
          <a
            href="#engineering"
            className={`min-h-[36px] inline-flex items-center py-1.5 ${tokens.hoverTextPrimary} hover:underline underline-offset-4 transition-colors ${tokens.focusRing}`}
          >
            Engineering
          </a>
          <Link
            to="/app"
            className={`min-h-[36px] inline-flex items-center py-1.5 ${tokens.accentText} font-medium hover:underline underline-offset-4 transition-colors ${tokens.focusRing}`}
          >
            Launch Detector
          </Link>
        </nav>
      </div>
    </footer>
  );
};
