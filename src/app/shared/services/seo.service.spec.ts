import { TestBed } from '@angular/core/testing';
import { Title, Meta } from '@angular/platform-browser';

import { SeoService } from './seo.service';

describe('SeoService', () => {
  let service: SeoService;
  let title: Title;
  let meta: Meta;

  beforeEach(() => {
    const existing = document.getElementById('json-ld');
    if (!existing) {
      const script = document.createElement('script');
      script.id = 'json-ld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    } else {
      existing.textContent = '';
    }

    TestBed.configureTestingModule({});
    service = TestBed.inject(SeoService);
    title = TestBed.inject(Title);
    meta = TestBed.inject(Meta);
  });

  it('should set browser title with brand suffix', () => {
    service.setMeta({
      title: 'Docs',
      description: 'Projects page',
      url: '/docs',
    });
    expect(title.getTitle()).toBe('Docs · Commons Lang Ext');
  });

  it('should use the home title format when title is "Home"', () => {
    service.setMeta({ title: 'Home', description: 'd', url: '/' });
    expect(title.getTitle()).toBe(
      'Commons Lang Ext · Explicit success, failure and absence for Java 8+',
    );
  });

  it('should update the description meta tag', () => {
    service.setMeta({
      title: 'Installation',
      description: 'How to install the library.',
      url: '/docs/installation',
    });
    const tag = meta.getTag('name="description"');
    expect(tag?.content).toBe('How to install the library.');
  });

  it('should set og:title with brand suffix', () => {
    service.setMeta({ title: 'Docs', description: 'd', url: '/docs' });
    const og = meta.getTag('property="og:title"');
    expect(og?.content).toBe('Docs · Commons Lang Ext');
  });

  it('should add the robots noindex tag only when asked, and remove it again', () => {
    service.setMeta({
      title: 'Page not found',
      description: 'd',
      url: '/missing',
      noindex: true,
    });
    expect(meta.getTag('name="robots"')?.content).toBe('noindex');

    service.setMeta({ title: 'Home', description: 'd', url: '/' });
    expect(meta.getTag('name="robots"')).toBeNull();
  });

  it('should write JSON to the json-ld script element', () => {
    service.setStructuredData({
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode',
    });
    const el = document.getElementById('json-ld')!;
    expect(el.textContent).toContain('"SoftwareSourceCode"');
  });

  it('should clear the json-ld script element when called with null', () => {
    service.setStructuredData({ '@type': 'X' });
    service.setStructuredData(null);
    const el = document.getElementById('json-ld')!;
    expect(el.textContent).toBe('');
  });

  it('should make canonical URL absolute with trailing slash', () => {
    service.setMeta({ title: 'Docs', description: 'd', url: '/docs' });
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    expect(canonical?.href).toBe('https://commons-lang-ext.zeplinko.org/docs/');
  });

  it('should leave the root canonical URL untouched', () => {
    service.setMeta({ title: 'Home', description: 'd', url: '/' });
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    expect(canonical?.href).toBe('https://commons-lang-ext.zeplinko.org/');
  });

  it('should set og:url with trailing slash to match canonical', () => {
    service.setMeta({
      title: 'Try',
      description: 'd',
      url: '/docs/quick-start',
    });
    const og = meta.getTag('property="og:url"');
    expect(og?.content).toBe(
      'https://commons-lang-ext.zeplinko.org/docs/quick-start/',
    );
  });

  it('normalizes the pathname while preserving query values', () => {
    const cases = [
      { url: '/docs?q=recover', expected: '/docs/?q=recover' },
      { url: '/docs/?q=recover', expected: '/docs/?q=recover' },
      { url: '/?q=recover', expected: '/?q=recover' },
      {
        url: '/docs?next=/docs/try/',
        expected: '/docs/?next=/docs/try/',
      },
      {
        url: '/docs?next=%2Fdocs%2Ftry%2F&q=Commons%20Lang',
        expected: '/docs/?next=%2Fdocs%2Ftry%2F&q=Commons%20Lang',
      },
    ];

    for (const { url, expected } of cases) {
      service.setMeta({ title: 'Docs', description: 'd', url });

      expectCanonicalAndOpenGraphUrl(
        `https://commons-lang-ext.zeplinko.org${expected}`,
        url,
      );
    }
  });

  it('normalizes fragment and absolute URLs without adding extra pathname slashes', () => {
    const cases = [
      {
        url: '/docs/try/',
        expected: 'https://commons-lang-ext.zeplinko.org/docs/try/',
      },
      {
        url: '/docs/try#recover',
        expected: 'https://commons-lang-ext.zeplinko.org/docs/try/#recover',
      },
      {
        url: '/docs/try#recover/',
        expected: 'https://commons-lang-ext.zeplinko.org/docs/try/#recover/',
      },
      {
        url: 'https://commons-lang-ext.zeplinko.org/api/core/Try?tab=2#releases',
        expected:
          'https://commons-lang-ext.zeplinko.org/api/core/Try/?tab=2#releases',
      },
    ];

    for (const { url, expected } of cases) {
      service.setMeta({ title: 'Installation', description: 'd', url });

      expectCanonicalAndOpenGraphUrl(expected, url);
    }
  });

  function expectCanonicalAndOpenGraphUrl(expected: string, context: string) {
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    expect(canonical?.href).withContext(context).toBe(expected);
    expect(meta.getTag('property="og:url"')?.content)
      .withContext(context)
      .toBe(expected);
  }
});
