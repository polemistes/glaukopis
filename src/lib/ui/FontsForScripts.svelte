<script lang="ts">
  /**
   * The fonts for single scripts that are said beside a font (`fonts/said.ts`), right under it: a row for each, with the
   * name of its script and the field it is chosen in, and taken away there. Nothing where there are none. One is added by
   * the button beside the font (`AddFontForScript.svelte`).
   */
  import X from '@lucide/svelte/icons/x';
  import type { FontSaid } from '$lib/api/pages';
  import type { Carried } from '$lib/fonts/fonts.svelte';
  import { scriptsOf, withScript } from '$lib/fonts/said';
  import { languages, scriptName, t } from '$lib/i18n';
  import FontField from './FontField.svelte';
  import IconButton from './IconButton.svelte';

  interface Props {
    font: FontSaid;
    onchange: (font: FontSaid) => void;
    /** As the field of a font has them. */
    carried?: readonly Carried[];
    instead?: Readonly<Record<string, string>>;
    size?: 'sm' | 'md';
  }

  let { font, onchange, carried, instead, size }: Props = $props();

  const rows = $derived.by(() => {
    const { compare } = new Intl.Collator(languages.current);
    return Object.entries(scriptsOf(font))
      .map(([script, family]) => ({ script, family, name: scriptName(script) }))
      .sort((a, b) => compare(a.name, b.name));
  });
</script>

{#if rows.length}
  <div class="scripts">
    {#each rows as { script, family, name } (script)}
      <div class="script" data-font-script={script}>
        <span class="name">{name}</span>
        <span class="field">
          <FontField
            label={name}
            value={family}
            {carried}
            {instead}
            {size}
            onchange={(to) => to && onchange(withScript(font, script, to))}
          />
        </span>
        <IconButton
          label={t('dials-remove', { name })}
          size="sm"
          onclick={() => onchange(withScript(font, script, null))}
        >
          <X size={14} />
        </IconButton>
      </div>
    {/each}
  </div>
{/if}

<style>
  /* Over all of the row of its font, whichever way that is laid out, and under what else is in it. */
  .scripts {
    flex: 1 0 100%;
    grid-column: 1 / -1;
    order: 1;
    min-width: 0;
    padding-left: 14px;
  }
  .script {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 30px;
  }
  .name {
    flex: none;
    max-width: 45%;
    overflow: hidden;
    color: var(--ink-2);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .field {
    display: inline-flex;
    min-width: 0;
    margin-left: auto;
  }
</style>
