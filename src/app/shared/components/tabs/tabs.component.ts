import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  QueryList,
  ViewChildren,
} from '@angular/core';

export interface Tab {
  id: string;
  label: string;
  /** A shorter label for phones, e.g. "Gradle KTS" for "Gradle (Kotlin)". */
  shortLabel?: string;
}

let nextId = 0;

/**
 * WAI-ARIA tabs with manual activation: the arrow keys, Home and End move focus
 * between the tabs, and Enter, Space or a click selects one. The panel is the
 * projected content; the parent shows what belongs to `selected`. Content with
 * the `tabs-actions` attribute (a Copy button) sits at the end of the tab row.
 */
@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class TabsComponent {
  @ViewChildren('tab') private tabButtons?: QueryList<
    ElementRef<HTMLButtonElement>
  >;

  @Input({ required: true }) tabs: Tab[] = [];
  @Input({ required: true }) selected = '';
  @Input({ required: true }) label = '';
  @Input() variant: 'light' | 'dark' = 'light';
  /** Extra classes for the tab row, e.g. its background and border. */
  @Input() rowClass = '';
  @Output() selectedChange = new EventEmitter<string>();

  readonly baseId = `tabs-${nextId++}`;

  tabId(tab: Tab): string {
    return `${this.baseId}-tab-${tab.id}`;
  }

  get panelId(): string {
    return `${this.baseId}-panel`;
  }

  get selectedTabId(): string {
    return `${this.baseId}-tab-${this.selected}`;
  }

  select(tab: Tab): void {
    if (tab.id === this.selected) return;
    this.selected = tab.id;
    this.selectedChange.emit(tab.id);
  }

  onKeydown(event: KeyboardEvent): void {
    const buttons = this.tabButtons?.toArray() ?? [];
    const current = buttons.findIndex((b) => b.nativeElement === event.target);
    if (current < 0) return;
    const last = buttons.length - 1;
    const target =
      event.key === 'ArrowRight'
        ? current === last
          ? 0
          : current + 1
        : event.key === 'ArrowLeft'
          ? current === 0
            ? last
            : current - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : -1;
    if (target < 0) return;
    event.preventDefault();
    buttons[target].nativeElement.focus();
  }
}
