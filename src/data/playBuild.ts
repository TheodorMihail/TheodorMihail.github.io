/**
 * Stamp for the committed Orbit Flint WebGL build.
 *
 * Update these whenever the build under public/play/orbit-flint is replaced.
 * `version` mirrors bundleVersion in the game's ProjectSettings; `updated` is
 * the date the build was put on the site, in ISO form so the rendered format
 * stays independent of it; `sizeMb` is the download size quoted on the poster.
 */
export const PLAY_BUILD = {
  version: '0.1.0',
  updated: '2026-12-14',
  sizeMb: 78,
} as const;

/** Fixed locale, so the output does not vary with the build machine. */
export function formatBuildDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));
}
