import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The view is mounted and changed under it, so with the browser's Svelte:
// the tests otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../node_modules/svelte/src/reactivity/index-client.js'),
);
// The page of a surface follows its size: jsdom has nothing that tells it.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// The surfaces are kept on a disk in memory, in the place of the core.
vi.mock('$lib/api/surfaces', async () => {
  const { calls, theDisk } = await import('./fixtures');
  return calls(theDisk);
});

const { flushSync, mount, tick, unmount } = await import('svelte');
const { theDisk: disk } = await import('./fixtures');
const { t } = await import('$lib/i18n');
const { PROJECT } = await import('$lib/project/model/types');
const { router } = await import('$lib/state/router.svelte');
const { surfaces } = await import('$lib/projects/surfaces.svelte');
const { closeSurface, LET_GO_AFTER, openedSurface } = await import('./open.svelte');
const { default: SurfaceShown } = await import('./SurfaceShown.svelte');

let done = () => {};

beforeEach(async () => {
  disk.clear();
  router.replace({ view: 'home' });
});

afterEach(async () => {
  done();
  done = () => {};
  for (const id of [...disk.stored.keys()]) await closeSurface(id);
});

/** What is waited for is let happen, and what follows from it drawn. */
async function settle() {
  for (let i = 0; i < 6; i++) {
    flushSync();
    await tick();
    await new Promise((resolve) => setTimeout(resolve));
  }
  flushSync();
}

/** The same where the clock is the test's own: a moment is passed by hand. */
async function settleByHand() {
  for (let i = 0; i < 6; i++) {
    flushSync();
    await vi.advanceTimersByTimeAsync(1);
  }
  flushSync();
}

async function setUp(id: string, drawn = settle) {
  await surfaces.load();
  const target = document.createElement('div');
  document.body.append(target);
  const state = $state({ id });
  const view = mount(SurfaceShown, {
    target,
    props: {
      get id() {
        return state.id;
      },
    },
  });
  await drawn();
  let mounted = true;
  done = () => {
    if (mounted) unmount(view);
    mounted = false;
    target.remove();
  };
  // As the page of a surface says them: its name, and whether nothing lies on it.
  const name = () =>
    target.querySelector('[data-surface-cards]')?.getAttribute('aria-label') ?? null;
  const empty = () => !!target.querySelector('[data-surface-empty]');
  return { target, state, name, empty };
}

describe('what the route of a surface shows', () => {
  it('opens the surface named and gives it to its page, which follows what is laid on it', async () => {
    disk.put('a', 'Letters to sort');
    const { name, empty } = await setUp('a');
    expect(name()).toBe('Letters to sort');
    expect(empty()).toBe(true);
    openedSurface('a')!.addChild(PROJECT, { title: 'A letter' });
    flushSync();
    expect(empty()).toBe(false);
  });

  it('shows another where another is named, and lets the first go', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      disk.put('a', 'Letters');
      disk.put('b', 'Part two');
      const { state, name } = await setUp('a', settleByHand);
      expect(name()).toBe('Letters');
      const first = openedSurface('a')!;
      state.id = 'b';
      await settleByHand();
      expect(name()).toBe('Part two');
      // The first is let go, and closed a moment after; the one shown stays open.
      expect(first.closed).toBe(false);
      await vi.advanceTimersByTimeAsync(LET_GO_AFTER + 10);
      expect(first.closed).toBe(true);
      expect(openedSurface('a')).toBeUndefined();
      expect(openedSurface('b')?.closed).toBe(false);
      // And that one is let go when the view is left.
      const second = openedSurface('b')!;
      done();
      await vi.advanceTimersByTimeAsync(LET_GO_AFTER + 10);
      expect(second.closed).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it('says so where the surface cannot be opened', async () => {
    const { target, name } = await setUp('never-there');
    expect(name()).toBeNull();
    expect(target.textContent).toContain(t('surfaces-unreadable'));
    expect(target.textContent).toContain('not found: the surface');
  });

  it('leaves the view for the start screen when the surface shown is deleted elsewhere', async () => {
    disk.put('a', 'Letters');
    router.replace({ view: 'surface', surface: 'a' });
    const { name } = await setUp('a');
    expect(name()).toBe('Letters');
    // Deleted on another computer: a round moved it to the trash, and the list was read again.
    disk.stored.delete('a');
    await surfaces.reload();
    await settle();
    expect(router.route).toEqual({ view: 'home' });
  });
});
