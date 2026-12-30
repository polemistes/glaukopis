<script lang="ts">
  /**
   * What is said of a kind besides how it looks (`document/kinds-said.ts`): what a paragraph that is given it
   * begins with, its key, whether it is printed and kept as written, and in which of the two menus of kinds it
   * stands; of one that is of words alone, the last. In the panel beside the pages it
   * is said at once, and in the dialog of a kind of the writer's own with the rest of that.
   */
  import type { CaptionSaid } from '$lib/document/captions';
  import {
    DIGITS,
    isOfWordsAlone,
    kindKeysAt,
    saysBegins,
    type KindSaid,
  } from '$lib/document/kinds-said';
  import { levelsAt } from '$lib/document/levels';
  import { kindName } from '$lib/editor/base/kinds';
  import { t } from '$lib/i18n';
  import { kindsAt } from '$lib/project/model/document-kinds';
  import type { Project } from '$lib/project/model/project.svelte';
  import { keyLabel, kindKeys } from '$lib/shell/keys.svelte';
  import Select from '$lib/ui/Select.svelte';
  import { beginsRead, wordKinds } from '../everything/groups';
  import { beginsFields } from '../everything/rows';
  import BeginsField from '../fields/BeginsField.svelte';
  import Field from '../panel/Field.svelte';

  interface Props {
    project: Project;
    /** The document that it is said in. */
    at: string;
    /** The kind, by its id; nothing of one that is being made. */
    kind: string | null;
    said: KindSaid;
    onsay: (changes: Partial<KindSaid>) => void;
  }

  let { project, at, kind, said, onsay }: Props = $props();

  const begins = $derived(beginsRead(said.begins, { project, at }));
  const levels = $derived(
    levelsAt(project, at).levels.map(({ id, called }) => ({ value: id, label: called })),
  );
  /** Each key, with the kind that has it, where that is another. */
  const keys = $derived.by(() => {
    const [now, own] = [kindKeysAt(project, at), kindsAt(project, at)];
    return [
      { value: '', label: t('adjust-none') },
      ...DIGITS.map((digit) => {
        const other = now[digit] && now[digit] !== kind ? now[digit] : null;
        const label = keyLabel(kindKeys(digit));
        return {
          value: digit,
          label: other ? `${label} (${kindName(other, own)})` : label,
        };
      }),
    ];
  });
</script>

{#snippet tick(what: 'printed' | 'asWritten' | 'menu' | 'wordsMenu', name: string)}
  <div data-kind-said={what}>
    <Field {name}>
      <input
        type="checkbox"
        aria-label={name}
        checked={said[what]}
        onchange={(event) => onsay({ [what]: event.currentTarget.checked })}
      />
    </Field>
  </div>
{/snippet}

{#if !isOfWordsAlone(said)}
  {#if !kind || saysBegins(kind)}
    <div data-kind-begins>
      <Field name={t('editor-kind-begins')} under>
        <BeginsField
          label={t('editor-kind-begins')}
          value={begins.value}
          fields={beginsFields(levels)}
          kinds={wordKinds({ project, at })}
          onchange={(now: CaptionSaid) => onsay({ begins: begins.said(now) })}
        />
      </Field>
    </div>
  {/if}
  <div data-kind-key>
    <Field name={t('editor-kind-key')}>
      <Select
        ariaLabel={t('editor-kind-key')}
        size="sm"
        value={said.key}
        options={keys}
        onchange={(key) => onsay({ key })}
      />
    </Field>
  </div>
  {@render tick('printed', t('editor-kind-printed'))}
  {@render tick('asWritten', t('editor-kind-as-written'))}
{/if}
{@render tick('menu', t('editor-kind-menu'))}
{@render tick('wordsMenu', t('editor-kind-words-menu'))}

<style>
  input {
    width: 15px;
    height: 15px;
    margin: 0;
    accent-color: var(--accent);
  }
</style>
