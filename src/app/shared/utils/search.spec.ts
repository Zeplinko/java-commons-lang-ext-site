import { SearchEntry, kindLabel, search } from './search';

const E: SearchEntry[] = [
  {
    k: 'guide',
    t: 'Try',
    u: '/docs/try',
    s: 'Run code that may throw and keep the exception.',
  },
  {
    k: 'section',
    t: 'Recovering from failures',
    p: 'Try',
    u: '/docs/try#recovering-from-failures',
    s: 'recover replaces any failure.',
  },
  { k: 'type', t: 'Try', u: '/api/core/Try', s: 'An immutable container.' },
  {
    k: 'member',
    t: 'Try.recover(Function)',
    n: 'recover',
    p: 'Try',
    u: '/api/core/Try#recover-a-',
    s: 'Recovers from a failure.',
  },
  {
    k: 'member',
    t: 'Try.recover(Class, Function)',
    n: 'recover',
    p: 'Try',
    u: '/api/core/Try#recover-b-',
    s: 'Recovers from one type.',
  },
  {
    k: 'member',
    t: 'Result.recover(Function)',
    n: 'recover',
    p: 'Result',
    u: '/api/core/Result#recover-a-',
    s: 'Replaces an error.',
  },
  {
    k: 'type',
    t: 'Retryable',
    u: '/api/util.resilience/Retryable',
    s: 'Executes a Callable with retry semantics.',
    b: 'p',
  },
  {
    k: 'member',
    t: 'Retryable.backoff(BackoffStrategy)',
    n: 'backoff',
    p: 'Retryable',
    u: '/api/util.resilience/Retryable#backoff-x-',
    s: 'Sets the backoff strategy.',
  },
];

const titles = (q: string) => search(E, q).map((e) => `${e.k}:${e.t}`);

describe('search', () => {
  it('finds nothing for an empty query', () => {
    expect(search(E, '   ')).toEqual([]);
  });

  it('ranks a guide and a type above their members', () => {
    const r = titles('try');
    expect(r.slice(0, 2)).toEqual(['guide:Try', 'type:Try']);
    expect(r).toContain('member:Try.recover(Function)');
  });

  it('matches case-insensitively, every word, in any order', () => {
    expect(titles('FAILURES recovering')).toEqual([
      'section:Recovering from failures',
    ]);
    expect(titles('recovering nothing')).toEqual([]);
  });

  it('goes straight to members for Type#member and Type.member', () => {
    expect(titles('Try#recover').slice(0, 2)).toEqual([
      'member:Try.recover(Function)',
      'member:Try.recover(Class, Function)',
    ]);
    expect(titles('try.rec')[0]).toBe('member:Try.recover(Function)');
    expect(titles('Result#recover')[0]).toBe('member:Result.recover(Function)');
  });

  it('searches the snippets too', () => {
    expect(titles('backoff')[0]).toBe(
      'member:Retryable.backoff(BackoffStrategy)',
    );
    expect(titles('callable')).toEqual(['type:Retryable']);
  });

  it('caps the results', () => {
    expect(search(E, 'r', 3).length).toBe(3);
  });

  it('labels guides and API entries', () => {
    expect(kindLabel('section')).toBe('Guide');
    expect(kindLabel('member')).toBe('API');
  });
});
