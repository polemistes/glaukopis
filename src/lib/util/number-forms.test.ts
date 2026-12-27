import { expect, it } from 'vitest';
import forms from '../../../tests/number-forms.json';
import { numberIn } from './number-forms';

// The pages are held to the same (`crates/pages/src/read/counting.rs`).
it('a number is written in its form, and goes on after z with two of each letter', () => {
  for (const [form, n, written] of forms)
    expect(numberIn(form as string, n as number)).toBe(written);
});
