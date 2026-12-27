<script lang="ts" generics="T">
  import FontField from '$lib/ui/FontField.svelte';
  import Select from '$lib/ui/Select.svelte';
  import { PLAIN_COLOURS } from '$lib/util/colours';
  import { t } from '$lib/i18n';
  import { fromCm, setValue, shownCm, toCm, valueOf, type Row } from './rows';

  interface Props {
    /** What the rows set. */
    target: T;
    rows: Row<T>[];
  }

  let { target, rows }: Props = $props();

  /** What the chooser of colours says for a value: another colour is chosen by the system's own chooser. */
  const OTHER = 'other';
  /** The fields of the system's chooser of colours, one to a row that has one. */
  const pickers: Record<number, HTMLInputElement> = $state({});
</script>

<!-- The rows of a form of settings: see rows.ts. How they look is in settings.css. -->
{#each rows as row, i (i)}
  {#if !row.when || row.when(target)}
    {#if 'heading' in row}
      <h3>{row.heading}</h3>
    {:else if 'subheading' in row}
      <h4>{row.subheading}</h4>
    {:else if 'note' in row}
      <p class="hint">{row.note}</p>
    {:else}
      {@const value = valueOf(row, target)}
      <!-- What is opened within a label would be pressed with every press on that. -->
      <svelte:element
        this={row.kind === 'font' ? 'div' : 'label'}
        class="row"
        class:check={row.kind === 'toggle'}
      >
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
          <FontField
            label={row.label}
            value={(value as string) || null}
            carried={row.carried}
            none={row.blank}
            size="md"
            onchange={(family) => setValue(row, target, family ?? '')}
          />
        {:else if row.kind === 'colour'}
          {@const colour = (value as string) || ''}
          {@const plain = PLAIN_COLOURS.some(([, c]) => c === colour)}
          <span class="with-unit">
            <span
              class="swatch"
              class:none={!(colour || row.shown)}
              style:background={colour || row.shown || null}
            ></span>
            <Select
              value={colour}
              options={[
                ...(row.blank === undefined ? [] : [{ value: '', label: row.blank }]),
                ...PLAIN_COLOURS.map(([name, c]) => ({ value: c, label: t(`ui-colour-${name}`) })),
                ...(colour && !plain ? [{ value: colour, label: colour }] : []),
                { value: OTHER, label: t('ui-colour-other'), acts: true },
              ]}
              onchange={(chosen) =>
                chosen === OTHER ? pickers[i]?.click() : setValue(row, target, chosen)}
              data-colour
            />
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
          <Select
            value={String(value)}
            options={row.options.map(([v, words]) => ({ value: String(v), label: words }))}
            onchange={(chosen) => {
              const found = row.options.find(([v]) => String(v) === chosen);
              if (found) setValue(row, target, found[0]);
            }}
          />
        {/if}
      </svelte:element>
    {/if}
  {/if}
{/each}
