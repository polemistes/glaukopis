<script lang="ts">
  /**
   * What a box that is taken contains, in the panel beside the pages, and the
   * list it is chosen from (`ElementChosen.svelte`): a new text first, which the
   * cursor is then in, a new image, and the number of the page; the elements that
   * no other box has, the others grey; and last the text that runs
   * from page to page, and nothing.
   */
  import FileText from '@lucide/svelte/icons/file-text';
  import Hash from '@lucide/svelte/icons/hash';
  import ImagePlus from '@lucide/svelte/icons/image-plus';
  import SquareDashed from '@lucide/svelte/icons/square-dashed';
  import TextCursorInput from '@lucide/svelte/icons/text-cursor-input';
  import { tick } from 'svelte';
  import type { BoxSaid, MapBox } from '$lib/api/pages';
  import { PAGE_NUMBER } from '$lib/document/boxes';
  import { t } from '$lib/i18n';
  import type { Adjusting } from '../adjusting.svelte';
  import { elementWith } from '../adding/picture';
  import { pictureChosen } from '../adding/chosen';
  import Field from '../panel/Field.svelte';
  import { same } from '../ways';
  import ElementChosen from './ElementChosen.svelte';
  import { containsNow, containsTold, elementsOf, pagesTold } from './contained';

  interface Props {
    adjusting: Adjusting;
    box: MapBox;
    /** Gives the pages the keys, when something has been chosen. */
    onkeys: () => void;
    /** Puts the cursor in the text of an element that the box was just given. */
    onwrite: (element: string) => void;
  }

  let { adjusting, box, onkeys, onwrite }: Props = $props();

  const about = $derived(adjusting.about);
  const contains = $derived(containsNow(box));
  const now = $derived(contains && contains !== 'text' ? contains.element : null);

  const elements = () => elementsOf(about, { now, on: adjusting.now?.page?.on });

  async function contain(id: string) {
    await adjusting.contain(id);
    await tick();
    onkeys();
  }

  function say(said: BoxSaid) {
    adjusting.sayOfBox(said);
    void tick().then(onkeys);
  }

  function newText() {
    // The box is there before anything is written in it, as one that is drawn is.
    const made = adjusting.containNew({}, { empty: true });
    if (made) onwrite(made);
  }

  async function newImage() {
    const taken = adjusting.now?.way;
    const picture = await pictureChosen();
    // Another thing may be taken since it was asked for.
    const now = adjusting.now?.way;
    if (!picture || !taken || !now || !same(now, taken)) return;
    adjusting.containNew(elementWith(picture));
    onkeys();
  }

  function pageNumber() {
    // The same on every page that has it, in the style that the numbers of a document type have.
    adjusting.containNew(
      { name: '@page-number', blocks: PAGE_NUMBER },
      { same: true, textStyle: 'running' },
    );
    void tick().then(onkeys);
  }

  const over = $derived([
    { id: 'new-text', name: t('pages-contains-new-text'), icon: TextCursorInput, choose: newText },
    {
      id: 'new-image',
      name: t('pages-contains-new-image'),
      icon: ImagePlus,
      choose: () => void newImage(),
    },
    { id: 'page', name: t('pages-carries-number'), icon: Hash, choose: pageNumber },
  ]);
  const under = $derived([
    {
      id: 'text',
      name: t('pages-contains-text'),
      icon: FileText,
      now: contains === 'text',
      choose: () => say({ carries: 'text' }),
    },
    {
      id: 'nothing',
      name: t('pages-carries-nothing'),
      icon: SquareDashed,
      now: box.carries === 'nothing',
      // It is there all the same, to be filled again.
      choose: () => say({ carries: 'nothing', empty: true }),
    },
  ]);
</script>

<!-- Told as what it contains is, where it is only told (`data-fact`). -->
<div data-contains data-fact="carries">
  <Field name={t('pages-carries')}>
    <ElementChosen
      label={t('pages-carries')}
      told={containsTold(box, about)}
      {elements}
      {now}
      {over}
      {under}
      pages={(id) => pagesTold(about.boxed ?? {}, about.pages, id)}
      onchoose={(id) => void contain(id)}
    />
  </Field>
</div>
