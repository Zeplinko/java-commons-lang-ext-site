import { TestBed } from '@angular/core/testing';
import { ApiBadgesComponent } from './api-badges.component';
import { ApiBadges } from '../../../data/api';

describe('ApiBadgesComponent', () => {
  const render = (badges: ApiBadges) => {
    const fixture = TestBed.createComponent(ApiBadgesComponent);
    fixture.componentRef.setInput('badges', badges);
    fixture.detectChanges();
    return [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('span'),
    ].map((s) => [s.textContent!.trim(), s.className]);
  };

  it('shows nothing for a stable API from the first release', () => {
    expect(render({ preview: false, deprecated: false })).toEqual([]);
  });

  it('shows Preview, Deprecated and Since, in that order', () => {
    expect(render({ preview: true, deprecated: true, since: '1.3.2' })).toEqual(
      [
        ['Preview', 'z-badge z-badge-preview'],
        ['Deprecated', 'z-badge z-badge-deprecated'],
        ['Since 1.3.2', 'z-badge z-badge-since'],
      ],
    );
  });

  it('shows only Since for a stable later API', () => {
    expect(
      render({ preview: false, deprecated: false, since: '1.2.0' }),
    ).toEqual([['Since 1.2.0', 'z-badge z-badge-since']]);
  });
});
