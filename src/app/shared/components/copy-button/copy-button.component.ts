import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Inject,
  Input,
  DOCUMENT,
  signal,
} from '@angular/core';

/**
 * Copies `text` to the clipboard and says so, visibly ("Copied") and to screen
 * readers (a polite live region). Where the Clipboard API is missing or
 * refused, it selects `selectTarget` instead, so the reader can copy by hand.
 */
@Component({
  selector: 'app-copy-button',
  template: `<button
      type="button"
      class="min-h-9 cursor-pointer rounded-md border border-solid px-3 font-sans text-[13px] font-medium"
      [class]="
        variant === 'dark'
          ? 'border-code-rule bg-transparent text-code-text'
          : 'border-rule-strong bg-white text-ink'
      "
      (click)="copy()"
    >
      {{ label() }}</button
    ><span class="sr-only" aria-live="polite">{{ announcement() }}</span>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex' },
})
export class CopyButtonComponent {
  @Input({ required: true }) text = '';
  @Input() selectTarget?: HTMLElement;
  @Input() variant: 'light' | 'dark' = 'light';

  readonly label = signal('Copy');
  readonly announcement = signal('');
  private resetTimer?: ReturnType<typeof setTimeout>;

  constructor(
    @Inject(DOCUMENT) private readonly document: Document,
    destroyRef: DestroyRef,
  ) {
    destroyRef.onDestroy(() => clearTimeout(this.resetTimer));
  }

  async copy(): Promise<void> {
    const clipboard = this.document.defaultView?.navigator.clipboard;
    try {
      if (!clipboard) throw new Error('No Clipboard API');
      await clipboard.writeText(this.text);
      this.show('Copied', 'Copied to the clipboard');
    } catch {
      this.selectByHand();
    }
  }

  private selectByHand(): void {
    const selection = this.document.defaultView?.getSelection();
    if (this.selectTarget && selection) {
      const range = this.document.createRange();
      range.selectNodeContents(this.selectTarget);
      selection.removeAllRanges();
      selection.addRange(range);
      this.show(
        'Selected',
        'Code selected. Press Ctrl+C or Command+C to copy.',
      );
    } else {
      this.show('Copy failed', 'Copying failed. Select the code to copy it.');
    }
  }

  private show(label: string, announcement: string): void {
    this.label.set(label);
    this.announcement.set(announcement);
    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => {
      this.label.set('Copy');
      this.announcement.set('');
    }, 2000);
  }
}
