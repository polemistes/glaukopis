import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { drawnLine, scrolledOf, watchDrawn, type Drawn, type WindowSays } from './as-drawn';

const says: WindowSays = {
  inner: { width: 1896, height: 1025 },
  outer: { width: 1896, height: 1025 },
  scale: 1,
  maximized: false,
  fullscreen: false,
};

const drawn = (over: Partial<Drawn> = {}): Drawn => ({
  page: { width: 1896, height: 1025 },
  ratio: 1,
  zoom: 1,
  window: says,
  scrolled: [],
  more: 'view project, list shown',
  ...over,
});

describe('what the page has of the window, as a line of the log', () => {
  it('says the page, the window and what else there is to say', () => {
    expect(drawnLine('shown', drawn())).toBe(
      'the window as the page has it (shown): page 1896x1025, ratio 1, zoom 1; ' +
        'window 1896x1025 inside, 1896x1025 outside, scale 1; view project, list shown',
    );
  });

  it('shows a page drawn for another scale than the window has', () => {
    const line = drawnLine(
      'a second after',
      drawn({ page: { width: 948, height: 512.5 }, ratio: 2 }),
    );
    expect(line).toContain('page 948x513, ratio 2');
    expect(line).toContain('scale 1');
  });

  it('says what is scrolled, and a window that could not be asked', () => {
    const line = drawnLine('resized', drawn({ window: null, scrolled: ['main 240,40'], more: '' }));
    expect(line).toBe(
      'the window as the page has it (resized): page 1896x1025, ratio 1, zoom 1; window not asked; SCROLLED: main 240,40',
    );
  });
});

describe('what of the frame of the page is scrolled', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is nothing where all is in place', () => {
    document.body.innerHTML = '<div id="app"><div class="app"><main></main></div></div>';
    expect(scrolledOf()).toEqual([]);
  });

  it('names each part that is, with how far', () => {
    document.body.innerHTML =
      '<div id="app"><div class="app s-1"><main><div class="text"></div></main></div></div>';
    const main = document.querySelector('main')!;
    main.scrollLeft = 240;
    main.scrollTop = 40;
    // What scrolls inside a view is nothing out of place.
    document.querySelector('.text')!.scrollTop = 900;
    expect(scrolledOf()).toEqual(['main 240,40']);
  });
});

describe('watching', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('says it as the window is shown, after a second and after five, and when its size has settled', async () => {
    const written: [string, string][] = [];
    const stop = watchDrawn({
      window: async () => says,
      zoom: () => 1.25,
      more: () => 'view home',
      write: (level, line) => written.push([level, line]),
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(written.map(([level]) => level)).toEqual(['info']);
    expect(written[0][1]).toContain('(shown)');
    expect(written[0][1]).toContain('zoom 1.25');
    await vi.advanceTimersByTimeAsync(5000);
    expect(written.map(([, line]) => /\((.*?)\)/.exec(line)![1])).toEqual([
      'shown',
      'a second after',
      'five seconds after',
    ]);
    // Many changes of the size, as while an edge is dragged, are one line.
    window.dispatchEvent(new Event('resize'));
    await vi.advanceTimersByTimeAsync(200);
    window.dispatchEvent(new Event('resize'));
    await vi.advanceTimersByTimeAsync(600);
    expect(written).toHaveLength(4);
    expect(written[3][1]).toContain('(resized)');
    stop();
    window.dispatchEvent(new Event('resize'));
    await vi.advanceTimersByTimeAsync(1000);
    expect(written).toHaveLength(4);
  });

  it('says that the page was scrolled, and puts it back', async () => {
    const written: string[] = [];
    const at = { x: 0, y: 0 };
    vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => at.y);
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => void (at.y = 0));
    const stop = watchDrawn({
      window: async () => says,
      zoom: () => 1,
      more: () => '',
      write: (_, line) => written.push(line),
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(scrollTo).not.toHaveBeenCalled();
    for (const far of [166, 85]) {
      at.y = far;
      window.dispatchEvent(new Event('scroll'));
      expect(at.y).toBe(0);
      // Putting it back is heard as well, and says nothing.
      window.dispatchEvent(new Event('scroll'));
      await vi.advanceTimersByTimeAsync(0);
      expect(written.at(-1)).toContain(`(the page was scrolled)`);
      expect(written.at(-1)).toContain(`SCROLLED: window 0,${far}`);
    }
    expect(written).toHaveLength(3);
    stop();
    vi.restoreAllMocks();
  });

  it('warns where the frame of the page is scrolled, puts it back, and goes on where the window cannot be asked', async () => {
    document.body.innerHTML = '<main></main>';
    document.querySelector('main')!.scrollTop = 40;
    const written: [string, string][] = [];
    const stop = watchDrawn({
      window: () => Promise.reject(new Error('no window')),
      zoom: () => 1,
      more: () => '',
      write: (level, line) => written.push([level, line]),
    });
    await vi.advanceTimersByTimeAsync(0);
    stop();
    expect(document.querySelector('main')!.scrollTop).toBe(0);
    document.body.innerHTML = '';
    expect(written).toHaveLength(1);
    expect(written[0][0]).toBe('warn');
    expect(written[0][1]).toContain('window not asked; SCROLLED: main 0,40');
  });
});
