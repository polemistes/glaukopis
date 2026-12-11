<script lang="ts">
  /**
   * The camera screen (stage 5 of `docs/plans/snippets-and-stacks.md`,
   * *Catching on the phone*): what the camera sees, the shutter, how many
   * photographs have been taken and the last one small, which pressed is
   * looked at and can be deleted. The camera stays open: each press of the
   * shutter takes a photograph, which is sent to the core at once, so that
   * the page never holds more than the last. Done and Back lead back to
   * where the screen was opened from, and both keep what was taken: the
   * photographs are one document in the folder of the Inbox that receives,
   * or are added to the end of the document of pictures the screen was
   * opened from (`making.ts`). Nothing is asked.
   *
   * Where the web view gives no camera, it is refused, or its photographs are
   * too small (`camera.ts`), the system's camera is opened in its place, one
   * photograph at a time as before; where Android lets it open only from a
   * press, its button is here to be pressed.
   *
   * Turned on its side, the shutter, the last photograph and the count stand
   * in a column along the edge that is the phone's bottom when upright
   * (`turned.ts`), with the arrow and Done at its ends, and the picture
   * takes the rest; the camera is not opened anew by the turning. When the
   * page is hidden (the phone locked) the camera is let go, and when it is
   * shown it is opened again, what was taken kept; where it cannot be, the
   * screen is left as by Done.
   */
  import { onMount, untrack } from 'svelte';
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import Camera from '@lucide/svelte/icons/camera';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import { notebookTakeDropped } from '$lib/api/notebook';
  import { t } from '$lib/i18n';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { describeError, notifyError } from '$lib/ui/toast.svelte';
  import { cameras, photographName, type Camera as OpenCamera } from './camera';
  import { collect, collectSent } from './making';
  import { places } from './places.svelte';
  import { sendFile, type Sent } from './taking';
  import TopBar from './TopBar.svelte';
  import { followEdge, type Edge } from './turned';

  /** The document of pictures the photographs are added to; a new document where none. */
  let { into }: { into?: string } = $props();
  /**
   * The document as it was when the screen opened: the place it is given by
   * is gone by the time the screen is left, and the prop with it.
   */
  const intoDocument = untrack(() => into);

  /** What the screen is: the camera opening, open, or the system's camera in its place. */
  let mode = $state<'opening' | 'open' | 'system'>('opening');
  let video = $state<HTMLVideoElement>();
  let systemField = $state<HTMLInputElement>();
  let camera: OpenCamera | null = null;

  /** Each photograph taken and not deleted, as it is being sent: its ticket, or none where sending failed. */
  let photographs: Promise<Sent | null>[] = [];
  /** What is sent after what, so that the pieces go one photograph at a time. */
  let sending: Promise<unknown> = Promise.resolve();
  /** How many photographs have been taken and not deleted. */
  let count = $state(0);
  /** The last photograph, to be shown small and looked at; none after it was deleted. */
  let last = $state<{ url: string; at: number } | null>(null);
  /**
   * The photographs asked for by the shutter, one after another: a press
   * while one is being taken is taken after it, never lost, so that the
   * writer may press as fast as they like.
   */
  let shooting: Promise<void> = Promise.resolve();
  /** Whether the last photograph is being looked at, over the screen. */
  let looking = $state(false);
  let unstep: (() => void) | null = null;
  let left = false;
  /** Where the phone's bottom is, as it is held now: the controls stand along it. */
  let edge = $state<Edge>('below');
  /** Whether the camera was let go while the page was hidden, to be opened again when it is shown. */
  let paused = false;

  onMount(() => {
    const unfollow = followEdge((now) => (edge = now));
    document.addEventListener('visibilitychange', seen);
    void open();
    return () => {
      unfollow();
      document.removeEventListener('visibilitychange', seen);
      leave();
    };
  });

  async function open() {
    const opened = await cameras.open(video!);
    if (left) {
      if ('camera' in opened) opened.camera.stop();
      return;
    }
    if ('camera' in opened) {
      opening(opened.camera);
      return;
    }
    mode = 'system';
    // Where Android lets it, the system's camera opens at once; else by its button.
    systemField?.click();
  }

  /** A camera opened is the screen's, unless the page was hidden meanwhile. */
  function opening(opened: OpenCamera) {
    camera = opened;
    mode = 'open';
    if (document.hidden) hide();
  }

  /** The page hidden or shown, as when the phone is locked and opened again. */
  function seen() {
    if (document.hidden) hide();
    else void show();
  }

  /** The camera let go while the page is hidden, after what the shutter asked for; what was taken is kept. */
  function hide() {
    const open = camera;
    if (left || !open) return;
    camera = null;
    paused = true;
    mode = 'opening';
    void shooting.then(() => open.stop());
  }

  /** The camera opened again as the page is shown; where it cannot be, the screen is left as by Done. */
  async function show() {
    if (left || !paused) return;
    paused = false;
    await shooting;
    const opened = await cameras.open(video!);
    if (left) {
      if ('camera' in opened) opened.camera.stop();
      return;
    }
    if ('camera' in opened) {
      opening(opened.camera);
      return;
    }
    unlook();
    untrack(() => places.up());
  }

  /** The shutter: a photograph taken, made smaller where the setting says so, and sent at once; the camera stays. */
  function shoot() {
    const open = camera;
    if (!open) return;
    shooting = shooting.then(() => take(open));
  }

  /** One photograph, taken by the camera that was open when the shutter was pressed. */
  async function take(open: OpenCamera) {
    let file: File;
    try {
      const blob = await open.take();
      file = new File([blob], photographName(new Date(), photographs.length + 1), {
        type: blob.type || 'image/jpeg',
      });
    } catch (error) {
      notifyError(t('phone-camera-not-taken'), error);
      return;
    }
    const sent = sending.then(() =>
      sendFile(file).catch((error) => {
        notifyError(t('notebook-files-not-taken'), describeError(error) ?? file.name);
        return null;
      }),
    );
    sending = sent;
    photographs.push(sent);
    if (left) return;
    count = photographs.length;
    if (last) URL.revokeObjectURL(last.url);
    last = { url: URL.createObjectURL(file), at: photographs.length - 1 };
  }

  /** The last photograph looked at, over the screen; Back closes it. */
  function look() {
    if (!last) return;
    looking = true;
    unstep = places.step(() => (looking = false));
  }

  function unlook() {
    looking = false;
    unstep?.();
    unstep = null;
  }

  /** The last photograph deleted: what was sent of it is thrown away. */
  function remove() {
    if (!last) return;
    const [gone] = photographs.splice(last.at, 1);
    count = photographs.length;
    sending = sending.then(async () => {
      const sent = await gone;
      if (sent) await notebookTakeDropped(sent.ticket).catch(() => {});
    });
    URL.revokeObjectURL(last.url);
    last = null;
    unlook();
  }

  /**
   * The screen is left, by Done, Back or the arrow: what the shutter asked
   * for taken, the camera let go, and what was taken made snippets, after
   * what is still being sent.
   */
  function leave() {
    if (left) return;
    left = true;
    const open = camera;
    camera = null;
    if (last) URL.revokeObjectURL(last.url);
    // What the shutter asked for is taken first; then the camera is let go.
    void (async () => {
      await shooting;
      open?.stop();
      const taken = photographs;
      if (!taken.length) return;
      const sent = (await Promise.all(taken)).filter((s): s is Sent => s !== null);
      if (!sent.length) return;
      await sending;
      try {
        await collectSent(sent, true, intoDocument);
      } catch (error) {
        notifyError(t('phone-file-not-collected'), error);
      }
    })();
  }

  /** The system's camera gave a photograph: made a snippet, and back to the list. */
  function fromSystem(event: Event) {
    const field = event.currentTarget as HTMLInputElement;
    const files = Array.from(field.files ?? []);
    field.value = '';
    untrack(() => places.up());
    if (files.length)
      void collect(files, true, intoDocument).then(
        ({ failed }) => {
          for (const why of failed) notifyError(t('phone-file-not-collected'), why);
        },
        (error) => notifyError(t('phone-file-not-collected'), error),
      );
  }
</script>

<section
  class="camera"
  class:turned={edge !== 'below'}
  class:at-left={edge === 'left'}
  data-phone-camera={mode}
  data-phone-camera-edge={edge}
>
  {#if edge === 'below'}
    <TopBar back>
      <button type="button" class="done" data-phone-camera-done onclick={() => places.up()}>
        {t('common-done')}
      </button>
    </TopBar>
  {/if}

  <div class="view">
    <!-- What the camera sees, whole, on a dark ground; the same element however the phone is turned. -->
    <video bind:this={video} class:hidden={mode !== 'open'} playsinline muted></video>
    {#if mode === 'opening'}
      <div class="middle"><Spinner size={28} /></div>
    {:else if mode === 'system'}
      <div class="middle system">
        <button
          type="button"
          class="system-button"
          data-phone-camera-system
          onclick={() => systemField?.click()}
        >
          <Camera size={22} />
          <span>{t('phone-camera-system')}</span>
        </button>
      </div>
    {/if}
  </div>

  {#snippet lastSmall()}
    {#if last}
      <button
        type="button"
        class="last"
        aria-label={t('phone-camera-last')}
        data-phone-camera-last
        onclick={look}
      >
        <img src={last.url} alt="" />
      </button>
    {/if}
  {/snippet}
  {#snippet counted()}
    <span class="count" aria-live="polite" data-phone-camera-count={count}>
      {count ? t('phone-camera-count', { count }) : ''}
    </span>
  {/snippet}
  {#snippet shutter()}
    <button
      type="button"
      class="shutter"
      aria-label={t('phone-camera-shutter')}
      data-phone-shutter
      onclick={() => void shoot()}
    ></button>
  {/snippet}

  {#if edge !== 'below'}
    <!-- Along the phone's bottom: the arrow and Done at the ends, the shutter between. -->
    <div class="column" data-phone-camera-column>
      <IconButton label={t('phone-back')} data-phone-back onclick={() => places.up()}>
        <ArrowLeft size={22} />
      </IconButton>
      {#if mode === 'open'}
        <div class="shooting">
          {@render lastSmall()}
          {@render shutter()}
          {@render counted()}
        </div>
      {/if}
      <button type="button" class="done" data-phone-camera-done onclick={() => places.up()}>
        {t('common-done')}
      </button>
    </div>
  {:else if mode === 'open'}
    <div class="row">
      <div class="side">
        {@render lastSmall()}
        {@render counted()}
      </div>
      {@render shutter()}
      <div class="side"></div>
    </div>
  {/if}

  <input
    bind:this={systemField}
    type="file"
    accept="image/*"
    capture="environment"
    hidden
    data-phone-camera-input
    onchange={fromSystem}
    oncancel={() => places.up()}
  />

  {#if looking && last}
    <div class="looking" data-phone-camera-looking>
      {#if edge === 'below'}
        <TopBar back>
          <button type="button" class="done" onclick={unlook}>{t('common-close')}</button>
        </TopBar>
      {/if}
      <img src={last.url} alt="" />
      <div class={edge === 'below' ? 'looking-row' : 'column'}>
        {#if edge !== 'below'}
          <button type="button" class="done" data-phone-camera-close onclick={unlook}>
            {t('common-close')}
          </button>
        {/if}
        <button type="button" class="delete" data-phone-camera-delete onclick={remove}>
          <Trash2 size={20} />
          <span>{t('common-delete')}</span>
        </button>
      </div>
    </div>
  {/if}
</section>

<style>
  .camera {
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    background: var(--paper);
  }
  .view {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    background: #000;
  }
  video {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  video.hidden {
    display: none;
  }
  .middle {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
  }
  .system-button {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 48px;
    padding: 0 18px;
    border: 1px solid rgba(255, 255, 255, 0.6);
    border-radius: var(--radius-s);
    background: transparent;
    color: #fff;
    font: inherit;
    cursor: pointer;
  }
  .row {
    display: flex;
    align-items: center;
    flex: none;
    min-height: 96px;
    padding: 8px var(--phone-gutter, 16px);
    background: #000;
    color: #fff;
  }
  .side {
    flex: 1 1 0;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .last {
    width: 56px;
    height: 56px;
    padding: 0;
    border: 2px solid #fff;
    border-radius: var(--radius-s);
    overflow: hidden;
    background: #222;
    cursor: pointer;
  }
  .last img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .count {
    font-size: var(--text-sm);
    font-variant-numeric: tabular-nums;
  }
  .shutter {
    flex: none;
    width: 72px;
    height: 72px;
    padding: 0;
    border: 4px solid #fff;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.85);
    box-shadow: 0 0 0 3px #000 inset;
    cursor: pointer;
  }
  .shutter:active {
    background: #ccc;
  }
  /* Turned on its side: the picture beside a column along the phone's bottom. */
  .camera.turned {
    flex-direction: row;
  }
  .camera.turned.at-left {
    flex-direction: row-reverse;
  }
  .column {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    flex: none;
    width: 112px;
    padding: var(--space-2) 8px;
    background: #000;
    color: #fff;
  }
  .column :global([data-phone-back]) {
    color: #fff;
  }
  .column .done {
    color: #fff;
  }
  .shooting {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .done {
    min-height: 44px;
    padding: 0 14px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--accent);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .done:active {
    background: var(--paper-hover);
  }
  .looking {
    position: absolute;
    inset: 0;
    z-index: 20;
    display: flex;
    flex-direction: column;
    background: #000;
  }
  .camera.turned .looking {
    flex-direction: row;
  }
  .camera.turned.at-left .looking {
    flex-direction: row-reverse;
  }
  .camera.turned .looking img {
    width: auto;
    min-width: 0;
    height: 100%;
  }
  .looking img {
    flex: 1 1 auto;
    min-height: 0;
    width: 100%;
    object-fit: contain;
  }
  .looking-row {
    display: flex;
    justify-content: center;
    padding: 8px;
  }
  .delete {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 48px;
    padding: 0 18px;
    border: none;
    background: transparent;
    color: #fff;
    font: inherit;
    cursor: pointer;
  }
</style>
