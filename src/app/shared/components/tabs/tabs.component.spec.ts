import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Tab, TabsComponent } from './tabs.component';

@Component({
  imports: [TabsComponent],
  template: `<app-tabs label="Build tool" [tabs]="tabs" [(selected)]="selected">
    <button tabs-actions type="button">Copy</button>
    <p class="panel">{{ selected }}</p>
  </app-tabs>`,
})
class HostComponent {
  tabs: Tab[] = [
    { id: 'maven', label: 'Maven' },
    { id: 'kts', label: 'Gradle (Kotlin)' },
    { id: 'groovy', label: 'Gradle (Groovy)' },
  ];
  selected = 'maven';
}

describe('TabsComponent', () => {
  const attached: HTMLElement[] = [];

  const render = () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    document.body.appendChild(host);
    attached.push(host);
    const tabs = [...host.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    return { fixture, host, tabs };
  };

  afterEach(() => attached.splice(0).forEach((el) => el.remove()));

  it('renders a labelled tablist with one selected, focusable tab', () => {
    const { host, tabs } = render();
    expect(
      host.querySelector('[role="tablist"]')?.getAttribute('aria-label'),
    ).toBe('Build tool');
    expect(tabs.map((t) => t.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
    ]);
    expect(tabs.map((t) => t.getAttribute('tabindex'))).toEqual([
      '0',
      '-1',
      '-1',
    ]);
  });

  it('labels the panel with the selected tab and links each tab to it', () => {
    const { host, tabs } = render();
    const panel = host.querySelector('[role="tabpanel"]')!;
    expect(panel.getAttribute('aria-labelledby')).toBe(tabs[0].id);
    expect(
      tabs.every((t) => t.getAttribute('aria-controls') === panel.id),
    ).toBe(true);
    expect(panel.querySelector('.panel')?.textContent).toBe('maven');
  });

  it('selects a tab on click and reports it to the parent', () => {
    const { fixture, host, tabs } = render();
    tabs[2].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected).toBe('groovy');
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
    expect(host.querySelector('.panel')?.textContent).toBe('groovy');
  });

  it('moves focus with the arrow keys, Home and End without selecting', () => {
    const { fixture, tabs } = render();
    const key = (target: HTMLElement, k: string) =>
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key: k, bubbles: true }),
      );

    tabs[0].focus();
    key(tabs[0], 'ArrowRight');
    expect(document.activeElement).toBe(tabs[1]);
    key(tabs[1], 'End');
    expect(document.activeElement).toBe(tabs[2]);
    key(tabs[2], 'ArrowRight');
    expect(document.activeElement).toBe(tabs[0]);
    key(tabs[0], 'ArrowLeft');
    expect(document.activeElement).toBe(tabs[2]);
    key(tabs[2], 'Home');
    expect(document.activeElement).toBe(tabs[0]);

    fixture.detectChanges();
    expect(fixture.componentInstance.selected).toBe('maven');
  });

  it('puts projected actions in the tab row', () => {
    const { host } = render();
    expect(host.querySelector('.tab-row > button')?.textContent).toBe('Copy');
  });
});
