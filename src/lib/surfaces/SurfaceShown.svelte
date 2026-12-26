<script lang="ts">
  /**
   * A surface as a side of the window shows it: it is opened, and held open
   * while it is shown; its open tree is given to the page of a surface, and
   * where it cannot be opened that is said in the page's place. A surface that
   * is deleted while it is shown, here or on another of the writer's
   * computers, closes its side.
   */
  import { untrack } from 'svelte';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import EmptyState from '$lib/ui/EmptyState.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { describeError } from '$lib/ui/toast.svelte';
  import { surfaces } from '$lib/projects/surfaces.svelte';
  import { holdSurface, type HeldSurface } from './open.svelte';
  import SurfacePage from './SurfacePage.svelte';

  interface Props {
    /** The surface shown, by its id. */
    id: string;
    /** The surface is there no more: its side is to close. */
    ongone: () => void;
  }

  let { id, ongone }: Props = $props();

  /** The surface as it is open, the id it is of beside it; and why it could not be opened, where it could not. */
  let shown = $state.raw<{ id: string; project: Project } | null>(null);
  let failure = $state<string | null>(null);

  // The surface is opened, and let go when another is named or the side is
  // closed. It depends on the id alone.
  $effect(() => {
    const wanted = id;
    let held: HeldSurface | null = null;
    let left = false;
    shown = null;
    failure = null;
    holdSurface(wanted).then(
      (now) => {
        if (left) return now.release();
        held = now;
        shown = { id: wanted, project: now.project };
      },
      (error) => {
        if (!left) failure = describeError(error) ?? '';
      },
    );
    return () => {
      left = true;
      held?.release();
    };
  });

  // A surface that is listed no more was deleted.
  $effect(() => {
    if (shown && surfaces.loaded && !surfaces.of(shown.id)) untrack(ongone);
  });
</script>

<div class="surface-shown" data-surface-shown={id}>
  {#if shown && shown.id === id}
    {#key shown.id}
      <SurfacePage project={shown.project} />
    {/key}
  {:else if failure !== null}
    <EmptyState icon={CircleAlert} title={t('surfaces-unreadable')} text={failure} />
  {:else}
    <div class="centre"><Spinner size={18} /></div>
  {/if}
</div>

<style>
  .surface-shown {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .centre {
    display: flex;
    justify-content: center;
    padding: 30px 0;
  }
</style>
