import { UrlSegment } from '@angular/router';
import { apiMatcher, apiPath, switchTarget } from './api-routes';
import { API_INDEX, API_INDEX_OLD } from '../../data/test-fixtures';

const segs = (url: string) =>
  url
    .split('/')
    .filter(Boolean)
    .map((p) => new UrlSegment(p, {}));

const params = (url: string) => {
  const match = apiMatcher(segs(url));
  return match
    ? Object.fromEntries(
        Object.entries(match.posParams ?? {}).map(([k, v]) => [k, v.path]),
      )
    : null;
};

describe('apiMatcher', () => {
  it('matches the latest release without a version', () => {
    expect(params('/api')).toEqual({});
    expect(params('/api/core')).toEqual({ pkg: 'core' });
    expect(params('/api/util.function/ThrowingFunction')).toEqual({
      pkg: 'util.function',
      type: 'ThrowingFunction',
    });
    expect(params('/api/util.resilience/Retryable.Outcome')).toEqual({
      pkg: 'util.resilience',
      type: 'Retryable.Outcome',
    });
  });

  it('tells a version from a package', () => {
    expect(params('/api/1.2.0')).toEqual({ version: '1.2.0' });
    expect(params('/api/1.2.0/core/Try')).toEqual({
      version: '1.2.0',
      pkg: 'core',
      type: 'Try',
    });
  });

  it('leaves other URLs alone', () => {
    expect(params('/docs/try')).toBeNull();
    expect(params('/api/core/Try/extra')).toBeNull();
  });
});

describe('apiPath', () => {
  it('drops the version for the latest release', () => {
    expect(apiPath('2.0.0', '2.0.0')).toBe('/api');
    expect(apiPath('2.0.0', '2.0.0', 'core', 'Box')).toBe('/api/core/Box');
    expect(apiPath('1.0.0', '2.0.0', 'core')).toBe('/api/1.0.0/core');
  });
});

describe('switchTarget', () => {
  it('keeps the type when the release has it', () => {
    expect(switchTarget(API_INDEX_OLD, '2.0.0', 'core', 'Box')).toBe(
      '/api/1.0.0/core/Box',
    );
    expect(switchTarget(API_INDEX, '2.0.0', 'core', 'Crate')).toBe(
      '/api/core/Crate',
    );
  });

  it("falls back to the release's index when the type is missing", () => {
    expect(switchTarget(API_INDEX_OLD, '2.0.0', 'core', 'Crate')).toBe(
      '/api/1.0.0',
    );
    expect(switchTarget(API_INDEX_OLD, '2.0.0', 'nope')).toBe('/api/1.0.0');
  });

  it('keeps a package page on its package', () => {
    expect(switchTarget(API_INDEX_OLD, '2.0.0', 'core')).toBe(
      '/api/1.0.0/core',
    );
  });
});
