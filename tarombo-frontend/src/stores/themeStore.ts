import { create } from 'zustand';

export type Theme = 'dark' | 'light';

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const getInitialTheme = (): Theme => {
  const saved = localStorage.getItem('tarombo-theme');
  if (saved === 'light' || saved === 'dark') return saved;
  // Default to dark
  return 'dark';
};

export const useThemeStore = create<ThemeState>((set) => ({
  theme: getInitialTheme(),

  toggleTheme: () => set((state) => {
    const next = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('tarombo-theme', next);
    document.documentElement.setAttribute('data-theme', next);
    return { theme: next };
  }),

  setTheme: (theme) => {
    localStorage.setItem('tarombo-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    set({ theme });
  }
}));
