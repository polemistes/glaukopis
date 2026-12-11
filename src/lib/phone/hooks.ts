/**
 * The hooks of the phone's page for the scripts (`e2e/phone-*.mjs`), as
 * every page has its own (`shell/testing.ts`): what the scripts cannot do
 * through the page, as a system's picker or camera, Android's Back, and
 * what the Android part would say was asked. A file is collected as the
 * picker would hand it over, and made a document in the folder that
 * receives, or added to a document of pictures.
 */

import { fromBase64 } from '$lib/util/base64';
import { testHook } from '$lib/shell/testing';
import { answer, type Asked } from './asked';
import { cameras, forgetSystemCamera, openWebCamera, scriptCamera } from './camera';
import { collect } from './making';
import { places } from './places.svelte';

/** The hooks, as they are set on `window`. */
export const phoneHooks = {
  /**
   * Collects files as the picker would hand them over, by their names and
   * their bytes in base64, as one document; or, with `camera`, as
   * photographs of the camera; with `into`, added to that document of
   * pictures. Gives the ids of the documents made.
   */
  async collect(
    files: { name: string; content: string }[],
    camera = false,
    into?: string,
  ): Promise<string[]> {
    const made = files.map((f) => new File([fromBase64(f.content).slice()], f.name));
    return (await collect(made, camera, into)).made;
  },
  /**
   * Puts a camera of the script's own in the place of the web view's, whose
   * photographs are `longest` pixels on their longest side; the web view's
   * own again where none is given. Whether the camera was found too small
   * before is forgotten either way.
   */
  camera(longest?: number | null): void {
    forgetSystemCamera();
    cameras.open = longest ? scriptCamera(longest) : openWebCamera;
  },
  /** Android's Back. */
  back(): void {
    places.back();
  },
  /** Answers what the Android part would say was asked: the things shared into the inbox with their apps, and whether a new snippet is asked for. */
  asked(asked: Partial<Asked>): Promise<void> {
    return answer({ kept: asked.kept ?? {}, note: asked.note ?? false });
  },
};

/** Sets the hooks, where the harness asked for them. */
export function setPhoneHooks() {
  testHook('__glaukopisPhone', { ...phoneHooks });
}
