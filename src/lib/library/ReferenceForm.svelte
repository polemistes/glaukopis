<script lang="ts">
  import { tick, untrack } from 'svelte';
  import CaseSensitive from '@lucide/svelte/icons/case-sensitive';
  import Plus from '@lucide/svelte/icons/plus';
  import X from '@lucide/svelte/icons/x';
  import type { Draft } from '$lib/api/library';
  import { t } from '$lib/i18n';
  import { keyOf } from '$lib/shell/keys.svelte';
  import { grow } from '$lib/ui/grow';
  import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import Select from '$lib/ui/Select.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import NamesField from './NamesField.svelte';
  import { sentenceCase } from './sentence-case';
  import {
    fieldDef,
    fieldGroupLabel,
    isNameField,
    primaryFields,
    schema,
    typeDef,
    typeGroupLabel,
    typeHint,
    typeOptions,
  } from '$lib/references/schema';

  interface Props {
    draft: Draft;
    /** Called after every change the user makes. */
    onchange: () => void;
    /** The key the entry will be given when the field is left empty. */
    suggestedKey?: string;
    /** Message for the citation key field. */
    keyError?: string | null;
    /** Put the cursor in the first field when the form appears. */
    autofocus?: boolean;
  }

  let {
    draft = $bindable(),
    onchange,
    suggestedKey = '',
    keyError = null,
    autofocus = false,
  }: Props = $props();

  const uid = $props.id();
  let root = $state<HTMLDivElement>();
  /**
   * Fields shown although they may be empty: those the reference had when
   * it came into the form, and those the user asked for. A field stays
   * until the user takes it away with its button, so that emptying it to
   * write it anew does not take the row away under the cursor.
   */
  let added = $state<string[]>([]);

  /** The fields and the names a draft holds something in. */
  function present(d: Draft): string[] {
    const out = Object.entries(d.fields)
      .filter(([, value]) => value.trim())
      .map(([name]) => name);
    for (const [name, people] of Object.entries(d.names))
      if (people.some((p) => p.family?.trim() || p.given?.trim())) out.push(name);
    return out;
  }

  /** The title that was put into small letters last, as it was and as it became: for the keys that undo it and do it again. */
  let sentenced: { name: string; was: string; made: string } | null = null;

  // A draft that comes into the form, at first or in the place of the one
  // before (filled from a lookup, read back from its source), brings its
  // fields with it. Only the draft itself is followed, not what is written in it.
  let seeded: Draft | null = null;
  $effect.pre(() => {
    const current = draft;
    untrack(() => {
      if (current === seeded) return;
      seeded = current;
      added = present(current);
      sentenced = null;
    });
  });

  // A type the schema does not know is offered under its own name.
  const types = $derived(
    typeDef(draft.type) || !draft.type
      ? typeOptions()
      : [
          ...typeOptions(),
          { value: draft.type, label: `@${draft.type}`, group: typeGroupLabel('Other') },
        ],
  );

  const schemaOrder = Object.keys(schema.fields);

  const shown = $derived.by(() => {
    const primary = primaryFields(draft.type);
    const rest = new Set<string>(present(draft));
    for (const name of added) rest.add(name);
    for (const name of primary) rest.delete(name);
    rest.delete('file');
    // What the user writes about the work has a place of its own (see references/shown/notes.svelte.ts).
    rest.delete('annotation');
    // What identifies the entry to the application is kept with it, and is nothing to fill in.
    for (const name of [...rest]) if (name.startsWith('glaukopis-')) rest.delete(name);
    const others = [...rest].sort((a, b) => {
      const ia = schemaOrder.indexOf(a);
      const ib = schemaOrder.indexOf(b);
      return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.localeCompare(b);
    });
    return { primary, others };
  });

  function setField(name: string, value: string) {
    draft.fields[name] = value;
    onchange();
  }

  /** The titles that a reference style may want in small letters: of the work, of the book and of the series. */
  const SENTENCED = new Set([
    'title',
    'subtitle',
    'booktitle',
    'booksubtitle',
    'maintitle',
    'mainsubtitle',
    'series',
  ]);

  function toSentence(name: string) {
    const was = draft.fields[name] ?? '';
    const made = sentenceCase(was);
    root?.querySelector<HTMLElement>(`[data-field="${name}"] textarea`)?.focus();
    if (made === was) return;
    sentenced = { name, was, made };
    setField(name, made);
  }

  /** Ctrl+Z in the title just put into small letters, and Ctrl+Shift+Z or Ctrl+Y after it; whether the key was taken. */
  function undoSentence(event: KeyboardEvent, name: string): boolean {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || sentenced?.name !== name) return false;
    const key = keyOf(event);
    const again = (key === 'z' && event.shiftKey) || (key === 'y' && !event.shiftKey);
    if (!again && key !== 'z') return false;
    // Once something is written in it, it is no longer what the button made.
    const [from, to] = again ? [sentenced.was, sentenced.made] : [sentenced.made, sentenced.was];
    if (draft.fields[name] !== from) return false;
    event.preventDefault();
    setField(name, to);
    return true;
  }

  function removeField(name: string) {
    delete draft.fields[name];
    delete draft.names[name];
    added = added.filter((f) => f !== name);
    onchange();
  }

  async function addField(name: string) {
    if (!added.includes(name)) added = [...added, name];
    if (isNameField(name) && !draft.names[name]) draft.names[name] = [{ family: '', given: '' }];
    await tick();
    root
      ?.querySelector<HTMLElement>(`[data-field="${name}"] :is(input, textarea, select)`)
      ?.focus();
  }

  function addMenu(event: MouseEvent) {
    const visible = new Set([...shown.primary, ...shown.others]);
    const item = (name: string): MenuItem => ({
      label: fieldDef(name).label,
      hint: fieldDef(name).hint,
      action: () => addField(name),
    });
    const suggested = (typeDef(draft.type)?.secondary ?? []).filter(
      (f) => !visible.has(f) && f !== 'annotation',
    );
    const items: MenuItem[] = [];
    if (suggested.length) {
      items.push({ kind: 'heading', label: t('library-form-often-used') });
      items.push(...suggested.map(item));
      items.push({ kind: 'separator' });
    }
    for (const group of schema.fieldGroups) {
      const fields = schemaOrder.filter(
        (f) =>
          schema.fields[f].group === group &&
          f !== 'annotation' &&
          !visible.has(f) &&
          !suggested.includes(f),
      );
      if (fields.length)
        items.push({ kind: 'submenu', label: fieldGroupLabel(group), items: fields.map(item) });
    }
    openMenu(event.currentTarget as HTMLElement, items, {
      side: 'top',
      align: 'start',
      minWidth: 240,
    });
  }

  function dateProblem(value: string): string | null {
    const v = value.trim();
    if (!v) return null;
    const point = String.raw`-?[0-9X]{4}(-(0[1-9]|1[0-2]|2[1-4])(-(0[1-9]|[12][0-9]|3[01]))?)?[~?%]?`;
    return new RegExp(`^${point}(/(${point}|\\.\\.)?)?$`).test(v)
      ? null
      : t('library-form-date-problem');
  }

  // Why the key was not taken stands at the foot of the form, which may be out of sight.
  $effect(() => {
    if (keyError) root?.querySelector('.key')?.scrollIntoView({ block: 'nearest' });
  });

  $effect(() => {
    if (autofocus && root) {
      root.querySelector<HTMLElement>('.fields :is(input, textarea)')?.focus();
    }
  });
</script>

{#snippet row(name: string, removable: boolean)}
  {@const def = fieldDef(name)}
  {@const id = `${uid}-${name}`}
  <div class="field" data-field={name} class:long={def.kind === 'longtext'}>
    <label for={id} title={def.hint}>{def.label}</label>
    <div class="control" class:with-button={SENTENCED.has(name)}>
      {#if def.kind === 'names'}
        <NamesField
          {id}
          label={def.label}
          bind:people={
            () => draft.names[name] ?? [],
            (v) => {
              draft.names[name] = v;
            }
          }
          {onchange}
        />
      {:else if def.kind === 'longtext'}
        <textarea
          {id}
          rows="2"
          value={draft.fields[name] ?? ''}
          use:grow={{ value: draft.fields[name] ?? '', most: 260 }}
          oninput={(e) => setField(name, e.currentTarget.value)}></textarea>
      {:else if def.kind === 'select' && def.options}
        <select
          {id}
          value={draft.fields[name] ?? ''}
          onchange={(e) => setField(name, e.currentTarget.value)}
        >
          {#each def.options as [value, label] (value)}
            <option {value}>{label}</option>
          {/each}
          {#if draft.fields[name] && !def.options.some(([v]) => v === draft.fields[name])}
            <option value={draft.fields[name]}>{draft.fields[name]}</option>
          {/if}
        </select>
      {:else if def.kind === 'title' || def.kind === 'text' || def.kind === 'list'}
        <!-- One line that grows: titles in the humanities are long. -->
        <textarea
          {id}
          class="line"
          class:serif={def.kind === 'title'}
          rows="1"
          value={draft.fields[name] ?? ''}
          spellcheck={def.kind !== 'list'}
          use:grow={{ value: draft.fields[name] ?? '', most: 260 }}
          oninput={(e) => setField(name, e.currentTarget.value.replace(/\s*\n\s*/g, ' '))}
          onkeydown={(e) => {
            if (e.key === 'Enter') e.preventDefault();
            else undoSentence(e, name);
          }}></textarea>
        {#if SENTENCED.has(name) && draft.fields[name]?.trim()}
          <button
            type="button"
            class="sentence"
            aria-label={t('library-form-sentence')}
            use:tooltip={t('library-form-sentence')}
            onclick={() => toSentence(name)}
            data-sentence={name}
          >
            <CaseSensitive size={15} />
          </button>
        {/if}
      {:else}
        {@const problem = def.kind === 'date' ? dateProblem(draft.fields[name] ?? '') : null}
        <input
          {id}
          class:mono={def.kind === 'verbatim' || def.kind === 'key'}
          class:invalid={!!problem}
          value={draft.fields[name] ?? ''}
          spellcheck="false"
          autocomplete="off"
          oninput={(e) => setField(name, e.currentTarget.value)}
        />
        {#if problem}<p class="problem">{problem}</p>{/if}
      {/if}
    </div>
    {#if removable}
      <button
        type="button"
        class="remove"
        aria-label={t('library-form-remove-field', { field: def.label })}
        tabindex="-1"
        onclick={() => removeField(name)}
      >
        <X size={13} />
      </button>
    {/if}
  </div>
{/snippet}

<div class="form" bind:this={root}>
  <div class="type">
    <Select
      bind:value={draft.type}
      options={types}
      ariaLabel={t('library-filter-kind')}
      onchange={() => {
        added = [];
        onchange();
      }}
    />
    {#if typeHint(draft.type)}<p class="type-hint">{typeHint(draft.type)}</p>{/if}
  </div>

  <div class="fields">
    {#each shown.primary as name (name)}
      {@render row(name, false)}
    {/each}
    {#each shown.others as name (name)}
      {@render row(name, true)}
    {/each}
  </div>

  <button type="button" class="add-field" onclick={addMenu}>
    <Plus size={13} />
    <span>{t('library-form-add-field')}</span>
  </button>

  <div class="field key" data-field="key">
    <label for="{uid}-key">{t('library-form-citation-key')}</label>
    <div class="control">
      <input
        id="{uid}-key"
        class="mono"
        class:invalid={!!keyError}
        value={draft.key}
        placeholder={suggestedKey || t('library-form-key-made')}
        spellcheck="false"
        autocomplete="off"
        oninput={(e) => {
          draft.key = e.currentTarget.value;
          onchange();
        }}
      />
      {#if keyError}<p class="problem">{keyError}</p>{/if}
    </div>
  </div>
</div>

<style>
  .form {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  .type {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .type-hint {
    font-size: var(--text-xs);
    color: var(--ink-3);
    padding-left: 2px;
  }
  .fields {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }
  .field {
    position: relative;
    display: grid;
    grid-template-columns: 112px minmax(0, 1fr);
    gap: 8px;
    align-items: start;
    padding-right: 18px;
  }
  label {
    padding-top: 6px;
    font-size: var(--text-sm);
    color: var(--ink-3);
    text-align: right;
    line-height: 1.3;
    overflow-wrap: anywhere;
  }
  .control {
    min-width: 0;
  }
  input,
  textarea,
  select {
    width: 100%;
    min-height: 28px;
    padding: 0 7px;
    border: 1px solid transparent;
    border-radius: var(--radius-s);
    background: transparent;
    outline: none;
    transition:
      border-color var(--fast) var(--ease),
      background var(--fast) var(--ease);
  }
  textarea {
    display: block;
    padding: 5px 7px;
    resize: none;
    line-height: 1.45;
    font-family: var(--font-text);
  }
  select {
    appearance: none;
    -webkit-appearance: none;
    cursor: pointer;
  }
  :is(input, textarea, select):hover {
    border-color: var(--line-strong);
  }
  :is(input, textarea, select):focus {
    border-color: var(--accent);
    background: var(--paper-raised);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  input::placeholder {
    color: var(--ink-4);
    font-family: var(--font-ui);
    font-size: var(--text-sm);
  }
  textarea.line {
    font-family: var(--font-ui);
    padding: 4px 7px;
    min-height: 28px;
    overflow: hidden;
  }
  textarea.serif {
    font-family: var(--font-text);
    font-size: 14.5px;
    padding-top: 3px;
  }
  input.mono {
    font-family: var(--font-mono);
    font-size: 12.5px;
  }
  input.invalid {
    border-color: var(--danger);
  }
  .problem {
    padding: 2px 7px 4px;
    font-size: var(--text-xs);
    color: var(--danger);
  }
  .with-button {
    display: flex;
    align-items: flex-start;
    gap: 2px;
  }
  .sentence {
    display: inline-flex;
    flex: none;
    margin-top: 4px;
    padding: 2px 3px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-4);
    cursor: pointer;
  }
  .sentence:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .sentence:focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: -2px;
  }
  .remove {
    position: absolute;
    right: 0;
    top: 5px;
    display: inline-flex;
    padding: 2px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-4);
    cursor: pointer;
    opacity: 0;
  }
  .field:hover .remove,
  .field:focus-within .remove {
    opacity: 1;
  }
  .remove:hover {
    background: var(--danger-soft);
    color: var(--danger);
  }
  .add-field {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    align-self: flex-start;
    margin-left: 116px;
    padding: 4px 9px 4px 6px;
    border: 1px dashed var(--line-strong);
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-3);
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .add-field:hover {
    border-color: var(--accent);
    color: var(--accent-strong);
    background: var(--accent-softer);
  }
  .key {
    margin-top: var(--space-2);
    padding-top: var(--space-3);
    border-top: 1px solid var(--line);
  }
</style>
