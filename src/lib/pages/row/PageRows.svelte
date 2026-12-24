<script lang="ts">
  /**
   * What a page is in the row of pages, in the panel beside them: *Repeat*, whether it comes again for
   * as long as anything on it goes on, alone or together with the one that faces it; *Page*, whether it
   * follows the text or is always this page; and *Pages of its own* for the element whose text is on
   * it. What cannot be chosen of a page is grey.
   */
  import type { PageLaid } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import Select from '$lib/ui/Select.svelte';
  import type { Doing } from '../doing/doing.svelte';
  import { laying } from '../laying';
  import Field from '../panel/Field.svelte';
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

  const repeats = $derived([
    { value: 'not' as const, label: t('pages-repeat-off') },
    { value: 'one' as const, label: t('pages-repeat-one') },
    {
      value: 'two' as const,
      label: t('pages-repeat-two'),
      disabled: !laid?.faces && laid?.repeats !== 'two',
    },
  ]);
  const stands = [
    { value: 'text' as const, label: t('pages-page-follows') },
    { value: 'page' as const, label: t('pages-page-stays') },
  ];

  /** The element that can have pages of its own. */
  const element = $derived(of ? elementOnPage(of, taking.maps.get(page), at) : null);
  const own = $derived(!!element && hasOwnPages(project, at, element));

  function giveOwn(on: boolean) {
    if (!element) return;
    if (on) lay(page, laying('pagesOf', { element }));
    else adjusting.change(() => letOwnPagesGo(project, at, element));
    onkeys();
  }
</script>

{#if laid}
  <div data-page-repeats>
    <Field name={t('pages-repeat')}>
      <Select
        ariaLabel={t('pages-repeat')}
        size="sm"
        value={laid.repeats ?? 'not'}
        options={repeats}
        disabled={!!laid.follows}
        onchange={(value) => {
          lay(page, { do: 'repeat', repeats: value });
          onkeys();
        }}
      />
    </Field>
  </div>
  <div data-page-follows>
    <Field name={t('pages-page-is')}>
      <Select
        ariaLabel={t('pages-page-is')}
        size="sm"
        value={laid.follows ? 'text' : 'page'}
        options={stands}
        disabled={!laid.follows && !laid.canFollow}
        onchange={(value) => {
          lay(page, value === 'text' ? laying('follow') : { do: 'stay' });
          onkeys();
        }}
      />
    </Field>
  </div>
  {#if element}
    <div data-own-pages={element}>
      <Field name={t('pages-own-pages')}>
        <label>
          <span class="of">{elementName(adjusting.about, element)}</span>
          <input
            type="checkbox"
            checked={own}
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
    font-size: var(--text-s);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
