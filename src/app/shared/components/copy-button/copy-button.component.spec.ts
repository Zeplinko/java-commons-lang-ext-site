import { TestBed } from '@angular/core/testing';
import { CopyButtonComponent } from './copy-button.component';

describe('CopyButtonComponent', () => {
  beforeEach(() => jasmine.clock().install());
  afterEach(() => jasmine.clock().uninstall());

  const render = (selectTarget?: HTMLElement) => {
    const fixture = TestBed.createComponent(CopyButtonComponent);
    fixture.componentRef.setInput('text', 'int x = 1;');
    if (selectTarget)
      fixture.componentRef.setInput('selectTarget', selectTarget);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    return {
      fixture,
      button: host.querySelector('button')!,
      live: host.querySelector('[aria-live="polite"]')!,
    };
  };

  it('copies the text, says "Copied" and resets after two seconds', async () => {
    const write = spyOn(navigator.clipboard, 'writeText').and.resolveTo();
    const { fixture, button, live } = render();

    await fixture.componentInstance.copy();
    fixture.detectChanges();
    expect(write).toHaveBeenCalledWith('int x = 1;');
    expect(button.textContent?.trim()).toBe('Copied');
    expect(live.textContent).toBe('Copied to the clipboard');

    jasmine.clock().tick(2000);
    fixture.detectChanges();
    expect(button.textContent?.trim()).toBe('Copy');
    expect(live.textContent).toBe('');
  });

  it('runs on click', async () => {
    const write = spyOn(navigator.clipboard, 'writeText').and.resolveTo();
    const { button } = render();
    button.click();
    expect(write).toHaveBeenCalledWith('int x = 1;');
  });

  it('selects the code instead when the clipboard refuses', async () => {
    spyOn(navigator.clipboard, 'writeText').and.rejectWith(new Error('denied'));
    const pre = document.createElement('pre');
    pre.textContent = 'int x = 1;';
    document.body.appendChild(pre);
    const { fixture, button, live } = render(pre);

    await fixture.componentInstance.copy();
    fixture.detectChanges();
    expect(window.getSelection()?.toString()).toBe('int x = 1;');
    expect(button.textContent?.trim()).toBe('Selected');
    expect(live.textContent).toContain('Code selected');
    pre.remove();
  });
});
