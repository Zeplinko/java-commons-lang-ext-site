import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { DocsSearchComponent } from './docs-search.component';
import { SearchIndex } from '../../shared/utils/search';
import { registerIcons } from '../../shared/icons';

const INDEX: SearchIndex = {
  version: '2.0.0',
  entries: [
    { k: 'guide', t: 'Try', u: '/docs/try', s: 'About Try.' },
    { k: 'type', t: 'Try', u: '/api/core/Try', s: 'An immutable container.' },
    {
      k: 'member',
      t: 'Try.recover(Function)',
      n: 'recover',
      p: 'Try',
      u: '/api/core/Try#recover-a-',
      s: 'Recovers.',
      b: 'p',
    },
  ],
};

describe('DocsSearchComponent', () => {
  let http: HttpTestingController;
  let host: HTMLElement;
  let input: HTMLInputElement;
  let navigate: jasmine.Spy;
  let fixture: ReturnType<typeof TestBed.createComponent<DocsSearchComponent>>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
      ],
    });
    registerIcons(
      TestBed.inject(MatIconRegistry),
      TestBed.inject(DomSanitizer),
    );
    http = TestBed.inject(HttpTestingController);
    navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(
      true,
    );
    fixture = TestBed.createComponent(DocsSearchComponent);
    fixture.detectChanges();
    host = fixture.nativeElement;
    document.body.appendChild(host);
    input = host.querySelector('input')!;
  });

  afterEach(() => {
    host.remove();
    http.verify();
  });

  const type = (value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const key = (k: string, target: EventTarget = input) => {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
  };
  const loadIndex = () => {
    input.dispatchEvent(new Event('focus'));
    http.expectOne('/assets/docs/search-index.json').flush(INDEX);
    fixture.detectChanges();
  };

  it('is a labelled combobox that loads its index only on first focus', () => {
    expect(input.getAttribute('role')).toBe('combobox');
    expect(host.querySelector('.sr-only')?.textContent).toContain(
      'Search the docs and API',
    );
    http.expectNone('/assets/docs/search-index.json');
    loadIndex();
    input.dispatchEvent(new Event('focus'));
    http.expectNone('/assets/docs/search-index.json');
  });

  it('lists results, with an active option, as the reader types', () => {
    loadIndex();
    type('try');
    const options = [...host.querySelectorAll('[role="option"]')];
    expect(options.length).toBe(3);
    expect(input.getAttribute('aria-expanded')).toBe('true');
    expect(input.getAttribute('aria-activedescendant')).toBe(options[0].id);
    expect(options[0].getAttribute('aria-selected')).toBe('true');
    expect(options[2].textContent).toContain('Preview');
  });

  it('moves with the arrow keys and opens the active result on Enter', () => {
    loadIndex();
    type('try');
    key('ArrowDown');
    key('ArrowDown');
    key('ArrowDown');
    expect(input.getAttribute('aria-activedescendant')).toContain('option-0');
    key('ArrowUp');
    key('Enter');
    expect(navigate).toHaveBeenCalledWith('/api/core/Try#recover-a-');
  });

  it('closes on Escape', () => {
    loadIndex();
    type('try');
    key('Escape');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(host.querySelector('[role="listbox"]')?.classList).toContain(
      'hidden',
    );
  });

  it('says when nothing matches', () => {
    loadIndex();
    type('zzz');
    expect(host.textContent).toContain('No results for “zzz”');
  });

  it('focuses on "/", but not while typing in another field', () => {
    const other = document.createElement('input');
    document.body.appendChild(other);
    other.focus();
    key('/', other);
    expect(document.activeElement).toBe(other);
    other.remove();

    key('/', document.body);
    expect(document.activeElement).toBe(input);
    http.expectOne('/assets/docs/search-index.json').flush(INDEX);
  });

  it('selects the first result when the index arrives after typing', () => {
    input.dispatchEvent(new Event('focus'));
    type('try');
    expect(host.querySelectorAll('[role="option"]').length).toBe(0);
    http.expectOne('/assets/docs/search-index.json').flush(INDEX);
    fixture.detectChanges();
    expect(input.getAttribute('aria-activedescendant')).toContain('option-0');
  });
});
