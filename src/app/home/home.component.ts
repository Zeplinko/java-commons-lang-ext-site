import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, map, switchMap } from 'rxjs';
import { DataService } from '../shared/services/data.service';
import { SeoService } from '../shared/services/seo.service';
import { ApiService } from '../shared/services/api.service';
import { ApiIndex } from '../data/api';
import { ProjectInfo, Release, TeamMember } from '../data/interfaces';
import { latestRelease, recentReleases } from '../shared/utils/releases';
import { SAMPLES, SampleId } from '../generated/samples';
import { StatusBadgeComponent } from '../shared/components/status-badge/status-badge.component';
import { InstallCardComponent } from '../shared/components/install-card/install-card.component';
import { Tab, TabsComponent } from '../shared/components/tabs/tabs.component';
import { CodeBlockComponent } from '../shared/components/code-block/code-block.component';
import {
  CONTRIBUTING_URL,
  ZEPLINKO_LIFECYCLE_URL,
  ZEPLINKO_SECURITY_URL,
  ZEPLINKO_URL,
} from '../shared/links';
import { WHATS_INSIDE } from './whats-inside';

/** Home shows the five newest releases (three on phones). */
export const HOME_RELEASES = 5;

/** The latest release's @Preview types, as "package/Type" (from the Javadoc). */
export function previewTypes(index: ApiIndex): Set<string> {
  return new Set(
    index.packages.flatMap((p) =>
      p.types.filter((t) => t.badges.preview).map((t) => `${p.name}/${t.name}`),
    ),
  );
}

/** Initials for a team member's avatar: "Astha Singh" → "AS", "a-anand-91119" → "AA". */
export function initials(member: TeamMember): string {
  const words = (member.name ?? member.github)
    .split(/[\s_-]+/)
    .filter((w) => /^[A-Za-z]/.test(w));
  return words
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

/** The Home page's SoftwareSourceCode structured data. */
export function softwareJsonLd(project: ProjectInfo, latest: Release | null) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: project.fullName,
    description: project.tagline,
    url: 'https://commons-lang-ext.zeplinko.org/',
    codeRepository: project.repoUrl,
    programmingLanguage: 'Java',
    runtimePlatform: `Java ${project.javaBaseline}+`,
    license: `https://spdx.org/licenses/${project.license.spdx}.html`,
    ...(latest ? { version: latest.version } : {}),
    isPartOf: { '@type': 'Organization', name: 'Zeplinko', url: ZEPLINKO_URL },
  };
}

@Component({
  selector: 'app-home',
  imports: [
    DatePipe,
    RouterLink,
    StatusBadgeComponent,
    InstallCardComponent,
    TabsComponent,
    CodeBlockComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-1 flex-col' },
})
export class HomeComponent {
  readonly project;
  readonly releases;
  readonly team;
  readonly latest = computed(() => latestRelease(this.releases()));
  readonly recent = computed(() =>
    recentReleases(this.releases(), HOME_RELEASES),
  );

  readonly samples = SAMPLES;
  readonly exampleTabs: (Tab & { sample: SampleId })[] = [
    { id: 'try', label: 'Try', sample: 'home/try' },
    { id: 'result', label: 'Result', sample: 'home/result' },
    { id: 'retryable', label: 'Retryable', sample: 'home/retryable' },
  ];
  example = 'try';

  readonly inside = WHATS_INSIDE;
  readonly previews;
  readonly initials = initials;
  readonly links = {
    contributing: CONTRIBUTING_URL,
    lifecycle: ZEPLINKO_LIFECYCLE_URL,
    security: ZEPLINKO_SECURITY_URL,
  };

  constructor(
    data: DataService,
    seo: SeoService,
    api: ApiService,
    destroyRef: DestroyRef,
  ) {
    this.project = toSignal(data.project$, { initialValue: null });
    this.releases = toSignal(data.releases$, { initialValue: [] as Release[] });
    this.team = toSignal(data.team$, { initialValue: [] as TeamMember[] });
    this.previews = toSignal(
      api.versions$.pipe(
        switchMap((v) => api.index(v.latest)),
        map(previewTypes),
      ),
      { initialValue: new Set<string>() },
    );

    combineLatest([data.project$, data.releases$])
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe(([project, releases]) =>
        seo.setStructuredData(softwareJsonLd(project, latestRelease(releases))),
      );
  }

  exampleSample(): SampleId {
    return (
      this.exampleTabs.find((t) => t.id === this.example) ?? this.exampleTabs[0]
    ).sample;
  }
}
