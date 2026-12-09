import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

// The Zeplinko mark (the mockups' placeholder until the final logo).
// `inverse` is the light version for dark backgrounds.
@Component({
  selector: 'app-zeplinko-mark',
  template: `<svg
    viewBox="0 0 30 30"
    aria-hidden="true"
    focusable="false"
    [attr.width]="size"
    [attr.height]="size"
  >
    <rect
      x="1"
      y="1"
      width="28"
      height="28"
      rx="6"
      [attr.fill]="inverse ? '#FFFFFF' : '#12161D'"
    />
    <path
      d="M9 9.5h12L9 20.5h12"
      fill="none"
      [attr.stroke]="inverse ? '#12161D' : '#FFFFFF'"
      stroke-width="2.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0' },
})
export class ZeplinkoMarkComponent {
  @Input() inverse = false;
  @Input() size = 18;
}
