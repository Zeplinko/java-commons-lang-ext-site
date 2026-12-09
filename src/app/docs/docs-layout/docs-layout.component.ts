import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  DocsNavSection,
  DocsSidebarComponent,
} from '../docs-sidebar/docs-sidebar.component';
import { DocsTocComponent, TocItem } from '../docs-toc/docs-toc.component';

/**
 * The layout of the docs and API pages, from the Docs artboard:
 *   xl and up:  sidebar | main column (up to 760px) | "On this page"
 *   lg to xl:   sidebar | main column, "On this page" folded at the top
 *   below lg:   the sidebar and "On this page" fold into two disclosures
 *               at the top of the main column
 * The page content is projected; an element with `docs-aside` is added under
 * "On this page" on wide screens (e.g. an edit link).
 */
@Component({
  selector: 'app-docs-layout',
  imports: [DocsSidebarComponent, DocsTocComponent],
  templateUrl: './docs-layout.component.html',
  styleUrl: './docs-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-1 flex-col bg-white' },
})
export class DocsLayoutComponent {
  @Input({ required: true }) sections: DocsNavSection[] = [];
  @Input() toc: TocItem[] = [];
  /** Names the sidebar navigation, e.g. "API reference" or "Documentation". */
  @Input({ required: true }) navLabel = '';

  /** A link chosen in a disclosure closes it. */
  closeOnLink(event: Event, details: HTMLDetailsElement): void {
    if ((event.target as Element | null)?.closest('a')) details.open = false;
  }
}
