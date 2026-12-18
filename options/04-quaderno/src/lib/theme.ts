import { ref } from 'vue';

export type ThemeName = 'light' | 'dark';

export const theme = ref<ThemeName>('light');

function applyTheme(): void {
  const isDark = theme.value === 'dark';
  const html = document.documentElement;
  html.classList.toggle('dark', isDark);
  html.dataset.theme = theme.value;
  html.style.colorScheme = isDark ? 'dark' : 'light';
}

export function initTheme(): void {
  try {
    const stored = localStorage.getItem('quaderno-theme');
    if (stored === 'dark' || stored === 'light') {
      theme.value = stored;
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      theme.value = 'dark';
    }
  } catch {
    // ignore
  }
  applyTheme();
}

export function toggleTheme(): void {
  theme.value = theme.value === 'dark' ? 'light' : 'dark';
  applyTheme();
  try {
    localStorage.setItem('quaderno-theme', theme.value);
  } catch {
    // ignore
  }
}
