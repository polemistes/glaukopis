<script lang="ts">
  /** *Format* of a numbering, as rows of its settings: how its numbers look, over how the design of the document has them. */
  import AlignCenter from '@lucide/svelte/icons/align-center';
  import AlignLeft from '@lucide/svelte/icons/align-left';
  import AlignRight from '@lucide/svelte/icons/align-right';
  import ALargeSmall from '@lucide/svelte/icons/a-large-small';
  import Bold from '@lucide/svelte/icons/bold';
  import Italic from '@lucide/svelte/icons/italic';
  import Superscript from '@lucide/svelte/icons/superscript';
  import { fontsScripts } from '$lib/api/documents';
  import type { Numbering } from '$lib/api/numberings';
  import type { FontSaid } from '$lib/api/pages';
  import { carriedFonts } from '$lib/document/fonts';
  import { familyOf, isByName, withFamily } from '$lib/fonts/said';
  import { t } from '$lib/i18n';
  import { positionOf } from '$lib/project/model/numberings';
  import type { Project } from '$lib/project/model/project.svelte';
  import AddFontForScript from '$lib/ui/AddFontForScript.svelte';
  import ColourSelect from '$lib/ui/ColourSelect.svelte';
  import FontField from '$lib/ui/FontField.svelte';
  import FontsForScripts from '$lib/ui/FontsForScripts.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import Select from '$lib/ui/Select.svelte';
  import { mmTold, numberRead, pointsOf } from './lengths';
  import {
    boldSaid,
    lookChanged,
    lookTold,
    raisedSaid,
    sizeIn,
    sizeSaid,
    smallCapsSaid,
    underOf,
    type SizeOf,
  } from './look';
  import SaidField from './SaidField.svelte';
  import type { Change } from './settings';

  interface Props {
    project: Project;
    /** The document. */
    at: string;
    of: Numbering;
    change: (change: Change) => void;
  }

  let { project, at, of, change }: Props = $props();

  const position = $derived(positionOf(of));
  const under = $derived(underOf(project, at, position));
  const told = $derived(lookTold(of, under));
  const say = (said: Record<string, unknown>) => change(lookChanged(of, under, said));
  const sayFont = (font: FontSaid) => say({ font });
  const carried = $derived(carriedFonts(project));
  /** The font that it has of its own, which those for scripts are said with. */
  const own = $derived(told.font !== null && !isByName(told.font) ? told.font : null);
  /** What the scripts are that the document has letters of is not known here. */
  const scripts = async () => ({ used: [], all: await fontsScripts() });

  const styles = $derived([
    { id: 'bold', icon: Bold, on: told.bold, said: boldSaid },
    { id: 'italic', icon: Italic, on: told.italic, said: (on: boolean) => ({ italic: on }) },
    { id: 'small-capitals', icon: ALargeSmall, on: told.smallCaps, said: smallCapsSaid },
    { id: 'raised', icon: Superscript, on: told.raised, said: raisedSaid },
  ]);

  function size(written: string): boolean {
    const read = written.trim() ? numberRead(written) : null;
    if (written.trim() && (read === null || read <= 0)) return false;
    say(sizeSaid(read, told.sizeOf));
    return true;
  }
  function below(written: string): boolean {
    const read = written.trim() ? numberRead(written) : 0;
    if (read === null || read < 0) return false;
    say({ after: pointsOf(read) });
    return true;
  }
</script>

<h4>{t('numberings-format')}</h4>
<!-- What is opened within a label would be pressed with every press on that. -->
<div class="row" data-numbering-setting="font">
  <span class="what">{t('numberings-font')}</span>
  <span class="with-unit">
    <FontField
      label={t('numberings-font')}
      value={told.font && familyOf(told.font)}
      fonts={under.fonts}
      {carried}
      none={t('numberings-as-text')}
      size="md"
      onchange={(family) => say({ font: family ? withFamily(own ?? '', family) : undefined })}
    />
    {#if own}<AddFontForScript font={own} {scripts} onchange={sayFont} />{/if}
  </span>
  {#if own}<FontsForScripts font={own} {carried} onchange={sayFont} />{/if}
</div>
<div class="row" data-numbering-setting="size">
  <span class="what">{t('numberings-size')}</span>
  <span class="with-unit">
    <SaidField
      value={String(told.size)}
      aria-label={t('numberings-size')}
      inputmode="decimal"
      onsay={size}
      short
    />
    <Select
      value={told.sizeOf}
      ariaLabel={t('numberings-size')}
      options={[
        { value: 'text', label: t('numberings-size-of-text') },
        { value: 'points', label: t('numberings-size-points') },
      ]}
      onchange={(next: SizeOf) => say(sizeIn(told, next, under.text))}
    />
  </span>
</div>
<div class="row" data-numbering-setting="colour">
  <span class="what">{t('numberings-colour')}</span>
  <ColourSelect
    value={told.colour ?? ''}
    named={under.colours}
    blank={t('numberings-as-text')}
    ariaLabel={t('numberings-colour')}
    onchange={(colour) => say({ colour: colour || undefined })}
  />
</div>
<div class="row" data-numbering-setting="style">
  <span class="what">{t('numberings-style')}</span>
  <span class="with-unit">
    {#each styles as { id, icon: Icon, on, said } (id)}
      <IconButton
        label={t(`numberings-${id}`)}
        size="sm"
        active={on}
        data-numbering-style={id}
        onclick={() => say(said(!on))}><Icon size={15} /></IconButton
      >
    {/each}
  </span>
</div>
{#if position === 'above'}
  <div class="row" data-numbering-setting="align">
    <span class="what">{t('numberings-align')}</span>
    <span class="with-unit">
      <Segmented
        label={t('numberings-align')}
        value={told.align}
        options={[
          { value: 'start', label: t('numberings-align-start'), icon: AlignLeft, iconOnly: true },
          {
            value: 'middle',
            label: t('numberings-align-middle'),
            icon: AlignCenter,
            iconOnly: true,
          },
          { value: 'end', label: t('numberings-align-end'), icon: AlignRight, iconOnly: true },
        ]}
        size="sm"
        onchange={(align) => say({ align })}
      />
    </span>
  </div>
  <label class="row" data-numbering-setting="after">
    <span class="what">{t('numberings-space-below')}</span>
    <span class="with-unit">
      <SaidField value={mmTold(told.after)} inputmode="decimal" onsay={below} short />
      <em>mm</em>
    </span>
  </label>
{/if}
