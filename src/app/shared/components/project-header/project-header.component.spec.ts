import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { ProjectHeaderComponent } from './project-header.component';
import { DataService } from '../../services/data.service';
import { STUB_DATA_SERVICE } from '../../../data/test-fixtures';
import { registerIcons } from '../../icons';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

@Component({ template: '' })
class BlankComponent {}

describe('ProjectHeaderComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: BlankComponent },
          { path: 'docs', component: BlankComponent },
          { path: 'api', component: BlankComponent },
        ]),
        { provide: DataService, useValue: STUB_DATA_SERVICE },
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
      ],
    });
    registerIcons(
      TestBed.inject(MatIconRegistry),
      TestBed.inject(DomSanitizer),
    );
  });

  const render = () => {
    const fixture = TestBed.createComponent(ProjectHeaderComponent);
    fixture.detectChanges();
    return fixture;
  };

  it('shows the project name and its navigation', () => {
    const host: HTMLElement = render().nativeElement;
    expect(host.querySelector('a[href="/"]')?.textContent?.trim()).toBe(
      'Alpha Lib',
    );
    const links = [...host.querySelectorAll('#project-nav a')].map((a) => [
      a.textContent!.trim(),
      a.getAttribute('href'),
    ]);
    expect(links).toEqual([
      ['Docs', '/docs'],
      ['API reference', '/api'],
      ['Releases', '/#releases'],
      ['Community', '/#community'],
      ['Source', 'https://example.com/alpha'],
    ]);
  });

  it('marks the current section with aria-current', async () => {
    const fixture = render();
    await TestBed.inject(Router).navigateByUrl('/docs');
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(
      host.querySelector('a[href="/docs"]')?.getAttribute('aria-current'),
    ).toBe('page');
    expect(
      host.querySelector('a[href="/api"]')?.getAttribute('aria-current'),
    ).toBeNull();
  });

  it('opens and closes the phone menu', () => {
    const fixture = render();
    const host: HTMLElement = fixture.nativeElement;
    const toggle = host.querySelector<HTMLButtonElement>(
      'button[aria-controls="project-nav"]',
    )!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Open menu');

    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.getAttribute('aria-label')).toBe('Close menu');
    expect(host.querySelector('#project-nav')?.classList).toContain('is-open');

    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes on Escape and returns focus to the menu button', () => {
    const fixture = render();
    const host: HTMLElement = fixture.nativeElement;
    document.body.appendChild(host);
    const toggle = host.querySelector<HTMLButtonElement>(
      'button[aria-controls="project-nav"]',
    )!;
    toggle.click();
    fixture.detectChanges();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle);
    host.remove();
  });

  it('closes when a navigation completes', async () => {
    const fixture = render();
    const host: HTMLElement = fixture.nativeElement;
    host
      .querySelector<HTMLButtonElement>('button[aria-controls="project-nav"]')!
      .click();
    fixture.detectChanges();

    await TestBed.inject(Router).navigateByUrl('/api');
    fixture.detectChanges();

    expect(host.querySelector('#project-nav')?.classList).not.toContain(
      'is-open',
    );
  });

  it('shows search only on docs and API pages, with a phone toggle', () => {
    const fixture = render();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('app-docs-search')).toBeNull();

    fixture.componentRef.setInput('search', true);
    fixture.detectChanges();
    expect(host.querySelectorAll('app-docs-search').length).toBe(1);
    const toggle = host.querySelector<HTMLButtonElement>(
      'button[aria-controls="phone-search"]',
    )!;
    expect(toggle.getAttribute('aria-label')).toBe('Search');
    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(host.querySelector('#phone-search app-docs-search')).toBeTruthy();
  });
});
