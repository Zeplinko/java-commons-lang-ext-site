import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Input,
  ViewChild,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  type IsActiveMatchOptions,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { filter } from 'rxjs';
import { DataService } from '../../services/data.service';
import { DocsSearchComponent } from '../../../docs/docs-search/docs-search.component';

const SECTION_MATCH: IsActiveMatchOptions = {
  paths: 'subset',
  queryParams: 'ignored',
  matrixParams: 'ignored',
  fragment: 'ignored',
};

interface NavItem {
  name: string;
  path: string;
  fragment?: string;
  // In-page links (Releases, Community) are never marked as the current page.
  match?: IsActiveMatchOptions;
}

// The project's own header: wordmark, project navigation and the Source link.
// Below md it collapses into a menu button and a full-height panel.
@Component({
  selector: 'app-project-header',
  imports: [RouterLink, RouterLinkActive, MatIcon, DocsSearchComponent],
  templateUrl: './project-header.component.html',
  styleUrl: './project-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectHeaderComponent {
  @ViewChild('menuToggle') private menuToggle?: ElementRef<HTMLButtonElement>;

  /** Docs and API pages use the wider 1280px layout. */
  @Input() wide = false;
  /** Docs and API pages show the search box. */
  @Input() search = false;

  /** The search row under the header, below xl. */
  readonly searchOpen = signal(false);

  readonly isOpen = signal(false);
  readonly project;
  readonly navItems: NavItem[] = [
    { name: 'Docs', path: '/docs', match: SECTION_MATCH },
    { name: 'API reference', path: '/api', match: SECTION_MATCH },
    { name: 'Releases', path: '/', fragment: 'releases' },
    { name: 'Community', path: '/', fragment: 'community' },
  ];

  constructor(data: DataService, router: Router, destroyRef: DestroyRef) {
    this.project = toSignal(data.project$, { initialValue: null });
    // Close the phone menu whenever a navigation completes, including
    // back/forward, not only when one of its own links is clicked.
    router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(destroyRef),
      )
      .subscribe(() => {
        this.isOpen.set(false);
        this.searchOpen.set(false);
      });
  }

  toggle(): void {
    this.isOpen.update((open) => !open);
  }

  toggleSearch(): void {
    this.searchOpen.update((open) => !open);
    if (this.searchOpen()) this.isOpen.set(false);
  }

  /** Closes the phone menu and returns focus to its button (Escape). */
  closeAndFocus(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.menuToggle?.nativeElement.focus();
  }
}
