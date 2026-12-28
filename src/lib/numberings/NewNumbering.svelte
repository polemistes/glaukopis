<!-- A new numbering, with all its settings. It is there once it is added, and then in one step of undo. -->
<script lang="ts">
  import type { Numbering } from '$lib/api/numberings';
  import { t } from '$lib/i18n';
  import { numberingIn } from '$lib/project/model/numberings-read';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import { newId } from '$lib/util/id';
  import type { NewNumberingAsked } from './asking.svelte';
  import { canBelongTo, reachingAt, step } from './changing';
  import NumberingSettings from './NumberingSettings.svelte';
  import { heldDraft, type Change } from './settings';

  interface Props extends NewNumberingAsked {
    onclose: () => void;
  }

  let { project, at, element, paragraphs, kinds = [], onclose }: Props = $props();

  // What is asked for as the dialog opens, and from then on the writer's.
  // svelte-ignore state_referenced_locally
  let of = $state.raw<Numbering>({
    id: newId(),
    ...(paragraphs ? heldDraft(kinds, project.passageKinds) : { numbers: 'lines' }),
  });
  // svelte-ignore state_referenced_locally
  let owner = $state(element);
  const reaching = $derived(reachingAt(project, at, owner).map((one) => one.of));

  const change = (said: Change) => (of = numberingIn({ ...of, ...said }) ?? of);

  function add() {
    step(project, () => {
      const id = project.addNumbering(owner, of, of.id);
      if (id && paragraphs && of.chosen) project.holdNumbering(paragraphs, id, true);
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
    holdsAtOnce
  />
  {#snippet footer()}
    <Button variant="ghost" onclick={onclose}>{t('common-cancel')}</Button>
    <Button variant="primary" data-numbering-add onclick={add}>{t('numberings-add-made')}</Button>
  {/snippet}
</Dialog>
