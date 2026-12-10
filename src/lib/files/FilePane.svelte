<script lang="ts" module>
  import type { Looked } from '$lib/api/ocr';

  /** What was found of a PDF when it was first selected, by its hash: not asked again. */
  const looks = new Map<string, Looked | null>();
</script>

<script lang="ts">
  /**
   * One file of the library, in order (record 0161): its name, large,
   * renamed by two presses or F2; the file itself, small, which a press
   * shows on this side; of an image its description; what can be done with
   * it (`tools.ts`), in rows of two columns, a line between the groups;
   * where it is used; the references it belongs to; and its details. The
   * pane is made anew for every file.
   */
  import { onMount, tick } from 'svelte';
  import FileSearch from '@lucide/svelte/icons/file-search';
  import Link from '@lucide/svelte/icons/link';
  import X from '@lucide/svelte/icons/x';
  import { ocrLook } from '$lib/api/ocr';
  import { t } from '$lib/i18n';
  import { dateWords, fileSize } from '$lib/library/format';
  import { pictures } from '$lib/figures/pictures.svelte';
  import { fileEnding } from '$lib/util/file-name';
  import Thumb from './Thumb.svelte';
  import { formatRoute } from '$lib/state/router.svelte';
  import Button from '$lib/ui/Button.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openMenu } from '$lib/ui/menu.svelte';
  import { describeError } from '$lib/ui/toast.svelte';
  import {
    KIND_ICONS,
    fileLabel,
    files,
    findReference,
    kindWords,
    renameFile,
    unassign,
    usedIn,
  } from './store.svelte';
  import { fileTools, viewable, type FileTool, type ToolsHost } from './tools';

  interface Props {
    /** The file, by the hash the store keeps it under. */
    hash: string;
    /** What the tools ask of the view: see `tools.ts`. */
    host: ToolsHost;
  }

  let { hash, host }: Props = $props();

  // svelte-ignore state_referenced_locally
  const own = hash;
  const file = $derived(files.get(own));

  // ---- the name, at the head: renamed by two presses, F2, or Rename among the tools ----

  let renaming = $state(false);
  let name = $state('');
  let field = $state<HTMLInputElement>();

  /** Makes the name at the head a field, with the name chosen. */
  export async function rename() {
    if (!file) return;
    name = file.name;
    renaming = true;
    await tick();
    field?.focus();
    // The name chosen without its ending, as a file manager does.
    const dot = name.lastIndexOf('.');
    field?.setSelectionRange(0, dot > 0 ? dot : name.length);
  }

  async function keepName() {
    if (!renaming) return;
    renaming = false;
    if (file && name.trim() && name.trim() !== file.name) await renameFile(file, name);
  }

  let looked = $state.raw<Looked | null>(looks.get(own) ?? null);
  /**
   * Why the PDF could not be looked at, shown where its pages would be, so
   * that a look that failed is not taken for one not made. Not kept: the
   * file is looked at again when it is selected again.
   */
  let lookFailed = $state<string | null>(null);
  onMount(() => {
    const f = files.get(own);
    if (!f || f.kind !== 'pdf' || !f.exists || looks.has(own)) return;
    looks.set(own, null);
    ocrLook(f.path, true)
      .then((found) => {
        looks.set(own, found);
        looked = found;
      })
      .catch((error) => {
        console.warn(`the PDF ${f.path} could not be looked at`, error);
        looks.delete(own);
        lookFailed = describeError(error) ?? String(error);
      });
  });

  // ---- of an image: its description ----

  // svelte-ignore state_referenced_locally
  let alt = $state(files.get(own)?.alt ?? '');
  let altTimer: ReturnType<typeof setTimeout> | undefined;
  /** What is written is kept a moment after the writing stops, and when the field is left. */
  function altChanged() {
    clearTimeout(altTimer);
    altTimer = setTimeout(() => void keepAlt(), 700);
  }
  async function keepAlt() {
    clearTimeout(altTimer);
    if (file && alt.trim() !== file.alt) await pictures.setAlt(file.hash, alt.trim());
  }

  /** The projects in which the file is a figure, or in whose tabs it is. */
  const used = $derived(file ? usedIn(file.hash) : []);
  /** The file a copy was made from: to be a figure, by editing, or to be smaller. */
  const madeFrom = $derived(file?.madeFrom ? files.get(file.madeFrom) : undefined);
  /** The copies made from it (ADR 0071). */
  const copies = $derived(
    file ? files.files.filter((f) => f.madeFrom === file.hash && f.exists) : [],
  );

  /** The tools, but those of the references, which stand under References. */
  const groups = $derived(file ? fileTools(file, host).filter((g) => g.id !== 'references') : []);

  function press(tool: FileTool, button: HTMLElement) {
    if (tool.items) openMenu(button, tool.items(), { align: 'start' });
    else tool.run?.();
  }

  const pages = $derived.by(() => {
    if (lookFailed) return t('files-pdf-unread', { reason: lookFailed });
    if (!looked || looked.picture) return '';
    const text =
      looked.withText === 0
        ? t('files-pdf-no-text')
        : looked.withText < looked.pages
          ? t('files-pdf-some-text', { count: looked.pages - looked.withText })
          : t('files-pdf-has-text');
    return t('files-pdf-pages', { count: looked.pages, text });
  });
</script>

{#if file}
  {@const Icon = KIND_ICONS[file.kind]}
  <div class="file-pane" data-file={file.hash}>
    <div class="head">
      <span class="kind-icon"><Icon size={22} strokeWidth={1.4} /></span>
      {#if renaming}
        <input
          bind:this={field}
          bind:value={name}
          class="name-field"
          aria-label={t('files-name')}
          spellcheck="false"
          autocomplete="off"
          data-field="name"
          onblur={() => void keepName()}
          onkeydown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              void keepName();
            } else if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              renaming = false;
            }
          }}
        />
      {:else}
        <!-- Two presses on the name, or F2 on it, rename the file. -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
        <h2
          class="named"
          data-field="heading"
          tabindex="0"
          title={t('files-rename-hint')}
          ondblclick={() => void rename()}
          onkeydown={(e) => {
            if (e.key === 'F2') {
              e.preventDefault();
              void rename();
            }
          }}
        >
          {file.name}
        </h2>
      {/if}
    </div>

    {#if viewable(file)}
      <button
        type="button"
        class="preview"
        title={t('files-view-file')}
        aria-label={t('files-view-file')}
        data-preview
        onclick={() => host.view?.(file.hash)}
      >
        <Thumb hash={file.hash} extension={fileEnding(file.name)} small alt={file.alt} />
      </button>
    {:else}
      <div class="preview none" data-preview="none">
        <Icon size={28} strokeWidth={1.2} />
        <span>{t('files-preview-none')}</span>
      </div>
    {/if}

    {#if file.kind === 'picture'}
      <section data-image>
        <h3 class="overline">{t('files-alt')}</h3>
        <div class="field" data-field="alt">
          <input
            bind:value={alt}
            class="description"
            aria-label={t('files-alt')}
            oninput={altChanged}
            onblur={() => void keepAlt()}
            onkeydown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void keepAlt();
              }
            }}
          />
        </div>
      </section>
    {/if}

    {#if groups.length}
      <section class="tools" data-actions>
        {#each groups as group (group.id)}
          <div class="group" data-tools={group.id}>
            {#each group.tools as tool (tool.id)}
              <button
                type="button"
                class="tool"
                class:danger={tool.danger}
                disabled={tool.disabled}
                data-action={tool.id}
                onclick={(e) => press(tool, e.currentTarget as HTMLElement)}
              >
                {#if tool.icon}<tool.icon size={15} />{/if}
                <span class="words">{tool.label}</span>
              </button>
            {/each}
          </div>
        {/each}
      </section>
    {/if}

    <section class="used" data-used>
      <h3 class="overline">{t('files-column-used')}</h3>
      <!-- Snippets, where what it left on this computer holds the file (record 0162): it has no page to go to. -->
      {#if file.snippets}
        <span class="held" data-used-snippets>{t('notebook-title')}</span>
      {/if}
      {#each used as project (project.id)}
        <a href={formatRoute({ view: 'project', project: project.id })} class="link"
          >{project.name}</a
        >
      {:else}
        {#if !file.snippets}<p class="none">{t('files-used-nowhere')}</p>{/if}
      {/each}
    </section>

    <section class="references" data-references>
      <div class="section-head">
        <h3 class="overline">{t('files-references')}</h3>
        <div class="actions">
          {#if !file.references.length}
            <Button variant="primary" size="sm" onclick={() => findReference(file.hash)} data-find>
              {#snippet icon()}<FileSearch size={13} />{/snippet}
              {t('files-find')}
            </Button>
          {/if}
          <Button variant="ghost" size="sm" onclick={() => host.assign(file)} data-assign>
            {#snippet icon()}<Link size={13} />{/snippet}
            {t('files-assign')}
          </Button>
        </div>
      </div>
      {#each file.references as reference (reference.id)}
        <div class="reference" data-reference={reference.id}>
          <a href={formatRoute({ view: 'library', entry: reference.id })} class="link">
            <span class="who"
              >{reference.authors || '—'}{reference.year ? ` ${reference.year}` : ''}</span
            >
            <span class="title">{reference.title || t('library-untitled')}</span>
          </a>
          <IconButton
            label={t('files-unassign', { name: reference.title || reference.key })}
            size="sm"
            onclick={() => void unassign(file, reference.id)}
          >
            <X size={13} />
          </IconButton>
        </div>
      {:else}
        <p class="none">{t('files-unassigned')}</p>
      {/each}
    </section>

    <section data-details>
      <h3 class="overline">{t('files-about')}</h3>
      <dl class="facts">
        <dt>{t('files-kind')}</dt>
        <dd data-type>{kindWords(file.kind)}</dd>
        <dt>{t('files-size')}</dt>
        <dd>{file.exists ? fileSize(file.size) : t('files-missing')}</dd>
        {#if file.width && file.height}
          <dt>{t('files-pixels-label')}</dt>
          <dd data-pixels>{t('files-pixels', { width: file.width, height: file.height })}</dd>
        {/if}
        {#if pages}
          <dt>{t('files-pages')}</dt>
          <dd data-pages>{pages}</dd>
        {/if}
        <dt>{t('files-added')}</dt>
        <dd>{dateWords(file.added)}</dd>
        {#if file.origin}
          <dt>{t('files-origin')}</dt>
          <dd class="origin selectable">{file.origin}</dd>
        {/if}
        {#if madeFrom}
          <dt>{t('files-made-from')}</dt>
          <dd data-made-from>
            <a
              href={formatRoute({ view: 'files', file: madeFrom.hash })}
              class="link"
              title={madeFrom.name}>{fileLabel(madeFrom).name}</a
            >
          </dd>
        {/if}
        {#if copies.length}
          <dt>{t('files-copies')}</dt>
          <dd class="copies" data-copies>
            {#each copies as copy (copy.hash)}
              <a
                href={formatRoute({ view: 'files', file: copy.hash })}
                class="link"
                title={copy.name}>{fileLabel(copy).name}</a
              >
            {/each}
          </dd>
        {/if}
      </dl>
    </section>
  </div>
{/if}

<style>
  .file-pane {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: 18px 20px 24px;
    min-width: 0;
    container-type: inline-size;
  }
  .head {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }
  .kind-icon {
    display: inline-flex;
    flex: none;
    margin-top: 3px;
    color: var(--ink-3);
  }
  .named,
  .name-field {
    flex: 1;
    min-width: 0;
    margin: 0;
    font-family: var(--font-text);
    font-size: var(--text-xl);
    font-weight: normal;
    line-height: 1.25;
    color: var(--ink);
  }
  .named {
    overflow-wrap: anywhere;
    border-radius: var(--radius-s);
    cursor: text;
  }
  .named:focus-visible {
    outline: 2px solid var(--focus-ring);
  }
  .name-field {
    padding: 0 4px;
    border: 1px solid var(--accent);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    outline: none;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  /* The file itself, small: no larger than the pane is wide, nor higher than it need be. */
  .preview {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 220px;
    padding: 0;
    border: none;
    border-radius: var(--radius-m);
    background: var(--paper-sunken);
    overflow: hidden;
    /* A press shows the file: the hand of a button, not a magnifying glass. */
    cursor: pointer;
  }
  .preview:hover {
    box-shadow: 0 0 0 1px var(--line-strong);
  }
  .preview.none {
    flex-direction: column;
    gap: 8px;
    height: 120px;
    color: var(--ink-4);
    font-size: var(--text-sm);
    cursor: default;
  }
  .preview.none:hover {
    box-shadow: none;
  }
  h3 {
    margin: 0 0 6px;
  }
  .description {
    width: 100%;
    height: var(--control-h);
    padding: 0 10px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--ink);
    font-family: var(--font-text);
  }
  .description:focus {
    border-color: var(--accent);
    outline: none;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  /* The tools: two columns of rows of one width, a line between the groups. */
  .tools {
    display: flex;
    flex-direction: column;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }
  .group {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1px 6px;
    padding: 6px 0;
  }
  .group + .group {
    border-top: 1px solid var(--line);
  }
  @container (max-width: 300px) {
    .group {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .tool {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    min-height: 28px;
    padding: 3px 8px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-size: var(--text-sm);
    text-align: left;
    cursor: pointer;
  }
  .tool :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .tool:hover:not(:disabled) {
    background: var(--paper-hover);
  }
  .tool:disabled {
    color: var(--ink-4);
    cursor: default;
  }
  .tool.danger,
  .tool.danger :global(svg) {
    color: var(--danger);
  }
  .words {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .used {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }
  .link {
    color: var(--accent-strong);
    font-family: var(--font-text);
    text-decoration: none;
  }
  .used .link {
    padding: 3px 8px;
    border-radius: var(--radius-s);
  }
  .used .link:hover {
    background: var(--paper-hover);
  }
  .used .held {
    padding: 3px 8px;
    font-family: var(--font-text);
  }
  .copies {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }
  .section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    margin-bottom: 6px;
  }
  .section-head h3 {
    margin: 0;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 6px;
  }
  .reference {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 0;
  }
  .reference .link {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
    padding: 4px 8px;
    border-radius: var(--radius-s);
    color: var(--ink);
  }
  .reference .link:hover {
    background: var(--paper-hover);
  }
  .who {
    font-weight: 550;
    color: var(--accent-strong);
  }
  .title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: var(--font-text);
    color: var(--ink-2);
  }
  .none {
    margin: 0;
    padding: 4px 8px;
    color: var(--ink-4);
    font-size: var(--text-sm);
    font-style: italic;
  }
  .facts {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 6px 14px;
    margin: 0;
    font-size: var(--text-sm);
  }
  .facts dt {
    color: var(--ink-3);
  }
  .facts dd {
    margin: 0;
    min-width: 0;
    color: var(--ink);
  }
  .origin {
    overflow-wrap: anywhere;
    color: var(--ink-2);
  }
</style>
