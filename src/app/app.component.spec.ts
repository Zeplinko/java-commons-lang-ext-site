import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Router, RouterModule } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { routes } from './app-routing.module';
import { registerIcons } from './shared/icons';
import { ZeplinkoBarComponent } from './shared/components/zeplinko-bar/zeplinko-bar.component';
import { ProjectHeaderComponent } from './shared/components/project-header/project-header.component';
import { ProjectFooterComponent } from './shared/components/project-footer/project-footer.component';
import { DataService } from './shared/services/data.service';
import { STUB_API_SERVICE, STUB_DATA_SERVICE } from './data/test-fixtures';
import { ApiService } from './shared/services/api.service';

describe('AppComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterModule.forRoot(routes),
        ZeplinkoBarComponent,
        ProjectHeaderComponent,
        ProjectFooterComponent,
      ],
      declarations: [AppComponent],
      providers: [
        { provide: DataService, useValue: STUB_DATA_SERVICE },
        { provide: ApiService, useValue: STUB_API_SERVICE },
      ],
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

  it('renders the Zeplinko bar, header, main and footer, after a skip link', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const order = [...host.children].map((el) => el.tagName.toLowerCase());
    expect(order).toEqual([
      'a',
      'app-zeplinko-bar',
      'app-project-header',
      'main',
      'app-project-footer',
    ]);
    expect(host.querySelector('a[href="#main-content"]')).toBeTruthy();
    expect(host.querySelector('app-project-footer footer nav')).toBeTruthy();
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
