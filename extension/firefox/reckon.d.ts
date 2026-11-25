// The types of `reckon.js`, for the tests of Glaukopis, which are written in TypeScript.

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Message {
  kind: string;
  url: string;
  title: string;
  when: string;
  text: string;
  html: string;
  alt: string;
  name: string;
  image?: string;
  meta?: Record<string, string>;
  series?: string;
  parts?: object[];
}

export type Outcome = { ok: true; left?: number } | { ok: false; reason: string };

export const HELPER: string;
export const KINDS: string[];
export const MAX_MESSAGE: number;
export const MAX_PICTURE: number;
export function fitParts(
  given: object[],
  rest?: Record<string, unknown>,
  most?: number,
): { parts: Record<string, string>[]; left: number };
export function cropOf(rect: Rect, view: Size, picture: Size): Rect | null;
export function rectBetween(ax: number, ay: number, bx: number, by: number): Rect;
export function nameOfImage(src: string): string;
export function addressOfImage(src: string): string;
export function sameAddress(a: string, b: string): boolean;
export function messageOf(
  kind: string,
  page: { url?: string; title?: string },
  parts: {
    text?: string;
    html?: string;
    alt?: string;
    name?: string;
    image?: string;
    meta?: Record<string, unknown> | null;
    series?: string;
    parts?: object[];
  },
  now?: Date,
): Message;
export const META: string[];
export function metaOf(said: Record<string, unknown> | null | undefined): Record<string, string> | null;
export function fragmentOf(text: string): string;
export function backTo(url: string, text: string): string;
export function outcomeOf(answer: unknown, failure?: string): Outcome;
export function base64OfBytes(bytes: Uint8Array): string;
export function partsOfDataUrl(address: string): { type: string; base64: string } | null;
export function bytesOfDataUrl(address: string): Uint8Array | null;
