import { of } from 'rxjs';
import { ProjectInfo, Release, TeamMember } from './interfaces';
import { DataService } from '../shared/services/data.service';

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
