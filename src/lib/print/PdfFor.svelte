<!--
  What a PDF of a document is made for, asked where it is exported and
  nowhere before: a screen, a printing press, an archive or a booklet, to be
  printed elsewhere (`BookletAsk.svelte`); for a press,
  which (one that comes with Glaukopis, or one of the writer's own that the
  project carries, or one added here), the marks outside its pages, whether
  black is printed over, how far the pages are printed past their edge as
  their design has it, and what the document lacks for it, each line of
  which takes the writer to its page. And for every kind of PDF, the boxes
  of the pages that do not show all that is in them (`ShortBoxes.svelte`).
-->
<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { open as chooseFile } from '@tauri-apps/plugin-dialog';
  import type { Found } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import { testHook } from '$lib/shell/testing';
  import Button from '$lib/ui/Button.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import Select from '$lib/ui/Select.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { describeError } from '$lib/ui/toast.svelte';
  import BookletAsk from './BookletAsk.svelte';
  import type { PagesForPrint } from './for-print.svelte';
  import {
    PRESSES,
    anyFolded,
    lackWords,
    lacksSaid,
    pastOf,
    type Asked,
    type LackSaid,
  } from './made';
  import { PROFILE_ENDINGS, addProfile } from '$lib/document/profiles';
  import ShortBoxes from './ShortBoxes.svelte';

  interface Props {
    project: Project;
    /** What is asked; changed here. */
    asked: Asked;
    /** The pages made for a press, and what they lack. */
    forPrint: PagesForPrint;
    disabled?: boolean;
    /** Takes the writer to a place on the pages, where they can be shown; nothing where they cannot. */
    ongo?: (found: Found) => void;
  }

  let { project, asked = $bindable(), forPrint, disabled = false, ongo }: Props = $props();

  // The pages are made as soon as a PDF is chosen, so that the boxes that do not show all
  // that is in them are said before it is written; and what the document lacks for a press
  // as soon as a press is chosen.
  // Only what is asked is followed: a making that failed is not tried again of itself.
  $effect(() => {
    const lacks = asked.for === 'print';
    untrack(() => void forPrint.look({ lacks }));
  });

  /** Where a lack for a press is, on its page. */
  const foundOfLack = ({ first }: LackSaid): Found => {
    const [x, y, width, height] = first.at;
    return { page: first.page, x, y, width, height };
  };

  const forOptions = $derived([
    { value: 'screen' as const, label: t('export-pdf-screen') },
    { value: 'print' as const, label: t('export-pdf-press') },
    { value: 'archive' as const, label: t('export-pdf-archive') },
    { value: 'booklet' as const, label: t('export-pdf-booklet') },
  ]);

  /** A press as the field says it: what it is and of which, `included:` or `own:`. */
  const pressValue = $derived(
    'own' in asked.press ? `own:${asked.press.own}` : `included:${asked.press.included}`,
  );

  const pressOptions = $derived([
    ...PRESSES.map((press) => ({
      value: `included:${press.name}`,
      label: `${t(press.words)} (${press.standard})`,
      group: project.profiles.length ? t('export-press-included') : undefined,
    })),
    ...project.profiles.map((profile) => ({
      value: `own:${profile.hash}`,
      label: profile.said || profile.name,
      group: t('export-press-added'),
    })),
  ]);

  function choosePress(value: string) {
    const [kind, name] = [value.slice(0, value.indexOf(':')), value.slice(value.indexOf(':') + 1)];
    asked = { ...asked, press: kind === 'own' ? { own: name } : { included: name } };
  }

  let adding = $state(false);
  let addFailed = $state<string | null>(null);

  /** Adds a profile of the writer's own from a file, and chooses it. */
  async function add(path: string) {
    adding = true;
    addFailed = null;
    try {
      const profile = await addProfile(project, path);
      asked = { ...asked, press: { own: profile.hash } };
    } catch (error) {
      addFailed = describeError(error) ?? t('export-press-add-failed');
    } finally {
      adding = false;
    }
  }

  async function askForProfile() {
    const path = await chooseFile({
      title: t('export-press-add-title'),
      multiple: false,
      filters: [{ name: t('export-press-filter'), extensions: PROFILE_ENDINGS }],
    });
    if (typeof path === 'string') await add(path);
  }

  // The e2e scripts add a profile where the system's dialog cannot be answered.
  onMount(() => {
    testHook('__glaukopisExportProfile', (path: string) => add(path));
    return () => testHook('__glaukopisExportProfile', undefined);
  });

  const pages = $derived(forPrint.pages);
  const folded = $derived(!!pages && anyFolded(pages));
  const past = $derived(pages ? pastOf(pages) : null);
  const lacks = $derived(forPrint.lacks ? lacksSaid(forPrint.lacks) : []);
</script>

<div class="for" data-pdf-for>
  <div class="named">
    <span class="what" aria-hidden="true">{t('export-pdf-for')}</span>
    <div class="row">
      <Segmented
        label={t('export-pdf-for')}
        options={forOptions}
        value={asked.for}
        onchange={(value) => (asked = { ...asked, for: value })}
      />
      {#if asked.for === 'print'}<span class="standard">PDF/X-4</span>
      {:else if asked.for === 'archive'}<span class="standard">PDF/A-2b</span>{/if}
    </div>
  </div>

  {#if asked.for === 'booklet'}
    <BookletAsk
      asked={asked.booklet}
      onchange={(booklet) => (asked = { ...asked, booklet })}
      {forPrint}
      {disabled}
    />
    <p class="past" data-booklet-sides>{t('export-pdf-booklet-sides')}</p>
  {/if}

  {#if asked.for === 'print'}
    <div class="row press" data-press>
      <Select
        label={t('export-press')}
        value={pressValue}
        options={pressOptions}
        disabled={disabled || adding}
        onchange={choosePress}
      />
      <Button variant="ghost" disabled={disabled || adding} onclick={askForProfile}>
        {t('export-press-add')}
      </Button>
    </div>
    {#if addFailed}<p class="failed selectable" role="alert">{addFailed}</p>{/if}

    <label class="option">
      <input
        type="checkbox"
        checked={asked.cut}
        {disabled}
        onchange={(e) => (asked = { ...asked, cut: e.currentTarget.checked })}
      />
      <span>{t('export-marks-cut')}</span>
    </label>
    {#if folded}
      <label class="option">
        <input
          type="checkbox"
          checked={asked.folds}
          {disabled}
          onchange={(e) => (asked = { ...asked, folds: e.currentTarget.checked })}
        />
        <span>{t('export-marks-folds')}</span>
      </label>
    {/if}
    <label class="option">
      <input
        type="checkbox"
        checked={asked.blackOver}
        {disabled}
        onchange={(e) => (asked = { ...asked, blackOver: e.currentTarget.checked })}
      />
      <span>{t('export-black-over')}</span>
    </label>

    {#if pages}
      <p class="past" data-past>
        {past ? t('export-past', { mm: past }) : t('export-past-none')}
      </p>
    {/if}

    {#if forPrint.looking}
      <p class="looking"><Spinner /> {t('export-lacks-looking')}</p>
    {:else if forPrint.failed}
      <p class="failed">{t('export-lacks-failed')}</p>
    {:else if lacks.length}
      <ul class="lacks" data-lacks>
        {#each lacks as lack (lack.key)}
          <li>
            {#if ongo}
              <button type="button" onclick={() => ongo(foundOfLack(lack))}
                >{lackWords(lack)}</button
              >
            {:else}
              {lackWords(lack)}
            {/if}
          </li>
        {/each}
      </ul>
    {/if}
  {:else if forPrint.looking && asked.for !== 'booklet'}
    <p class="looking"><Spinner /> {t('export-lacks-looking')}</p>
  {/if}

  {#if pages}
    <ShortBoxes {project} {pages} called={forPrint.called} short={forPrint.short} {ongo} />
  {/if}
</div>

<style>
  .for {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 14px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  /* The name over the buttons, as over the lists under them. */
  .named {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .what {
    font-size: var(--text-sm);
    font-weight: 500;
    color: var(--ink-2);
  }
  .press {
    align-items: flex-end;
  }
  .press :global(.field) {
    flex: 1;
    min-width: 0;
  }
  .standard {
    color: var(--ink-3);
    font-family: var(--font-mono);
    font-size: 11.5px;
  }
  .option {
    display: flex;
    gap: 9px;
    cursor: pointer;
  }
  .option input {
    margin: 3px 0 0;
    accent-color: var(--accent);
  }
  .past,
  .looking {
    margin: 2px 0 0;
    color: var(--ink-3);
    font-size: var(--text-sm);
  }
  .looking {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .failed {
    margin: 0;
    color: var(--danger);
    font-size: var(--text-sm);
  }
  .lacks {
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-height: 9.5em;
    overflow: auto;
    margin: 2px 0 0;
    padding: 0;
    list-style: none;
    color: var(--warn);
    font-size: var(--text-sm);
    line-height: 1.4;
  }
  .lacks button {
    padding: 1px 0;
    border: none;
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .lacks button:hover {
    text-decoration: underline;
  }
</style>
