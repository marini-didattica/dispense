export const SITE_NAME = 'Marini didattica';

export const SITE_DESCRIPTION =
  'Dispense e appunti delle lezioni, in formato consultabile e ricercabile.';

/** Order and labels of the class/project groups shown on the landing page. */
export const TRACKS = [
  { slug: 'prime', label: 'Prime' },
  { slug: 'seconde', label: 'Seconde' },
  { slug: 'olimpiadi', label: 'Olimpiadi' },
  { slug: 'extra', label: 'Extra' },
] as const;

export type TrackSlug = (typeof TRACKS)[number]['slug'];

export const TRACK_LABELS: Record<TrackSlug, string> = Object.fromEntries(
  TRACKS.map((track) => [track.slug, track.label]),
) as Record<TrackSlug, string>;

export const TRACK_ORDER: Record<TrackSlug, number> = Object.fromEntries(
  TRACKS.map((track, index) => [track.slug, index]),
) as Record<TrackSlug, number>;
