/** Whether a key is Tab, with Shift or without: under X, Shift+Tab arrives by another name, and is known by where it is on the keyboard. */
export const isTab = (event: KeyboardEvent) => event.key === 'Tab' || event.code === 'Tab';

/** What Tab comes to within something, in its order: of round buttons to choose one of, the one that is chosen. */
export function reached(within: Element | null | undefined): HTMLElement[] {
  const all = within?.querySelectorAll<HTMLElement>(
    'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]',
  );
  return [...(all ?? [])].filter((el) => {
    const written = el.getAttribute('contenteditable') === 'true' && !el.hasAttribute('tabindex');
    if ((el.tabIndex < 0 && !written) || (el as HTMLButtonElement).disabled) return false;
    if (el instanceof HTMLInputElement && el.type === 'radio' && el.name && !el.checked) {
      const group = [...(all ?? [])].filter(
        (o): o is HTMLInputElement => o instanceof HTMLInputElement && o.name === el.name,
      );
      if (group.some((o) => o.checked)) return false;
    }
    return el.checkVisibility?.() ?? true;
  });
}

/**
 * Has Tab go round in something that stands by itself, and into it from outside; within it Tab does what it does by
 * itself. Whether the key was that, and is done.
 */
export function goRound(event: KeyboardEvent, within: Element | null | undefined): boolean {
  if (!isTab(event) || event.defaultPrevented) return false;
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  const all = reached(within);
  if (!all.length) return false;
  const at = all.indexOf(document.activeElement as HTMLElement);
  const past = event.shiftKey ? at <= 0 : at === all.length - 1 || at < 0;
  if (!past) return false;
  event.preventDefault();
  all[event.shiftKey ? all.length - 1 : 0].focus();
  return true;
}
