<script lang="ts">
  /**
   * The text of an element on its card on a surface of cards: all of it
   * where the card is expanded, or how it begins where it is collapsed, of
   * which only the first parts are drawn at all, so that a card of a long
   * text costs no more than one of a short. Drawn as the text draws it
   * (`surface/CardPieces.svelte`), read and never written.
   */
  import { beginningOf } from './beginning';
  import { piecesOf } from '$lib/notebook/model/pieces';
  import type { Project } from '$lib/project/model/project.svelte';
  import CardPieces from '$lib/surface/CardPieces.svelte';

  interface Props {
    project: Project;
    id: string;
    /** All of the text; else how it begins. */
    whole?: boolean;
  }

  let { project, id, whole = false }: Props = $props();

  const node = $derived(project.node(id));
  /** The pieces of its text, read anew when the element is. */
  const pieces = $derived.by(() => {
    void node;
    return piecesOf(project.fragment(id, 'body'));
  });
  const shown = $derived(whole ? pieces : beginningOf(pieces));
</script>

{#if shown.length}
  <CardPieces pieces={shown} wide />
{/if}
