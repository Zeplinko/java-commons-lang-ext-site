import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/**
 * Marks HTML from the site's own build output as trusted. Use it ONLY for the
 * API data (scripts/build-api.js strips the Javadoc to content markup) and the
 * guides (scripts/build-docs.js renders the repo's own Markdown). Never for
 * anything a visitor or a third party could have written.
 */
@Pipe({ name: 'trustedHtml' })
export class TrustedHtmlPipe implements PipeTransform {
  constructor(private readonly sanitizer: DomSanitizer) {}

  transform(value: string | null | undefined): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(value ?? '');
  }
}
