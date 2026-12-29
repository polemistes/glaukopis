<script lang="ts">
  import { onDestroy } from 'svelte';
  import { save } from '@tauri-apps/plugin-dialog';
  import CircleCheck from '@lucide/svelte/icons/circle-check';
  import {
    openPath,
    type Choices,
    type Exported,
    type Offered,
    type Target,
  } from '$lib/api/documents';
  import type { Found } from '$lib/api/pages';
  import type { OutputTarget } from '$lib/api/templates';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { describeError, notifyError } from '$lib/ui/toast.svelte';
  import { safeFileName } from '$lib/util/file-name';
  import { filePath } from '$lib/api/files';
  import type { Project } from '$lib/project/model/project.svelte';
  import type { PrintAsked } from '$lib/project/model/types';
  import type { ExportAsked } from './document';
  import { asked as askedByScript } from './export.svelte';
  import { PagesForPrint } from './for-print.svelte';
  import { anyFolded, askedOf, madeOf, type Asked } from './made';
  import { AT_FIRST, asksPages, choicesOf } from './choices';
  import FileChoices from './FileChoices.svelte';
  import PdfFor from './PdfFor.svelte';

  /** The document that is exported: what its files are made for is asked of it, and kept with it. */
  interface PdfOf {
    project: Project;
    at: string;
    /** Takes the writer to a place on the pages, where something lacks or a box is full; nothing where they cannot be shown. */
    ongo?: (found: Found) => void;
  }

  interface Props {
    /** Makes the file, from the project as it is now. */
    make: (target: Target, path: string, asked: ExportAsked) => Promise<Exported>;
    /** A name for the file, without extension. */
    name: string;
    /** The kinds of file the template makes the document as; every kind where nothing is said. */
    targets?: OutputTarget[];
    /** The kind of file that is chosen as the dialog opens; Word where nothing is said. */
    begin?: Target;
    /** The document, where a PDF is asked what it is made for. */
    pdf?: PdfOf;
    /** Tells what of the pages the document has that can be chosen of a file for Word or Writer. */
    offered?: () => Promise<Offered>;
    onclose: () => void;
  }

  let { make, name, targets, begin = 'docx', pdf, offered, onclose }: Props = $props();

  /** What the document said the last time; what is asked begins there. */
  const saidBefore = (of: PdfOf) =>
    askedOf(
      of.project.documentOf(of.at).settings.print,
      of.project.profiles.map((profile) => profile.hash),
    );
  // svelte-ignore state_referenced_locally
  let asked = $state<Asked>(pdf ? saidBefore(pdf) : askedOf(undefined));
  // svelte-ignore state_referenced_locally
  const forPrint = pdf ? new PagesForPrint(pdf.project, pdf.at) : null;
  onDestroy(() => void forPrint?.letGo());

  /** Keeps what is asked with the document, where it is other than it was. */
  function keepAsked(of: PdfOf) {
    if (JSON.stringify(saidBefore(of)) === JSON.stringify(asked)) return;
    keep(of, $state.snapshot(asked));
  }

  /** What was chosen of files for Word and Writer is kept with what a PDF is made for. */
  type Kept = PrintAsked & { files?: Choices };
  const keptOf = (of: PdfOf): Kept => of.project.documentOf(of.at).settings.print ?? {};
  const keep = (of: PdfOf, more: Kept) =>
    of.project.keepPrint(of.at, { ...$state.snapshot(keptOf(of)), ...more });

  // svelte-ignore state_referenced_locally
  let choices = $state<Choices>(pdf ? choicesOf(keptOf(pdf).files) : AT_FIRST);
  /** What there is to choose of, once it is known. */
  let has = $state.raw<Offered | null>(null);

  /** What a file for Word or Writer is asked with, kept with the document where it is other than it was. */
  function filesAsked(): Pick<ExportAsked, 'choices' | 'byPages'> {
    const chosen = $state.snapshot(choices);
    if (pdf && JSON.stringify(choicesOf(keptOf(pdf).files)) !== JSON.stringify(chosen))
      keep(pdf, { files: chosen });
    return { choices: chosen, byPages: asksPages(chosen, has) };
  }

  /** What a PDF is asked with: what it is made for, and the pages made for a press. */
  async function pdfAsked(of: PdfOf): Promise<Pick<ExportAsked, 'made' | 'key'>> {
    const folded = !!forPrint?.pages && anyFolded(forPrint.pages);
    const own = 'own' in asked.press ? await filePath(asked.press.own) : '';
    const made = madeOf(asked, () => own, folded);
    keepAsked(of);
    // A press and a booklet are written of the pages made for them while the dialog was open,
    // and so is any other PDF where they were made already.
    return forPrint && (asked.for === 'print' || asked.for === 'booklet' || forPrint.pages)
      ? { made, key: forPrint.key }
      : { made };
  }

  /** The kinds of file the template makes; nothing for every kind. */
  const allowed = $derived(targets?.length ? new Set<string>(targets) : null);

  interface Kind {
    target: Target;
    label: string;
    extension: string;
    about: string;
  }

  // The names of kinds of file that are names of programs and standards are
  // the same in every language.
  const kinds: Kind[] = $derived.by(() =>
    everyKind.filter((k) => !allowed || allowed.has(k.target)),
  );

  const everyKind: Kind[] = $derived([
    {
      target: 'pdf',
      label: 'PDF',
      extension: 'pdf',
      about: t('export-pdf-about'),
    },
    {
      target: 'docx',
      label: 'Word',
      extension: 'docx',
      about: t('export-docx-about'),
    },
    {
      target: 'odt',
      label: 'OpenDocument',
      extension: 'odt',
      about: t('export-odt-about'),
    },
    {
      target: 'latex',
      label: 'LaTeX',
      extension: 'tex',
      about: t('export-latex-about'),
    },
    {
      target: 'markdown',
      label: 'Markdown',
      extension: 'md',
      about: t('export-markdown-about'),
    },
    {
      target: 'html',
      label: t('export-html'),
      extension: 'html',
      about: t('export-html-about'),
    },
    {
      target: 'epub',
      label: t('export-epub'),
      extension: 'epub',
      about: t('export-epub-about'),
    },
  ]);

  // What the template does not make is not offered; the first that is, is chosen instead.
  // svelte-ignore state_referenced_locally
  let chosen = $state<Target>((kinds.find((k) => k.target === begin) ?? kinds[0])?.target ?? begin);
  let biblatex = $state(false);
  let working = $state(false);
  let error = $state<string | null>(null);
  let done = $state<Exported | null>(null);
  /** Whether the last making was stopped. */
  let stopped = $state(false);
  /** What stops the making that goes on. */
  let making: AbortController | null = null;

  const kind = $derived(kinds.find((k) => k.target === chosen)!);

  const isForWords = $derived(chosen === 'docx' || chosen === 'odt');
  $effect(() => {
    if (!isForWords || has || !offered) return;
    // Where it cannot be told the file is made all the same, by what was chosen before.
    void offered().then(
      (all) => (has = all),
      () => {},
    );
  });

  async function run() {
    error = null;
    done = null;
    stopped = false;
    const byScript = askedByScript.path;
    askedByScript.path = null;
    const path =
      byScript ??
      (await save({
        title: t('export-as', { kind: kind.label }),
        defaultPath: `${safeFileName(name, t('export-file-name'))}.${kind.extension}`,
        filters: [{ name: kind.label, extensions: [kind.extension] }],
      }));
    if (!path) return;
    working = true;
    making = new AbortController();
    const { signal } = making;
    try {
      const ofPdf = chosen === 'pdf' && pdf ? await pdfAsked(pdf) : {};
      const ofFile = isForWords ? filesAsked() : {};
      done = await make(chosen, path, { biblatex, signal, ...ofPdf, ...ofFile });
    } catch (e) {
      if (signal.aborted) stopped = true;
      else error = describeError(e) ?? t('export-failed');
    } finally {
      working = false;
    }
  }

  function fileName(path: string): string {
    return path.split(/[\\/]/).pop() ?? path;
  }
</script>

<Dialog open title={t('export-title')} width={540} dismissable={!working} {onclose} written={false}>
  {#if done}
    <div class="done">
      <span class="mark"><CircleCheck size={28} strokeWidth={1.5} /></span>
      <h3 class="selectable">{fileName(done.path)}</h3>
      {#each done.also as other}
        <p class="also selectable">{t('export-also', { file: fileName(other) })}</p>
      {/each}
      {#if done.missing.length}
        <p class="warning">
          {t('export-missing', { count: done.missing.length })}
        </p>
      {/if}
      {#each done.warnings.slice(0, 5) as w}
        <p class="warning selectable">{w}</p>
      {/each}
      <div class="actions">
        <Button
          variant="primary"
          onclick={() =>
            done && openPath(done.path).catch((e) => notifyError(t('export-open-failed'), e))}
        >
          {t('common-open')}
        </Button>
        <Button
          onclick={() =>
            done &&
            openPath(done.path, true).catch((e) => notifyError(t('export-folder-failed'), e))}
        >
          {t('export-show-in-folder')}
        </Button>
      </div>
    </div>
  {:else}
    <div class="kinds" role="radiogroup" aria-label={t('export-kind')}>
      {#each kinds as k (k.target)}
        <label class="kind" class:chosen={chosen === k.target}>
          <input
            type="radio"
            name="export-kind"
            bind:group={chosen}
            value={k.target}
            disabled={working}
          />
          <span class="name">{k.label}<small>.{k.extension}</small></span>
          <span class="about">{k.about}</span>
        </label>
      {/each}
    </div>

    {#if chosen === 'pdf' && pdf && forPrint}
      <PdfFor project={pdf.project} bind:asked {forPrint} disabled={working} ongo={pdf.ongo} />
    {/if}
    {#if (chosen === 'docx' || chosen === 'odt') && has}
      <FileChoices offered={has} bind:choices target={chosen} disabled={working} />
    {/if}
    {#if chosen === 'latex'}
      <label class="option">
        <input type="checkbox" bind:checked={biblatex} disabled={working} />
        <span>
          {t('export-biblatex')}
          <small>{t('export-biblatex-hint')}</small>
        </span>
      </label>
    {/if}
    {#if error}<p class="error selectable" role="alert">{error}</p>{/if}
    {#if stopped}<p class="stopped" role="status">{t('export-stopped')}</p>{/if}
  {/if}

  {#snippet footer()}
    {#if done}
      <div class="left">
        <Button variant="ghost" onclick={() => (done = null)}>{t('export-another')}</Button>
      </div>
      <Button onclick={onclose}>{t('common-close')}</Button>
    {:else}
      {#if working}<div class="left working"><Spinner /> {t('export-working')}</div>{/if}
      {#if working}
        <Button variant="ghost" onclick={() => making?.abort()}>{t('export-stop')}</Button>
      {:else}
        <Button variant="ghost" onclick={onclose}>{t('common-cancel')}</Button>
      {/if}
      <Button variant="primary" disabled={working} onclick={run}>{t('export-run')}</Button>
    {/if}
  {/snippet}
</Dialog>

<style>
  .stopped {
    margin: 10px 0 0;
    color: var(--ink-3);
    font-size: var(--text-sm);
  }
  .kinds {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .kind {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 11px 13px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    cursor: pointer;
    transition:
      border-color var(--fast) var(--ease),
      background var(--fast) var(--ease);
  }
  .kind:hover {
    background: var(--paper-hover);
  }
  .kind.chosen {
    border-color: var(--accent);
    background: var(--accent-softer);
    box-shadow: 0 0 0 1px var(--accent);
  }
  .kind input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }
  .kind:has(input:focus-visible) {
    outline: 2px solid var(--focus-ring);
    outline-offset: 1px;
  }
  .name {
    font-weight: 600;
  }
  .name small {
    margin-left: 6px;
    font-weight: 400;
    color: var(--ink-3);
    font-family: var(--font-mono);
    font-size: 11.5px;
  }
  .about {
    font-size: var(--text-sm);
    color: var(--ink-3);
    line-height: 1.4;
  }
  .option {
    display: flex;
    gap: 9px;
    margin-top: 14px;
    cursor: pointer;
  }
  .option input {
    margin: 3px 0 0;
    accent-color: var(--accent);
  }
  .option small {
    display: block;
    margin-top: 2px;
    font-size: var(--text-sm);
    color: var(--ink-3);
    line-height: 1.45;
  }
  .error {
    margin-top: 14px;
    padding: 8px 12px;
    border-radius: var(--radius-m);
    background: var(--danger-soft);
    color: var(--danger);
    white-space: pre-wrap;
  }
  .done {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 12px 0 4px;
    text-align: center;
  }
  .mark {
    color: var(--ok);
  }
  .done h3 {
    font-family: var(--font-text);
    font-size: var(--text-xl);
    font-weight: 500;
  }
  .also {
    color: var(--ink-3);
  }
  .warning {
    max-width: 46ch;
    margin-top: 6px;
    font-size: var(--text-sm);
    color: var(--warn);
  }
  .actions {
    display: flex;
    gap: 8px;
    margin-top: 16px;
  }
  .left {
    margin-right: auto;
  }
  .working {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--ink-3);
    font-size: var(--text-sm);
  }
</style>
