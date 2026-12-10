import { TestBed } from '@angular/core/testing';

import { ZeplinkoMarkComponent } from './zeplinko-mark.component';

describe('ZeplinkoMarkComponent', () => {
  const render = (inputs: { inverse?: boolean; size?: number } = {}) => {
    const fixture = TestBed.createComponent(ZeplinkoMarkComponent);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector('svg')!;
  };

  it('draws the small mark in ink at 18 px by default', () => {
    const svg = render();
    expect(svg.getAttribute('fill')).toBe('#12161D');
    expect(svg.querySelector('path')?.getAttribute('stroke')).toBe('#12161D');
    expect(svg.getAttribute('width')).toBe('18');
    expect(svg.querySelectorAll('circle').length).toBe(2);
  });

  it('draws it in white when inverse', () => {
    const svg = render({ inverse: true });
    expect(svg.getAttribute('fill')).toBe('#FFFFFF');
    expect(svg.querySelector('path')?.getAttribute('stroke')).toBe('#FFFFFF');
  });

  it('takes its size from the input', () => {
    expect(render({ size: 20 }).getAttribute('height')).toBe('20');
  });

  it('hides the mark from assistive technology', () => {
    expect(render().getAttribute('aria-hidden')).toBe('true');
  });
});
