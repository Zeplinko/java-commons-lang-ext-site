import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DocsLayoutComponent } from './docs-layout.component';

@Component({
  imports: [DocsLayoutComponent],
  template: `<app-docs-layout
    navLabel="API reference"
    [sections]="sections"
    [toc]="toc"
  >
    <h1>Page</h1>
    <p docs-aside class="aside-extra">From the jar</p>
  </app-docs-layout>`,
})
class HostComponent {
  sections = [
    {
      title: 'core',
      items: [{ label: 'Box', link: '/api/core/Box', code: true }],
    },
  ];
  toc = [{ id: 'overview', label: 'Overview' }];
}

describe('DocsLayoutComponent', () => {
  const render = () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('shows the sidebar on wide screens and a disclosure on narrow ones', () => {
    const el = render();
    const navs = [...el.querySelectorAll('nav')].map((n) =>
      n.getAttribute('aria-label'),
    );
    expect(navs).toEqual(['API reference', 'API reference, contents']);
    expect(
      [...el.querySelectorAll('details summary')].map((s) => s.textContent),
    ).toEqual(['API reference', 'On this page']);
  });

  it('puts "On this page" and the docs-aside content in the aside', () => {
    const aside = render().querySelector('aside[aria-label="On this page"]')!;
    expect(aside.querySelector('a')?.getAttribute('href')).toContain(
      '#overview',
    );
    expect(aside.querySelector('.aside-extra')?.textContent).toBe(
      'From the jar',
    );
  });

  it('closes a disclosure when one of its links is chosen', () => {
    const el = render();
    const details = el.querySelector('details')!;
    details.open = true;
    details
      .querySelector('a')!
      .dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true }),
      );
    expect(details.open).toBe(false);
  });
});
