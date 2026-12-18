import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Router, RouterModule } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { routes } from './app-routing.module';
import { registerIcons } from './shared/icons';

describe('AppComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterModule.forRoot(routes)],
      declarations: [AppComponent],
    });
    registerIcons(
      TestBed.inject(MatIconRegistry),
      TestBed.inject(DomSanitizer),
    );
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('renders the page inside main, after a skip link', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('a[href="#main-content"]')).toBeTruthy();
    expect(host.querySelector('main#main-content')).toBeTruthy();
  });

  it('renders Home at the root with the home title', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/');
    await fixture.whenStable();
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('app-home')).toBeTruthy();
    expect(document.title).toBe(
      'Commons Lang Ext · Explicit success, failure and absence for Java 8+',
    );
    expect(
      document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    ).toBe('https://commons-lang-ext.zeplinko.org/');
  });

  it('renders unknown paths and recovers to Home without retaining noindex', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/missing/nested-page?source=test');
    await fixture.whenStable();
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(router.url).toBe('/missing/nested-page?source=test');
    expect(host.querySelector('app-not-found h1')?.textContent).toContain(
      'Page not found',
    );
    expect(document.title).toBe('Page not found · Commons Lang Ext');
    expect(
      document.querySelector('meta[name="robots"]')?.getAttribute('content'),
    ).toBe('noindex');

    host.querySelector<HTMLAnchorElement>('app-not-found a[href="/"]')!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe('/');
    expect(host.querySelector('app-home')).toBeTruthy();
    expect(host.querySelector('app-not-found')).toBeNull();
    expect(document.querySelector('meta[name="robots"]')).toBeNull();
  });
});
