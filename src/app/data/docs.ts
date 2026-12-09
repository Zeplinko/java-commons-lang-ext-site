// The guide data scripts/build-docs.js writes into src/assets/docs/ from
// docs/*.md.
import { ApiBadges } from './api';

export interface GuideRef {
  title: string;
  /** In-app path: /docs or /docs/<slug>. */
  link: string;
}

export interface DocsManifest {
  /** The release the guides describe. */
  version: string;
  sections: { title: string; guides: (GuideRef & { slug: string })[] }[];
}

export type GuideBlock =
  | { type: 'html'; html: string }
  | { type: 'sample'; id: string; code: string; html: string }
  | { type: 'install-card' };

export interface GuidePage extends GuideRef {
  slug: string;
  description: string;
  section: string;
  /** The API type the guide is about, when it has one. */
  api: {
    name: string;
    qualified: string;
    link: string;
    badges: ApiBadges;
  } | null;
  headings: { id: string; label: string }[];
  blocks: GuideBlock[];
  prev?: GuideRef;
  next?: GuideRef;
  editUrl: string;
}
