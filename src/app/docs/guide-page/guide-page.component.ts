import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  Observable,
  catchError,
  combineLatest,
  map,
  of,
  switchMap,
} from 'rxjs';
import { DocsManifest, GuidePage } from '../../data/docs';
import { DocsService } from '../../shared/services/docs.service';
import { DataService } from '../../shared/services/data.service';
import { SeoService } from '../../shared/services/seo.service';
import { latestRelease } from '../../shared/utils/releases';
import { DocsLayoutComponent } from '../docs-layout/docs-layout.component';
import { DocsNavSection } from '../docs-sidebar/docs-sidebar.component';
import { ApiBadgesComponent } from '../../shared/components/api-badges/api-badges.component';
import { CodeBlockComponent } from '../../shared/components/code-block/code-block.component';
import { InstallCardComponent } from '../../shared/components/install-card/install-card.component';
import { TrustedHtmlPipe } from '../../shared/pipes/trusted-html.pipe';
import { RouterLinksDirective } from '../../shared/directives/router-links.directive';
import { NotFoundComponent } from '../../not-found/not-found.component';

/** The guide at /docs itself. Its own URL (/docs/introduction) is not served. */
export const INDEX_SLUG = 'introduction';

type View =
  | { state: 'loading' }
  | { state: 'missing' }
  | { state: 'page'; page: GuidePage; manifest: DocsManifest };

/** The guides sidebar: each section's guides, then the API reference. */
export function guideSections(manifest: DocsManifest): DocsNavSection[] {
  const sections: DocsNavSection[] = manifest.sections.map((s) => ({
    title: s.title,
    items: s.guides.map((g) => ({ label: g.title, link: g.link })),
  }));
  const reference = sections.find((s) => s.title === 'Reference');
  const api = { label: 'API reference', link: '/api' };
  if (reference) reference.items.unshift(api);
  else sections.push({ title: 'Reference', items: [api] });
  return sections;
}

@Component({
  selector: 'app-guide-page',
  imports: [
    RouterLink,
    DocsLayoutComponent,
    ApiBadgesComponent,
    CodeBlockComponent,
    InstallCardComponent,
    TrustedHtmlPipe,
    RouterLinksDirective,
    NotFoundComponent,
  ],
  templateUrl: './guide-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-1 flex-col' },
})
export class GuidePageComponent {
  readonly view = signal<View>({ state: 'loading' });
  readonly sections = signal<DocsNavSection[]>([]);
  readonly project;
  readonly latest;

  constructor(
    route: ActivatedRoute,
    docs: DocsService,
    data: DataService,
    private readonly seo: SeoService,
    private readonly router: Router,
    destroyRef: DestroyRef,
  ) {
    this.project = toSignal(data.project$, { initialValue: null });
    this.latest = toSignal(data.releases$.pipe(map(latestRelease)), {
      initialValue: null,
    });
    combineLatest([route.paramMap, docs.manifest$])
      .pipe(
        switchMap(([params, manifest]): Observable<View> => {
          const slug = params.get('slug') ?? INDEX_SLUG;
          const known = manifest.sections.some((s) =>
            s.guides.some((g) => g.slug === slug),
          );
          if (!known || params.get('slug') === INDEX_SLUG) {
            return of({ state: 'missing' });
          }
          return docs.page(slug).pipe(
            map((page): View => ({ state: 'page', page, manifest })),
            catchError(() => of<View>({ state: 'missing' })),
          );
        }),
        takeUntilDestroyed(destroyRef),
      )
      .subscribe((view) => this.show(view));
  }

  private show(view: View): void {
    this.view.set(view);
    if (view.state === 'missing') {
      this.sections.set([]);
      this.seo.setMeta({
        title: 'Page not found',
        description: 'The requested page could not be found.',
        url: this.router.url,
        noindex: true,
      });
    } else if (view.state === 'page') {
      this.sections.set(guideSections(view.manifest));
      this.seo.setMeta({
        title: `${view.page.title} · Docs`,
        description: view.page.description,
        url: view.page.link,
      });
    }
  }
}
