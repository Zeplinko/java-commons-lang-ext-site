import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CopyButtonComponent } from '../copy-button/copy-button.component';

/**
 * A code block. `html` is code already highlighted at build time (Prism token
 * spans, see scripts/build-samples.js) or escaped plain code; `code` is the
 * plain text a Copy button copies. Angular's sanitizer keeps the spans and
 * their classes, so the HTML needs no bypass.
 */
@Component({
  selector: 'app-code-block',
  imports: [CopyButtonComponent],
  template: `<div class="relative">
    <pre
      #pre
      tabindex="0"
      class="z-code"
      [class.z-code-dark]="variant === 'dark'"
      [class.z-code-light]="variant === 'light'"
      [class]="padding"
    ><code [innerHTML]="html"></code></pre>
    @if (copy) {
      <app-copy-button
        class="absolute right-2 top-2"
        [text]="code"
        [selectTarget]="pre"
        [variant]="variant"
      />
    }
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class CodeBlockComponent {
  @Input({ required: true }) html = '';
  @Input() code = '';
  @Input() variant: 'light' | 'dark' = 'dark';
  @Input() copy = false;
  /** Padding classes for the <pre>; blocks differ by place. */
  @Input() padding = 'px-5 py-[18px]';
}
