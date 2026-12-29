<!--
  What of the pages goes into a file for Word or Writer, asked where it is exported: a row for each thing that the document
  has, and over them the sets of choices that the writer saved, one for each who receives files.
-->
<script lang="ts">
  import type { Beside, Choices, InLine, NumberingOffered, Offered, Way } from '$lib/api/documents';
  import { t } from '$lib/i18n';
  import { settings } from '$lib/state/settings.svelte';
  import Button from '$lib/ui/Button.svelte';
  import Select from '$lib/ui/Select.svelte';
  import TextField from '$lib/ui/TextField.svelte';
  import {
    SPACES,
    asSet,
    canBeCounted,
    numberingCalled,
    ofSet,
    setOf,
    withNumbering,
    withSet,
  } from './choices';

  interface Props {
    /** What the document has something for. */
    offered: Offered;
    /** What is chosen; changed here. */
    choices: Choices;
    /** The kind of file, whose program may count lines itself. */
    target: 'docx' | 'odt';
    disabled?: boolean;
  }

  let { offered, choices = $bindable(), target, disabled = false }: Props = $props();

  type Plain = Exclude<keyof Choices, 'annotations' | 'numberings'>;
  interface Row {
    of: Plain;
    label: string;
    options: { value: string; label: string }[];
  }

  const none = $derived({ value: 'none', label: t('export-none') });
  const ofPages = $derived({ value: 'pages', label: t('export-as-pages') });

  const rows = $derived.by((): Row[] => {
    const all: (Row | false)[] = [
      {
        of: 'look',
        label: t('export-look'),
        options: [
          { value: 'design', label: t('export-as-design') },
          { value: 'plain', label: t('export-plain') },
        ],
      },
      {
        of: 'page',
        label: t('export-page'),
        options: [ofPages, { value: 'none', label: t('export-not-said') }],
      },
      offered.edges && { of: 'edges', label: t('export-edges'), options: [ofPages, none] },
      offered.breaks && { of: 'breaks', label: t('export-breaks'), options: [ofPages, none] },
      offered.columns && {
        of: 'columns',
        label: t('export-columns'),
        options: [{ value: 'one', label: t('export-columns-one') }, ofPages],
      },
      offered.fields && {
        of: 'fields',
        label: t('export-fields'),
        options: [
          { value: 'fields', label: t('export-as-fields') },
          { value: 'words', label: t('export-as-words') },
        ],
      },
      offered.notes && {
        of: 'notes',
        label: t('export-notes'),
        options: [
          { value: 'footnotes', label: t('export-as-footnotes') },
          { value: 'frames', label: t('export-in-frames') },
        ],
      },
      offered.boxes && {
        of: 'boxes',
        label: t('export-boxes'),
        options: [
          { value: 'out', label: t('export-left-out') },
          { value: 'near', label: t('export-boxes-near') },
          { value: 'text', label: t('export-boxes-text') },
        ],
      },
    ];
    return all.filter((row) => row !== false);
  });

  const choose = (of: Plain, value: string) => (choices = { ...choices, [of]: value });

  /** What stands in a margin: the annotations, and each numbering by its name. */
  interface Margin {
    key: string | null;
    label: string;
    numbering?: NumberingOffered;
    /** Where it stands in its line where nothing is said. */
    place: InLine;
    chosen: Beside;
  }

  const margins = $derived.by((): Margin[] => {
    const numberings = offered.numberings.map((numbering): Margin => {
      const isLeft = numbering.position === 'left' || numbering.position === 'inner';
      return {
        key: numbering.key,
        label: numberingCalled(numbering),
        numbering,
        place: isLeft ? 'before' : 'after',
        chosen: choices.numberings[numbering.key] ?? { way: 'out' },
      };
    });
    const annotations: Margin = {
      key: null,
      label: t('export-annotations'),
      place: 'after',
      chosen: choices.annotations,
    };
    return offered.annotations ? [annotations, ...numberings] : numberings;
  });

  const waysOf = ({ numbering }: Margin): { value: Way; label: string }[] => [
    { value: 'out', label: t('export-left-out') },
    { value: 'line', label: t('export-in-line') },
    { value: 'frames', label: t('export-in-frames') },
    ...(numbering && canBeCounted(numbering)
      ? [
          {
            value: 'counted' as const,
            label: t(target === 'docx' ? 'export-counted-word' : 'export-counted-writer'),
          },
        ]
      : []),
  ];

  const places = $derived<{ value: InLine; label: string }[]>([
    { value: 'before', label: t('export-before') },
    { value: 'after', label: t('export-after') },
  ]);
  const apart = $derived([
    { value: 'tab', label: t('export-tab') },
    ...SPACES.map((count) => ({ value: `${count}`, label: t('export-spaces', { count }) })),
  ]);

  function chooseBeside({ key, chosen }: Margin, more: Partial<Beside>) {
    const one: Beside = { ...chosen, ...more };
    if (one.spaces === undefined) delete one.spaces;
    choices = key === null ? { ...choices, annotations: one } : withNumbering(choices, key, one);
  }

  // ---- the sets

  const sets = $derived(settings.value.exportSets);
  const set = $derived(setOf(sets, choices, offered) ?? '');
  /** The name that a set is being saved under; nothing where none is. */
  let naming = $state<string | null>(null);

  function chooseSet(name: string) {
    const found = sets.find((one) => one.name === name);
    if (found) choices = ofSet(found.choices, offered);
  }

  function save() {
    const name = naming?.trim();
    if (!name) return;
    const saved = { name, choices: asSet($state.snapshot(choices), offered) };
    settings.set('exportSets', withSet($state.snapshot(sets), saved));
    naming = null;
  }

  function remove() {
    settings.set(
      'exportSets',
      $state.snapshot(sets).filter(({ name }) => name !== set),
    );
  }
</script>

<div class="choices" data-file-choices>
  <div class="sets">
    {#if naming === null}
      <Select
        ariaLabel={t('export-set')}
        value={set}
        options={[
          { value: '', label: t('export-set-none'), disabled: true },
          ...sets.map(({ name }) => ({ value: name, label: name })),
        ]}
        disabled={disabled || !sets.length}
        onchange={chooseSet}
      />
      <Button variant="ghost" {disabled} onclick={() => (naming = set)}>
        {t('export-set-save')}
      </Button>
      <Button variant="ghost" disabled={disabled || !set} onclick={remove}>
        {t('common-delete')}
      </Button>
    {:else}
      <TextField
        bind:value={naming}
        aria-label={t('export-set-name')}
        placeholder={t('export-set-name')}
        onkeydown={(event: KeyboardEvent) => {
          if (event.key === 'Enter') save();
          else if (event.key === 'Escape') naming = null;
          else return;
          event.preventDefault();
          event.stopPropagation();
        }}
      />
      <Button variant="ghost" disabled={!naming.trim()} onclick={save}>{t('common-save')}</Button>
      <Button variant="ghost" onclick={() => (naming = null)}>{t('common-cancel')}</Button>
    {/if}
  </div>

  {#each rows as row (row.of)}
    <div class="row" data-choice={row.of}>
      <span class="what">{row.label}</span>
      <div class="said">
        <Select
          ariaLabel={row.label}
          value={choices[row.of] as string}
          options={row.options}
          {disabled}
          onchange={(value) => choose(row.of, value)}
        />
      </div>
    </div>
  {/each}

  {#each margins as margin (margin.key)}
    <div class="row" data-choice={margin.key ?? 'annotations'}>
      <span class="what">{margin.label}</span>
      <div class="said">
        <Select
          ariaLabel={margin.label}
          value={margin.chosen.way}
          options={waysOf(margin)}
          {disabled}
          onchange={(way) => chooseBeside(margin, { way })}
        />
        {#if margin.chosen.way === 'line'}
          <Select
            ariaLabel={t('export-place-in-line')}
            value={margin.chosen.place ?? margin.place}
            options={places}
            {disabled}
            onchange={(place) => chooseBeside(margin, { place })}
          />
          <Select
            ariaLabel={t('export-set-off')}
            value={margin.chosen.spaces ? `${margin.chosen.spaces}` : 'tab'}
            options={apart}
            {disabled}
            onchange={(by) =>
              chooseBeside(margin, { spaces: by === 'tab' ? undefined : Number(by) })}
          />
        {/if}
      </div>
    </div>
  {/each}
</div>

<style>
  .choices {
    display: flex;
    flex-direction: column;
    gap: 7px;
    margin-top: 14px;
  }
  .sets {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 5px;
  }
  .sets :global(.field) {
    flex: 1;
    min-width: 0;
  }
  .row {
    display: grid;
    grid-template-columns: 140px 1fr;
    align-items: center;
    gap: 12px;
  }
  .what {
    overflow: hidden;
    font-size: var(--text-sm);
    font-weight: 500;
    color: var(--ink-2);
    text-overflow: ellipsis;
  }
  .said {
    display: flex;
    gap: 6px;
  }
  .said :global(.field) {
    flex: 1;
    min-width: 0;
  }
  /* How it is, beside where it stands and what sets it off. */
  .said :global(.field:first-child:not(:last-child)) {
    flex: 1.25;
  }
  .said :global(.field:last-child:not(:first-child)) {
    flex: 1.2;
  }
</style>
