import {
  DestroyRef,
  Inject,
  Injectable,
  PLATFORM_ID,
  DOCUMENT,
} from '@angular/core';
import { isPlatformBrowser, ViewportScroller } from '@angular/common';
import { Router, Scroll } from '@angular/router';
import { filter } from 'rxjs';

/** How long to wait for a page's data to render the anchor. */
const WAIT_MS = 5000;

/**
 * Scrolls to a #fragment that wasn't on the page yet when the router tried.
 *
 * The router's anchorScrolling runs as soon as navigation ends, but guide and
 * API pages fetch their content after that, so a link like
 * /api/core/Try#recover-… found nothing to scroll to and left the reader at
 * the top. This watches for the element to appear, for up to five seconds,
 * then scrolls to it the way the router would (with its offset).
 */
@Injectable({ providedIn: 'root' })
export class LateAnchorService {
  private observer?: MutationObserver;
  private timer?: ReturnType<typeof setTimeout>;

  constructor(
    private readonly router: Router,
    private readonly scroller: ViewportScroller,
    @Inject(DOCUMENT) private readonly document: Document,
    @Inject(PLATFORM_ID) private readonly platformId: object,
  ) {}

  start(destroyRef: DestroyRef): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const sub = this.router.events
      .pipe(filter((e): e is Scroll => e instanceof Scroll))
      .subscribe((e) => {
        this.stop();
        if (e.anchor && !this.find(e.anchor)) this.waitFor(e.anchor);
      });
    destroyRef.onDestroy(() => {
      sub.unsubscribe();
      this.stop();
    });
  }

  private find(id: string): Element | null {
    return this.document.getElementById(id);
  }

  private waitFor(id: string): void {
    this.observer = new MutationObserver(() => {
      if (!this.find(id)) return;
      this.stop();
      // Let the rest of the page lay out first, so the target doesn't move.
      requestAnimationFrame(() => this.scroller.scrollToAnchor(id));
    });
    this.observer.observe(this.document.body, {
      childList: true,
      subtree: true,
    });
    this.timer = setTimeout(() => this.stop(), WAIT_MS);
  }

  private stop(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    clearTimeout(this.timer);
  }
}
