import { of } from 'rxjs';
import { ProjectInfo, Release, TeamMember } from './interfaces';
import { ApiIndex, ApiType, ApiVersions } from './api';
import { DocsManifest, GuidePage } from './docs';
import { DataService } from '../shared/services/data.service';
import { ApiService } from '../shared/services/api.service';
import { DocsService } from '../shared/services/docs.service';

export const PROJECT_FIXTURE: ProjectInfo = {
  id: 'alpha-lib',
  name: 'Alpha Lib',
  fullName: 'Zeplinko Alpha Lib',
  tagline: 'Alpha does one thing well.',
  status: 'active',
  javaBaseline: '8',
  license: {
    name: 'Apache License 2.0',
    spdx: 'Apache-2.0',
    url: 'https://example.com/alpha/LICENSE',
  },
  maven: { groupId: 'org.example', artifactId: 'alpha-lib' },
  repoUrl: 'https://example.com/alpha',
  issuesUrl: 'https://example.com/alpha/issues',
  discussionsUrl: 'https://example.com/alpha/discussions',
};

// Newest first, as releases.json is.
export const RELEASE_FIXTURES: Release[] = [
  {
    version: '2.1.0',
    date: '2026-03-02',
    headline: 'Second minor',
    javadocSha256: 'a'.repeat(64),
  },
  {
    version: '2.0.0',
    date: '2025-11-20',
    headline: 'Second major',
    javadocSha256: 'b'.repeat(64),
  },
  {
    version: '1.0.0',
    date: '2024-01-05',
    headline: 'First stable release',
    javadocSha256: 'c'.repeat(64),
  },
];

export const TEAM_FIXTURES: TeamMember[] = [
  { github: 'maintainer-one', name: 'Maintainer One', role: 'Maintainer' },
  { github: 'contributor-two', role: 'Contributor' },
];

export const STUB_DATA_SERVICE: Pick<
  DataService,
  'project$' | 'releases$' | 'team$'
> = {
  project$: of(PROJECT_FIXTURE),
  releases$: of(RELEASE_FIXTURES),
  team$: of(TEAM_FIXTURES),
};

// API data in the shape scripts/build-api.js writes.
export const API_VERSIONS: ApiVersions = {
  latest: '2.0.0',
  base: 'org.example.lib',
  versions: ['2.0.0', '1.0.0'],
};

const badges = (since?: string, preview = false, deprecated = false) => ({
  since,
  preview,
  deprecated,
});

export const API_INDEX: ApiIndex = {
  version: '2.0.0',
  packages: [
    {
      name: 'core',
      fullName: 'org.example.lib.core',
      types: [
        {
          name: 'Box',
          fullName: 'Box<T>',
          kind: 'class',
          firstSentence: 'Holds a value.',
          badges: badges(),
        },
        {
          name: 'Crate',
          fullName: 'Crate',
          kind: 'class',
          firstSentence: 'Holds many values.',
          badges: badges('2.0.0', true),
        },
      ],
    },
  ],
  changes: {
    since: '1.0.0',
    newTypes: [{ type: 'Crate', package: 'org.example.lib.core' }],
    newMembers: [],
    deprecated: [],
  },
};

export const API_INDEX_OLD: ApiIndex = {
  version: '1.0.0',
  packages: [
    { ...API_INDEX.packages[0], types: [API_INDEX.packages[0].types[0]] },
  ],
  changes: null,
};

export const API_TYPE: ApiType = {
  ...API_INDEX.packages[0].types[0],
  package: 'org.example.lib.core',
  shortPackage: 'core',
  signatureHtml: 'public class <span>Box&lt;T&gt;</span>',
  signature: 'public class Box<T>',
  annotations: [],
  inheritance: ['java.lang.Object', 'org.example.lib.core.Box&lt;T&gt;'],
  relations: { 'Type Parameters': ['<code>T</code> - the value type'] },
  descriptionHtml:
    'Holds a value. See <a href="/api/core/Crate/#of-T-">Crate.of</a>.',
  tags: {},
  sections: [
    {
      id: 'static-methods',
      members: [
        {
          anchor: 'make-T-',
          name: 'make',
          signatureHtml: 'public static Box make(T value)',
          signature: 'public static Box make(T value)',
          static: true,
          annotations: [],
          firstSentence: 'Makes a box.',
          descriptionHtml: 'Makes a box holding the value.',
          tags: { Parameters: ['<code>value</code> - the value'] },
          badges: badges(),
        },
      ],
    },
    {
      id: 'methods',
      members: [
        {
          anchor: 'old--',
          name: 'old',
          signatureHtml: 'public void old()',
          signature: 'public void old()',
          static: false,
          annotations: [],
          deprecatedHtml: 'Use <code>make</code>',
          firstSentence: 'Use <code>make</code>',
          descriptionHtml: 'Does the old thing.',
          tags: {},
          badges: badges(undefined, false, true),
        },
      ],
    },
  ],
  inherited: [],
};

export const STUB_API_SERVICE: Pick<
  ApiService,
  'versions$' | 'index' | 'type'
> = {
  versions$: of(API_VERSIONS),
  index: (version: string) =>
    of(version === '1.0.0' ? API_INDEX_OLD : API_INDEX),
  // The requested type, with the fixture's content.
  type: (_version: string, _pkg: string, type: string) =>
    of(
      type === API_TYPE.name
        ? API_TYPE
        : { ...API_TYPE, name: type, fullName: type },
    ),
};

// Guide data in the shape scripts/build-docs.js writes.
export const DOCS_MANIFEST: DocsManifest = {
  version: '2.1.0',
  sections: [
    {
      title: 'Getting started',
      guides: [
        { slug: 'introduction', title: 'Introduction', link: '/docs' },
        {
          slug: 'quick-start',
          title: 'Quick start',
          link: '/docs/quick-start',
        },
      ],
    },
  ],
};

export const GUIDE_PAGE: GuidePage = {
  slug: 'quick-start',
  link: '/docs/quick-start',
  title: 'Quick start',
  description: 'One example per type.',
  section: 'Getting started',
  api: null,
  headings: [{ id: 'boxes', label: 'Boxes' }],
  blocks: [
    {
      type: 'html',
      html: '<h2 id="boxes">Boxes</h2><p>See <a class="api-ref" href="/api/core/Box/"><code>Box</code></a>.</p>',
    },
    {
      type: 'sample',
      id: 'demo/box',
      code: 'Box<String> b = Box.make("x");',
      html: '<span class="token class-name">Box</span>',
    },
    { type: 'install-card' },
  ],
  prev: { title: 'Introduction', link: '/docs' },
  editUrl: 'https://example.com/edit/docs/quick-start.md',
};

export const STUB_DOCS_SERVICE: Pick<DocsService, 'manifest$' | 'page'> = {
  manifest$: of(DOCS_MANIFEST),
  page: () => of(GUIDE_PAGE),
};
