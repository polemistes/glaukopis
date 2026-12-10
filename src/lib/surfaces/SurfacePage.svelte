<script lang="ts">
  /**
   * The page of a surface. **A stand-in**: what is seen and done on a
   * surface is another's to build, and takes this file's place with the
   * same one property. It says the surface's name and how many things lie
   * on it, so that what opens a surface and shows it by its route can be
   * run and tried.
   */
  import type { Project } from '$lib/project/model/project.svelte';
  import { PROJECT } from '$lib/project/model/types';

  interface Props {
    /** The surface, open as a tree of elements: its top is the surface and has its name. */
    project: Project;
  }

  let { project }: Props = $props();

  const lying = $derived(project.tree().children.get(PROJECT)?.length ?? 0);
</script>

<section class="surface-page" data-surface-page>
  <h1 class="serif" data-surface-name>{project.name}</h1>
  <p data-surface-count>{lying}</p>
</section>

<style>
  .surface-page {
    flex: 1;
    min-height: 0;
    padding: 24px 28px;
    background: var(--canvas);
  }
  h1 {
    margin: 0 0 6px;
    font-size: var(--text-xl);
    font-weight: 600;
  }
  p {
    margin: 0;
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
  }
</style>
