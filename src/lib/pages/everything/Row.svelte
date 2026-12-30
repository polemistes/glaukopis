<script lang="ts">
  /**
   * One setting of what is taken, as a row: what it is called, what it is now,
   * and what it is said by, a field for each kind (`../fields/`). Where something
   * is said of it at the place that is shown, it can be let go of, and a length
   * be fixed as it is. Where it cannot be said at that place the row tells where
   * it holds.
   */
  import AlignCenter from '@lucide/svelte/icons/align-center';
  import AlignJustify from '@lucide/svelte/icons/align-justify';
  import AlignLeft from '@lucide/svelte/icons/align-left';
  import AlignRight from '@lucide/svelte/icons/align-right';
  import Minus from '@lucide/svelte/icons/minus';
  import Pin from '@lucide/svelte/icons/pin';
  import Pipette from '@lucide/svelte/icons/pipette';
  import Plus from '@lucide/svelte/icons/plus';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import UnfoldHorizontal from '@lucide/svelte/icons/unfold-horizontal';
  import { untrack } from 'svelte';
  import { canUpdateCaptions, updateCaptions, type CaptionSaid } from '$lib/document/captions';
  import { namesIn } from '$lib/document/words';
  import { QUOTATION_MARK, quotesOf } from '$lib/editor/base/kinds';
  import { goesForMore } from '../fields/again';
  import type { InRow } from '../fields/in-row';
  import type { Shape } from '../fields/shapes';
  import { borderSides, tableLines, type Edge } from '../fields/sides';
  import { ABOUT, signTold } from '../fields/signs';
  import type { Tab } from '../fields/tabs';
  import ColourField from '../fields/ColourField.svelte';
  import ColoursList from '../fields/ColoursList.svelte';
  import CountField from '../fields/CountField.svelte';
  import DashField from '../fields/DashField.svelte';
  import DesignsField from '../fields/DesignsField.svelte';
  import EdgeField from '../fields/EdgeField.svelte';
  import FieldsText from '../fields/FieldsText.svelte';
  import FontsList from '../fields/FontsList.svelte';
  import FormsField from '../fields/FormsField.svelte';
  import PanelsField from '../fields/PanelsField.svelte';
  import type { Panel } from '../fields/panels';
  import LengthStep from '../fields/LengthStep.svelte';
  import ShapeField from '../fields/ShapeField.svelte';
  import ShareField from '../fields/ShareField.svelte';
  import SidesField from '../fields/SidesField.svelte';
  import SignField from '../fields/SignField.svelte';
  import TabsField from '../fields/TabsField.svelte';
  import WeightField from '../fields/WeightField.svelte';
  import WidthsField from '../fields/WidthsField.svelte';
  import { fontHas } from '../fields/font-has.svelte';
  import type { FontSaid } from '$lib/api/pages';
  import { filesOf } from '$lib/fonts/fonts.svelte';
  import { familyOf, isByName, withFamily } from '$lib/fonts/said';
  import { newStyle } from '../boxes/contained';
  import AroundField from '../moving/AroundField.svelte';
  import BeginsField from '../fields/BeginsField.svelte';
  import TextStyleField from '../boxes/TextStyleField.svelte';
  import Written from '../fields/Written.svelte';
  import { t } from '$lib/i18n';
  import AddFontForScript from '$lib/ui/AddFontForScript.svelte';
  import FontField from '$lib/ui/FontField.svelte';
  import FontsForScripts from '$lib/ui/FontsForScripts.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import Select from '$lib/ui/Select.svelte';
  import { keyOf, lookOf, type Dial } from '../adjusting';
  import type { Adjusting } from '../adjusting.svelte';
  import { spacesTold } from '../told';
  import { pictureChosen } from '../adding/chosen';
  import { same, stepOf } from '../ways';
  import { designsOf, divisionsOf, laidNumbers, shareTold } from './groups';
  import { captionedBy, fieldsOf, shareRead, UNDER } from './rows';
  import { namesOf, SETTINGS } from './settings';

  interface Props {
    adjusting: Adjusting;
    dial: Dial;
    /** It is the only one of its group, whose name it has. */
    alone?: boolean;
  }

  let { adjusting, dial, alone = false }: Props = $props();

  const stands = $derived(adjusting.stands(dial));
  goesForMore(() => stands.forAll);
  /** Where it holds, where that is another place than the one that is shown. */
  const elsewhere = $derived(
    !dial.ofAll && stands.place && adjusting.place && keyOf(stands.place) !== keyOf(adjusting.place)
      ? dial.whole
        ? t('pages-whole-document')
        : stands.place.name
      : null,
  );
  const look = $derived(adjusting.shownOf ? lookOf(adjusting.shownOf) : undefined);
  const family = $derived(look ? familyOf(look.font) : '');
  /** Letters are as wide as their font has them, and most fonts have one width alone. */
  $effect(() => {
    if (dial.id !== 'width' || !look) return;
    const [of, files] = [family, filesOf(family, adjusting.carried)];
    untrack(() => fontHas.ask(of, files));
  });
  const isOnlyWidth = $derived(
    dial.id === 'width' && !!look && fontHas.of(family)?.widths.length === 1,
  );
  /** It does nothing where what is taken stands: it is grey, and where the core tells so it can be said all the same. */
  const idle = $derived.by(() => {
    const told = adjusting.shownOf?.told;
    if (dial.off || isOnlyWidth) return true;
    const names = SETTINGS[dial.id] ? namesOf(SETTINGS[dial.id]) : [];
    return !!told && 'idle' in told && names.some((name) => told.idle?.includes(name));
  });
  const whole = $derived(adjusting.shownOf?.whole?.look);
  const colours = $derived((whole?.colours as Record<string, string>) ?? {});
  const fonts = $derived((whole?.fonts as Record<string, FontSaid>) ?? {});
  /** The font that is said, where it is one. */
  const font = $derived(dial.of === 'font' ? ((dial.value as FontSaid | null) ?? '') : '');
  /** Whether those for scripts are said with it here, and not with one of the document's that it has by its name. */
  const hasScripts = $derived(!!familyOf(font) && !dial.named && !isByName(font));
  /** The lines of a table are told of in words, and need the room of those. */
  const under = $derived(UNDER.has(dial.of) || dial.id === 'lines');
  const fix = (value: unknown) => adjusting.fix(value, dial);
  const label = $derived(dial.name);

  /** What is behind a page or a box may be an image; what is behind a paragraph or a cell may not. */
  const hasImage = $derived(
    dial.id === 'ground' &&
      !!adjusting.shownOf &&
      ['page', 'box'].includes(stepOf(adjusting.shownOf.way)),
  );
  async function groundImage() {
    const taken = adjusting.shownOf?.way;
    const picture = await pictureChosen();
    // Another thing may be taken since it was asked for.
    const now = adjusting.shownOf?.way;
    if (!picture || !taken || !now || !same(now, taken)) return null;
    return { file: picture.hash, extension: picture.extension, name: picture.name };
  }

  const ALIGNS = {
    start: AlignLeft,
    middle: AlignCenter,
    end: AlignRight,
    justified: AlignJustify,
    outer: UnfoldHorizontal,
  } as const;
  const aligned = $derived(
    ['align', 'lastLine', 'stands'].includes(dial.id)
      ? (dial.choices ?? []).map(({ value, label }) => ({
          value,
          label,
          icon: ALIGNS[value as keyof typeof ALIGNS],
          iconOnly: true,
        }))
      : null,
  );
  /** What stands in a list where several boxes are not alike: nothing. */
  const MIXED = '\u0000mixed';
  /** What is chosen from, with a word for nothing where it may be that. */
  const options = $derived([
    ...(dial.mixed ? [{ value: MIXED, label: '' }] : []),
    ...(dial.none === undefined ? [] : [{ value: '', label: dial.none }]),
    ...(dial.choices ?? []),
  ]);
  /** The words that a sign has after `@`, as the document has them. */
  const words = $derived.by(() => {
    const told = adjusting.shownOf?.told;
    const division = told && 'division' in told ? told.division : undefined;
    const all = adjusting.shownOf ? divisionsOf(adjusting.about, adjusting.shownOf.whole) : [];
    const one = all.find(({ label }) => label === division);
    const { project, at } = adjusting.about;
    return {
      ...namesIn(String(dial.value ?? ''), project.documentOf(at).settings.language),
      ...(one ? { [one.value]: one.label } : {}),
    };
  });
  /** The quotation mark of the language of the text, before words or after them. */
  const mark = $derived.by(() => {
    const { project, at } = adjusting.about;
    const marks = quotesOf(project.documentOf(at).settings.language);
    return marks[dial.id === 'signAfter' ? 1 : 0];
  });
  /** The forms that a number is chosen from, each once as it is read. */
  const offered = $derived.by(() => {
    const read = (dial.options ?? []).map((sign) => signTold(sign, words));
    return dial.options?.filter((_, i) => read.indexOf(read[i]) === i);
  });
  /** The captions that are there already can be had to begin as is said. */
  const update = $derived.by(() => {
    if (dial.of !== 'begins') return undefined;
    const { project, at } = adjusting.about;
    const of = captionedBy(dial.id);
    return {
      can: canUpdateCaptions(project, at, of),
      run: () => adjusting.change(() => updateCaptions(project, at, of)),
    };
  });
  /** The heads of the three lengths that a space may be. */
  const limits = $derived(
    dial.id === 'wordSpacing' ? ['least', 'best', 'most'] : ['least', 'most'],
  );
  function limit(i: number, written: string): boolean {
    const share = shareRead(written);
    const { least = -Infinity, most = Infinity } = dial;
    if (share === null || share < least || share > most) return false;
    return fix((dial.value as number[]).map((value, n) => (n === i ? share : value)));
  }
</script>

{#snippet pin(quiet = false)}
  <IconButton
    label={t(stands.fixed ? 'pages-fixed' : 'pages-fix')}
    size="sm"
    tabindex={quiet ? -1 : undefined}
    active={stands.fixed}
    data-pin
    onclick={() => adjusting.pin(dial)}><Pin size={12} /></IconButton
  >
{/snippet}

<!-- By the name, and not at the field: what is pressed there again and again does not move. -->
{#snippet done()}
  {#if stands.said}
    <span class="done">
      {#if stands.canFix}{@render pin()}{/if}
      <IconButton
        label={t('pages-let-go')}
        size="sm"
        data-let-go
        onclick={() => adjusting.letGo(dial)}><RotateCcw size={12} /></IconButton
      >
    </span>
  {:else if stands.canFix}
    <!-- It can be fixed as it is: there for a line, whose words are then kept on it, and of a length while the pointer is
         on its row or the keys in it, over what stands there, so that nothing moves. -->
    {@const quiet = dial.of !== 'spaces'}
    <span class="done" class:quiet>{@render pin(quiet)}</span>
  {/if}
{/snippet}

<div
  class="row"
  class:under
  class:said={stands.said}
  class:idle
  data-setting={dial.id}
  data-said={stands.said || undefined}
  data-idle={idle || undefined}
  title={idle ? t('adjust-idle') : undefined}
>
  {#if !alone || elsewhere || stands.said || stands.canFix}
    <span class="name">
      {#if !alone}{label}{/if}
      {@render done()}
      {#if elsewhere}<small>{elsewhere}</small>{/if}
    </span>
  {/if}
  <span class="field">
    {#if dial.of === 'length'}
      <LengthStep
        {label}
        value={dial.value as number | null}
        unit={dial.unit}
        least={dial.least ?? -Infinity}
        most={dial.most}
        none={dial.none}
        part={dial.part}
        mixed={dial.mixed}
        onpart={dial.id === 'size' || dial.id === 'lineSpacing'
          ? (share) => adjusting.part(share, dial)
          : undefined}
        onask={(way) => adjusting.ask(way, dial)}
        onfix={fix}
      />
    {:else if dial.of === 'share'}
      <ShareField
        {label}
        value={dial.value as number | null}
        least={dial.least ?? -Infinity}
        most={dial.most}
        step={dial.step}
        none={dial.none}
        from={dial.from}
        mixed={dial.mixed}
        each={stands.each}
        onask={(way) => adjusting.ask(way, dial)}
        onchange={fix}
      />
    {:else if dial.of === 'count' || dial.of === 'degrees'}
      <CountField
        {label}
        value={dial.value as number | null}
        least={dial.least ?? -Infinity}
        most={dial.most}
        step={dial.step}
        zero={dial.zero}
        none={dial.none}
        told={dial.of === 'degrees'
          ? (n) => t('adjust-degrees', { degrees: n })
          : dial.id === 'spinePaper'
            ? (n) => t('adjust-grams', { grams: n })
            : undefined}
        mixed={dial.mixed}
        each={stands.each}
        onask={(way) => adjusting.ask(way, dial)}
        onchange={fix}
      />
    {:else if dial.of === 'spaces'}
      <span class="told">{t(spacesTold(dial.value as number))}</span>
      <span class="steps">
        <button
          type="button"
          aria-label={dial.less}
          disabled={!stands.canLess}
          data-less
          onclick={() => adjusting.ask(-1, dial)}><Minus size={12} /></button
        >
        <button
          type="button"
          aria-label={dial.more}
          data-more
          onclick={() => adjusting.ask(1, dial)}><Plus size={12} /></button
        >
      </span>
    {:else if dial.of === 'switch'}
      <input
        type="checkbox"
        aria-label={label}
        checked={dial.value === true}
        indeterminate={dial.mixed}
        disabled={dial.off}
        onchange={(event) => fix(event.currentTarget.checked)}
      />
    {:else if aligned}
      <Segmented
        {label}
        value={String(dial.value)}
        options={aligned}
        size="sm"
        onchange={(value) => fix(value)}
      />
    {:else if dial.id === 'around' && adjusting.shownOf && stepOf(adjusting.shownOf.way) === 'box'}
      <AroundField {adjusting} {label} />
    {:else if dial.id === 'same'}
      <Segmented
        {label}
        value={String(dial.value)}
        options={(dial.choices ?? []).map((one) => ({
          ...one,
          disabled: one.value === 'same' && !adjusting.canBeSame,
        }))}
        size="sm"
        onchange={(value) => fix(value)}
      />
    {:else if dial.of === 'choice' || dial.of === 'language'}
      <Select
        ariaLabel={label}
        size="sm"
        value={dial.mixed ? MIXED : dial.value === null ? '' : String(dial.value)}
        {options}
        disabled={dial.off}
        again={stands.forAll}
        onchange={(value) =>
          value !== MIXED && fix(value === '' && dial.none !== undefined ? null : value)}
      />
    {:else if dial.of === 'colour'}
      <ColourField
        {label}
        {colours}
        value={dial.value as string | null}
        named={dial.named}
        shades={/ground$/i.test(dial.id)}
        image={hasImage ? groundImage : undefined}
        none={dial.none}
        mixed={dial.mixed}
        onchange={fix}
      />
      {#if dial.id === 'transparent'}
        <IconButton
          label={t('adjust-pick')}
          size="sm"
          active={adjusting.picking}
          disabled={dial.off}
          data-pick
          onclick={() => adjusting.pick(!adjusting.picking)}><Pipette size={13} /></IconButton
        >
      {/if}
    {:else if dial.of === 'font'}
      <FontField
        {label}
        {fonts}
        carried={adjusting.carried}
        instead={adjusting.instead}
        value={familyOf(font) || null}
        named={dial.named}
        none={dial.none}
        onchange={(value) => fix(value ? withFamily(hasScripts ? font : '', value) : '')}
      />
      {#if hasScripts}
        <AddFontForScript {font} scripts={() => adjusting.scripts()} onchange={fix} />
      {/if}
    {:else if dial.of === 'weight'}
      <WeightField
        {label}
        value={dial.value as number}
        {family}
        carried={adjusting.carried}
        onchange={fix}
      />
    {:else if dial.of === 'forms'}
      <FormsField
        {label}
        value={dial.value as string[]}
        {family}
        carried={adjusting.carried}
        onchange={fix}
      />
    {:else if dial.of === 'number'}
      <SignField
        {label}
        value={String(dial.value ?? '')}
        {words}
        {offered}
        none={t('pages-number-none')}
        onchange={fix}
      />
    {:else if dial.of === 'about'}
      <SignField
        {label}
        value={String(dial.value ?? '')}
        words={{ [QUOTATION_MARK.slice(1)]: mark }}
        offered={ABOUT[dial.id]}
        none={t('adjust-none')}
        exact
        onchange={fix}
      />
    {:else if dial.of === 'limits'}
      <span class="limits">
        {#each limits as head, i (head)}
          <span>
            <small>{t(`adjust-${head}`)}</small>
            <Written
              label="{label}: {t(`adjust-${head}`)}"
              told={shareTold((dial.value as number[])[i])}
              onsay={(written) => limit(i, written)}
              align="middle"
            />
          </span>
        {/each}
      </span>
    {:else if dial.id === 'textStyle'}
      <TextStyleField
        {label}
        value={(dial.value as string | null) || null}
        mixed={dial.mixed}
        project={adjusting.about.project}
        at={adjusting.about.at}
        onchange={(name) => fix(name)}
        onnew={(written) =>
          adjusting.change(() => {
            const name = newStyle(adjusting.about.project, adjusting.about.at, written);
            if (name) fix(name);
          })}
      />
    {:else if dial.of === 'words'}
      <!-- What is printed between two others has the spaces about it that are written. -->
      {@const exact = dial.id === 'contentsBetween'}
      <Written
        {label}
        told={String(dial.value ?? '')}
        onsay={(written) => fix(exact ? written : written.trim())}
        {exact}
        wide
      />
    {:else if dial.of === 'fields'}
      <FieldsText
        {label}
        value={String(dial.value ?? '')}
        fields={fieldsOf(dial.id, adjusting.shownOf!, adjusting.about)}
        onchange={fix}
      />
    {:else if dial.of === 'begins'}
      <BeginsField
        {label}
        value={dial.value as CaptionSaid}
        fields={fieldsOf(dial.id, adjusting.shownOf!, adjusting.about)}
        kinds={dial.choices ?? []}
        onchange={fix}
        {update}
      />
    {:else if dial.of === 'sides'}
      <SidesField
        {label}
        value={String(dial.value ?? '')}
        of={dial.id === 'lines' ? tableLines() : borderSides()}
        emptyIsAll={dial.id !== 'lines'}
        mixed={dial.mixed}
        onchange={fix}
      />
    {:else if dial.of === 'dash'}
      <DashField
        {label}
        value={(dial.value as number[] | null) ?? []}
        mixed={dial.mixed}
        onchange={fix}
      />
    {:else if dial.of === 'edge'}
      <EdgeField
        {label}
        {colours}
        value={dial.value as Edge | null}
        step={dial.step}
        least={dial.least ?? 0}
        each={stands.each}
        onask={(way) => adjusting.ask(way, dial)}
        onchange={fix}
      />
    {:else if dial.of === 'tabs'}
      <TabsField {label} value={dial.value as Tab[]} onchange={fix} />
    {:else if dial.of === 'shape'}
      <ShapeField {label} value={dial.value as Shape | null} onchange={fix} />
    {:else if dial.of === 'widths'}
      <WidthsField
        {label}
        value={(dial.value as number[] | null) ?? []}
        mixed={dial.mixed}
        count={adjusting.columns}
        onchange={fix}
      />
    {:else if dial.of === 'panels'}
      <PanelsField
        {label}
        value={dial.value as Panel[]}
        width={adjusting.shownOf?.page?.width ?? 0}
        spine={typeof whole?.['spine/comes'] === 'number' ? whole['spine/comes'] : null}
        onchange={fix}
      />
    {:else if dial.of === 'designs'}
      <DesignsField
        {label}
        value={(dial.value as InRow[] | null) ?? []}
        designs={designsOf(adjusting.shownOf?.whole).map(({ value, label }) => ({
          name: value,
          label,
        }))}
        numbers={laidNumbers(adjusting.about.pages)}
        onchange={fix}
      />
    {:else if dial.of === 'colours'}
      <ColoursList
        {label}
        value={dial.value as Record<string, string>}
        own={adjusting.namedBy('colours').own}
        changed={adjusting.namedBy('colours').changed}
        onsay={(name, value) => adjusting.sayNamed('colours', name, value)}
      />
    {:else if dial.of === 'fonts'}
      <FontsList
        {label}
        value={dial.value as Record<string, FontSaid>}
        carried={adjusting.carried}
        instead={adjusting.instead}
        own={adjusting.namedBy('fonts').own}
        changed={adjusting.namedBy('fonts').changed}
        onsay={(name, value) => adjusting.sayNamed('fonts', name, value)}
        scripts={() => adjusting.scripts()}
      />
    {/if}
  </span>
  {#if hasScripts}
    <FontsForScripts
      {font}
      carried={adjusting.carried}
      instead={adjusting.instead}
      onchange={fix}
    />
  {/if}
</div>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 6px;
    min-height: 34px;
    padding: 3px 0;
    border-bottom: 1px solid var(--line);
    scroll-margin: 48px;
  }
  .name {
    position: relative;
    flex: 1 1 0;
    min-width: 96px;
    overflow-wrap: anywhere;
    line-height: 1.25;
  }
  /* What was said by the writer is told from what the document has. */
  .said .name {
    color: var(--accent-strong);
    font-weight: 600;
  }
  /* What does nothing where it stands is grey. */
  .idle .name,
  .idle.said .name {
    color: var(--ink-3);
  }
  .idle .field {
    opacity: 0.5;
  }
  .name small {
    display: block;
    color: var(--ink-3);
    font-size: var(--text-xs);
    font-weight: 400;
  }
  .field {
    display: inline-flex;
    flex: 0 1 auto;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
    min-width: 0;
    max-width: 190px;
  }
  .under .field {
    display: block;
    flex: 1 0 100%;
    order: 1;
    max-width: none;
    padding-bottom: 4px;
  }
  .done {
    display: inline-flex;
    margin: -3px 0;
    vertical-align: middle;
  }
  .done.quiet {
    position: absolute;
    top: 50%;
    right: 0;
    background: var(--paper);
    opacity: 0;
    transform: translateY(-50%);
  }
  .row:hover .done.quiet,
  .row:focus-within .done.quiet {
    opacity: 1;
  }
  .done :global(.icon-button) {
    width: 20px;
    height: 20px;
  }
  .told {
    font-variant-numeric: tabular-nums;
  }
  .limits {
    display: inline-flex;
    gap: 4px;
  }
  .limits > span {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 54px;
  }
  .limits small {
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .steps {
    display: inline-flex;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
  }
  .steps button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 22px;
    border: 0;
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  .steps button:hover:not(:disabled) {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .steps button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  input[type='checkbox'] {
    width: 16px;
    height: 16px;
    margin: 0;
    accent-color: var(--accent);
  }
</style>
