import {
  installSnippet,
  installSnippetHtml,
  latestRelease,
  recentReleases,
} from './releases';
import { RELEASE_FIXTURES } from '../../data/test-fixtures';

describe('release helpers', () => {
  const coords = { groupId: 'org.example', artifactId: 'alpha-lib' };

  it('takes the first release as the latest', () => {
    expect(latestRelease(RELEASE_FIXTURES)?.version).toBe('2.1.0');
    expect(latestRelease([])).toBeNull();
  });

  it('caps the recent releases, keeping the newest first', () => {
    expect(recentReleases(RELEASE_FIXTURES, 2).map((r) => r.version)).toEqual([
      '2.1.0',
      '2.0.0',
    ]);
    expect(recentReleases(RELEASE_FIXTURES, 10).length).toBe(3);
    expect(recentReleases(RELEASE_FIXTURES, -1)).toEqual([]);
  });

  it('builds the Maven dependency', () => {
    expect(installSnippet('maven', coords, '2.1.0')).toBe(
      [
        '<dependency>',
        '  <groupId>org.example</groupId>',
        '  <artifactId>alpha-lib</artifactId>',
        '  <version>2.1.0</version>',
        '</dependency>',
      ].join('\n'),
    );
  });

  it('builds the Gradle Kotlin DSL dependency', () => {
    expect(installSnippet('gradle-kotlin', coords, '2.1.0')).toBe(
      'dependencies {\n    implementation("org.example:alpha-lib:2.1.0")\n}',
    );
  });

  it('builds the Gradle Groovy DSL dependency', () => {
    expect(installSnippet('gradle-groovy', coords, '2.1.0')).toBe(
      "dependencies {\n    implementation 'org.example:alpha-lib:2.1.0'\n}",
    );
  });
});

describe('installSnippetHtml', () => {
  const coords = { groupId: 'org.example', artifactId: 'alpha-lib' };

  it('escapes the XML and marks the Maven tag names', () => {
    expect(installSnippetHtml('maven', coords, '1.0.0').split('\n')[1]).toBe(
      '  &lt;<span class="token keyword">groupId</span>&gt;org.example&lt;/<span class="token keyword">groupId</span>&gt;',
    );
  });

  it('marks the Gradle coordinates as a string', () => {
    expect(installSnippetHtml('gradle-kotlin', coords, '1.0.0')).toContain(
      'implementation(<span class="token string">"org.example:alpha-lib:1.0.0"</span>)',
    );
    expect(installSnippetHtml('gradle-groovy', coords, '1.0.0')).toContain(
      'implementation <span class="token string">\'org.example:alpha-lib:1.0.0\'</span>',
    );
  });
});
