<script lang="ts" generics="T">
  import { PLAIN_COLOURS } from '$lib/byhand/hand';
  import { t } from '$lib/i18n';
  import {
    fromCm,
    setValue,
    shownCm,
    toCm,
    valueOf,
    type Provenance,
    type Row,
    type Setting,
  } from './rows';

  interface Props {
    /** What the rows set. */
    target: T;
    rows: Row<T>[];
    /** Where the value at a path comes from; nothing where it is as it first was. */
    from?: (path: string) => Provenance | null;
    /** What stands before the path of a row in what `from` is asked: `figures.` for the rows of the figures. */
    prefix?: string;
  }

  let { target, rows, from, prefix = '' }: Props = $props();

  /** What the chooser of colours says for a value: another colour is chosen by the system's own chooser. */
  const OTHER = 'other';
  /** The fields of the system's chooser of colours, one to a row that has one. */
  const pickers: Record<number, HTMLInputElement> = $state({});

  function provenance(row: Setting<T>): Provenance | null {
    if (!from) return null;
    const path = row.path ?? (row.at !== undefined ? prefix + row.at : undefined);
    return path ? from(path) : null;
  }
</script>

<!-- The rows of a form of settings: see rows.ts. How they look is in settings.css. -->
{#each rows as row, i (i)}
  {#if !row.when || row.when(target)}
    {#if 'heading' in row}
      <h3>{row.heading}</h3>
    {:else if 'subheading' in row}
      <h4 data-at={row.at}>{row.subheading}</h4>
    {:else if 'note' in row}
      <p class="hint">{row.note}</p>
    {:else}
      {@const value = valueOf(row, target)}
      {@const said = provenance(row)}
      <label class="row" class:check={row.kind === 'toggle'}>
        <span class="what"
          >{row.label}{#if row.hint}<small>{row.hint}</small>{/if}</span
        >
        {#if row.kind === 'toggle'}
          <input
            type="checkbox"
            checked={value === true}
            onchange={(e) => setValue(row, target, e.currentTarget.checked)}
          />
        {:else if row.kind === 'text'}
          <input
            class:literal={row.literal}
            value={(value as string) ?? ''}
            placeholder={row.placeholder}
            spellcheck={row.literal ? 'false' : undefined}
            oninput={(e) => setValue(row, target, e.currentTarget.value)}
          />
        {:else if row.kind === 'length'}
          {@const cm = toCm((value as string) ?? '')}
          <span class="with-unit">
            <input
              class="short"
              type="number"
              min="0"
              step="0.05"
              value={cm === null ? '' : shownCm(cm)}
              placeholder={row.blank}
              oninput={(e) => {
                const raw = e.currentTarget.value;
                if (raw.trim() === '') {
                  if (row.blank !== undefined) setValue(row, target, '');
                  return;
                }
                const n = Number(raw.replace(',', '.'));
                if (Number.isFinite(n) && n >= 0) setValue(row, target, fromCm(n));
              }}
            />
            <em>cm</em>
          </span>
        {:else if row.kind === 'number'}
          {@const n = value as number | null | undefined}
          <span class="with-unit">
            <input
              class="short"
              type="number"
              min={row.min ?? 0}
              max={row.max ?? 100}
              step={row.step ?? 0.5}
              value={n ?? (row.blank !== undefined ? '' : 0)}
              placeholder={row.blank}
              oninput={(e) => {
                const raw = e.currentTarget.value;
                if (raw.trim() === '' && row.blank !== undefined)
                  return setValue(row, target, null);
                const v = Number(raw);
                if (Number.isFinite(v)) setValue(row, target, row.nullable && v === 0 ? null : v);
              }}
            />
            <em>{row.zero && !n ? row.zero : (row.unit ?? '')}</em>
          </span>
        {:else if row.kind === 'font'}
          <select
            value={(value as string) ?? ''}
            onchange={(e) => setValue(row, target, e.currentTarget.value)}
            data-font
          >
            {#if row.blank !== undefined}<option value="">{row.blank}</option>{/if}
            {#each row.groups as group (group.label)}
              <optgroup label={group.label}>
                {#each group.fonts as family (family)}<option value={family}>{family}</option
                  >{/each}
              </optgroup>
            {/each}
            {#if value && !row.groups.some((g) => g.fonts.includes(value as string))}
              <option value={String(value)}>{value}</option>
            {/if}
          </select>
        {:else if row.kind === 'colour'}
          {@const colour = (value as string) || ''}
          {@const plain = PLAIN_COLOURS.some(([, c]) => c === colour)}
          <span class="with-unit">
            <span
              class="swatch"
              class:none={!(colour || row.shown)}
              style:background={colour || row.shown || null}
            ></span>
            <select
              value={colour}
              onchange={(e) => {
                const chosen = e.currentTarget.value;
                if (chosen === OTHER) {
                  e.currentTarget.value = colour;
                  pickers[i]?.click();
                } else setValue(row, target, chosen);
              }}
              data-colour
            >
              {#if row.blank !== undefined}<option value="">{row.blank}</option>{/if}
              {#each PLAIN_COLOURS as [name, c] (c)}
                <option value={c}>{t(`byhand-colour-${name}`)}</option>
              {/each}
              {#if colour && !plain}<option value={colour}>{colour}</option>{/if}
              <option value={OTHER}>{t('byhand-colour-other')}</option>
            </select>
            <input
              class="picker"
              type="color"
              tabindex="-1"
              aria-hidden="true"
              value={colour || row.shown || '#000000'}
              bind:this={pickers[i]}
              onchange={(e) => setValue(row, target, e.currentTarget.value.toLowerCase())}
            />
          </span>
        {:else if row.kind === 'choice'}
          <select
            value={String(value)}
            onchange={(e) => {
              const found = row.options.find(([v]) => String(v) === e.currentTarget.value);
              if (found) setValue(row, target, found[0]);
            }}
          >
            {#each row.options as [v, words] (v)}
              <option value={String(v)}>{words}</option>
            {/each}
            {#if !row.options.some(([v]) => v === value)}
              <option value={String(value)}>{value}</option>
            {/if}
          </select>
        {/if}
      </label>
      {#if said}
        <!-- Out of the label: a button within it would be what the label clicks. -->
        <p class="from" data-from>
          {said.words}{#if said.again}{' · '}<button
              type="button"
              class="again"
              onclick={said.again.take}>{said.again.label}</button
            >{/if}
        </p>
      {/if}
    {/if}
  {/if}
{/each}
