import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useSignSpeakTheme } from '@/theme/SignSpeakThemeProvider';

export const Navbar = () => {
  const { isDark, toggleTheme, tokens } = useSignSpeakTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navLinks = [
    { href: '#how-it-works', label: 'How It Works' },
    { href: '#gesture-library', label: 'Gesture Library' },
    { href: '#engineering', label: 'Engineering' },
    { href: '#detector-preview', label: 'Detector' },
  ];

  return (
    <header className={`sticky top-0 z-40 border-b ${tokens.border} ${tokens.navBg} backdrop-blur-md`}>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <a
            href="#top"
            className={`ss-font-display font-semibold tracking-tight text-lg min-h-[36px] inline-flex items-center gap-2.5 ${tokens.focusRing}`}
          >
            {/* Custom minimal geometric landmark mark */}
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect x="1" y="1" width="18" height="18" stroke={tokens.accentHex} strokeWidth="1.5" />
              <line x1="10" y1="15" x2="6" y2="9" stroke="currentColor" strokeWidth="1.4" />
              <line x1="10" y1="15" x2="10" y2="5" stroke="currentColor" strokeWidth="1.4" />
              <line x1="10" y1="15" x2="14" y2="7" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="10" cy="15" r="1.6" fill={tokens.accentHex} />
              <circle cx="6" cy="9" r="1.3" fill={tokens.accentHex} />
              <circle cx="10" cy="5" r="1.3" fill={tokens.accentHex} />
              <circle cx="14" cy="7" r="1.3" fill={tokens.accentHex} />
            </svg>
            <span>SignSpeak</span>
          </a>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5 text-sm">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap min-h-[36px] inline-flex items-center px-1.5 py-2 ${tokens.textMuted} ${tokens.hoverTextPrimary} hover:underline underline-offset-4 transition-colors ${tokens.focusRing}`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className={`min-w-[44px] min-h-[44px] lg:min-w-[36px] lg:min-h-[36px] inline-flex items-center justify-center border ${tokens.borderStrong} ${tokens.surface} ${tokens.hoverAccentBorder} transition-colors ${tokens.focusRing}`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            to="/app"
            className={`hidden sm:inline-flex items-center gap-2 whitespace-nowrap min-h-[36px] px-4 py-2 text-sm font-semibold transition-colors ${tokens.btnPrimary} ${tokens.focusRing}`}
          >
            <span>Launch Detector</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className={`lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center border ${tokens.borderStrong} ${tokens.surface} ${tokens.hoverAccentBorder} transition-colors ${tokens.focusRing}`}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className={`lg:hidden border-t ${tokens.border} ${tokens.surface} px-4 sm:px-8 py-4 space-y-3 text-sm`}
        >
          <nav aria-label="Mobile navigation" className="space-y-1">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`min-h-[44px] flex items-center py-2 font-medium ${tokens.textMuted} ${tokens.hoverTextPrimary} transition-colors ${tokens.focusRing}`}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className={`pt-3 border-t ${tokens.border}`}>
            <Link
              to="/app"
              onClick={() => setMobileMenuOpen(false)}
              className={`inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2.5 font-semibold transition-colors ${tokens.btnPrimary} ${tokens.focusRing}`}
            >
              <span>Launch Detector</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
