// Search over the index scripts/build-docs.js writes
// (src/assets/docs/search-index.json): guides, their sections, and the latest
// release's types and members. Pure functions, so they're easy to test.

export type SearchKind = 'guide' | 'section' | 'type' | 'member';

export interface SearchEntry {
  k: SearchKind;
  /** Title: a guide, a section heading, a type, or "Type.member(Params)". */
  t: string;
  /** In-app URL. */
  u: string;
  /** Snippet: description or first sentence, as plain text. */
  s: string;
  /** Parent: the guide of a section, the type of a member. */
  p?: string;
  /** A member's name alone. */
  n?: string;
  /** "p" Preview, "d" Deprecated. */
  b?: string;
}

export interface SearchIndex {
  version: string;
  entries: SearchEntry[];
}

const KIND_WEIGHT: Record<SearchKind, number> = {
  guide: 8,
  type: 6,
  section: 3,
  member: 0,
};

function wordScore(word: string, title: string, parent: string, text: string) {
  if (title === word) return 60;
  if (title.startsWith(word)) return 30;
  if (new RegExp(`(^|[^a-z0-9])${escapeRegExp(word)}`).test(title)) return 20;
  if (title.includes(word)) return 12;
  if (parent.includes(word)) return 6;
  if (text.includes(word)) return 2;
  return 0;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Entries matching every word of the query, best first. "Type#member" or
 * "Type.member" goes straight to members: the type must start with the first
 * part and the member name with the second.
 */
export function search(
  entries: SearchEntry[],
  query: string,
  limit = 10,
): SearchEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored = new Map<SearchEntry, number>();

  const member = q.match(/^([a-z_][\w.]*?)[#.]([a-z_]\w*)?$/);
  if (member) {
    const [, type, name = ''] = member;
    for (const e of entries) {
      if (e.k !== 'member' || !e.p || !e.n) continue;
      const p = e.p.toLowerCase();
      const n = e.n.toLowerCase();
      if ((p === type || p.startsWith(type)) && n.startsWith(name)) {
        scored.set(e, 100 + (p === type ? 20 : 0) + (n === name ? 20 : 0));
      }
    }
  }

  const words = q.split(/\s+/);
  for (const e of entries) {
    const title = e.t.toLowerCase();
    const parent = (e.p ?? '').toLowerCase();
    const text = e.s.toLowerCase();
    let score = 0;
    for (const w of words) {
      const s = wordScore(w, title, parent, text);
      if (s === 0) {
        score = 0;
        break;
      }
      score += s;
    }
    if (score > 0) {
      score += KIND_WEIGHT[e.k];
      scored.set(e, Math.max(scored.get(e) ?? 0, score));
    }
  }

  return [...scored.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].t.length - b[0].t.length)
    .slice(0, limit)
    .map(([e]) => e);
}

/** "Guide" or "API", for the result list. */
export function kindLabel(kind: SearchKind): string {
  return kind === 'guide' || kind === 'section' ? 'Guide' : 'API';
}
