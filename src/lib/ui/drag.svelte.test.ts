import { describe, expect, it, vi } from 'vitest';
import { outsidePoint } from './drag.svelte';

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
