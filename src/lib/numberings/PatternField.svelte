<script lang="ts">
  /** *Text* or *In cross-references* of a numbering, with a button that puts in the number of another by its name. */
  import Plus from '@lucide/svelte/icons/plus';
  import type { Numbering } from '$lib/api/numberings';
  import { t } from '$lib/i18n';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openMenu } from '$lib/ui/menu.svelte';
  import { NUMBER_ALONE, namesIn, patternKept, patternShown } from './patterns';
  import SaidField from './SaidField.svelte';

  interface Props {
    label: string;
    /** As it is kept; nothing where nothing is said. */
    pattern: string | undefined;
    /** The others whose number it can have. */
    others: readonly Numbering[];
    /** What each is called, by its id. */
    called: ReadonlyMap<string, string>;
    onsay: (pattern: string | undefined) => void;
  }

  let { label, pattern, others, called, onsay }: Props = $props();

  const names = $derived(namesIn(pattern, others, called));
  const shown = $derived(patternShown(pattern ?? NUMBER_ALONE, names));
  let field = $state<HTMLInputElement>();

  function say(written: string): boolean {
    // A space at either end is of what is printed.
    const kept = patternKept(written, names);
    if (kept === null) return false;
    onsay(kept.trim() && kept !== NUMBER_ALONE ? kept : undefined);
    return true;
  }

  /** Puts a number in where the cursor is in the field, or was. */
  function put(id: string) {
    if (!field) return;
    const [from, to] = [field.selectionStart ?? field.value.length, field.selectionEnd];
    field.setRangeText(`%{${names.get(id)}}`, from, Math.max(from, to ?? from), 'end');
    field.dispatchEvent(new Event('change', { bubbles: true }));
  }
</script>

<span class="with-unit">
  <SaidField
    bind:el={field}
    value={shown}
    aria-label={label}
    placeholder={NUMBER_ALONE}
    onsay={say}
    literal
  />
  {#if others.length}
    <IconButton
      label={t('numberings-put')}
      size="sm"
      data-numbering-put
      onclick={(event) =>
        openMenu(
          event.currentTarget as HTMLElement,
          others.map(({ id }) => ({ label: names.get(id)!, action: () => put(id) })),
          { align: 'end' },
        )}><Plus size={14} /></IconButton
    >
  {/if}
</span>
