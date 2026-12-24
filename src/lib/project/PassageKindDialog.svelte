<script lang="ts">
  /**
   * A kind of paragraph or of words of the writer's own, made or changed: its
   * name and what it is based on; and of a kind of paragraph what one begins
   * with, its key, and whether it stands in the menu, for the document in view.
   * How it looks is said with Look, in the panel of everything about it on the
   * pages, for the whole document; a kind that is being made is made first.
   */
  import { tick, untrack } from 'svelte';
  import type { KindFamily } from '$lib/api/documents';
  import { CATALOGUE, GROUPS } from '$lib/editor/base/kinds';
  import { kindSaid, NOTHING_SAID, sayKind, type KindSaid } from '$lib/document/kinds-said';
  import { typesetAt } from '$lib/document/documents.svelte';
  import { t } from '$lib/i18n';
  import { KindRows } from '$lib/pages';
  import { lookOfKind } from '$lib/sides/looks';
  import { sides } from '$lib/sides/sides.svelte';
  import { PROJECT } from './model/types';
  import Button from '$lib/ui/Button.svelte';
  import { confirm } from '$lib/ui/confirm.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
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
  let basedOn = $state(existing?.basedOn ?? (family === 'paragraph' ? 'text' : ''));
  let field = $state<HTMLInputElement>();

  /** The document that is in view, whose design says what is said here besides the name and the base. */
  const at = untrack(() => {
    const side = sides.active;
    const of = side?.kind === 'map' && openProjects.get(side.project)?.project === project;
    return typesetAt(project, (of && side.at) || PROJECT);
  });
  let said = $state.raw<KindSaid>(
    untrack(() => (id ? kindSaid(project, at, id) : { ...NOTHING_SAID })),
  );
  /** What of that the writer has said here. */
  let changes: Partial<KindSaid> = {};

  const lower = (s: string) => s.trim().toLocaleLowerCase();
  // One name for one kind, of either family: a kind is a named style in Word and Writer.
  const taken = $derived(
    project.passageKinds.some((k) => k.id !== id && lower(k.name) === lower(name)),
  );
  /** The kinds of the catalogue a kind of this family can be based on, in their groups. */
  const groups = $derived(
    GROUPS.map((g) => ({
      label: g.label(),
      kinds: CATALOGUE.filter((k) => g.kinds.includes(k.id) && k.family === family),
    })).filter((g) => g.kinds.length),
  );
  /** The other kinds of the writer's own, of this family. */
  const others = $derived(project.passageKinds.filter((k) => k.family === family && k.id !== id));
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
    project.transact(() => {
      if (id) project.updatePassageKind(id, draft);
      else kept = project.createPassageKind(draft);
      if (kept && Object.keys(changes).length) sayKind(project, at, kept, changes);
    });
    project.checkpoint();
    return kept;
  }

  function keep() {
    const kept = save();
    if (!kept) return;
    // Held before the dialog goes: its properties go with it.
    const give = id ? undefined : apply;
    onclose();
    // Given to the text once the dialog is gone: while it is open, the text cannot take the cursor back.
    if (give) void tick().then(() => give(kept));
  }

  /**
   * Keeps the kind, made where it is new, and shows everything about how it
   * looks. Nothing is given the kind: its look can be said before anything is of it.
   */
  function look() {
    const kept = save();
    if (!kept) return;
    const of = openProjects.all().find((open) => open.project === project)?.id;
    onclose();
    void tick().then(() => {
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
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="form" {onkeydown}>
    <TextField
      bind:value={name}
      bind:el={field}
      label={t('editor-own-kind-name')}
      placeholder={family === 'words'
        ? t('editor-own-kind-words-placeholder')
        : t('editor-own-kind-name-placeholder')}
      error={taken ? t('editor-own-kind-name-taken') : null}
      autocomplete="off"
      spellcheck="false"
    />

    <div class="settings">
      <label class="row">
        <span class="what">{t('editor-own-kind-based-on')}</span>
        <select bind:value={basedOn}>
          {#if family === 'words'}
            <option value="">{t('editor-plain-words')}</option>
          {/if}
          {#each groups as g (g.label)}
            <optgroup label={g.label}>
              {#each g.kinds as k (k.id)}
                <option value={k.id}>{k.label()}</option>
              {/each}
            </optgroup>
          {/each}
          {#if others.length}
            <optgroup label={t('editor-kinds-own')}>
              {#each others as k (k.id)}
                <option value={k.id}>{k.name}</option>
              {/each}
            </optgroup>
          {/if}
        </select>
      </label>
    </div>
    {#if family === 'paragraph'}
      <div class="said">
        <KindRows
          {project}
          {at}
          kind={id}
          {said}
          onsay={(now) => {
            changes = { ...changes, ...now };
            said = { ...said, ...now };
          }}
        />
      </div>
    {/if}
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
    <Button variant="primary" disabled={!ready} onclick={keep}>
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
