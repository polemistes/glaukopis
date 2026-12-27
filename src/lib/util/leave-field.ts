/**
 * Leaves the field that is being written in, where it stands within what is about to be taken away. Many
 * fields keep what is written in them as they are left, and the web view tells a field that is taken out
 * of the page nothing: what was just written in it would be gone.
 */
export function leaveField(within: Element | null | undefined = document.body) {
  const at = document.activeElement;
  if (!(at instanceof HTMLElement) || !within?.contains(at)) return;
  if (at.matches('input, textarea, select, [contenteditable]')) at.blur();
}
