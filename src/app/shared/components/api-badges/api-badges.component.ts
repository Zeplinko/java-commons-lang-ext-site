import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ApiBadges } from '../../../data/api';

// Preview, Deprecated and "Since 1.x" badges for a type or member. The values
// come from the Javadoc jars, never from hand-written text.
@Component({
  selector: 'app-api-badges',
  template: `@if (badges.preview) {
      <span class="z-badge z-badge-preview">Preview</span>
    }
    @if (badges.deprecated) {
      <span class="z-badge z-badge-deprecated">Deprecated</span>
    }
    @if (badges.since) {
      <span class="z-badge z-badge-since">Since {{ badges.since }}</span>
    }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex flex-wrap items-center gap-1.5 align-middle' },
})
export class ApiBadgesComponent {
  @Input({ required: true }) badges!: ApiBadges;
}
