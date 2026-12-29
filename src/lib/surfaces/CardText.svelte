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
  import { kindsAt } from '$lib/project/model/document-kinds';
  import type { Project } from '$lib/project/model/project.svelte';
  import CardPieces from './CardPieces.svelte';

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
  /** The kinds of the document that it is in. */
  const own = $derived(kindsAt(project, id));
</script>

{#if shown.length}
  <CardPieces pieces={shown} {own} wide />
{/if}
