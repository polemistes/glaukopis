import { describe, expect, it, vi } from 'vitest';
import { focusAgain } from './focus-again';

describe('the focus given again', () => {
  it('leaves what is read where it was, though the web view scrolls to the cursor', () => {
    const scroller = document.createElement('div');
    const text = scroller.appendChild(document.createElement('div'));
    document.body.append(scroller);
    Object.defineProperty(scroller, 'scrollHeight', { value: 5000 });
    Object.defineProperty(scroller, 'clientHeight', { value: 500 });
    scroller.scrollTop = 900;
    // As WebKitGTK does with a text whose cursor stands at its beginning.
    text.focus = vi.fn(() => {
      scroller.scrollTop = 0;
    });
    focusAgain(text);
    expect(text.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(scroller.scrollTop).toBe(900);
    scroller.remove();
  });
});
