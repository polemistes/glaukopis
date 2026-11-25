// The types of `page.js`, for the tests of Glaukopis, which are written in TypeScript.

import type { Rect, Size } from './reckon';

export interface Page {
  url: string;
  title: string;
}

export interface Head {
  author?: string;
  published?: string;
  site?: string;
  language?: string;
  doi?: string;
}

export function readHead(): Head;
export function readSelection(): (Page & { text: string; html: string }) | null;
/** A part of a page whole as the page gives it: a text, or an image as a `data:` address of a PNG. */
export type PagePart =
  | { kind: 'text'; name: string; text: string; html: string }
  | { kind: 'image'; name: string; alt: string; caption: string; src: string; png: string };

export function readPage(): Page & { text: string; html: string; parts: PagePart[]; left: number };
export function readImage(
  target: number,
):
  | (Page & {
      png: string | null;
      alt: string;
      src: string;
      caption: string;
      rect: Rect;
      view: Size;
    })
  | null;
export function markRegion(): Promise<(Page & { rect: Rect; view: Size }) | null>;
