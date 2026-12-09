import { TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { GuidePageComponent, guideSections } from './guide-page.component';
import { DocsService } from '../../shared/services/docs.service';
import { DataService } from '../../shared/services/data.service';
import { SeoService } from '../../shared/services/seo.service';
import {
  DOCS_MANIFEST,
  STUB_DATA_SERVICE,
  STUB_DOCS_SERVICE,
} from '../../data/test-fixtures';

describe('GuidePageComponent', () => {
  let seo: jasmine.SpyObj<SeoService>;

  const render = (params: Record<string, string>) => {
    seo = jasmine.createSpyObj<SeoService>('SeoService', [
      'setMeta',
      'setStructuredData',
    ]);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DocsService, useValue: STUB_DOCS_SERVICE },
        { provide: DataService, useValue: STUB_DATA_SERVICE },
        { provide: SeoService, useValue: seo },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: new BehaviorSubject(convertToParamMap(params)),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(GuidePageComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('renders the prose, the compiled sample and the install card', () => {
    const el = render({ slug: 'quick-start' });
    expect(el.querySelector('h1')?.textContent).toContain('Quick start');
    expect(el.querySelector('.z-prose h2#boxes')).toBeTruthy();
    expect(el.querySelector('.z-prose a.api-ref')?.getAttribute('href')).toBe(
      '/api/core/Box/',
    );
    expect(el.querySelector('app-code-block code span.token')).toBeTruthy();
    expect(el.querySelector('app-code-block app-copy-button')).toBeTruthy();
    expect(el.querySelector('app-install-card pre')?.textContent).toContain(
      '<version>2.1.0</version>',
    );
  });

  it('links the previous guide and the edit page, and names the release', () => {
    const el = render({ slug: 'quick-start' });
    expect(el.querySelector('.pager')?.getAttribute('href')).toBe('/docs');
    const aside = el.querySelector('aside')!;
    expect(aside.querySelector('a[href*="edit"]')?.getAttribute('href')).toBe(
      'https://example.com/edit/docs/quick-start.md',
    );
    expect(aside.textContent).toContain('Guides for 2.1.0');
  });

  it('sets the guide title and canonical', () => {
    render({ slug: 'quick-start' });
    expect(seo.setMeta).toHaveBeenCalledWith(
      jasmine.objectContaining({
        title: 'Quick start · Docs',
        url: '/docs/quick-start',
      }),
    );
  });

  it('shows the 404 for an unknown guide, and for /docs/introduction', () => {
    for (const slug of ['nope', 'introduction']) {
      TestBed.resetTestingModule();
      const el = render({ slug });
      expect(el.querySelector('app-not-found h1')?.textContent).toContain(
        'Page not found',
      );
      expect(seo.setMeta).toHaveBeenCalledWith(
        jasmine.objectContaining({ noindex: true }),
      );
    }
  });
});

describe('guideSections', () => {
  it('lists the guides and adds the API reference', () => {
    expect(guideSections(DOCS_MANIFEST)).toEqual([
      {
        title: 'Getting started',
        items: [
          { label: 'Introduction', link: '/docs' },
          { label: 'Quick start', link: '/docs/quick-start' },
        ],
      },
      { title: 'Reference', items: [{ label: 'API reference', link: '/api' }] },
    ]);
  });
});
