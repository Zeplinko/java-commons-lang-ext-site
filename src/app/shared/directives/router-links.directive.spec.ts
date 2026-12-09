import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterLinksDirective } from './router-links.directive';

@Component({
  imports: [RouterLinksDirective],
  template: `<div appRouterLinks>
    <a id="internal" href="/api/core/Try/#recover--"><code>recover</code></a>
    <a id="external" href="https://docs.oracle.com/javase/8/">JDK</a>
  </div>`,
})
class HostComponent {}

describe('RouterLinksDirective', () => {
  let navigate: jasmine.Spy;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(
      true,
    );
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  // Reports whether the directive took the click over, then stops the
  // browser following the link, so the test page never navigates.
  const click = (target: Element, init: MouseEventInit = {}) => {
    let prevented = false;
    const stop = (e: Event) => {
      prevented = e.defaultPrevented;
      e.preventDefault();
    };
    document.addEventListener('click', stop);
    target.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, ...init }),
    );
    document.removeEventListener('click', stop);
    return { defaultPrevented: prevented };
  };

  beforeEach(() => document.body.appendChild(el));
  afterEach(() => el.remove());

  it('routes internal links, without the trailing slash', () => {
    const event = click(el.querySelector('#internal code')!);
    expect(event.defaultPrevented).toBe(true);
    expect(navigate).toHaveBeenCalledWith('/api/core/Try#recover--');
  });

  it('leaves external links and modified clicks to the browser', () => {
    expect(click(el.querySelector('#external')!).defaultPrevented).toBe(false);
    expect(
      click(el.querySelector('#internal')!, { metaKey: true }).defaultPrevented,
    ).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });
});
