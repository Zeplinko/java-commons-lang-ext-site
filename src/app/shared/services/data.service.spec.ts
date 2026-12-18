import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';

import { DataService } from './data.service';
import { ProjectInfo, Release, TeamMember } from '../../data/interfaces';
import {
  PROJECT_FIXTURE,
  RELEASE_FIXTURES,
  TEAM_FIXTURES,
} from '../../data/test-fixtures';

describe('DataService', () => {
  let service: DataService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
    });
    service = TestBed.inject(DataService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('project$ fetches /assets/data/project.json', () => {
    let result: ProjectInfo | undefined;
    service.project$.subscribe((p) => (result = p));
    const req = httpMock.expectOne('/assets/data/project.json');
    expect(req.request.method).toBe('GET');
    req.flush(PROJECT_FIXTURE);
    expect(result).toEqual(PROJECT_FIXTURE);
  });

  it('releases$ fetches /assets/data/releases.json', () => {
    let result: Release[] | undefined;
    service.releases$.subscribe((r) => (result = r));
    const req = httpMock.expectOne('/assets/data/releases.json');
    expect(req.request.method).toBe('GET');
    req.flush(RELEASE_FIXTURES);
    expect(result).toEqual(RELEASE_FIXTURES);
  });

  it('team$ fetches /assets/data/team.json', () => {
    let result: TeamMember[] | undefined;
    service.team$.subscribe((t) => (result = t));
    const req = httpMock.expectOne('/assets/data/team.json');
    expect(req.request.method).toBe('GET');
    req.flush(TEAM_FIXTURES);
    expect(result).toEqual(TEAM_FIXTURES);
  });

  it('serves two subscribers from one HTTP request', () => {
    const seen: unknown[] = [];
    service.releases$.subscribe((r) => seen.push(r));
    service.releases$.subscribe((r) => seen.push(r));

    const reqs = httpMock.match('/assets/data/releases.json');
    expect(reqs.length).toBe(1);
    reqs[0].flush(RELEASE_FIXTURES);

    expect(seen.length).toBe(2);
  });
});
