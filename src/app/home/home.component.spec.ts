import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import {
  HOME_RELEASES,
  HomeComponent,
  initials,
  previewTypes,
  softwareJsonLd,
} from './home.component';
import { DataService } from '../shared/services/data.service';
import { SeoService } from '../shared/services/seo.service';
import { ApiService } from '../shared/services/api.service';
import {
  PROJECT_FIXTURE,
  API_INDEX,
  RELEASE_FIXTURES,
  STUB_API_SERVICE,
  STUB_DATA_SERVICE,
  TEAM_FIXTURES,
} from '../data/test-fixtures';
import { Release } from '../data/interfaces';
import { WHATS_INSIDE } from './whats-inside';

describe('HomeComponent', () => {
  const seo = jasmine.createSpyObj<SeoService>('SeoService', [
    'setStructuredData',
    'setMeta',
  ]);

  const renderFixture = (releases: Release[] = RELEASE_FIXTURES) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: DataService,
          useValue: { ...STUB_DATA_SERVICE, releases$: of(releases) },
        },
        { provide: SeoService, useValue: seo },
        { provide: ApiService, useValue: STUB_API_SERVICE },
      ],
    });
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    return fixture;
  };
  const render = (releases?: Release[]) =>
    renderFixture(releases).nativeElement as HTMLElement;

  const text = (el: Element | null) =>
    el?.textContent?.replace(/\s+/g, ' ').trim();

  it('builds the hero chips from the data', () => {
    const host = render();
    const chips = [...host.querySelectorAll('app-status-badge, .z-chip')].map(
      text,
    );
    expect(chips).toEqual(['Active', 'Java 8+', 'Apache-2.0', 'v2.1.0']);
  });

  it('names the project as "Zeplinko <Name>" on first mention', () => {
    const lead = text(render().querySelector('h1 + p'));
    expect(lead).toContain('Zeplinko Alpha Lib adds Result, Try, Either');
  });

  it('builds the install snippet from the coordinates and latest version', () => {
    const code = text(render().querySelector('app-install-card pre'));
    expect(code).toContain('<groupId>org.example</groupId>');
    expect(code).toContain('<version>2.1.0</version>');
  });

  it('lists the newest releases first, capped, with the rest hidden on phones', () => {
    const many: Release[] = Array.from({ length: 7 }, (_, i) => ({
      ...RELEASE_FIXTURES[0],
      version: `1.${6 - i}.0`,
    }));
    const rows = [...render(many).querySelectorAll('#releases ol > li')];
    expect(rows.length).toBe(HOME_RELEASES);
    expect(text(rows[0])).toContain('1.6.0');
    expect(rows.map((r) => r.classList.contains('hidden'))).toEqual([
      false,
      false,
      false,
      true,
      true,
    ]);
  });

  it('has the #releases and #community anchors the header links to', () => {
    const host = render();
    expect(host.querySelector('#releases')).toBeTruthy();
    expect(host.querySelector('#community')).toBeTruthy();
  });

  it('links every "What\'s inside" entry to its guide', () => {
    const hrefs = [
      ...render().querySelectorAll<HTMLAnchorElement>(
        'section[aria-labelledby="inside-h"] ul a',
      ),
    ].map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(WHATS_INSIDE.map((i) => i.guide));
  });

  it('switches the example panel between the samples', () => {
    const fixture = renderFixture();
    const host = fixture.nativeElement as HTMLElement;
    const panelCode = () =>
      text(host.querySelector('[role="tabpanel"] app-code-block pre'));
    expect(panelCode()).toContain('Try.to');
    const resultTab = [
      ...host.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    ].find((t) => t.textContent?.trim() === 'Result')!;
    resultTab.click();
    fixture.detectChanges();
    expect(panelCode()).toContain('findUser');
  });

  it('shows the team with initials and links to their GitHub profiles', () => {
    const host = render();
    const people = [...host.querySelectorAll('#community li')].slice(0, 2);
    const parts = (li: Element) =>
      [
        ...li.querySelectorAll(
          ':scope > span:first-child, :scope > span > span',
        ),
      ].map(text);
    expect(parts(people[0])).toEqual([
      'MO',
      'Maintainer One',
      'Maintainer · @maintainer-one',
    ]);
    expect(parts(people[1])[1]).toBe('@contributor-two');
    expect(people[0].querySelector('a')?.getAttribute('href')).toBe(
      'https://github.com/maintainer-one',
    );
  });

  it('sets the SoftwareSourceCode JSON-LD', () => {
    render();
    expect(seo.setStructuredData).toHaveBeenCalledWith(
      softwareJsonLd(PROJECT_FIXTURE, RELEASE_FIXTURES[0]),
    );
  });
});

describe('home helpers', () => {
  it('takes the Preview badges from the API data', () => {
    expect([...previewTypes(API_INDEX)]).toEqual(['core/Crate']);
  });

  it('makes initials from a name or a handle', () => {
    expect(initials(TEAM_FIXTURES[0])).toBe('MO');
    expect(initials({ github: 'a-anand-91119', role: 'Contributor' })).toBe(
      'AA',
    );
    expect(
      initials({ github: 'x', name: 'Astha Singh', role: 'Maintainer' }),
    ).toBe('AS');
  });

  it('describes the library for search engines', () => {
    expect(softwareJsonLd(PROJECT_FIXTURE, RELEASE_FIXTURES[0])).toEqual(
      jasmine.objectContaining({
        '@type': 'SoftwareSourceCode',
        name: 'Zeplinko Alpha Lib',
        codeRepository: 'https://example.com/alpha',
        programmingLanguage: 'Java',
        runtimePlatform: 'Java 8+',
        license: 'https://spdx.org/licenses/Apache-2.0.html',
        version: '2.1.0',
      }),
    );
    expect(softwareJsonLd(PROJECT_FIXTURE, null)['version']).toBeUndefined();
  });
});
