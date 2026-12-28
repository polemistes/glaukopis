<script lang="ts">
  /**
   * What a page is in the row of pages, in the panel beside them: *Page*, whether it follows the text or
   * is always this page; and *Pages of its own* for the element whose text is on it. That it comes again
   * is said at the box that has it do so (`boxes/AddPages.svelte`). What cannot be chosen of a page is grey, and
   * all of it is where the page cannot be laid by hand.
   */
  import type { PageLaid } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import type { Doing } from '../doing/doing.svelte';
  import { laying } from '../laying';
  import Field from '../panel/Field.svelte';
  import PageField from '../panel/PageField.svelte';
  import { elementName } from '../told';
  import { elementOnPage, hasOwnPages, letOwnPagesGo } from './own-pages';

  interface Props {
    doing: Doing;
    /** The page that is taken, counted from 1. */
    page: number;
    /** Gives the pages the keys, when something has been chosen. */
    onkeys: () => void;
  }

  let { doing, page, onkeys }: Props = $props();

  const { project, at, pages, taking, adjusting, lay } = $derived(doing.lent);
  const of = $derived(pages.pages[page - 1]);
  const laid = $derived<PageLaid | undefined>(of?.laid);

  /** The element that can have pages of its own. */
  const element = $derived(of ? elementOnPage(of, taking.maps.get(page), at) : null);
  const own = $derived(!!element && hasOwnPages(project, at, element));

  function giveOwn(on: boolean) {
    if (!element) return;
    const name = elementName(adjusting.about, element);
    // By the element's name, as they stand among the designs that a page can be given.
    const names: [string, string] = [t('pages-own-first', { name }), name];
    if (on) lay(page, laying('pagesOf', { element, names }));
    else adjusting.change(() => letOwnPagesGo(project, at, element));
    onkeys();
  }
</script>

{#if of}
  <PageField
    follows={!!laid?.follows}
    can={!!laid?.follows || !!laid?.canFollow}
    onchoose={(text) => {
      lay(page, text ? laying('follow') : { do: 'stay' });
      onkeys();
    }}
  />
  {#if element}
    <div data-own-pages={element}>
      <Field name={t('pages-own-pages')} off={!laid}>
        <label class:off={!laid}>
          <span class="of">{elementName(adjusting.about, element)}</span>
          <input
            type="checkbox"
            checked={own}
            disabled={!laid}
            onchange={(event) => giveOwn(event.currentTarget.checked)}
          />
        </label>
      </Field>
    </div>
  {/if}
{/if}

<style>
  label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .of {
    overflow: hidden;
    color: var(--ink-2);
    font-size: var(--text-sm);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .off .of {
    color: var(--ink-3);
  }
</style>
