import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

// The Zeplinko mark's small drawing (src/assets/brand/logo-small.svg), which is
// for sizes under 24 px: this site shows it at 18 and 20 px. `inverse` is the
// white version for dark backgrounds. validate-content checks that the shapes
// here match the file.
@Component({
  selector: 'app-zeplinko-mark',
  template: `<svg
    viewBox="0 0 100 100"
    aria-hidden="true"
    focusable="false"
    [attr.width]="size"
    [attr.height]="size"
    [attr.fill]="color"
  >
    <path
      d="M20 20H80L20 80H80"
      fill="none"
      [attr.stroke]="color"
      stroke-width="22"
      stroke-linejoin="round"
      stroke-linecap="round"
    />
    <circle cx="20" cy="20" r="20" />
    <circle cx="80" cy="80" r="20" />
  </svg>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0' },
})
export class ZeplinkoMarkComponent {
  @Input() inverse = false;
  @Input() size = 18;

  get color(): string {
    return this.inverse ? '#FFFFFF' : '#12161D';
  }
}
