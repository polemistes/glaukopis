import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/literata/wght.css';
import '@fontsource-variable/literata/wght-italic.css';
import './app.css';
import './placing.css';
import './settings.css';
import { mount } from 'svelte';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { showKindsOfAnyText } from '$lib/editor/base/kinds';
import { showKindsOfTypes } from '$lib/editor/kinds-shown.svelte';
import { nameLanguagesBy } from '$lib/project/model/schema';
import { languageName } from '$lib/i18n';
import { inTauri } from '$lib/api/backend';
import { logPage } from '$lib/api/system';
import { guardCopy, guardPaste, pastesThroughGtk } from '$lib/shell/paste';
import { forwardToLog } from '$lib/util/page-log';
import { isSnippetWindow } from '$lib/shell/windows/snippet';
import { isPhone } from '$lib/shell/windows/phone';
import { isCutWindow } from '$lib/shell/windows/cut';
import { mountPagesWindow } from '$lib/pages/before';
import { isPagesWindow } from '$lib/shell/windows/pages';
import { missingFromWebView, sayTooOld } from '$lib/shell/web-view';

nameLanguagesBy(languageName);

// The points of a list and the captions, and the kinds of paragraph and of words, are seen by the cues of
// editor/base/kinds.ts, made into style sheets after app.css: the first before anything is drawn, and those that the
// document types bring as soon as these are known.
showKindsOfAnyText();
showKindsOfTypes();

// What the page says of its faults reaches the log of the run, where it can
// be read after the window is gone: the console's warnings and errors, and
// what no one caught; a few lines a second, the rest counted.
if (inTauri) forwardToLog(logPage);

// WebKitGTK does not paste safely; the Rust side reads the clipboard instead.
if (inTauri && pastesThroughGtk) {
  guardPaste();
  guardCopy();
}

// The window is made hidden, and shown by the page once it is drawn where it
// was left (App.svelte). Should the page never get so far, it is shown all
// the same after a few seconds, rather than staying hidden; before the page
// is mounted, so that a fault in mounting it does not keep this from coming.
// On Android there is no window to show: the system shows the app, the
// window says it is never visible, and the page may not ask it to be shown,
// so that asking only wrote an error into the log of every start.
if (inTauri && !/\bAndroid\b/i.test(navigator.userAgent))
  setTimeout(() => {
    const window = getCurrentWindow();
    window
      .isVisible()
      .then((visible) => {
        if (visible) return;
        console.warn('The window was not shown by the page: it is shown now');
        return window.show();
      })
      .catch((error) => console.error('The window could not be shown', error));
  }, 5000);

// The window of a snippet, the phone, the windows that mark a part of the
// screen and those that show the pages of a document (lib/pages/window/) have
// pages of their own, and nothing else of the application: each is loaded only
// where it is shown. The last of them is handed the dialogs of references,
// which lie over the pages. A web view too old for any of them is told of in
// their place (shell/web-view.ts), rather than failing here and there.
const target = document.getElementById('app')!;
const missing = missingFromWebView();
const app = missing.length
  ? sayTooOld(target, missing)
  : isPhone()
    ? import('$lib/phone/mount').then((page) => page.mountPhone(target))
    : isSnippetWindow()
      ? import('$lib/notebook/window/mount').then((page) => page.mountSnippetWindow(target))
      : isCutWindow()
        ? import('$lib/cut/mount').then((page) => page.mountCutWindow(target))
        : isPagesWindow()
          ? mountPagesWindow(target, () => import('$lib/library/ReferenceHost.svelte'))
          : import('./App.svelte').then(({ default: App }) => mount(App, { target }));

export default app;
