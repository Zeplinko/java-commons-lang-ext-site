import { TestBed } from '@angular/core/testing';
import { ProjectFooterComponent } from './project-footer.component';
import { DataService } from '../../services/data.service';
import { STUB_DATA_SERVICE } from '../../../data/test-fixtures';

describe('ProjectFooterComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: DataService, useValue: STUB_DATA_SERVICE }],
    });
  });

  it('names the project, Zeplinko and the licence', () => {
    const fixture = TestBed.createComponent(ProjectFooterComponent);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement)
      .querySelector('p')!
      .textContent!.replace(/\s+/g, ' ')
      .trim();
    expect(text).toBe(
      'Alpha Lib is a project of Zeplinko, licensed under the Apache License 2.0.',
    );
  });

  it('carries the four links every project site needs', () => {
    const fixture = TestBed.createComponent(ProjectFooterComponent);
    fixture.detectChanges();
    const links = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('nav a'),
    ].map((a) => [a.textContent!.trim(), a.getAttribute('href')]);
    expect(links).toEqual([
      ['License', 'https://example.com/alpha/LICENSE'],
      ['Security', 'https://zeplinko.org/security/'],
      ['Code of Conduct', 'https://zeplinko.org/code-of-conduct/'],
      ['Privacy', 'https://zeplinko.org/privacy/'],
    ]);
  });
});
