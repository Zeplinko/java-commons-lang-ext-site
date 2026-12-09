import { TestBed } from '@angular/core/testing';
import { CodeBlockComponent } from './code-block.component';

describe('CodeBlockComponent', () => {
  const html =
    '<span class="token keyword">int</span> x <span class="token operator">=</span> 1;';

  const render = (inputs: Partial<CodeBlockComponent>) => {
    const fixture = TestBed.createComponent(CodeBlockComponent);
    for (const [k, v] of Object.entries(inputs)) {
      fixture.componentRef.setInput(k, v);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('keeps the highlighting spans and their classes', () => {
    const host = render({ html });
    const keyword = host.querySelector('pre code span.token.keyword');
    expect(keyword?.textContent).toBe('int');
    expect(host.querySelector('pre')?.classList).toContain('z-code-dark');
  });

  it('uses the light theme and its own padding when asked', () => {
    const pre = render({
      html,
      variant: 'light',
      padding: 'p-6',
    }).querySelector('pre')!;
    expect(pre.classList).toContain('z-code');
    expect(pre.classList).toContain('z-code-light');
    expect(pre.classList).toContain('p-6');
    expect(pre.classList).not.toContain('z-code-dark');
  });

  it('adds a Copy button only when asked', () => {
    expect(render({ html }).querySelector('app-copy-button')).toBeNull();
    expect(
      render({ html, code: 'int x = 1;', copy: true }).querySelector(
        'app-copy-button button',
      )?.textContent,
    ).toContain('Copy');
  });
});
