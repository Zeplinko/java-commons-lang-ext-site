import { BuildTool, MavenCoordinates, Release } from '../../data/interfaces';

/** The newest release; releases.json is kept newest first. */
export function latestRelease(releases: Release[]): Release | null {
  return releases[0] ?? null;
}

/** The newest `count` releases. */
export function recentReleases(releases: Release[], count: number): Release[] {
  return releases.slice(0, Math.max(0, count));
}

/** The dependency declaration for one build tool. */
export function installSnippet(
  tool: BuildTool,
  coords: MavenCoordinates,
  version: string,
): string {
  const gav = `${coords.groupId}:${coords.artifactId}:${version}`;
  switch (tool) {
    case 'maven':
      return [
        '<dependency>',
        `  <groupId>${coords.groupId}</groupId>`,
        `  <artifactId>${coords.artifactId}</artifactId>`,
        `  <version>${version}</version>`,
        '</dependency>',
      ].join('\n');
    case 'gradle-kotlin':
      return ['dependencies {', `    implementation("${gav}")`, '}'].join('\n');
    case 'gradle-groovy':
      return ['dependencies {', `    implementation '${gav}'`, '}'].join('\n');
  }
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * The same dependency declaration as installSnippet, with the token spans the
 * light code theme colours (tag names as keywords, Gradle strings as strings).
 */
export function installSnippetHtml(
  tool: BuildTool,
  coords: MavenCoordinates,
  version: string,
): string {
  const code = escapeHtml(installSnippet(tool, coords, version));
  if (tool === 'maven') {
    return code.replace(
      /&lt;(\/?)([a-zA-Z]+)&gt;/g,
      '&lt;$1<span class="token keyword">$2</span>&gt;',
    );
  }
  return code.replace(
    /("[^"]*"|'[^']*')/g,
    '<span class="token string">$1</span>',
  );
}
