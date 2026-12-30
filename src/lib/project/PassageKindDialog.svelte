<script lang="ts">
  /**
   * A kind of paragraph or of words of the writer's own, made or changed: its
   * name and what it is based on; and what else is said of a kind besides its look
   * (`KindRows`), for the document in view.
   * How it looks is said with Look, in the panel of everything about it on the
   * pages, for the whole document; a kind that is being made is made first.
   */
  import { tick, untrack } from 'svelte';
  import type { KindFamily } from '$lib/api/documents';
  import { kindName, nameSaid } from '$lib/editor/base/kinds';
  import { kindBegun, kindSaid, sayKind, type KindSaid } from '$lib/document/kinds-said';
  import { typesetAt } from '$lib/document/documents.svelte';
  import { t } from '$lib/i18n';
  import { KindRows } from '$lib/pages';
  import { lookOfKind } from '$lib/sides/looks';
  import { sides } from '$lib/sides/sides.svelte';
  import { kindsAt } from './model/document-kinds';
  import { isOfWords, OF_ANY_TEXT, ordinaryIn, wayOf } from './model/families';
  import { PROJECT } from './model/types';
  import Button from '$lib/ui/Button.svelte';
  import { confirm } from '$lib/ui/confirm.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Select from '$lib/ui/Select.svelte';
  import TextField from '$lib/ui/TextField.svelte';
  import type { Project } from './model/project.svelte';
  import { openProjects } from '$lib/opened/open-projects.svelte';

  interface Props {
    project: Project;
    /** The kind that is changed; nothing for one that is made. */
    id: string | null;
    /** Of paragraphs or of words, for a kind that is made; one that is changed is what it is. */
    family: KindFamily;
    /** Called with the id of a kind that is made: to put it on the selection. */
    apply?: (id: string) => void;
    onclose: () => void;
  }

  let { project, id, family: asked, apply, onclose }: Props = $props();

  // What the kind was when the dialog opened: the form starts from it.
  const existing = untrack(() => project.passageKind(id));
  const family: KindFamily = existing?.family ?? untrack(() => asked);
  let name = $state(existing?.name ?? '');
  /** The id of the base; empty for plain words. */
  let basedOn = $state(
    existing?.basedOn ??
      (family === 'paragraph' ? untrack(() => ordinaryIn(kindsAt(project, PROJECT))) : ''),
  );
  /** As it was when the window opened. */
  const opened = untrack(() => ({ name, basedOn }));
  let field = $state<HTMLInputElement>();

  /** The document that is in view, whose design says what is said here besides the name and the base. */
  const at = untrack(() => {
    const side = sides.active;
    const of = side?.kind === 'map' && openProjects.get(side.project)?.project === project;
    return typesetAt(project, (of && side.at) || PROJECT);
  });
  /** What of that the writer has said here. */
  let changes = $state.raw<Partial<KindSaid>>({});
  let saidHere = $state(false);

  const lower = (s: string) => s.trim().toLocaleLowerCase();
  /** The kinds of the document. */
  const own = $derived(kindsAt(project, at));
  /** What is said of the kind, with what the writer has said here; one that is made is as what it is based on until then. */
  const said = $derived<KindSaid>({
    ...(id ? kindSaid(project, at, id) : kindBegun(family, basedOn, own)),
    ...changes,
  });
  // One name for one kind, of either family: a kind is a named style in Word and Writer.
  const taken = $derived(
    own.some((k) => k.id !== id && lower(nameSaid(k.name) ?? '') === lower(name)),
  );
  /** What a kind of this family can be based on: the others of the document, and what every text can have; none that is based on this one. */
  const bases = $derived(
    [...new Set([ordinaryIn(own), ...own.map((k) => k.id), ...OF_ANY_TEXT, basedOn])].filter(
      (one) =>
        one &&
        isOfWords(one, own) === (family === 'words') &&
        !(id && wayOf(one, own).includes(id)),
    ),
  );
  const ready = $derived(!!name.trim() && !taken);

  $effect(() => {
    field?.focus();
  });

  /** Keeps what is said of the kind, making it where it is new; its id, or nothing where nothing could be kept. */
  function save(): string | null {
    if (!ready) return null;
    const draft = { name, family, basedOn };
    let kept = id;
    project.checkpoint();
    if (id) project.updatePassageKind(id, draft);
    else kept = project.createPassageKind(draft);
    // Once it is there, since what is said of it goes by what it is; both are one step of undo.
    if (kept && Object.keys(changes).length) sayKind(project, at, kept, changes);
    project.checkpoint();
    return kept;
  }

  /** Keeps the kind, and gives one that is made to what is selected; then what else was asked for is done with it. */
  function keep(then?: (kept: string) => void) {
    const kept = save();
    if (!kept) return;
    // Held before the dialog goes: its properties go with it.
    const give = id ? undefined : apply;
    onclose();
    // Given to the text once the dialog is gone: while it is open, the text cannot take the cursor back.
    void tick().then(() => {
      give?.(kept);
      then?.(kept);
    });
  }

  /** The same, and shows everything about how it looks. */
  function look() {
    const of = openProjects.all().find((open) => open.project === project)?.id;
    keep((kept) => {
      if (of) void lookOfKind(of, { id: kept, family });
    });
  }

  /** The kind is deleted; the passages that are of it stay as they are, and are set as text in documents. */
  async function remove() {
    if (!id) return;
    const count = [...project.nodes.values()].filter((n) => n.uses.includes(id)).length;
    const sure = await confirm({
      title: t('editor-own-kind-delete-title', { name: existing?.name ?? '' }),
      message: t('editor-own-kind-delete-message', { count }),
      confirm: t('common-delete'),
      danger: true,
    });
    if (!sure) return;
    project.deletePassageKind(id);
    onclose();
  }

  function onkeydown(event: KeyboardEvent) {
    const target = event.target;
    if (
      event.key === 'Enter' &&
      !(target instanceof HTMLSelectElement) &&
      // It opens what something is chosen in.
      !(target instanceof HTMLButtonElement)
    ) {
      event.preventDefault();
      keep();
    }
  }
</script>

<Dialog
  open
  title={id ? t('editor-own-kind-change') : t('editor-own-kind-new')}
  width={540}
  {onclose}
  written={name !== opened.name || basedOn !== opened.basedOn || saidHere}
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="form" {onkeydown}>
    <TextField
      bind:value={name}
      bind:el={field}
      label={t('editor-own-kind-name')}
      error={taken ? t('editor-own-kind-name-taken') : null}
      autocomplete="off"
      spellcheck="false"
    />

    <div class="settings">
      <label class="row">
        <span class="what">{t('editor-own-kind-based-on')}</span>
        <Select
          bind:value={basedOn}
          options={[
            ...(family === 'words' ? [{ value: '', label: t('editor-plain-words') }] : []),
            ...bases.map((one) => ({ value: one, label: kindName(one, own) })),
          ]}
        />
      </label>
    </div>
    <div class="said">
      <KindRows
        {project}
        {at}
        kind={id}
        {said}
        onsay={(now) => {
          changes = { ...changes, ...now };
          saidHere = true;
        }}
      />
    </div>
    <div class="look">
      <Button disabled={!ready} onclick={look} data-kind-look>{t('editor-own-kind-look')}</Button>
    </div>
  </div>

  {#snippet footer()}
    {#if id}
      <Button variant="ghost" onclick={remove}>{t('common-delete')}</Button>
      <span class="gap"></span>
    {/if}
    <Button variant="ghost" onclick={onclose}>{t('common-cancel')}</Button>
    <Button variant="primary" disabled={!ready} onclick={() => keep()}>
      {id ? t('common-save') : t('editor-own-kind-create')}
    </Button>
  {/snippet}
</Dialog>

<style>
  .form {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .look {
    display: flex;
  }
  .said {
    font-size: var(--text-sm);
  }
  .gap {
    flex: 1;
  }
</style>
