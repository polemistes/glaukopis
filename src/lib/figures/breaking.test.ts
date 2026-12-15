import { describe, expect, it } from 'vitest';
import { markBreak, mayBreakAt } from './breaking';

describe('where a formula may break', () => {
  it('is put where the cursor is, between two parts', () => {
    const tex = 'a + b = c + d';
    expect(markBreak(tex, 6)).toEqual({ tex: 'a + b \\allowbreak = c + d', at: 18 });
    // Close to what is before it and after it, it is set apart from both.
    expect(markBreak('a+b=c', 3)).toEqual({ tex: 'a+b \\allowbreak =c', at: 16 });
    expect(markBreak('x', 1)).toEqual({ tex: 'x \\allowbreak ', at: 14 });
  });

  it('is refused within a fraction, braces, brackets that grow and the name of a command', () => {
    const fraction = '\\frac{a + b}{c} = d';
    expect(mayBreakAt(fraction, 8)).toBe(false);
    expect(mayBreakAt(fraction, 13)).toBe(false);
    expect(mayBreakAt(fraction, 15)).toBe(true);
    expect(mayBreakAt('x^{1 + 2} + y', 5)).toBe(false);
    const grow = '\\left( a + b \\right) = c';
    expect(mayBreakAt(grow, 9)).toBe(false);
    expect(mayBreakAt(grow, 20)).toBe(true);
    expect(mayBreakAt('\\begin{matrix} a & b \\end{matrix} = c', 16)).toBe(false);
    expect(mayBreakAt('a + \\alpha', 7)).toBe(false);
    expect(markBreak(fraction, 8)).toBeNull();
  });

  it('is not refused within brackets and braces written as signs', () => {
    expect(mayBreakAt('(a + b + c)', 6)).toBe(true);
    expect(mayBreakAt('\\{ a + b \\}', 6)).toBe(true);
  });
});
