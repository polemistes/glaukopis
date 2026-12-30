import { describe, expect, it, vi } from 'vitest';
import type { Project } from '$lib/project/model/project.svelte';
import type { Adjusting } from '../adjusting.svelte';
import type { Pages } from '../pages.svelte';
import type { Taking } from '../taking.svelte';
import type { Way } from '../ways';
import { Through } from './all-through.svelte';

describe('the boxes of a text', () => {
  it('are gone through one by one, each taken and its page shown, and never past the last', () => {
    const taking = {
      taken: { page: 3, box: { name: 'b', nth: 0 } } as Way,
      take: vi.fn(),
    };
    const show = vi.fn();
    const through = new Through(
      {} as Project,
      'p',
      'root',
      'left',
      {} as Pages,
      taking as unknown as Taking,
      {} as Adjusting,
      show,
    );
    const at = { x: 0, y: 0, width: 10, height: 10 };
    through.numbered = [
      { ...at, page: 1, name: 'a', number: 1 },
      { ...at, page: 3, name: 'b', number: 2 },
      { ...at, page: 7, name: 'a', number: 3 },
    ];
    through.go(1);
    expect(taking.take).toHaveBeenLastCalledWith({ page: 7, box: { name: 'a', nth: 0 } });
    expect(show).toHaveBeenLastCalledWith(7, through.numbered[2]);
    through.go(-1);
    expect(taking.take).toHaveBeenLastCalledWith({ page: 1, box: { name: 'a', nth: 0 } });
    taking.taken = { page: 7, box: { name: 'a', nth: 0 } };
    through.go(1);
    expect(taking.take).toHaveBeenCalledTimes(2);
  });
});
