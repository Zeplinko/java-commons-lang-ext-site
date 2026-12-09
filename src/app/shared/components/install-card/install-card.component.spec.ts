import { TestBed } from '@angular/core/testing';
import { InstallCardComponent } from './install-card.component';
import { BuildToolService } from '../../services/build-tool.service';

describe('InstallCardComponent', () => {
  const render = () => {
    const fixture = TestBed.createComponent(InstallCardComponent);
    fixture.componentRef.setInput('coords', {
      groupId: 'org.example',
      artifactId: 'alpha-lib',
    });
    fixture.componentRef.setInput('version', '2.1.0');
    fixture.detectChanges();
    return fixture;
  };

  it('starts on Maven with highlighted tag names', () => {
    const host: HTMLElement = render().nativeElement;
    const pre = host.querySelector('pre')!;
    expect(pre.textContent).toContain('<artifactId>alpha-lib</artifactId>');
    expect(pre.querySelector('span.token.keyword')?.textContent).toBe(
      'dependency',
    );
    expect(pre.getAttribute('tabindex')).toBe('0');
  });

  it('switches build tool and shares the choice with other cards', () => {
    const fixture = render();
    const other = render();
    const host: HTMLElement = fixture.nativeElement;
    const kotlin = [
      ...host.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    ][1];
    kotlin.click();
    fixture.detectChanges();
    other.detectChanges();

    expect(TestBed.inject(BuildToolService).tool()).toBe('gradle-kotlin');
    expect(host.querySelector('pre')?.textContent).toContain(
      'implementation("org.example:alpha-lib:2.1.0")',
    );
    expect(
      (other.nativeElement as HTMLElement).querySelector('pre')?.textContent,
    ).toContain('implementation("org.example:alpha-lib:2.1.0")');
  });

  it('copies the plain snippet', () => {
    const fixture = render();
    expect(fixture.componentInstance.code).toBe(
      [
        '<dependency>',
        '  <groupId>org.example</groupId>',
        '  <artifactId>alpha-lib</artifactId>',
        '  <version>2.1.0</version>',
        '</dependency>',
      ].join('\n'),
    );
  });

  it('labels the Gradle tabs briefly on phones', () => {
    const tabs = [
      ...(render().nativeElement as HTMLElement).querySelectorAll(
        '[role="tab"]',
      ),
    ];
    expect(tabs[1].querySelector('.sm\\:hidden')?.textContent).toBe(
      'Gradle KTS',
    );
    expect(tabs[2].querySelector('.sm\\:inline')?.textContent).toBe(
      'Gradle (Groovy)',
    );
  });
});
