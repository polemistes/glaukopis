<script lang="ts">
  /**
   * The typesetting pane in a window of its own (record 0172): the pages of
   * the document the side of the other window shows, and Look beside them,
   * as they stand in that window's pane. It follows that side as it is told
   * (`between.ts`); a press that goes to the text goes there, and that
   * window comes to the front; closing this window, or its ×, puts the pane
   * back. Its place and size are kept for the next time.
   */
  import { onMount, tick, untrack } from 'svelte';
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import { inTauri } from '$lib/api/backend';
  import { t } from '$lib/i18n';
  import LookPanel from '$lib/look/LookPanel.svelte';
  import { lookUi, type LookRequest } from '$lib/look/look.svelte';
  import PreviewPanel from '$lib/preview/PreviewPanel.svelte';
  import { OpenProjects, type OpenProject } from '$lib/project/open-projects.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import { windowPlace } from '$lib/state/window-place';
  import Divider from '$lib/ui/Divider.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import {
    FOLLOW,
    GO,
    LOOK,
    READY,
    hear,
    tell,
    type Followed,
    type TypesettingMade,
  } from './between';
  import { typesettingOpener } from './opener';

  let { made }: { made: TypesettingMade } = $props();

  const opened = new OpenProjects(typesettingOpener);
  /** What the side of the other window shows, as it was last told. */
  let shown = $state<Followed>(
    untrack(() => ({ project: made.project, at: made.at, named: null, current: null, look: true })),
  );
  /** Whether Look stands beside the pages: as the other window had it, then as it is put here. */
  let look = $state(true);
  let lookTold = false;
  /** How wide Look is, in pixels. */
  let lookWidth = $state(340);
  let open = $state.raw<OpenProject | null>(null);

  // The project the side shows, opened here as long as it is shown.
  $effect(() => {
    const id = shown.project;
    const taken = untrack(() => opened.acquire(id));
    open = taken;
    return () => void opened.release(id);
  });
  const project = $derived(open?.state === 'open' ? open.project : null);

  $effect(() => {
    const name = open?.info?.name;
    document.title = name ? t('typesetting-window-title', { name }) : 'Glaukopis';
    if (inTauri)
      void getCurrentWindow()
        .setTitle(document.title)
        .catch(() => {});
  });

  /** Puts the pane back: the window closes, and says so to the one it belongs to. */
  function putBack() {
    if (inTauri) void getCurrentWindow().close();
  }

  onMount(() => {
    const stops = [
      hear<Followed>(FOLLOW, (told) => {
        shown = told;
        if (!lookTold) {
          lookTold = true;
          look = told.look;
        }
      }),
      // Look asked for in the other window: it stands open here, at what was asked for.
      hear<LookRequest>(LOOK, (request) => {
        look = true;
        lookUi.open(request);
      }),
    ];
    // Ready: the other window tells what its side shows now.
    tell(made.of, READY);
    let unlisten: (() => void) | undefined;
    if (inTauri) {
      const window = getCurrentWindow();
      void window
        .onCloseRequested(async () => {
          // Its place is kept, what it changed written, and the pane is back where it came from.
          try {
            const place = await windowPlace(window, settings.value.typesettingWindow);
            if (place) settings.set('typesettingWindow', place);
            await settings.flush();
          } catch (error) {
            console.warn('the place of the window was not kept', error);
          }
          // The shell tells the window it belongs to as this one is gone (`CLOSED`), however it closes.
          await opened.leaveAll();
        })
        .then((stop) => (unlisten = stop));
      void tick().then(() => window.show().then(() => window.setFocus()));
    }
    return () => {
      unlisten?.();
      for (const stop of stops) void stop.then((s) => s());
    };
  });
</script>

<div class="typesetting-window" data-typesetting-window>
  {#if project}
    <div class="pages-part">
      {#key shown.project}
        <PreviewPanel
          {project}
          projectId={shown.project}
          at={shown.at}
          named={shown.named}
          {look}
          onlook={() => (look = !look)}
          onclose={putBack}
          closeLabel={t('typesetting-window-put-back')}
          ongo={(element) => tell(made.of, GO, { element })}
          current={() => shown.current}
        />
      {/key}
    </div>
    {#if look}
      <Divider
        label={t('look-between')}
        onmove={(dx) => (lookWidth = Math.min(720, Math.max(260, lookWidth - dx)))}
        onreset={() => (lookWidth = 340)}
      />
      <div class="look-column" style:width="{lookWidth}px">
        {#key `${shown.project}\n${shown.at}`}
          <LookPanel
            {project}
            at={shown.at}
            passageKinds={project.passageKinds}
            ongo={(element) => tell(made.of, GO, { element })}
            onclose={() => (look = false)}
            current={() => shown.current}
          />
        {/key}
      </div>
    {/if}
  {:else if open?.state === 'failed'}
    <p class="quiet">{open.failure || t('typesetting-window-failed')}</p>
  {:else}
    <p class="quiet"><Spinner size={16} /></p>
  {/if}
</div>

<style>
  .typesetting-window {
    display: flex;
    height: 100vh;
    background: var(--paper);
    color: var(--ink);
  }
  .pages-part {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .look-column {
    flex: none;
    min-width: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-left: 1px solid var(--line);
  }
  .look-column > :global(.panel) {
    flex: 1;
    min-height: 0;
  }
  .quiet {
    margin: auto;
    color: var(--ink-3);
  }
</style>
