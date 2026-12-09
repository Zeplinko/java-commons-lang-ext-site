import { DestroyRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ViewportScroller } from '@angular/common';
import { NavigationEnd, Router, Scroll } from '@angular/router';
import { Subject } from 'rxjs';
import { LateAnchorService } from './late-anchor.service';

describe('LateAnchorService', () => {
  let events: Subject<unknown>;
  let scrollToAnchor: jasmine.Spy;
  let destroy: () => void;
  const added: HTMLElement[] = [];

  beforeEach(() => {
    events = new Subject();
    scrollToAnchor = jasmine.createSpy('scrollToAnchor');
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: { events } },
        { provide: ViewportScroller, useValue: { scrollToAnchor } },
      ],
    });
    const callbacks: (() => void)[] = [];
    destroy = () => callbacks.forEach((c) => c());
    TestBed.inject(LateAnchorService).start({
      onDestroy: (c: () => void) => callbacks.push(c),
    } as unknown as DestroyRef);
  });

  afterEach(() => {
    destroy();
    added.splice(0).forEach((el) => el.remove());
  });

  const scrollEvent = (anchor: string | null) =>
    events.next(new Scroll(new NavigationEnd(1, '/a', '/a'), null, anchor));
  const addTarget = (id: string) => {
    const el = document.createElement('div');
    el.id = id;
    document.body.appendChild(el);
    added.push(el);
  };
  const frames = () =>
    new Promise((r) => requestAnimationFrame(() => setTimeout(r)));

  it('scrolls once the anchor appears', async () => {
    scrollEvent('late-target');
    expect(scrollToAnchor).not.toHaveBeenCalled();
    addTarget('late-target');
    await frames();
    expect(scrollToAnchor).toHaveBeenCalledOnceWith('late-target');
  });

  it('leaves anchors already on the page to the router', async () => {
    addTarget('here-already');
    scrollEvent('here-already');
    await frames();
    expect(scrollToAnchor).not.toHaveBeenCalled();
  });

  it('stops waiting when the reader navigates again', async () => {
    scrollEvent('first-target');
    scrollEvent(null);
    addTarget('first-target');
    await frames();
    expect(scrollToAnchor).not.toHaveBeenCalled();
  });
});
