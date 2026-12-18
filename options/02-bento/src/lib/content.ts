import raw from '../data/content.json';

export interface Block {
  type: 'prose' | 'table' | 'callout' | 'code' | 'image' | 'heading' | 'collapse';
  html?: string;
  code?: string;
  lang?: string;
  depth?: number;
  id?: string;
  title?: string;
  titleHtml?: string;
  label?: string | null;
  labelHtml?: string | null;
  tone?: string;
  variant?: 'plain' | 'boxed';
  open?: boolean;
  blocks?: Block[];
  src?: string;
  alt?: string;
}

export interface Subsection {
  id: string;
  number: string;
  title: string;
  titleHtml: string;
  blocks: Block[];
}

export interface Section {
  id: string;
  number: string;
  index: number;
  title: string;
  titleHtml: string;
  lead: Block[];
  groups: Subsection[];
}

export interface ModuleEntry {
  id: string;
  slug: string;
  track: string;
  title: string;
  order: number;
  summary: string;
  hasSections: boolean;
  sections: Section[];
  preamble: Block[];
  stats: {
    sections: number;
    subsections: number;
    details: number;
    words: number;
    readTime: number;
  };
}

export interface Track {
  slug: string;
  label: string;
}

export interface Edition {
  id: string;
  name: string;
  version: string;
  group: 'base' | 'v2' | 'family' | 'full' | 'new' | 'v3';
  port: number;
  stack: string;
  tagline: string;
}

export interface ContentData {
  site: { name: string; description: string };
  tracks: Track[];
  editions: Edition[];
  modules: ModuleEntry[];
}

export const content = raw as unknown as ContentData;

export const TRACK_LABELS: Record<string, string> = Object.fromEntries(
  content.tracks.map((track) => [track.slug, track.label]),
);

export const TRACK_HUES: Record<string, number> = {
  prime: 268,
  seconde: 178,
  olimpiadi: 72,
  extra: 345,
};

export const SECTION_HUES = [268, 26, 178, 78, 305, 345];

export function hueForSection(section: Section): number {
  return SECTION_HUES[(section.index - 1) % SECTION_HUES.length];
}

export function findModule(id: string): ModuleEntry | undefined {
  return content.modules.find((module) => module.id === id);
}

export function modulesByTrack(): Array<{ track: Track; modules: ModuleEntry[] }> {
  return content.tracks
    .map((track) => ({
      track,
      modules: content.modules.filter((module) => module.track === track.slug),
    }))
    .filter((group) => group.modules.length > 0);
}
