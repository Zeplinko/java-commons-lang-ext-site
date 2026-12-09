import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  type IsActiveMatchOptions,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';

export interface DocsNavItem {
  label: string;
  /** In-app path, without a trailing slash. */
  link: string;
  /** Shown as code (type names). */
  code?: boolean;
  preview?: boolean;
}

export interface DocsNavSection {
  title: string;
  items: DocsNavItem[];
}

const EXACT: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'ignored',
  matrixParams: 'ignored',
  fragment: 'ignored',
};

/** The sections and links of the docs or API sidebar. */
@Component({
  selector: 'app-docs-sidebar',
  imports: [RouterLink, RouterLinkActive],
  template: `@for (section of sections; track section.title) {
    <div class="flex flex-col gap-0.5">
      <span
        class="px-3 pb-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted"
        >{{ section.title }}</span
      >
      @for (item of section.items; track item.link) {
        <a
          class="flex items-center justify-between gap-2 rounded-md px-3 py-[5px] text-[15px] text-ink-2 no-underline hover:text-ink hover:no-underline"
          [routerLink]="item.link"
          routerLinkActive="!bg-accent-soft !font-semibold !text-accent-dark"
          ariaCurrentWhenActive="page"
          [routerLinkActiveOptions]="exact"
        >
          @if (item.code) {
            <code class="break-all text-[14px]">{{ item.label }}</code>
          } @else {
            <span>{{ item.label }}</span>
          }
          @if (item.preview) {
            <span class="z-badge z-badge-preview">Preview</span>
          }
        </a>
      }
    </div>
  }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-6' },
})
export class DocsSidebarComponent {
  @Input({ required: true }) sections: DocsNavSection[] = [];
  readonly exact = EXACT;
}
