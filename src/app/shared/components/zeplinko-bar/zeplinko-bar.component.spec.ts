import { TestBed } from '@angular/core/testing';
import { ZeplinkoBarComponent } from './zeplinko-bar.component';

describe('ZeplinkoBarComponent', () => {
  it('links to zeplinko.org and its foundation pages', () => {
    const fixture = TestBed.createComponent(ZeplinkoBarComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    const links = [...host.querySelectorAll('a')].map((a) => [
      a.textContent!.trim(),
      a.getAttribute('href'),
    ]);
    expect(links).toEqual([
      ['A Zeplinko project', 'https://zeplinko.org/'],
      ['All projects', 'https://zeplinko.org/projects/'],
      ['Security', 'https://zeplinko.org/security/'],
      ['Code of Conduct', 'https://zeplinko.org/code-of-conduct/'],
      ['Governance', 'https://zeplinko.org/foundation/'],
    ]);
    expect(host.querySelector('nav')?.getAttribute('aria-label')).toBe(
      'Zeplinko',
    );
  });

  it('keeps only "All projects" on phones', () => {
    const fixture = TestBed.createComponent(ZeplinkoBarComponent);
    fixture.detectChanges();
    const navLinks = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('nav div a'),
    ];
    expect(navLinks.map((a) => a.classList.contains('hidden'))).toEqual([
      false,
      true,
      true,
      true,
    ]);
  });

  it('switches to the wide layout', () => {
    const fixture = TestBed.createComponent(ZeplinkoBarComponent);
    fixture.componentRef.setInput('wide', true);
    fixture.detectChanges();
    const row = (fixture.nativeElement as HTMLElement).querySelector('nav')!;
    expect(row.classList).toContain('max-w-docs');
    expect(row.classList).not.toContain('max-w-site');
  });
});
