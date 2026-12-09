import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { ApiIndex, ApiType, ApiVersions } from '../../data/api';

/** Reads the API data built from the Javadoc jars (src/assets/api). */
@Injectable({ providedIn: 'root' })
export class ApiService {
  readonly versions$: Observable<ApiVersions> = this.http
    .get<ApiVersions>('/assets/api/versions.json')
    .pipe(shareReplay({ bufferSize: 1, refCount: false }));

  private readonly indexes = new Map<string, Observable<ApiIndex>>();

  constructor(private readonly http: HttpClient) {}

  /** One release's packages and type summaries, fetched once per release. */
  index(version: string): Observable<ApiIndex> {
    let index = this.indexes.get(version);
    if (!index) {
      index = this.http
        .get<ApiIndex>(`/assets/api/${version}/index.json`)
        .pipe(shareReplay({ bufferSize: 1, refCount: false }));
      this.indexes.set(version, index);
    }
    return index;
  }

  /** One type in full. */
  type(version: string, pkg: string, type: string): Observable<ApiType> {
    return this.http.get<ApiType>(`/assets/api/${version}/${pkg}/${type}.json`);
  }
}
