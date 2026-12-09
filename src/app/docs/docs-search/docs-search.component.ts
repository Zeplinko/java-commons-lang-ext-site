import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Inject,
  Input,
  PLATFORM_ID,
  ViewChild,
  computed,
  signal,
  DOCUMENT,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import {
  SearchEntry,
  SearchIndex,
  kindLabel,
  search,
} from '../../shared/utils/search';

let nextId = 0;

/**
 * Search across the guides and the latest API, as a WAI-ARIA combobox.
 * The index loads the first time the box gets focus, so pages that never
 * use search never fetch it. "/" focuses the box from anywhere except
 * another text field.
 */
@Component({
  selector: 'app-docs-search',
  imports: [MatIcon],
  templateUrl: './docs-search.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class DocsSearchComponent {
  @ViewChild('input', { static: true })
  private input!: ElementRef<HTMLInputElement>;

  /** Focus the box as soon as it appears (the phone search row). */
  @Input() autofocus = false;

  readonly id = `search-${nextId++}`;
  readonly query = signal('');
  readonly open = signal(false);
  readonly active = signal(-1);
  readonly announcement = signal('');
  readonly index = signal<SearchEntry[] | null>(null);
  readonly results = computed(() => search(this.index() ?? [], this.query()));
  readonly kindLabel = kindLabel;
  private loading = false;
  private announceTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
    @Inject(DOCUMENT) private readonly document: Document,
    @Inject(PLATFORM_ID) platformId: object,
    destroyRef: DestroyRef,
  ) {
    if (!isPlatformBrowser(platformId)) return;
    const onKey = (e: KeyboardEvent) => this.onDocumentKey(e);
    this.document.addEventListener('keydown', onKey);
    destroyRef.onDestroy(() => {
      this.document.removeEventListener('keydown', onKey);
      clearTimeout(this.announceTimer);
    });
  }

  ngAfterViewInit(): void {
    if (this.autofocus) this.input.nativeElement.focus();
  }

  optionId(i: number): string {
    return `${this.id}-option-${i}`;
  }

  /** Loads the index on first focus. */
  load(): void {
    if (this.index() || this.loading) return;
    this.loading = true;
    this.http.get<SearchIndex>('/assets/docs/search-index.json').subscribe({
      next: (data) => {
        this.index.set(data.entries);
        // The reader may have typed before the index arrived.
        if (this.query()) this.refresh();
      },
      error: () => (this.loading = false),
    });
  }

  onInput(value: string): void {
    this.query.set(value);
    this.open.set(true);
    this.refresh();
  }

  /** Selects the first result and, after a pause, announces the count. */
  private refresh(): void {
    this.active.set(this.results().length ? 0 : -1);
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => {
      const n = this.results().length;
      const typed = this.query().trim();
      this.announcement.set(
        typed ? (n ? `${n} result${n === 1 ? '' : 's'}` : 'No results') : '',
      );
    }, 400);
  }

  onKeydown(event: KeyboardEvent): void {
    const count = this.results().length;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.open.set(true);
        if (count) this.active.set((this.active() + 1) % count);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (count) this.active.set((this.active() - 1 + count) % count);
        break;
      case 'Enter': {
        const chosen = this.results()[this.active()];
        if (chosen) {
          event.preventDefault();
          this.choose(chosen);
        }
        break;
      }
      case 'Escape':
        if (this.open() && this.query()) {
          event.preventDefault();
          event.stopPropagation();
          this.open.set(false);
        } else {
          this.query.set('');
          this.input.nativeElement.blur();
        }
        break;
    }
  }

  choose(entry: SearchEntry): void {
    this.open.set(false);
    this.query.set('');
    this.active.set(-1);
    this.input.nativeElement.blur();
    void this.router.navigateByUrl(entry.u);
  }

  close(): void {
    this.open.set(false);
  }

  /** "/" focuses the box, unless the reader is typing somewhere already. */
  private onDocumentKey(event: KeyboardEvent): void {
    if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }
    const target = event.target as HTMLElement | null;
    const typing =
      target &&
      (target.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
    const input = this.input.nativeElement;
    if (typing || input.offsetParent === null) return;
    event.preventDefault();
    input.focus();
  }
}
