<script lang="ts">
  /**
   * The camera screen (stage 5 of `docs/plans/snippets-and-stacks.md`,
   * *Catching on the phone*): what the camera sees, the shutter, how many
   * photographs have been taken and the last one small, which pressed is
   * looked at and can be deleted. The camera stays open: each press of the
   * shutter takes a photograph, which is sent to the core at once, so that
   * the page never holds more than the last. Done and Back lead to the list,
   * and both keep what was taken: the photographs are one thing collected,
   * sent to the writer's computers (stage 6 of
   * `docs/plans/a-general-writing-program.md`). Nothing is asked.
   *
   * Where the web view gives no camera, it is refused, or its photographs are
   * too small (`camera.ts`), the system's camera is opened in its place, one
   * photograph at a time as before; where Android lets it open only from a
   * press, its button is here to be pressed.
   */
  import { onMount, untrack } from 'svelte';
  import Camera from '@lucide/svelte/icons/camera';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import { notebookTakeDropped } from '$lib/api/notebook';
  import { t } from '$lib/i18n';
  import { collectedTake } from '$lib/api/collected';
  import { syncNow } from '$lib/api/sync';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { describeError, notifyError } from '$lib/ui/toast.svelte';
  import { cameras, photographName, type Camera as OpenCamera } from './camera';
  import { collected } from './collected.svelte';
  import { places } from './places.svelte';
  import { collectFiles, sendFile, type Sent } from './taking';
  import TopBar from './TopBar.svelte';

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

  onMount(() => {
    void open();
    return leave;
  });

  async function open() {
    const opened = await cameras.open(video!);
    if (left) {
      if ('camera' in opened) opened.camera.stop();
      return;
    }
    if ('camera' in opened) {
      camera = opened.camera;
      mode = 'open';
      return;
    }
    mode = 'system';
    // Where Android lets it, the system's camera opens at once; else by its button.
    systemField?.click();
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
        await collectedTake(sent, true);
        void syncNow().catch(() => {});
      } catch (error) {
        notifyError(t('phone-file-not-collected'), error);
      }
      await collected.read();
    })();
  }

  /** The system's camera gave a photograph: made a snippet, and back to the list. */
  function fromSystem(event: Event) {
    const field = event.currentTarget as HTMLInputElement;
    const files = Array.from(field.files ?? []);
    field.value = '';
    untrack(() => places.up());
    if (files.length)
      void collectFiles(files, true).then(
        ({ failed }) => {
          for (const why of failed) notifyError(t('phone-file-not-collected'), why);
          void syncNow().catch(() => {});
          return collected.read();
        },
        (error) => notifyError(t('phone-file-not-collected'), error),
      );
  }
</script>

<section class="camera" data-phone-camera={mode}>
  <TopBar back>
    <button type="button" class="done" data-phone-camera-done onclick={() => places.up()}>
      {t('common-done')}
    </button>
  </TopBar>

  <div class="view">
    <!-- What the camera sees, whole, on a dark ground. -->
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

  {#if mode === 'open'}
    <div class="row">
      <div class="side">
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
        <span class="count" aria-live="polite" data-phone-camera-count={count}>
          {count ? t('phone-camera-count', { count }) : ''}
        </span>
      </div>
      <button
        type="button"
        class="shutter"
        aria-label={t('phone-camera-shutter')}
        data-phone-shutter
        onclick={() => void shoot()}
      ></button>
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
      <TopBar back>
        <button type="button" class="done" onclick={unlook}>{t('common-close')}</button>
      </TopBar>
      <img src={last.url} alt="" />
      <div class="looking-row">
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
