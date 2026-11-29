<script lang="ts">
  /**
   * What was collected on the phone, the first place of the app that
   * collects (stage 6 of `docs/plans/a-general-writing-program.md`): over it
   * *New snippet*, *Photograph* and *Picture or file*, and the settings in
   * the row at the top; under them a line that says where what is collected
   * goes, and each thing collected, the newest first, by its words or its
   * files, with its pictures small and *Not sent* where it is not on its way
   * to the writer's computers yet. *Delete* asks first. The list is read
   * again a moment after anything is collected, and every few seconds while
   * it is in view, so that what was sent says so.
   */
  import { onMount } from 'svelte';
  import Camera from '@lucide/svelte/icons/camera';
  import FileUp from '@lucide/svelte/icons/file-up';
  import PenLine from '@lucide/svelte/icons/pen-line';
  import Settings from '@lucide/svelte/icons/settings';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import {
    collectedDelete,
    collectedList,
    collectedSmall,
    type CollectedThing,
  } from '$lib/api/collected';
  import { syncNow } from '$lib/api/sync';
  import { t } from '$lib/i18n';
  import { settings } from '$lib/state/settings.svelte';
  import { sync } from '$lib/sync/sync.svelte';
  import { confirm } from '$lib/ui/confirm.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { notifyError } from '$lib/ui/toast.svelte';
  import { collected } from './collected.svelte';
  import { places } from './places.svelte';
  import { collectFiles } from './taking';
  import TopBar from './TopBar.svelte';

  /** The field of files the system's picker answers. */
  let field = $state<HTMLInputElement>();
  let taking = $state(false);

  /** The pictures shown small, by thing and place: an address of the page's own. */
  const smalls = $state<Record<string, string>>({});
  const asked = new Set<string>();

  function smallOf(thing: CollectedThing, place: string): string | null {
    const key = `${thing.id}/${place}`;
    if (!asked.has(key)) {
      asked.add(key);
      collectedSmall(thing.id, place).then(
        (bytes) => (smalls[key] = URL.createObjectURL(new Blob([bytes.slice()]))),
        (error) => console.warn('a picture collected could not be shown small', error),
      );
    }
    return smalls[key] ?? null;
  }

  onMount(() => {
    void collected.read();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void collected.read();
    }, 4000);
    return () => {
      clearInterval(timer);
      for (const url of Object.values(smalls)) URL.revokeObjectURL(url);
    };
  });

  /** Pictures or files chosen: one thing collected of them all. */
  async function chosen(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const files = [...(input.files ?? [])];
    input.value = '';
    if (!files.length) return;
    taking = true;
    try {
      const { failed } = await collectFiles(files);
      for (const why of failed) notifyError(t('phone-file-not-collected'), why);
      await collected.read();
      void syncNow().catch(() => {});
    } catch (error) {
      notifyError(t('phone-file-not-collected'), error);
    } finally {
      taking = false;
    }
  }

  async function remove(thing: CollectedThing) {
    const ok = await confirm({
      title: t('phone-collected-delete-title'),
      message: thing.sent ? t('phone-collected-delete-sent') : t('phone-collected-delete-unsent'),
      confirm: t('phone-collected-delete'),
      danger: true,
    });
    if (!ok) return;
    try {
      await collectedDelete(thing.id);
    } catch (error) {
      notifyError(t('phone-collected-not-deleted'), error);
    }
    await collected.read();
  }

  /** When a thing was collected, as a day and a time of this phone. */
  function whenOf(when: string): string {
    const time = new Date(when);
    if (Number.isNaN(time.getTime())) return '';
    return time.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  }

  /** What is said of where what is collected goes. */
  const line = $derived(
    !sync.on
      ? t('phone-collected-no-home')
      : settings.value.collectorKeep
        ? t('phone-collected-kept')
        : t('phone-collected-not-kept'),
  );
</script>

<section class="place" data-phone-collected>
  <TopBar title={t('phone-collected-title')}>
    <IconButton
      label={t('settings-title')}
      data-phone-settings-open
      onclick={() => places.go({ at: 'settings' })}
    >
      <Settings size={22} />
    </IconButton>
  </TopBar>

  <div class="ways">
    <button type="button" class="way" data-phone-write onclick={() => places.go({ at: 'write' })}>
      <PenLine size={24} />
      <span>{t('phone-new-snippet')}</span>
    </button>
    <button type="button" class="way" data-phone-camera onclick={() => places.go({ at: 'camera' })}>
      <Camera size={24} />
      <span>{t('phone-photograph')}</span>
    </button>
    <button
      type="button"
      class="way"
      data-phone-files
      disabled={taking}
      onclick={() => field?.click()}
    >
      {#if taking}<Spinner size={22} />{:else}<FileUp size={24} />{/if}
      <span>{t('phone-collect-files')}</span>
    </button>
    <input bind:this={field} type="file" multiple hidden data-phone-files-field onchange={chosen} />
  </div>

  <p class="line" data-phone-collected-line>{line}</p>

  <div class="list">
    {#if collected.things.length}
      <ul>
        {#each collected.things as thing (thing.id)}
          <li class="thing" data-phone-thing={thing.id} data-sent={thing.sent}>
            <div class="head">
              <span class="when">{whenOf(thing.when)}</span>
              {#if !thing.sent}
                <span class="unsent" data-phone-unsent>{t('phone-collected-unsent')}</span>
              {/if}
              <IconButton
                label={t('phone-collected-delete')}
                data-phone-thing-delete
                onclick={() => void remove(thing)}
              >
                <Trash2 size={18} />
              </IconButton>
            </div>
            {#if thing.title.trim()}<p class="title">{thing.title}</p>{/if}
            {#if thing.text.trim()}<p class="words">{thing.text}</p>{/if}
            {#if thing.pictures.length}
              <div class="pictures">
                {#each thing.pictures as place (place)}
                  {@const url = smallOf(thing, place)}
                  {#if url}<img src={url} alt="" />{:else}<span class="picture"></span>{/if}
                {/each}
              </div>
            {/if}
            {#each thing.files as name, i (i)}
              <p class="file">{name}</p>
            {/each}
          </li>
        {/each}
      </ul>
    {:else if collected.readOnce}
      <p class="none" data-phone-collected-none>{t('phone-collected-none')}</p>
    {/if}
  </div>
</section>

<style>
  .place {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  .ways {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
  }
  .way {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-3) var(--space-1);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--paper-2);
    color: var(--ink);
    font: inherit;
    text-align: center;
  }
  .way:disabled {
    opacity: 0.6;
  }
  .line {
    margin: 0;
    padding: 0 var(--space-3) var(--space-2);
    color: var(--ink-3);
    font-size: 0.9em;
  }
  .list {
    flex: 1;
    overflow-y: auto;
    border-top: 1px solid var(--line);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .thing {
    padding: var(--space-2) var(--space-3);
    border-bottom: 1px solid var(--line);
  }
  .head {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }
  .when {
    flex: 1;
    color: var(--ink-3);
    font-size: 0.85em;
  }
  .unsent {
    color: var(--accent);
    font-size: 0.85em;
  }
  .title {
    margin: 0;
    font-weight: 600;
  }
  .words {
    margin: 0;
    white-space: pre-wrap;
    display: -webkit-box;
    -webkit-line-clamp: 4;
    line-clamp: 4;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .pictures {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    margin-top: var(--space-1);
  }
  .pictures img,
  .picture {
    width: 72px;
    height: 72px;
    object-fit: cover;
    border-radius: var(--radius-sm, 4px);
    background: var(--paper-2);
  }
  .file {
    margin: 0;
    color: var(--ink-2);
    font-size: 0.9em;
  }
  .none {
    padding: var(--space-4) var(--space-3);
    color: var(--ink-3);
    text-align: center;
  }
</style>
