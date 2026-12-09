import { Directive, HostListener } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Sends clicks on internal links inside generated HTML (API descriptions,
 * guides) through the router, so they don't reload the page. Modified clicks
 * (new tab, new window) and external links behave as usual.
 */
@Directive({ selector: '[appRouterLinks]' })
export class RouterLinksDirective {
  constructor(private readonly router: Router) {}

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent): void {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const link = (event.target as Element | null)?.closest?.('a[href]');
    const href = link?.getAttribute('href');
    if (!href || !href.startsWith('/') || href.startsWith('//')) return;
    if (link?.hasAttribute('download') || link?.getAttribute('target')) return;
    event.preventDefault();
    // The router matches /api/core/Try and /api/core/Try/ alike; drop the slash.
    void this.router.navigateByUrl(href.replace(/\/(?=#|$)/, '') || '/');
  }
}
