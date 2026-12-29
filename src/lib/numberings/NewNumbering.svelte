<!-- A new numbering, with all its settings. It is there once it is added, and then in one step of undo. -->
<script lang="ts">
  import type { Numbering } from '$lib/api/numberings';
  import { t } from '$lib/i18n';
  import { numberingIn } from '$lib/project/model/numberings-read';
  import { turnedFor } from '$lib/project/model/numberings-turned';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import { newId } from '$lib/util/id';
  import type { NewNumberingAsked } from './asking.svelte';
  import { canBelongTo, reachingAt, step } from './changing';
  import NumberingSettings from './NumberingSettings.svelte';
  import { againOfNew, startedDraft, type Change } from './settings';

  interface Props extends NewNumberingAsked {
    onclose: () => void;
  }

  let { project, at, element, started, inTable = false, onclose }: Props = $props();

  // What is asked for as the dialog opens, and from then on the writer's.
  // svelte-ignore state_referenced_locally
  let of = $state.raw<Numbering>({
    id: newId(),
    ...(started ? startedDraft(inTable) : { numbers: 'lines' }),
  });
  // svelte-ignore state_referenced_locally
  let owner = $state(element);
  const reaching = $derived(reachingAt(project, at, owner).map((one) => one.of));

  /** Whether the writer has said where the count begins again. Until then that goes by where the numbering is started, and what it numbers. */
  let isAgainSaid = false;
  function change(said: Change) {
    // With what is numbered it may be said no more, and that is not the writer's word.
    if ('again' in said && !('numbers' in said)) isAgainSaid = true;
    const next = { ...of, ...said };
    of = numberingIn(isAgainSaid ? next : { ...next, again: againOfNew(next) }) ?? of;
  }

  function add() {
    step(project, () => {
      const id = project.addNumbering(owner, of, of.id);
      if (!id || !started) return;
      // It is on nowhere yet: it is started here, for these paragraphs or from the first of them on.
      const { paragraphs, alone } = started;
      const blocks = project.blocksOf(element);
      project.turnNumberingAt(
        element,
        id,
        turnedFor(blocks, { id }, false, paragraphs, true, !alone),
      );
    });
    onclose();
  }
</script>

<Dialog open title={t('numberings-new-title')} width={540} {onclose}>
  <NumberingSettings
    {project}
    {at}
    {of}
    {reaching}
    {change}
    belongs={{
      value: owner,
      options: canBelongTo(project, element),
      onchange: (to) => (owner = to),
    }}
  />
  {#snippet footer()}
    <Button variant="ghost" onclick={onclose}>{t('common-cancel')}</Button>
    <Button variant="primary" data-numbering-add onclick={add}>{t('numberings-add-made')}</Button>
  {/snippet}
</Dialog>
