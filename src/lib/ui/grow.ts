/**
 * A field of several lines that is as high as its words are, within what it is
 * given. It is measured anew as other words come into it, and as it becomes
 * wider or narrower with the window or the pane it stands in: the words that
 * then take more lines would else be cut off.
 */

import { tick } from 'svelte';

export interface Grown {
  /** What is written in it: as this changes, it is measured again. */
  value: string;
  /** The least height, and the most, after which it is scrolled in, in pixels. */
  least?: number;
  most: number;
}

export function grow(node: HTMLTextAreaElement, { least = 0, most }: Grown) {
  let width = 0;
  const fit = () => {
    width = node.clientWidth;
    node.style.height = '0';
    node.style.height = `${Math.min(Math.max(node.scrollHeight + 2, least), most)}px`;
  };
  fit();
  const watched =
    typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => {
          if (node.clientWidth !== width) fit();
        });
  watched?.observe(node);
  return {
    // Told before the words are in the field: it is measured when they are.
    update: () => void tick().then(fit),
    destroy: () => watched?.disconnect(),
  };
}
