export type Theme = 'dark';
export const THEME_STORAGE_KEY = 'khs-lg-theme';

export function getInitialTheme(): Theme {
  return 'dark';
}

export function applyTheme(_theme?: Theme) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.remove('theme-light');
  document.documentElement.dataset.theme = 'dark';
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(THEME_STORAGE_KEY);
  }
}

export function useTheme() {
  return {
    theme: 'dark' as Theme,
    toggleTheme: () => {
      applyTheme();
    }
  };
}
