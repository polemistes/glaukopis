<script lang="ts">
  /**
   * *New texts in*: the question that is asked the first time that something new is made for a box in a document where no
   * place is said (`document/new-texts.svelte.ts`). What was being written goes on while it is asked: letters that are typed
   * anywhere but in the name come after those that opened it, and are in the box once it is answered.
   */
  import type { Place } from '$lib/document/boxes';
  import type { NewTexts } from '$lib/document/new-texts.svelte';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import type { About } from '../told';
  import PlaceChosen from './PlaceChosen.svelte';

  interface Props {
    newTexts: NewTexts;
    about: Pick<About, 'project' | 'at' | 'called'>;
  }

  let { newTexts, about }: Props = $props();

  let place = $state.raw<Place>({ name: t('pages-loose-elements') });
  let typed = '';

  const answer = (said: Place | null) => newTexts.asked?.(said, typed);

  /** The keys are those of the question, and none of the pages that it lies over, whose Escape lets go of what is taken. */
  function onkeydown(event: KeyboardEvent) {
    event.stopPropagation();
    if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    const isInName = (event.target as HTMLElement).matches('input[type="text"]');
    const isButton = event.target instanceof HTMLButtonElement;
    if (event.key === 'Enter' && !isButton) answer(place);
    else if (isInName || isButton) return;
    else if (event.key === 'Backspace') typed = typed.slice(0, -1);
    else if ([...event.key].length === 1) typed += event.key;
    else return;
    event.preventDefault();
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div data-new-texts-asked {onkeydown}>
  <Dialog
    open
    title={t('pages-new-texts-in')}
    width={380}
    onclose={() => answer(null)}
    written={false}
  >
    <PlaceChosen {about} bind:place />
    {#snippet footer()}
      <Button variant="ghost" onclick={() => answer(null)}>{t('common-cancel')}</Button>
      <Button variant="primary" onclick={() => answer(place)}>{t('ui-ok')}</Button>
    {/snippet}
  </Dialog>
</div>
