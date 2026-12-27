import { describe, expect, it, vi } from 'vitest';
import { dropTarget, outsideDrop, outsidePoint } from './drag.svelte';

describe('what is let go of on a place within another', () => {
  it('is taken there, and what that leaves by the place around it that takes such', () => {
    document.body.innerHTML = '<div id="side"><div id="bar"><p id="text"></p></div></div>';
    const el = (id: string) => document.getElementById(id)!;
    const took: string[] = [];
    const takes = (id: string, letters: string) => ({
      accepts: ({ data }: { data: unknown }) => (data as string).includes(letters),
      ondrop: (e: { payload: { data: unknown } }) => void took.push(`${id} ${e.payload.data}`),
    });
    const targets = [
      dropTarget(el('side'), takes('side', 'd')),
      dropTarget(el('bar'), takes('bar', 'x')),
      dropTarget(el('text'), {
        ...takes('text', 'i'),
        leaves: (p) => ({ ...p, data: (p.data as string).replace('i', '') }),
      }),
    ];
    Object.assign(document, { elementFromPoint: () => el('text') });
    outsideDrop({ kind: 'letters', data: 'id', label: '' }, 1, 1);
    expect(took).toEqual(['text id', 'side d']);
    targets.forEach((target) => target.destroy());
    Reflect.deleteProperty(document, 'elementFromPoint');
  });
});

describe('a file dragged in from outside the window', () => {
  it('is where the pointer is, on a screen that is scaled, by the zoom of the page alone on Linux', () => {
    const agent = vi.spyOn(navigator, 'userAgent', 'get');
    const ratio = vi.spyOn(window, 'devicePixelRatio', 'get').mockReturnValue(2.5);
    agent.mockReturnValue('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/605.1.15');
    // GTK tells it in the units of the window: a screen scaled by 2 and a page zoomed by 1.25.
    expect(outsidePoint({ x: 500, y: 250 }, 1.25)).toEqual({ x: 400, y: 200 });
    expect(outsidePoint({ x: 500, y: 250 })).toEqual({ x: 500, y: 250 });
    // Elsewhere it is in pixels of the screen.
    agent.mockReturnValue('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edg/120');
    expect(outsidePoint({ x: 500, y: 250 }, 1.25)).toEqual({ x: 200, y: 100 });
    agent.mockRestore();
    ratio.mockRestore();
  });
});
