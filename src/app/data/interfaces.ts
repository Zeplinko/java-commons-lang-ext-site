export type ProjectStatus = 'active' | 'incubating' | 'attic';

export interface MavenCoordinates {
  groupId: string; // 'org.zeplinko'
  artifactId: string; // 'commons-lang-ext'
}

export interface License {
  name: string; // 'Apache License 2.0'
  spdx: string; // 'Apache-2.0'
  url: string; // the library repo's LICENSE file
}

// src/assets/data/project.json: one object describing the library.
export interface ProjectInfo {
  id: string; // 'commons-lang-ext', also the subdomain
  name: string; // 'Commons Lang Ext'
  fullName: string; // 'Zeplinko Commons Lang Ext', used on first mention
  tagline: string; // one line
  status: ProjectStatus;
  javaBaseline: string; // '8', the oldest supported Java version
  license: License;
  maven: MavenCoordinates;
  repoUrl: string;
  issuesUrl: string;
  discussionsUrl: string; // the Q&A category
}

// src/assets/data/releases.json: stable releases, newest first. The latest
// release is releases[0]; it is never stored a second time.
export interface Release {
  version: string; // '1.3.2'
  date: string; // ISO date the release reached Maven Central
  headline: string; // one user-facing line
  javadocSha256: string; // pins the -javadoc.jar the API pages are built from
}

export type TeamRole = 'Maintainer' | 'Contributor';

// src/assets/data/team.json
export interface TeamMember {
  github: string; // handle, without @
  name?: string; // shown when set, otherwise the handle
  role: TeamRole;
}

export type BuildTool = 'maven' | 'gradle-kotlin' | 'gradle-groovy';
