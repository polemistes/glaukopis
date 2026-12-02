<script lang="ts">
  /**
   * A stack of Snippets opened alone, looked at as text or as a diagram
   * (`docs/plans/the-surface-anew-with-stacks-and-folders.md`, part 4): the
   * text view and the diagram of a project (`project/text/MapText.svelte`,
   * `project/diagram/MapDiagram.svelte`), given Snippets' tree, which is a
   * document of a project's shape, with the stack as the element in view. As
   * text, the name of each snippet is a heading and its text is under it,
   * written in there; as a diagram, the stack is at the centre and what it
   * holds around it. What a side of a project gives them that Snippets has
   * not (the document marked, the sides, the references kept) is not given.
   */
  import { Folding } from '$lib/project/text/folding.svelte';
  import MapDiagram from '$lib/project/diagram/MapDiagram.svelte';
  import MapText from '$lib/project/text/MapText.svelte';
  import type { Camera } from '$lib/ui/camera';
  import type { SnippetTree } from './tree/snippets.svelte';

  interface Props {
    notebook: SnippetTree;
    /** The stack in view. */
    stack: string;
    as: 'text' | 'diagram';
    /** A stack in it entered: it is opened alone. */
    onenter: (id: string) => void;
  }

  let { notebook, stack, as, onenter }: Props = $props();

  const project = $derived(notebook.project);
  /** What is folded away in the text, while the stack is looked at. */
  const folding = new Folding([], (id) => {
    const node = notebook.project.nodes.get(id);
    return !!node && !node.empty;
  });
  /** Where the diagram was looked at, while the stack is looked at. */
  let camera = $state<Camera | null>(null);
</script>

<div class="stack-as" data-stack-as={as}>
  {#if as === 'text'}
    <MapText
      {project}
      at={stack}
      documentAt={stack}
      onkeep={() => {}}
      {onenter}
      {folding}
      focused
    />
  {:else}
    <MapDiagram
      {project}
      at={stack}
      documentAt={stack}
      {camera}
      oncamera={(c) => (camera = c)}
      onkeep={() => {}}
      {onenter}
    />
  {/if}
</div>

<style>
  .stack-as {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    position: relative;
  }
  .stack-as > :global(*) {
    flex: 1;
    min-height: 0;
  }
</style>
