import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type SignSpeakTheme = 'dark' | 'light';

const STORAGE_KEY = 'signspeak-theme';

interface ThemeTokenClasses {
  canvas: string;
  surface: string;
  raised: string;
  border: string;
  borderStrong: string;
  borderBg: string;
  divideBorder: string;
  textPrimary: string;
  textMuted: string;
  textDim: string;
  hoverTextPrimary: string;
  hoverBorderStrong: string;
  hoverAccentBorder: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  btnPrimary: string;
  btnSecondary: string;
  navBg: string;
  gridClass: string;
  focusRing: string;
  focusRingInset: string;
  selection: string;
  svgBone: string;
  svgNodeFill: string;
  svgNodeStroke: string;
  accentHex: string;
}

const DARK_TOKENS: ThemeTokenClasses = {
  canvas: 'bg-[#0A0B0D] text-[#F4F5F7]',
  surface: 'bg-[#111316]',
  raised: 'bg-[#181B20]',
  border: 'border-[#1F2328]',
  borderStrong: 'border-[#2A2F36]',
  borderBg: 'bg-[#1F2328]',
  divideBorder: 'divide-[#1F2328]',
  textPrimary: 'text-[#F4F5F7]',
  textMuted: 'text-[#B8BFC7]',
  textDim: 'text-[#9CA3AF]',
  hoverTextPrimary: 'hover:text-[#F4F5F7]',
  hoverBorderStrong: 'hover:border-[#2A2F36]',
  hoverAccentBorder: 'hover:border-[#00E5FF]',
  accentText: 'text-[#00E5FF]',
  accentBg: 'bg-[#00E5FF] text-[#0A0B0D]',
  accentBorder: 'border-[#00E5FF]',
  btnPrimary: 'bg-[#F4F5F7] text-[#0A0B0D] hover:bg-[#00E5FF]',
  btnSecondary: 'border border-[#2A2F36] bg-[#111316] text-[#F4F5F7] hover:border-[#00E5FF]',
  navBg: 'bg-[#0A0B0D]/[0.92]',
  gridClass: 'ss-grid-dark',
  focusRing:
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#00E5FF] focus-visible:ring-offset-[#0A0B0D]',
  focusRingInset:
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00E5FF]',
  selection: 'selection:bg-[#00E5FF]/25 selection:text-[#F4F5F7]',
  svgBone: '#E5E7EB',
  svgNodeFill: '#111316',
  svgNodeStroke: '#00E5FF',
  accentHex: '#00E5FF',
};

const LIGHT_TOKENS: ThemeTokenClasses = {
  canvas: 'bg-[#FAFBFC] text-[#0A0B0D]',
  surface: 'bg-[#FFFFFF]',
  raised: 'bg-[#F4F5F7]',
  border: 'border-[#E5E7EB]',
  borderStrong: 'border-[#D1D5DB]',
  borderBg: 'bg-[#E5E7EB]',
  divideBorder: 'divide-[#E5E7EB]',
  textPrimary: 'text-[#0A0B0D]',
  textMuted: 'text-[#4B5563]',
  textDim: 'text-[#4B5563]',
  hoverTextPrimary: 'hover:text-[#0A0B0D]',
  hoverBorderStrong: 'hover:border-[#D1D5DB]',
  hoverAccentBorder: 'hover:border-[#007A87]',
  accentText: 'text-[#007A87]',
  accentBg: 'bg-[#007A87] text-[#FFFFFF]',
  accentBorder: 'border-[#007A87]',
  btnPrimary: 'bg-[#0A0B0D] text-[#FFFFFF] hover:bg-[#007A87]',
  btnSecondary: 'border border-[#D1D5DB] bg-[#FFFFFF] text-[#0A0B0D] hover:border-[#007A87]',
  navBg: 'bg-[#FAFBFC]/[0.92]',
  gridClass: 'ss-grid-light',
  focusRing:
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#007A87] focus-visible:ring-offset-[#FAFBFC]',
  focusRingInset:
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#007A87]',
  selection: 'selection:bg-[#007A87]/20 selection:text-[#0A0B0D]',
  svgBone: '#1F2937',
  svgNodeFill: '#FFFFFF',
  svgNodeStroke: '#007A87',
  accentHex: '#007A87',
};

interface SignSpeakThemeContextValue {
  theme: SignSpeakTheme;
  isDark: boolean;
  setTheme: (theme: SignSpeakTheme) => void;
  toggleTheme: () => void;
  tokens: ThemeTokenClasses;
}

const SignSpeakThemeContext = createContext<SignSpeakThemeContextValue | null>(null);

function readInitialTheme(): SignSpeakTheme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'dark';
}

export const SignSpeakThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setThemeState] = useState<SignSpeakTheme>(readInitialTheme);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
    document.documentElement.setAttribute('data-signspeak-theme', theme);
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const setTheme = (next: SignSpeakTheme) => setThemeState(next);
  const toggleTheme = () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const tokens = theme === 'dark' ? DARK_TOKENS : LIGHT_TOKENS;

  return (
    <SignSpeakThemeContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        setTheme,
        toggleTheme,
        tokens,
      }}
    >
      {children}
    </SignSpeakThemeContext.Provider>
  );
};

export const useSignSpeakTheme = () => {
  const ctx = useContext(SignSpeakThemeContext);
  if (!ctx) {
    throw new Error('useSignSpeakTheme must be used within SignSpeakThemeProvider');
  }
  return ctx;
};
