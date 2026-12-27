<script lang="ts">
  /**
   * A colour: one of the document's by its name, a plain one, any other by its
   * number or from the chooser of the system, or inks; with how much of it
   * shows. Any of these may be the look of a special ink, which is named and
   * has how much of it is laid; and a colour may be printed over what is
   * under it, or cut out of it. Where `shades`, it may be a shading from one
   * colour to another too; and where `image` asks for one, an image.
   */
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import Palette from '@lucide/svelte/icons/palette';
  import Plus from '@lucide/svelte/icons/plus';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import { nameTold } from '$lib/fonts/design-names';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Opened from '$lib/ui/Opened.svelte';
  import {
    groundImageRead,
    groundImageWritten,
    type GroundImage,
  } from '$lib/project/model/changing/grounds';
  import { PLAIN_COLOURS } from '$lib/util/colours';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import {
    colourKept,
    colourMeant,
    colourRead,
    colourSaid,
    colourWritten,
    inkNamed,
    shadingRead,
    shadingWritten,
    type Colour,
    type Colours,
    type Inks,
    type Look,
    type Printed,
    type Shading,
    type Stop,
  } from './colours';
  import { numberRead, numberTold } from './numbers';
  import ShareField from './ShareField.svelte';
  import Stepped from './Stepped.svelte';
  import Swatch from './Swatch.svelte';
  import Written from './Written.svelte';

  interface Props {
    label: string;
    /** What the colour is: `#1a2b3c`, `cmyk(…)`, `linear(…)`; nothing where there is none. */
    value: string | null;
    /** As it was said, where that is by a name: `@accent`. */
    named?: string | null;
    onchange: (value: string | null) => void;
    /** The document's colours by their names, `text` among them. */
    colours: Colours;
    /** It may be a shading. */
    shades?: boolean;
    /** It may be an image, which this asks for; nothing comes of it where none is chosen. */
    image?: () => Promise<Pick<GroundImage, 'file' | 'extension' | 'name'> | null>;
    /** The word for no colour; without it there is always one. */
    none?: string;
    /** It is not the same of all that it is of: nothing is told. */
    mixed?: boolean;
  }

  let {
    label,
    value,
    named,
    onchange,
    colours,
    shades = false,
    image,
    none,
    mixed = false,
  }: Props = $props();

  /** As it is said, and as it was just said to be until that comes back. */
  let now = $derived((named ?? value) || null);
  const shading = $derived(now === null ? null : shadingRead(now));
  const shown = $derived(now === null ? null : groundImageRead(now));

  let chosen = $state(0);
  const at = $derived(shading ? Math.min(chosen, shading.stops.length - 1) : 0);
  /** The one colour that is chosen here: that of the shading that is picked out, or the whole. */
  const one = $derived(shading ? shading.stops[at].colour : now);
  const read = $derived(one === null ? null : colourRead(one));
  const meant = $derived(one === null ? null : colourMeant(one, colours));
  /** What is chosen as a colour of the screen or of inks: the look, where it is a special ink. */
  const look = $derived<Look | null>(
    meant?.of === 'special' ? meant.look : meant?.of === 'name' ? null : meant,
  );
  const lookSaid = $derived<Look | null>(
    read?.of === 'special' ? read.look : read?.of === 'name' ? null : read,
  );

  function say(next: string | null) {
    if (next === now) return;
    now = next;
    onchange(next);
  }
  const shade = (changed: Partial<Shading>) =>
    shading && say(shadingWritten({ ...shading, ...changed }));
  const stop = (changed: Partial<Stop>) =>
    shade({ stops: shading!.stops.map((of, i) => (i === at ? { ...of, ...changed } : of)) });
  const choose = (colour: string) => (shading ? stop({ colour }) : say(colour));
  /** Another colour, which stays a special ink where this is one, and is printed as this is. */
  const chooseKept = (next: Look) => choose(colourWritten(colourKept(read, next)));

  /** The plain ones, with white, which a ground may well be. */
  const PLAIN = [['white', '#ffffff'], ...PLAIN_COLOURS] as const;
  const plainTold = (name: string) =>
    name === 'white' ? t('dials-white') : t(`ui-colour-${name}`);

  const inksTold = (inks: Inks) =>
    inks.map((ink, i) => `${'CMYK'[i]} ${numberTold(ink, 0)}`).join(' ');
  /** A colour in words. */
  function toldOf(said: string | null): string {
    if (said === null) return mixed ? '' : (none ?? '–');
    const image = groundImageRead(said);
    if (image) return image.name || t('dials-image-unnamed');
    const round = shadingRead(said);
    if (round) return t(round.of === 'linear' ? 'dials-shade-linear' : 'dials-shade-round');
    const colour = colourRead(said);
    if (!colour) return said;
    const printed = colour.printed ? `, ${t(`dials-printed-${colour.printed}`)}` : '';
    return `${colourTold(colour)}${printed}`;
  }
  function colourTold(colour: Colour): string {
    if (colour.of === 'name') return nameTold(colour.name);
    if (colour.of === 'special')
      return colour.tint < 1 ? `${colour.name} ${shareOf(colour.tint)}` : colour.name;
    if (colour.of === 'inks') return inksTold(colour.inks);
    const plain = PLAIN.find(([, hex]) => hex === colour.hex);
    const told = plain ? plainTold(plain[0]) : colour.hex;
    return colour.shows < 1 ? `${told} ${shareOf(colour.shows)}` : told;
  }
  const shareOf = (share: number) => t('dials-percent', { percent: numberTold(share * 100, 0) });

  // ---- a shading ----

  type Kind = 'one' | 'linear' | 'round' | 'image';
  function kind(next: Kind) {
    if (next === 'image') void chooseImage();
    else if (next === 'one') say(shading?.stops[0].colour ?? null);
    else if (shading) shade({ of: next });
    else {
      // How it is printed is of no account in a shading.
      const from = read ? colourWritten({ ...read, printed: undefined }) : '#666666';
      const isWhite = meant?.of === 'screen' && meant.hex === '#ffffff';
      const to = isWhite ? '#000000' : '#ffffff';
      chosen = 0;
      say(
        shadingWritten({
          of: next,
          angle: 0,
          stops: [
            { colour: from, place: null },
            { colour: to, place: null },
          ],
        }),
      );
    }
  }
  // ---- an image ----

  /** Rises where an image was asked for and none was chosen: what is said to be chosen is then what it was. */
  let left = $state(0);
  async function chooseImage() {
    const chosen = await image?.();
    if (chosen) say(groundImageWritten({ fit: 'fill', opacity: 1, ...shown, ...chosen }));
    else left++;
  }
  const ofImage = (changed: Partial<GroundImage>) =>
    shown && say(groundImageWritten({ ...shown, ...changed }));

  function addStop() {
    const { stops } = shading!;
    const after = at === stops.length - 1 ? at - 1 : at;
    const next = [...stops];
    next.splice(after + 1, 0, { colour: stops[at].colour, place: null });
    shade({ stops: next });
    chosen = after + 1;
  }
  function removeStop() {
    shade({ stops: shading!.stops.filter((_, i) => i !== at) });
    chosen = Math.max(0, at - 1);
  }
  const TURN = 15;
  const turn = (angle: number) => shade({ angle: ((angle % 360) + 360) % 360 });
  function turnSaid(written: string): boolean {
    const angle = numberRead(written);
    if (angle !== null) turn(angle);
    return angle !== null;
  }

  // ---- one colour ----

  function numberSaid(written: string): boolean {
    const said = colourSaid(written);
    const colour = said === null || shadingRead(said) ? null : colourRead(said);
    if (!colour) return false;
    if (colour.of === 'screen' || colour.of === 'inks') chooseKept(colour);
    else choose(said!);
    return true;
  }
  function inkSaid(i: number, written: string): boolean {
    const ink = written.trim() === '' ? 0 : numberRead(written);
    if (ink === null || ink < 0 || ink > 100) return false;
    const inks = look?.of === 'inks' ? [...look.inks] : [0, 0, 0, 0];
    inks[i] = ink;
    chooseKept({ of: 'inks', inks: inks as unknown as Inks });
    return true;
  }
  /** Another colour of the screen, of which as much shows as of the one there was. */
  const pick = (hex: string) =>
    chooseKept({ of: 'screen', hex, shows: lookSaid?.of === 'screen' ? lookSaid.shows : 1 });
  let picker = $state<HTMLInputElement>();

  // ---- a special ink, and how it is printed ----

  /** A special ink of the name that is written, looking as the colour there was; none where nothing is written. */
  function specialSaid(written: string): boolean {
    const name = written.trim();
    const printed = read?.printed;
    if (name === '') {
      if (read?.of === 'special') choose(colourWritten({ ...read.look, printed }));
      return true;
    }
    if (!inkNamed(name)) return false;
    const was = read?.of === 'special' ? read : null;
    const seen = look ?? { of: 'screen', hex: '#000000', shows: 1 };
    choose(colourWritten({ of: 'special', name, look: seen, tint: was?.tint ?? 1, printed }));
    return true;
  }
  function printedSaid(next: Printed | 'usual') {
    if (read) say(colourWritten({ ...read, printed: next === 'usual' ? undefined : next }));
  }
</script>

{#snippet face()}
  <Swatch said={now} {colours} />
  <span class="words">{toldOf(now)}</span>
{/snippet}

<Opened {label} {face} width={image ? 304 : 272}>
  <div class="colour">
    {#if shades}
      {#key left}
        <Segmented
          value={(shown ? 'image' : (shading?.of ?? 'one')) as Kind}
          options={[
            { value: 'one', label: t('dials-shade-none') },
            { value: 'linear', label: t('dials-shade-linear') },
            { value: 'round', label: t('dials-shade-round') },
            ...(image ? [{ value: 'image' as const, label: t('dials-image') }] : []),
          ]}
          {label}
          size="sm"
          onchange={kind}
        />
      {/key}
    {/if}
    {#if shading}
      <div class="stops" role="radiogroup" aria-label={t('dials-shade-colours')}>
        {#each shading.stops as of, i (i)}
          <button
            type="button"
            role="radio"
            aria-checked={i === at}
            aria-label={toldOf(of.colour)}
            class:on={i === at}
            onclick={() => (chosen = i)}
          >
            <Swatch said={of.colour} {colours} size={20} />
          </button>
        {/each}
        <IconButton label={t('dials-shade-add')} size="sm" onclick={addStop}>
          <Plus size={14} />
        </IconButton>
        {#if shading.stops.length > 2}
          <IconButton label={t('dials-shade-remove')} size="sm" onclick={removeStop}>
            <Trash2 size={14} />
          </IconButton>
        {/if}
      </div>
      {#if shading.of === 'linear'}
        <div class="row">
          <span>{t('dials-shade-angle')}</span>
          <span class="angle" style:transform="rotate({shading.angle}deg)" aria-hidden="true">
            <ArrowRight size={14} />
          </span>
          <Stepped
            label={t('dials-shade-angle')}
            told={t('dials-degrees', { degrees: numberTold(shading.angle) })}
            now={shading.angle}
            onsay={turnSaid}
            onstep={(way) => turn(shading!.angle + way * TURN)}
          />
        </div>
      {/if}
      <div class="row">
        <span>{t('dials-shade-place')}</span>
        <ShareField
          label={t('dials-shade-place')}
          value={shading.stops[at].place === null ? null : shading.stops[at].place! / 100}
          most={1}
          none={t('dials-shade-place-none')}
          from={at / (shading.stops.length - 1)}
          onchange={(place) => stop({ place: place === null ? null : place * 100 })}
        />
      </div>
    {/if}
    {#if shown}
      <div class="image">
        <Swatch said={now} {colours} size={36} />
        <span class="words" title={toldOf(now)}>{toldOf(now)}</span>
        {#if image}
          <Button size="sm" onclick={() => void chooseImage()}>{t('common-choose')}</Button>
        {/if}
      </div>
      <div class="row">
        <span>{t('dials-image-fit')}</span>
        <Segmented
          value={shown.fit}
          options={[
            { value: 'fill', label: t('dials-image-fill') },
            { value: 'whole', label: t('dials-image-whole') },
          ]}
          label={t('dials-image-fit')}
          size="sm"
          onchange={(fit) => ofImage({ fit })}
        />
      </div>
      <div class="row">
        <span>{t('dials-shows')}</span>
        <ShareField
          label={t('dials-shows')}
          value={shown.opacity}
          most={1}
          step={0.1}
          onchange={(share) => ofImage({ opacity: share ?? 1 })}
        />
      </div>
    {:else}
      <div class="names" hidden={!Object.keys(colours).length && (none === undefined || !!shading)}>
        {#if none !== undefined && !shading}
          <button type="button" aria-pressed={now === null} onclick={() => say(null)}>
            <Swatch said={null} {colours} />
            <span class="words">{none}</span>
          </button>
        {/if}
        {#each Object.keys(colours) as name (name)}
          <button
            type="button"
            aria-pressed={read?.of === 'name' && read.name === name}
            data-colour="@{name}"
            onclick={() => choose(colourWritten(colourKept(read, { of: 'name', name })))}
          >
            <Swatch said="@{name}" {colours} />
            <span class="words">{nameTold(name)}</span>
          </button>
        {/each}
      </div>
      <div class="plain">
        {#each PLAIN as [name, hex] (hex)}
          <button
            type="button"
            aria-label={plainTold(name)}
            aria-pressed={lookSaid?.of === 'screen' && lookSaid.hex === hex}
            data-colour={hex}
            use:tooltip={plainTold(name)}
            onclick={() => pick(hex)}
          >
            <Swatch said={hex} {colours} size={20} />
          </button>
        {/each}
      </div>
      <div class="row">
        <span>{t('dials-colour-number')}</span>
        <span class="number">
          <Written
            label={t('dials-colour-number')}
            told={lookSaid?.of === 'screen' ? colourWritten(lookSaid) : ''}
            placeholder={look?.of === 'screen' ? colourWritten(look) : '#'}
            align="start"
            wide
            onsay={numberSaid}
          />
        </span>
        <span class="system">
          <IconButton label={t('dials-colour-other')} size="sm" onclick={() => picker?.click()}>
            <Palette size={14} />
          </IconButton>
          <input
            bind:this={picker}
            type="color"
            tabindex="-1"
            aria-hidden="true"
            value={look?.of === 'screen' ? look.hex : '#000000'}
            onchange={(event) => pick(event.currentTarget.value.toLowerCase())}
          />
        </span>
      </div>
      <div class="inks" role="group" aria-label={t('dials-inks')}>
        {#each ['cyan', 'magenta', 'yellow', 'black'] as ink, i (ink)}
          <label>
            <span aria-hidden="true">{'CMYK'[i]}</span>
            <Written
              label={t(`dials-ink-${ink}`)}
              told={look?.of === 'inks' ? numberTold(look.inks[i]) : ''}
              align="middle"
              wide
              onsay={(written) => inkSaid(i, written)}
            />
          </label>
        {/each}
      </div>
      {#if look?.of === 'screen' && meant?.of !== 'special'}
        {@const { hex, shows } = look}
        <div class="row">
          <span>{t('dials-shows')}</span>
          <ShareField
            label={t('dials-shows')}
            value={Math.round(shows * 100) / 100}
            most={1}
            step={0.1}
            onchange={(share) => chooseKept({ of: 'screen', hex, shows: share ?? 1 })}
          />
        </div>
      {/if}
      <div class="row">
        <span>{t('dials-special')}</span>
        <span class="number">
          <Written
            label={t('dials-special')}
            told={read?.of === 'special' ? read.name : ''}
            placeholder={t('dials-special-none')}
            align="start"
            wide
            onsay={specialSaid}
          />
        </span>
      </div>
      {#if read?.of === 'special'}
        {@const special = read}
        <div class="row">
          <span>{t('dials-special-amount')}</span>
          <ShareField
            label={t('dials-special-amount')}
            value={Math.round(special.tint * 100) / 100}
            most={1}
            step={0.1}
            onchange={(tint) => choose(colourWritten({ ...special, tint: tint ?? 1 }))}
          />
        </div>
      {/if}
      {#if read && !shading}
        <div class="printed">
          <span use:tooltip={t('dials-printed-about')}>{t('dials-printed')}</span>
          <Segmented
            value={read.printed ?? 'usual'}
            options={[
              { value: 'usual', label: t('dials-printed-usual') },
              { value: 'over', label: t('dials-printed-over') },
              { value: 'out', label: t('dials-printed-out') },
            ]}
            label={t('dials-printed')}
            size="sm"
            onchange={printedSaid}
          />
        </div>
      {/if}
    {/if}
  </div>
</Opened>

<style>
  .colour {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    font-size: var(--text-sm);
  }
  .words {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .stops {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
  }
  /* All in one row. */
  .plain {
    display: grid;
    grid-template-columns: repeat(9, 26px);
    justify-content: space-between;
    margin: 0 -3px;
  }
  .names:not([hidden]) {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2px 4px;
    margin: 0 -6px;
  }
  .stops > button,
  .plain > button,
  .names > button {
    display: inline-flex;
    align-items: center;
    margin: 0;
    padding: 3px;
    border: none;
    border-radius: 6px;
    background: none;
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .names > button {
    gap: 7px;
    min-width: 0;
    height: 24px;
    padding: 0 6px;
    text-align: start;
  }
  @media (hover: hover) {
    .stops > button:hover,
    .plain > button:hover,
    .names > button:hover {
      background: var(--paper-hover);
    }
  }
  .stops > .on,
  button[aria-pressed='true'] {
    background: var(--accent-soft);
    box-shadow: inset 0 0 0 1px var(--accent);
  }
  .names > button[aria-pressed='true'] {
    color: var(--accent-strong);
    font-weight: 500;
  }
  button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 0;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 24px;
  }
  .row > span:first-child {
    flex: 1;
    min-width: 0;
    color: var(--ink-2);
  }
  .image {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .image .words {
    flex: 1;
  }
  .angle {
    display: inline-flex;
    color: var(--ink-3);
  }
  .number {
    width: 96px;
  }
  .printed {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .printed > span {
    color: var(--ink-2);
  }
  .inks {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  .inks label {
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .system {
    position: relative;
    display: inline-flex;
  }
  /* The system's own chooser, which the button opens, is not seen itself. */
  .system input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }
</style>
