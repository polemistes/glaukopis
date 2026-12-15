/**
 * Where a formula may break: the mark that says so, written as TeX writes it,
 * between two parts of the formula. Not within braces, which hold a fraction,
 * a root, what is raised or lowered, or words; nor within brackets that grow
 * or an environment; nor within the name of a command. The core reads it so
 * (`crates/core/src/document/breaks.rs`).
 */

/** The mark, as TeX writes it. */
export const MAY_BREAK = '\\allowbreak';

/** Whether a formula may break at a place in what is written. */
export function mayBreakAt(tex: string, at: number): boolean {
  let braces = 0;
  let grow = 0;
  let i = 0;
  while (i < at) {
    const c = tex[i];
    if (c === '{') braces++;
    else if (c === '}') braces--;
    else if (c === '\\') {
      const name = /^[A-Za-z]*/.exec(tex.slice(i + 1))?.[0] ?? '';
      if (name === '') {
        // A sign written with a backslash, as `\{`, is no brace.
        i += 2;
        continue;
      }
      // Within the name of a command.
      if (i + 1 + name.length > at) return false;
      if (name === 'left' || name === 'begin') grow++;
      else if (name === 'right' || name === 'end') grow--;
      i += 1 + name.length;
      continue;
    }
    i++;
  }
  return braces <= 0 && grow <= 0;
}

/**
 * The mark put where the cursor is: what is written then, and where the
 * cursor stands after it. Nothing where the formula may not break there.
 */
export function markBreak(tex: string, at: number): { tex: string; at: number } | null {
  if (!mayBreakAt(tex, at)) return null;
  const before = tex.slice(0, at);
  const after = tex.slice(at);
  const open = before === '' || /\s$/.test(before) ? '' : ' ';
  // A letter right after it would make it the name of another command.
  const close = /^\s/.test(after) ? '' : ' ';
  const mark = `${open}${MAY_BREAK}${close}`;
  return { tex: before + mark + after, at: at + mark.length };
}
