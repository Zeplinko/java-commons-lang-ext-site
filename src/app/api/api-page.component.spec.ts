import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { provideRouter } from '@angular/router';
import { ApiPageComponent, apiSections, typeToc } from './api-page.component';
import { ApiService } from '../shared/services/api.service';
import { SeoService } from '../shared/services/seo.service';
import {
  API_INDEX,
  API_TYPE,
  API_VERSIONS,
  STUB_API_SERVICE,
} from '../data/test-fixtures';

describe('ApiPageComponent', () => {
  let params: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let seo: jasmine.SpyObj<SeoService>;

  const render = (p: Record<string, string>) => {
    params = new BehaviorSubject(convertToParamMap(p));
    seo = jasmine.createSpyObj<SeoService>('SeoService', [
      'setMeta',
      'setStructuredData',
    ]);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ApiService, useValue: STUB_API_SERVICE },
        { provide: SeoService, useValue: seo },
        { provide: ActivatedRoute, useValue: { paramMap: params } },
      ],
    });
    const fixture = TestBed.createComponent(ApiPageComponent);
    fixture.detectChanges();
    return fixture;
  };

  const host = (f: { nativeElement: unknown }) =>
    f.nativeElement as HTMLElement;

  it('lists every package and type on the index', () => {
    const el = host(render({}));
    expect(el.querySelector('h1')?.textContent).toContain('API reference');
    expect(
      [...el.querySelectorAll('.api-type-name')].map((a) =>
        a.textContent?.trim(),
      ),
    ).toEqual(['Box<T>', 'Crate']);
    expect(seo.setMeta).toHaveBeenCalledWith(
      jasmine.objectContaining({ url: '/api', noindex: false }),
    );
  });

  it('shows a type: sections, member anchors, badges and generated links', () => {
    const el = host(render({ pkg: 'core', type: 'Box' }));
    expect(el.querySelector('h1')?.textContent).toContain('Box<T>');
    expect(
      [...el.querySelectorAll('section[id] h2')].map((h) =>
        h.textContent?.trim(),
      ),
    ).toEqual(['Static methods', 'Methods']);
    expect(el.querySelector('#make-T-')).toBeTruthy();
    expect(el.querySelector('#old-- app-api-badges')?.textContent).toContain(
      'Deprecated',
    );
    expect(
      el.querySelector('#overview ~ .z-prose a')?.getAttribute('href'),
    ).toBe('/api/core/Crate/#of-T-');
    expect(seo.setMeta).toHaveBeenCalledWith(
      jasmine.objectContaining({
        title: 'Box · API',
        description: 'Holds a value.',
        url: '/api/core/Box',
        noindex: false,
      }),
    );
  });

  it('marks an older release with a banner and noindex', () => {
    const el = host(render({ version: '1.0.0', pkg: 'core', type: 'Box' }));
    expect(el.querySelector('[role="note"]')?.textContent).toContain(
      "You're viewing 1.0.0",
    );
    expect(el.querySelector('[role="note"] a')?.getAttribute('href')).toBe(
      '/api/core/Box',
    );
    expect(seo.setMeta).toHaveBeenCalledWith(
      jasmine.objectContaining({ title: 'Box 1.0.0 · API', noindex: true }),
    );
  });

  it('shows the 404 for an unknown type, package or version', () => {
    const cases: Record<string, string>[] = [
      { pkg: 'core', type: 'Nope' },
      { pkg: 'nope' },
      { version: '9.9.9' },
    ];
    for (const p of cases) {
      TestBed.resetTestingModule();
      const el = host(render(p));
      expect(el.querySelector('app-not-found h1')?.textContent).toContain(
        'Page not found',
      );
      expect(seo.setMeta).toHaveBeenCalledWith(
        jasmine.objectContaining({ noindex: true }),
      );
    }
  });

  it('switches release, keeping the type and its anchor where they exist', async () => {
    const fixture = render({ pkg: 'core', type: 'Box' });
    const router = TestBed.inject(Router);
    spyOnProperty(router, 'url', 'get').and.returnValue(
      '/api/core/Box#make-T-',
    );
    const nav = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture.componentInstance.switchVersion('1.0.0');
    expect(nav).toHaveBeenCalledWith('/api/1.0.0/core/Box#make-T-');
  });

  it('falls back to the release index when the type is missing there', () => {
    TestBed.resetTestingModule();
    const fixture = render({ pkg: 'core', type: 'Crate' });
    const router = TestBed.inject(Router);
    const nav = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture.componentInstance.switchVersion('1.0.0');
    expect(nav).toHaveBeenCalledWith('/api/1.0.0');
  });
});

describe('API page helpers', () => {
  it('builds the sidebar from the index', () => {
    const sections = apiSections(API_INDEX, API_VERSIONS);
    expect(sections.map((s) => s.title)).toEqual(['API reference', 'core']);
    expect(sections[1].items).toEqual([
      { label: 'Box', link: '/api/core/Box', code: true, preview: false },
      { label: 'Crate', link: '/api/core/Crate', code: true, preview: true },
    ]);
  });

  it('lists a type page\'s sections for "On this page"', () => {
    expect(typeToc(API_TYPE).map((t) => t.id)).toEqual([
      'overview',
      'static-methods',
      'methods',
    ]);
  });
});
