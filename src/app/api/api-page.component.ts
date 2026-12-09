import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { KeyValuePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  Observable,
  catchError,
  combineLatest,
  map,
  of,
  switchMap,
  take,
} from 'rxjs';
import {
  ApiIndex,
  ApiPackage,
  ApiSectionId,
  ApiType,
  ApiVersions,
} from '../data/api';
import { ApiService } from '../shared/services/api.service';
import { SeoService } from '../shared/services/seo.service';
import { apiPath, switchTarget } from '../shared/utils/api-routes';
import { DocsLayoutComponent } from '../docs/docs-layout/docs-layout.component';
import { DocsNavSection } from '../docs/docs-sidebar/docs-sidebar.component';
import { TocItem } from '../docs/docs-toc/docs-toc.component';
import { ApiBadgesComponent } from '../shared/components/api-badges/api-badges.component';
import { TrustedHtmlPipe } from '../shared/pipes/trusted-html.pipe';
import { RouterLinksDirective } from '../shared/directives/router-links.directive';
import { NotFoundComponent } from '../not-found/not-found.component';

export const SECTION_LABELS: Record<ApiSectionId, string> = {
  'enum-constants': 'Enum constants',
  fields: 'Fields',
  constructors: 'Constructors',
  'static-methods': 'Static methods',
  methods: 'Methods',
  elements: 'Elements',
};

const KIND_LABELS: Record<string, string> = {
  class: 'Class',
  interface: 'Interface',
  enum: 'Enum',
  annotation: 'Annotation',
};

// The member tags shown under each member, in this order.
export const MEMBER_TAGS = [
  'Type Parameters',
  'Parameters',
  'Returns',
  'Throws',
  'Specified by',
  'Overrides',
  'See Also',
  'Since',
];

interface Base {
  versions: ApiVersions;
  version: string;
  index: ApiIndex;
}
export type ApiView =
  | { state: 'loading' }
  | { state: 'missing' }
  | (Base & { state: 'index' })
  | (Base & { state: 'package'; pkg: ApiPackage })
  | (Base & { state: 'type'; pkg: ApiPackage; type: ApiType });

const strip = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/** The API sidebar: an overview link, then each package's types. */
export function apiSections(
  index: ApiIndex,
  versions: ApiVersions,
): DocsNavSection[] {
  const v = index.version;
  return [
    {
      title: 'API reference',
      items: [{ label: 'All packages', link: apiPath(v, versions.latest) }],
    },
    ...index.packages.map((p) => ({
      title: p.name,
      items: p.types.map((t) => ({
        label: t.name,
        link: apiPath(v, versions.latest, p.name, t.name),
        code: true,
        preview: t.badges.preview,
      })),
    })),
  ];
}

/** "On this page" for a type: its description, sections and inherited members. */
export function typeToc(type: ApiType): TocItem[] {
  return [
    { id: 'overview', label: 'Overview' },
    ...type.sections.map((s) => ({ id: s.id, label: SECTION_LABELS[s.id] })),
    ...(type.inherited.length ? [{ id: 'inherited', label: 'Inherited' }] : []),
  ];
}

@Component({
  selector: 'app-api-page',
  imports: [
    KeyValuePipe,
    RouterLink,
    DocsLayoutComponent,
    ApiBadgesComponent,
    TrustedHtmlPipe,
    RouterLinksDirective,
    NotFoundComponent,
  ],
  templateUrl: './api-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-1 flex-col' },
})
export class ApiPageComponent {
  readonly view = signal<ApiView>({ state: 'loading' });
  readonly sections = signal<DocsNavSection[]>([]);
  readonly toc = signal<TocItem[]>([]);
  readonly sectionLabels = SECTION_LABELS;
  readonly kindLabels = KIND_LABELS;
  readonly memberTags = MEMBER_TAGS;
  readonly apiPath = apiPath;

  constructor(
    route: ActivatedRoute,
    private readonly api: ApiService,
    private readonly seo: SeoService,
    private readonly router: Router,
    destroyRef: DestroyRef,
  ) {
    combineLatest([route.paramMap, api.versions$])
      .pipe(
        switchMap(([params, versions]) =>
          this.load(
            versions,
            params.get('version') ?? versions.latest,
            params.get('pkg') ?? undefined,
            params.get('type') ?? undefined,
          ),
        ),
        takeUntilDestroyed(destroyRef),
      )
      .subscribe((view) => this.show(view));
  }

  private load(
    versions: ApiVersions,
    version: string,
    pkgName?: string,
    typeName?: string,
  ): Observable<ApiView> {
    // /api/<latest>/… exists only without the version; don't serve it twice.
    if (!versions.versions.includes(version)) return of({ state: 'missing' });
    return this.api.index(version).pipe(
      switchMap((index): Observable<ApiView> => {
        const base = { versions, version, index };
        if (!pkgName) return of({ ...base, state: 'index' });
        const pkg = index.packages.find((p) => p.name === pkgName);
        if (!pkg) return of({ state: 'missing' });
        if (!typeName) return of({ ...base, state: 'package', pkg });
        if (!pkg.types.some((t) => t.name === typeName)) {
          return of({ state: 'missing' });
        }
        return this.api
          .type(version, pkgName, typeName)
          .pipe(
            map((type) => ({ ...base, state: 'type' as const, pkg, type })),
          );
      }),
      catchError(() => of<ApiView>({ state: 'missing' })),
    );
  }

  private show(view: ApiView): void {
    this.view.set(view);
    if (view.state === 'loading') return;
    if (view.state === 'missing') {
      this.sections.set([]);
      this.toc.set([]);
      this.seo.setMeta({
        title: 'Page not found',
        description: 'The requested page could not be found.',
        url: this.router.url,
        noindex: true,
      });
      return;
    }
    const { versions, version, index } = view;
    const older = version !== versions.latest;
    const suffix = older ? ` ${version}` : '';
    this.sections.set(apiSections(index, versions));
    if (view.state === 'type') {
      this.toc.set(typeToc(view.type));
      this.seo.setMeta({
        title: `${view.type.name}${suffix} · API`,
        description:
          strip(view.type.firstSentence) ||
          `${view.type.name} in ${view.pkg.fullName}.`,
        url: apiPath(version, versions.latest, view.pkg.name, view.type.name),
        noindex: older,
      });
    } else if (view.state === 'package') {
      this.toc.set([]);
      this.seo.setMeta({
        title: `${view.pkg.name}${suffix} · API`,
        description: `The types in ${view.pkg.fullName}, from the Javadoc of Commons Lang Ext ${version}.`,
        url: apiPath(version, versions.latest, view.pkg.name),
        noindex: older,
      });
    } else {
      this.toc.set([]);
      this.seo.setMeta({
        title: `API reference${suffix}`,
        description: `Every package and type of Commons Lang Ext ${version}, from its Javadoc.`,
        url: apiPath(version, versions.latest),
        noindex: older,
      });
    }
  }

  hasTags(tags: Record<string, string[]>): boolean {
    return MEMBER_TAGS.some((tag) => tags[tag]?.length);
  }

  /** The version switcher: the same type or package in the chosen release. */
  switchVersion(target: string): void {
    const view = this.view();
    if (view.state === 'loading' || view.state === 'missing') return;
    const pkg = view.state === 'index' ? undefined : view.pkg.name;
    const type = view.state === 'type' ? view.type.name : undefined;
    const fragment = this.router.parseUrl(this.router.url).fragment;
    this.api
      .index(target)
      .pipe(take(1))
      .subscribe((index) => {
        const path = switchTarget(index, view.versions.latest, pkg, type);
        const keepAnchor = fragment && path.endsWith(`/${type}`);
        void this.router.navigateByUrl(
          keepAnchor ? `${path}#${fragment}` : path,
        );
      });
  }

  /** The latest release's page for what an older release's page shows. */
  latestPath(view: ApiView): string {
    if (view.state === 'loading' || view.state === 'missing') return '/api';
    const latest = view.versions.latest;
    if (view.state === 'type') {
      return apiPath(latest, latest, view.pkg.name, view.type.name);
    }
    if (view.state === 'package') return apiPath(latest, latest, view.pkg.name);
    return apiPath(latest, latest);
  }
}
