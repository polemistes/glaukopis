<script lang="ts">
  /**
   * The frame of the phone's page (stage 2 of
   * `docs/plans/an-app-for-android.md`): the place the steps name, and
   * nothing else of it kept alive; the toasts and the questions. It holds
   * what goes on whatever place is shown: the language, the look and the
   * ground behind the system's bars, what is written when the app leaves
   * the front and what is done when it comes back. From stage 6 of
   * `docs/plans/a-general-writing-program.md` the places are those of the
   * app that collects.
   */
  import { onMount, tick } from 'svelte';
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import { inTauri } from '$lib/api/backend';
  import { syncFront } from '$lib/api/sync';
  import { languageSet } from '$lib/api/system';
  import { languageName, languages, load, t } from '$lib/i18n';
  import { settings } from '$lib/state/settings.svelte';
  import { applyOwn, clearOwn, isDark } from '$lib/theme/own';
  import ConfirmHost from '$lib/ui/ConfirmHost.svelte';
  import MenuHost from '$lib/ui/MenuHost.svelte';
  import Toaster from '$lib/ui/Toaster.svelte';
  import { notifyError } from '$lib/ui/toast.svelte';
  import { followAsked, takeAsked } from './asked';
  import CameraPlace from './CameraPlace.svelte';
  import CollectedPlace from './CollectedPlace.svelte';
  import { collected } from './collected.svelte';
  import { groundOf } from './ground';
  import { places } from './places.svelte';
  import SettingsPlace from './SettingsPlace.svelte';
  import { interfaceTag } from './starting';
  import WritePlace from './WritePlace.svelte';

  const place = $derived(places.current);

  // ---- the language ----

  // The language chosen, or the system's: the core is told it, and its
  // words are loaded; the page speaks it once they are, and says why where
  // they do not come, staying in the one it was.
  $effect(() => {
    const tag = interfaceTag();
    document.documentElement.lang = tag;
    languageSet(tag).catch((error) => console.warn('The core was not told the language', error));
    load(tag).then(
      () => {
        if (interfaceTag() === tag) languages.current = tag;
      },
      (error) => {
        if (interfaceTag() === tag)
          notifyError(t('settings-language-error-load', { language: languageName(tag) }), error);
      },
    );
  });

  // The language new texts are given.
  $effect(() => {
    const chosen = settings.value.textLanguage;
    languages.newTexts = chosen && chosen !== 'system' ? chosen : languages.textDefault;
  });

  // Words the stylesheet shows where a figure has no element for them.
  $effect(() => {
    const root = document.documentElement.style;
    root.setProperty('--words-picture-absent', JSON.stringify(t('figures-picture-absent')));
    root.setProperty('--words-picture-caption', JSON.stringify(t('figures-caption-placeholder')));
  });

  // ---- the look ----

  // The theme in effect (the system's until one is chosen), its colours
  // where they are the writer's own, and the ground behind the system's
  // bars, as the browser works it out once the theme is on the page.
  $effect(() => {
    const theme = settings.theme;
    const own = settings.value.ownTheme;
    document.documentElement.dataset.theme = theme;
    if (theme === 'own') applyOwn(own);
    else clearOwn();
    const android = window.glaukopisAndroid;
    if (!android) return;
    const colour = groundOf();
    const dark = theme === 'dark' || (theme === 'own' && isDark(own));
    if (colour) {
      try {
        android.ground(colour, dark);
      } catch (error) {
        console.warn('Android was not told the ground of the page', error);
      }
    }
  });

  // ---- in front and not ----

  /** Whether the app has left the front. */
  let away = false;
  /** What is done as the app leaves the front and comes back, one after another, so that the engine is told in the order it happened. */
  let turns: Promise<void> = Promise.resolve();

  /**
   * The app leaves the front: the settings written, and only then the
   * engine told, which sends what was collected. Android may end the app at
   * any moment after.
   */
  function leave() {
    if (away) return;
    away = true;
    turns = turns.then(async () => {
      await settings.flush().catch((error) => console.warn('The settings were not written', error));
      await syncFront(false).catch((error) =>
        console.warn('The synchronization was not told the app left the front', error),
      );
    });
  }

  /**
   * The app comes back to the front: the engine told, what was asked of the
   * page answered, and what was collected read again.
   */
  function come() {
    if (!away) return;
    away = false;
    turns = turns.then(async () => {
      await syncFront(true).catch((error) =>
        console.warn('The synchronization was not told the app is in front', error),
      );
      void takeAsked();
      void collected.read();
    });
  }

  onMount(() => {
    const onvisibility = () => {
      if (document.visibilityState === 'hidden') leave();
      else come();
    };
    document.addEventListener('visibilitychange', onvisibility);
    window.addEventListener('pagehide', leave);
    return () => {
      document.removeEventListener('visibilitychange', onvisibility);
      window.removeEventListener('pagehide', leave);
    };
  });

  // What the Android part asks of the page: what was asked before the page
  // ran is answered now, and what is asked while it runs, as it is.
  onMount(() => {
    const ends = followAsked();
    void takeAsked();
    return ends;
  });

  // On a computer the window, made hidden, is shown once the page is drawn;
  // on Android there is nothing to show.
  onMount(() => {
    if (!inTauri) return;
    void tick().then(() =>
      getCurrentWindow()
        .show()
        .catch(() => {}),
    );
  });
</script>

<div class="phone" data-phone-page>
  {#if place.at === 'collected'}
    <CollectedPlace />
  {:else if place.at === 'write'}
    <WritePlace />
  {:else if place.at === 'camera'}
    <CameraPlace />
  {:else}
    <SettingsPlace />
  {/if}
</div>
<Toaster />
<ConfirmHost />
<!-- The menus of the row of tools over a text (record 0163). -->
<MenuHost />

<style>
  .phone {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-width: 0;
    overflow: hidden;
    background: var(--paper);
  }
  .phone > :global(*) {
    flex: 1 1 auto;
    min-height: 0;
  }
</style>
