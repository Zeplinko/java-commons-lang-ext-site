import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { DocsManifest, GuidePage } from '../../data/docs';

/** Reads the guide data built from docs/*.md (src/assets/docs). */
@Injectable({ providedIn: 'root' })
export class DocsService {
  readonly manifest$: Observable<DocsManifest> = this.http
    .get<DocsManifest>('/assets/docs/manifest.json')
    .pipe(shareReplay({ bufferSize: 1, refCount: false }));

  constructor(private readonly http: HttpClient) {}

  page(slug: string): Observable<GuidePage> {
    return this.http.get<GuidePage>(`/assets/docs/pages/${slug}.json`);
  }
}
