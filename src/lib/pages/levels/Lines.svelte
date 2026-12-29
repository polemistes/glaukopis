<script lang="ts">
  /**
   * The lines of one level or other part, opened in the panel of levels: each
   * says what it is now and is changed where it stands. What each can be and
   * where it is written is `lines.ts`.
   */
  import { tick } from 'svelte';
  import { asStep } from '$lib/project/model/design-paths';
  import { namesIn } from '$lib/document/words';
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import Select from '$lib/ui/Select.svelte';
  import TextStyleField from '../boxes/TextStyleField.svelte';
  import { designName } from '../names';
  import LengthStep from '../fields/LengthStep.svelte';
  import { signSaid, signTold } from '../fields/signs';
  import Written from '../fields/Written.svelte';
  import { PT_PER } from '../adjusting';
  import type { LevelOf } from '../ways';
  import {
    AFTER,
    BEGINS,
    LEVEL_LINES,
    LEVEL_LOOKS,
    NUMBERED,
    OTHER_LINES,
    OTHER_LOOKS,
    TOGETHER,
    sayLine,
    sayTextStyle,
    type Line,
    type LinesOf,
  } from './lines';

  interface Props {
    project: Project;
    /** The document. */
    at: string;
    lines: LinesOf;
    id: string;
    /** What an id is called, for showing. */
    called: (id: string) => string;
    /** Shows everything about the look of its number, its name or its first paragraph. */
    onlook: (level: LevelOf) => void;
    /** The field of what it is called has the keys, as it is renamed. */
    renaming?: boolean;
    /**
     * Says *Set together*, where the pages are there to give the number a box
     * of its own on them (`Adjusting.sayTogetherOf`); else it is said as any line.
     */
    ontogether?: (id: string, value: string) => void;
  }

  let { project, at, lines, id, called, onlook, renaming = false, ontogether }: Props = $props();

  const level = $derived(lines.isLevel(id));
  const shown = $derived(level ? LEVEL_LINES : OTHER_LINES);
  const language = $derived(project.documentOf(at).settings.language);
  const value = (line: Line) => lines.value(id, line);
  const text = (line: Line) => {
    const now = value(line);
    return typeof now === 'string' ? now : '';
  };
  const say = (line: Line, next: unknown) => sayLine(project, at, id, line, next);
  /** So much more or less room, half a millimetre of it. */
  const ROOM_STEP = PT_PER.mm / 2;

  /** The designs of pages there are to begin on. */
  const designs = $derived.by(() => {
    const pages = lines.read('pages');
    const all = pages && typeof pages === 'object' ? Object.entries(pages) : [];
    // Those that are one page's own are not to choose from.
    const isOwn = (said: unknown) => !!said && typeof said === 'object' && 'own' in said;
    return ['text', ...all.flatMap(([name, of]) => (name === 'text' || isOwn(of) ? [] : [name]))];
  });

  /**
   * What a design of pages is called here: by the name the writer gave it;
   * one that was made for the number and the name to stand each by itself, as
   * the design it was made on with that said; else as the types call theirs.
   */
  function pageCalled(name: string): string {
    const said = (key: string) => lines.read(`pages/${asStep(name)}/${key}`);
    const own = said('name');
    if (typeof own === 'string' && own.trim()) return own.trim();
    const based = said('based');
    if (said('apart') && typeof based === 'string')
      return t('levels-page-apart', { design: pageCalled(based) });
    return designName(name);
  }

  let calledField = $state<HTMLInputElement>();
  $effect(() => {
    if (renaming && calledField) void tick().then(() => calledField?.focus());
  });

  const sign = $derived(text('number'));
  const words = $derived(namesIn(sign, language));

  const choices = (line: Line): { value: string; label: string }[] => {
    switch (line) {
      case 'like':
        return [
          { value: '', label: t('levels-like-none') },
          ...lines.levels.map((one) => ({ value: one, label: called(one) })),
        ];
      case 'begins': {
        // In a new column where that was said at a heading of it.
        const all = text('begins') === 'column' ? (['column', ...BEGINS] as const) : BEGINS;
        return all.map((one) => ({ value: one, label: t(`levels-begins-${one}`) }));
      }
      case 'page':
        return [
          { value: '', label: t('levels-page-none') },
          ...designs.map((one) => ({ value: one, label: pageCalled(one) })),
        ];
      case 'numbered':
        return NUMBERED.map((one) => ({ value: one, label: t(`levels-numbered-${one}`) }));
      case 'again':
        return [
          { value: '', label: t('levels-again-never') },
          ...lines
            .over(id)
            .map((one) => ({ value: one, label: t('levels-again-in', { level: called(one) }) })),
        ];
      case 'together':
        return TOGETHER.map((one) => ({ value: one, label: t(`levels-together-${one}`) }));
      case 'after':
        return AFTER.map((one) => ({ value: one, label: t(`levels-after-${one}`) }));
      default:
        return [];
    }
  };

  const looks = $derived(level ? LEVEL_LOOKS : OTHER_LOOKS);
</script>

<div class="lines" data-lines={id}>
  {#each shown as line (line)}
    <div class="line" data-line={line}>
      <span class="name">{t(`levels-line-${line}`)}</span>
      <span class="field">
        {#if line === 'called'}
          <Written
            bind:el={calledField}
            label={t('levels-line-called')}
            told={called(id)}
            align="start"
            onsay={(written) => {
              const name = written.replace(/\s+/g, ' ').trim();
              say('called', name || undefined);
              return true;
            }}
          />
        {:else if line === 'number'}
          <Written
            label={t('levels-line-number')}
            told={signTold(sign, words)}
            align="start"
            onsay={(written) => {
              say('number', signSaid(written, sign, words));
              return true;
            }}
          />
        {:else if line === 'text'}
          <TextStyleField
            label={t('levels-line-text')}
            value={text('text') || null}
            {project}
            {at}
            onchange={(name) => say('text', name ?? undefined)}
            onnew={(written) => sayTextStyle(project, at, id, written)}
          />
        {:else if line === 'room'}
          {@const room = Number(value('room')) || 0}
          <LengthStep
            label={t('levels-line-room')}
            value={room}
            unit="mm"
            onask={(way) => say('room', Math.max(0, room + way * ROOM_STEP))}
            onfix={(points) => say('room', points ?? 0)}
          />
        {:else if line === 'named' || line === 'contents'}
          <input
            type="checkbox"
            role="switch"
            aria-label={t(`levels-line-${line}`)}
            checked={value(line) !== false}
            onchange={(event) => say(line, event.currentTarget.checked)}
          />
        {:else}
          {@const options = choices(line)}
          {@const now = text(line)}
          <Select
            ariaLabel={t(`levels-line-${line}`)}
            size="sm"
            value={options.some((one) => one.value === now) ? now : (options[0]?.value ?? '')}
            {options}
            onchange={(next) =>
              line === 'together' && ontogether ? ontogether(id, next) : say(line, next)}
          />
        {/if}
      </span>
    </div>
  {/each}
  <div class="line look" data-line="look">
    <span class="name">{t('levels-line-look')}</span>
    <span class="field">
      {#each looks as look (look)}
        <!-- The text of an other part has a style only where one is chosen: else it is the running text's. -->
        <button
          type="button"
          data-look={look}
          disabled={look === 'text' && !text('text')}
          title={look === 'text' && !text('text') ? t('levels-look-text-none') : undefined}
          onclick={() => onlook({ id, look, called: called(id) })}
          >{t(`levels-look-${look}`)}</button
        >
      {/each}
    </span>
  </div>
</div>

<style>
  .lines {
    margin: 2px 0 8px;
    padding: 2px 10px;
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
  }
  .line {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 30px;
  }
  .name {
    flex: 1 1 0;
    min-width: 80px;
    color: var(--ink-2);
  }
  .field {
    display: inline-flex;
    flex: 0 1 auto;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
    min-width: 0;
    max-width: 190px;
  }
  .look .field {
    max-width: none;
  }
  .look button {
    padding: 1px 6px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--accent-strong);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }
  .look .field {
    flex-wrap: wrap;
  }
  .look button:hover:not(:disabled) {
    border-color: var(--line-strong);
    background: var(--paper-hover);
  }
  .look button:disabled {
    color: var(--ink-3);
    cursor: default;
  }
  input[type='checkbox'] {
    width: 16px;
    height: 16px;
    margin: 0;
    accent-color: var(--accent);
  }
</style>
