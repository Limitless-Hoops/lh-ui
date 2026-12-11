export * from './types.js';
export { company, teams } from './manifest.generated.js';

import { teams } from './manifest.generated.js';
import type { BrandFormat, BrandVariant, CompanyBrand, Team } from './types.js';

let brandBaseUrl = '/brand';

function normalizeBaseUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim();
  if (!trimmed || trimmed === '/') return '';
  return trimmed.replace(/\/+$/, '');
}

/**
 * Configure the runtime base URL for brand assets (e.g. a future S3/GCS CDN).
 * Defaults to '/brand' (served locally by the @lh/ui/vite plugin).
 */
export function configureBrand(opts: { baseUrl: string }): void {
  brandBaseUrl = normalizeBaseUrl(opts.baseUrl);
}

/**
 * Returns the current brand asset base URL configuration.
 */
export function getBrandConfig(): { baseUrl: string } {
  return { baseUrl: brandBaseUrl || '/' };
}

/**
 * Finds a team by id/slug (case-insensitive).
 */
export function getTeam(id: string): Team | undefined {
  const needle = id.trim().toLowerCase();
  return teams.find((t) => t.id.toLowerCase() === needle);
}

/**
 * Returns all teams belonging to a city (case-insensitive).
 */
export function getTeamsByCity(city: string): Team[] {
  const needle = city.trim().toLowerCase();
  return teams.filter((t) => t.city.toLowerCase() === needle);
}

/**
 * Returns all teams belonging to a state (case-insensitive).
 */
export function getTeamsByState(state: string): Team[] {
  const needle = state.trim().toLowerCase();
  return teams.filter((t) => t.state.toLowerCase() === needle);
}

/**
 * Resolves the URL for a given brand entity, variant, and optional format.
 * Defaults to 'jpg' for 'artwork' and 'svg' for all other variants.
 */
export function brandAssetUrl(
  entity: Team | CompanyBrand,
  variant: BrandVariant,
  format?: BrandFormat,
): string {
  const formats = entity.assets[variant];
  if (!formats) {
    throw new Error(`Brand "${entity.id}" does not have variant "${variant}".`);
  }

  const preferred: BrandFormat = format ?? (variant === 'artwork' ? 'jpg' : 'svg');
  const relPath =
    formats[preferred] ??
    (format === undefined ? formats.png ?? formats.svg ?? formats.jpg : undefined);

  if (!relPath) {
    const available = Object.keys(formats).join(', ');
    throw new Error(
      `Brand "${entity.id}" variant "${variant}" does not have format "${preferred}" (available: ${available}).`,
    );
  }

  return `${brandBaseUrl}/${relPath}`;
}
