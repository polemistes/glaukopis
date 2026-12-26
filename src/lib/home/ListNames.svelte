<script lang="ts">
  /**
   * The names of the three lists, of which one is shown: *Documents*, *References* and *Files*.
   * Where there is little room, the two that are not shown are icons, with their names on hover.
   */
  import Book from '@lucide/svelte/icons/book';
  import FileStack from '@lucide/svelte/icons/file-stack';
  import LibraryBig from '@lucide/svelte/icons/library-big';
  import { t } from '$lib/i18n';
  import type { ListName } from '$lib/sides/list.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';

  interface Props {
    value: ListName;
    /** The width that the names stand in, in pixels. */
    width: number;
    onchange: (which: ListName) => void;
  }

  let { value, width, onchange }: Props = $props();

  /** The width at which the three names stand beside each other, in English and in Norwegian. */
  const ROOM = 214;

  const options = $derived(
    [
      { value: 'documents' as const, label: t('home-list-documents'), icon: Book },
      { value: 'references' as const, label: t('home-list-references'), icon: LibraryBig },
      { value: 'files' as const, label: t('home-list-files'), icon: FileStack },
    ].map(({ icon, ...option }) =>
      width < ROOM && option.value !== value ? { ...option, icon, iconOnly: true } : option,
    ),
  );
</script>

<div class="names" data-list-names>
  <Segmented {value} label={t('home-lists')} size="sm" {options} {onchange} />
</div>

<style>
  .names {
    flex: none;
    padding: 8px 8px 4px;
  }
  .names :global(.segmented) {
    display: flex;
  }
  .names :global(.segmented button) {
    flex: 1 1 auto;
    justify-content: center;
    min-width: 0;
    padding: 0 6px;
  }
</style>
