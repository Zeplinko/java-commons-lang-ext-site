import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface TocItem {
  id: string;
  label: string;
}

/** "On this page": links to the page's sections. */
@Component({
  selector: 'app-docs-toc',
  imports: [RouterLink],
  template: `<ul class="m-0 flex list-none flex-col gap-2.5 p-0 text-sm">
    @for (item of items; track item.id) {
      <li>
        <a
          routerLink="."
          [fragment]="item.id"
          class="text-ink-2 no-underline hover:text-ink hover:underline"
          >{{ item.label }}</a
        >
      </li>
    }
  </ul>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocsTocComponent {
  @Input({ required: true }) items: TocItem[] = [];
}
