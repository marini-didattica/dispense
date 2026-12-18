import { writable } from 'svelte/store';

export type ThemeName = 'light' | 'sepia' | 'dark';
export type FontName = 'atkinson' | 'dyslexic' | 'system';
export type SizeName = 1 | 2 | 3 | 4;
export type SpacingName = 'normal' | 'wide' | 'extra';
export type AlignName = 'left' | 'justify';

export interface Settings {
  theme: ThemeName;
  font: FontName;
  size: SizeName;
  spacing: SpacingName;
  align: AlignName;
}

const STORAGE_KEY = 'focus-settings';

const DEFAULTS: Settings = {
  theme: 'light',
  font: 'atkinson',
  size: 2,
  spacing: 'normal',
  align: 'left',
};

const THEMES: ThemeName[] = ['light', 'sepia', 'dark'];
const FONTS: FontName[] = ['atkinson', 'dyslexic', 'system'];
const SIZES: SizeName[] = [1, 2, 3, 4];
const SPACINGS: SpacingName[] = ['normal', 'wide', 'extra'];
const ALIGNS: AlignName[] = ['left', 'justify'];

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      theme: THEMES.includes(parsed.theme as ThemeName)
        ? (parsed.theme as ThemeName)
        : DEFAULTS.theme,
      font: FONTS.includes(parsed.font as FontName)
        ? (parsed.font as FontName)
        : DEFAULTS.font,
      size: SIZES.includes(parsed.size as SizeName)
        ? (parsed.size as SizeName)
        : DEFAULTS.size,
      spacing: SPACINGS.includes(parsed.spacing as SpacingName)
        ? (parsed.spacing as SpacingName)
        : DEFAULTS.spacing,
      align: ALIGNS.includes(parsed.align as AlignName)
        ? (parsed.align as AlignName)
        : DEFAULTS.align,
    };
  } catch {
    return DEFAULTS;
  }
}

export const settings = writable<Settings>(loadSettings());

function applySettings(value: Settings): void {
  const html = document.documentElement;
  html.dataset.theme = value.theme;
  html.dataset.font = value.font;
  html.dataset.size = String(value.size);
  html.dataset.spacing = value.spacing;
  html.dataset.align = value.align;
  html.style.colorScheme = value.theme === 'dark' ? 'dark' : 'light';
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in some private contexts.
  }
}

settings.subscribe(applySettings);
