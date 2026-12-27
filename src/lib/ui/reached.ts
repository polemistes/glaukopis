/** Whether a key is Tab, with Shift or without: under X, Shift+Tab arrives by another name, and is known by where it is on the keyboard. */
export const isTab = (event: KeyboardEvent) => event.key === 'Tab' || event.code === 'Tab';

/** What Tab comes to within something, in its order: of round buttons to choose one of, the one that is chosen. */
export function reached(within: Element | null | undefined): HTMLElement[] {
  const all = within?.querySelectorAll<HTMLElement>(
    'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]',
  );
  return [...(all ?? [])].filter((el) => {
    if (el.tabIndex < 0 || (el as HTMLButtonElement).disabled) return false;
    if (el instanceof HTMLInputElement && el.type === 'radio' && el.name && !el.checked) {
      const group = [...(all ?? [])].filter(
        (o): o is HTMLInputElement => o instanceof HTMLInputElement && o.name === el.name,
      );
      if (group.some((o) => o.checked)) return false;
    }
    return el.checkVisibility?.() ?? true;
  });
}
