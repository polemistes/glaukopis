<script lang="ts">
  /**
   * *New texts in*, among what is said of all that is typeset, in the panel
   * beside the pages: the element that what the writer writes in a new box goes
   * in, *Boxes* until another is chosen (`document/boxes.ts`).
   */
  import SquareDashed from '@lucide/svelte/icons/square-dashed';
  import { boxesCalled, newTextsIn } from '$lib/document/boxes';
  import { t } from '$lib/i18n';
  import type { Adjusting } from '../adjusting.svelte';
  import Field from '../panel/Field.svelte';
  import { elementName } from '../told';
  import { placesForNew } from './contained';
  import ElementChosen from './ElementChosen.svelte';

  interface Props {
    adjusting: Adjusting;
    onkeys: () => void;
  }

  let { adjusting, onkeys }: Props = $props();

  const about = $derived(adjusting.about);
  const now = $derived(newTextsIn(about.project, about.at));
  const boxes = $derived(boxesCalled(about.project, about.at));

  function choose(element: string | null) {
    adjusting.change(() => about.project.setNewTextsIn(about.at, element));
    onkeys();
  }
</script>

<div data-new-texts-in>
  <Field name={t('pages-new-texts-in')}>
    <ElementChosen
      label={t('pages-new-texts-in')}
      told={now ? elementName(about, now) : boxes}
      elements={() => placesForNew(about)}
      {now}
      over={[
        { id: 'boxes', name: boxes, icon: SquareDashed, now: !now, choose: () => choose(null) },
      ]}
      onchoose={choose}
    />
  </Field>
</div>
