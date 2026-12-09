import { UrlMatchResult, UrlSegment } from '@angular/router';
import { ApiIndex } from '../../data/api';

const VERSION = /^\d+\.\d+\.\d+$/;

/**
 * Matches every API reference URL:
 *   /api, /api/<package>, /api/<package>/<Type>          the latest release
 *   /api/<version>, /api/<version>/<package>/<Type>, …    an older release
 * A version starts with a digit; a package never does.
 */
export function apiMatcher(segments: UrlSegment[]): UrlMatchResult | null {
  if (segments[0]?.path !== 'api') return null;
  let rest = segments.slice(1);
  const posParams: Record<string, UrlSegment> = {};
  if (rest[0] && VERSION.test(rest[0].path)) {
    posParams['version'] = rest[0];
    rest = rest.slice(1);
  }
  if (rest.length > 2) return null;
  if (rest[0]) posParams['pkg'] = rest[0];
  if (rest[1]) posParams['type'] = rest[1];
  return { consumed: segments, posParams };
}

/**
 * The in-app URL of an API page (no trailing slash; canonical URLs add it).
 * The latest release's URLs carry no version.
 */
export function apiPath(
  version: string,
  latest: string,
  pkg?: string,
  type?: string,
): string {
  const parts = ['api'];
  if (version !== latest) parts.push(version);
  if (pkg) parts.push(pkg);
  if (pkg && type) parts.push(type);
  return `/${parts.join('/')}`;
}

/**
 * Where the version switcher goes: the same type (or package) in the chosen
 * release when it has one, otherwise that release's index.
 */
export function switchTarget(
  target: ApiIndex,
  latest: string,
  pkg?: string,
  type?: string,
): string {
  const targetPkg = target.packages.find((p) => p.name === pkg);
  if (pkg && type && targetPkg?.types.some((t) => t.name === type)) {
    return apiPath(target.version, latest, pkg, type);
  }
  if (pkg && !type && targetPkg) {
    return apiPath(target.version, latest, pkg);
  }
  return apiPath(target.version, latest);
}
