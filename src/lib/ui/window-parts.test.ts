import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { followParts, toPart } from './window-parts';

let done = () => {};
beforeEach(() => {
  done = followParts();
  document.body.innerHTML = `
    <aside id="list" data-window-part><button id="new"></button>
      <p id="row" role="treeitem" tabindex="0"></p></aside>
    <header id="top" data-window-part><button id="path"></button></header>
    <div id="right" data-side-key="a">
      <div data-window-part><button id="bar"></button><button id="bold"></button></div>
      <div data-window-part="view"><div data-come-into tabindex="-1" id="text"></div></div>
    </div>
    <div id="left" data-side-key="b"><div data-window-part="view"><button id="refs"></button></div></div>
    <aside data-window-part><p>Nothing that takes the focus</p></aside>`;
  const stands = (id: string, left: number) =>
    vi
      .spyOn(document.getElementById(id)!, 'getBoundingClientRect')
      .mockReturnValue({ left } as DOMRect);
  // The sides were switched: the second in the page stands at the left.
  stands('right', 500);
  stands('left', 0);
  const text = document.getElementById('text')!;
  text.addEventListener('comeinto', (event) => {
    event.preventDefault();
    text.focus();
  });
});
afterEach(() => done());

const at = () => document.activeElement!.id;
const focus = (id: string) => document.getElementById(id)!.focus();

describe('the parts of the window by a key', () => {
  it('are gone through as they stand, and round, past one with nothing to come to', () => {
    focus('path');
    const way = [1, 1, 1, 1, 1].map((by) => (toPart(by as 1), at()));
    expect(way).toEqual(['refs', 'bar', 'text', 'row', 'path']);
    toPart(-1);
    toPart(-1);
    expect(at()).toBe('text');
  });

  it('give the focus to what had it there last', () => {
    focus('bold');
    toPart(1);
    toPart(-1);
    expect(at()).toBe('bold');
    document.getElementById('bold')!.toggleAttribute('disabled', true);
    focus('refs');
    toPart(1);
    expect(at()).toBe('bar');
  });

  it('are come into from nowhere where the side in use is', () => {
    (document.activeElement as HTMLElement).blur();
    document.getElementById('right')!.classList.add('focused');
    toPart(1);
    expect(at()).toBe('text');
  });
});
