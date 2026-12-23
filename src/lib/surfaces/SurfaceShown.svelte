<script lang="ts">
  /**
   * What the route of a surface shows (the plan
   * `docs/plans/the-inbox-and-surfaces.md`, stage 2): the surface the route
   * names is opened, and held open while it is shown; its open tree is
   * given to the page of a surface, and where it cannot be opened that is
   * said in the page's place. A surface that is deleted while it is shown,
   * here or on another of the writer's computers, is left for the start
   * screen.
   */
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import { router } from '$lib/state/router.svelte';
  import EmptyState from '$lib/ui/EmptyState.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { describeError } from '$lib/ui/toast.svelte';
  import { surfaces } from '$lib/projects/surfaces.svelte';
  import { holdSurface, type HeldSurface } from './open.svelte';
  import SurfacePage from './SurfacePage.svelte';

  interface Props {
    /** The surface shown, by its id. */
    id: string;
  }

  let { id }: Props = $props();

  /** The surface as it is open, the id it is of beside it; and why it could not be opened, where it could not. */
  let shown = $state.raw<{ id: string; project: Project } | null>(null);
  let failure = $state<string | null>(null);

  // The surface the route names is opened, and let go when another is named
  // or the view is left. It depends on the id alone.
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

  // A surface that is listed no more was deleted: the view is left.
  $effect(() => {
    if (shown && surfaces.loaded && !surfaces.of(shown.id)) router.replace({ view: 'home' });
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
