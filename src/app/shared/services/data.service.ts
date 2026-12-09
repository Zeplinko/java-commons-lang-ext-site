import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { ProjectInfo, Release, TeamMember } from '../../data/interfaces';

@Injectable({ providedIn: 'root' })
export class DataService {
  // Small data files: each is fetched once and cached for the session.
  readonly project$: Observable<ProjectInfo> = this.fetchOnce<ProjectInfo>(
    '/assets/data/project.json',
  );
  readonly releases$: Observable<Release[]> = this.fetchOnce<Release[]>(
    '/assets/data/releases.json',
  );
  readonly team$: Observable<TeamMember[]> = this.fetchOnce<TeamMember[]>(
    '/assets/data/team.json',
  );

  constructor(private readonly http: HttpClient) {}

  private fetchOnce<T>(url: string): Observable<T> {
    return this.http
      .get<T>(url)
      .pipe(shareReplay({ bufferSize: 1, refCount: false }));
  }
}
