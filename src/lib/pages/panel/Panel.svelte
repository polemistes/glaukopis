<script lang="ts">
  /**
   * The panel beside the pages: what is taken of them and what can be done with it, or, where nothing
   * is taken, of all that is typeset; or several boxes together, of which it has the settings that all of them have. First the way in to it and its name; then its actions
   * (`doing/`); where what is said of it applies; its settings in groups (`everything/`), of which
   * those that are asked for most stand open; and at the foot *Layers*, all that lies on the page.
   *
   * One field finds actions and settings, of what is taken and of all else (`doing/finding.ts`).
   *
   * While the pages are made anew the panel stays as it is, and what is being written in one of its
   * fields is left alone: the rows are told from each other by the names of their settings, and
   * `Taking` has all that is told of a thing before any of it is shown. Where another thing is
   * taken, the settings of the one before stand, and cannot be pressed, until those of it have come.
   */
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import ExternalLink from '@lucide/svelte/icons/external-link';
  import Search from '@lucide/svelte/icons/search';
  import X from '@lucide/svelte/icons/x';
  import { onMount, tick } from 'svelte';
  import type { Leads } from '$lib/api/pages';
  import { isOfWordsAlone, kindSaid, sayKind } from '$lib/document/kinds-said';
  import ParagraphKind from '$lib/editor/ParagraphKind.svelte';
  import { t } from '$lib/i18n';
  import { kindsAt } from '$lib/project/model/document-kinds';
  import { isOfWords } from '$lib/project/model/families';
  import { keyLabel, keyOf as letterOf, kindKeys } from '$lib/shell/keys.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openMenu } from '$lib/ui/menu.svelte';
  import { keyOf } from '../adjusting';
  import Contains from '../boxes/Contains.svelte';
  import type { Changing } from '../choosing/changing.svelte';
  import Choices from '../choosing/Choices.svelte';
  import TypeRow from '../choosing/TypeRow.svelte';
  import { isNumberBox, offersContains } from '../boxes/contained';
  import NewTextsIn from '../boxes/NewTextsIn.svelte';
  import Field from './Field.svelte';
  import AddPages from '../boxes/AddPages.svelte';
  import OnPages from '../boxes/OnPages.svelte';
  import Centre from '../moving/Centre.svelte';
  import PageDesign from '../designs/PageDesign.svelte';
  import type { Doing } from '../doing/doing.svelte';
  import { found, ROWS, type Hit } from '../doing/finding';
  import type { Group } from '../everything/groups';
  import { beginsRead, beginsTold, kindOf, WITH_APPLIES } from '../everything/groups';
  import Row from '../everything/Row.svelte';
  import { UNDER } from '../everything/rows';
  import InStep from '../in-step/InStep.svelte';
  import KindRows from '../kinds/KindRows.svelte';
  import { leadsOf, leadTold } from '../leading';
  import { canMove } from '../moving/moving.svelte';
  import PlacedRows from '../moving/PlacedRows.svelte';
  import PageNumbersRows from '../numbers/PageNumbersRows.svelte';
  import PageRows from '../row/PageRows.svelte';
  import BoxOf from '../through/BoxOf.svelte';
  import TieRows from '../ties/TieRows.svelte';
  import AdjustedHere from '../told/AdjustedHere.svelte';
  import StylesRows from '../styles/StylesRows.svelte';
  import { tellingOf } from '../told/telling.svelte';
  import { leftOver } from '../told/troubles';
  import { ALWAYS_TOLD, factsOf, kindTaken, nameOf } from '../told';
  import { pathOf, stepOf, type Way } from '../ways';
  import Actions from './Actions.svelte';
  import FoundList from './Found.svelte';
  import Layers from './Layers.svelte';
  import ShortCaption from './ShortCaption.svelte';
  import type { PanelState } from './state.svelte';

  interface Props {
    doing: Doing;
    state: PanelState;
    /** The choices of the document, and which option of one is being changed. */
    changing: Changing;
    onclose: () => void;
    /** Goes where words lead. */
    onfollow: (leads: Leads) => void;
    /** Gives the pages the keys, when something in the panel is done with them. */
    onkeys: () => void;
    /** Shows the document types, each as a page, in the place of the pages. */
    ontypes: () => void;
  }

  let { doing, state: panel, changing, onclose, onfollow, onkeys, ontypes }: Props = $props();

  const { pages, taking, adjusting, tying, writing, moving, add } = $derived(doing.lent);
  /** What is told of the pages: of a page, what was adjusted on it by hand comes first. */
  const telling = tellingOf();

  /** What is shown is of words that were marked, of a tie, or of several boxes, which have no way to them; or of what is taken. */
  const is = $derived.by(() => {
    const { marked, thing } = doing.on;
    if (marked) return 'words';
    return thing === 'tie' || thing === 'several' ? thing : 'taken';
  });
  const now = $derived(adjusting.now!);
  const about = $derived(adjusting.about);
  const path = $derived(
    is === 'taken' ? pathOf(now.way, about.pages[now.way.page - 1]?.on).slice(0, -1) : [],
  );
  const name = $derived(
    is === 'words'
      ? t('doing-words')
      : is === 'tie'
        ? t('pages-tie')
        : is === 'several'
          ? t('doing-together', { count: taking.several.length })
          : nameOf(now.way, about, now.there),
  );

  /** The cursor is in what is taken: the line that it is on is a step further in, and is come to from here. */
  const line = $derived(
    is === 'taken' && !!taking.follows && stepOf(now.way) === 'thing' && !!writing.line(),
  );
  /** The same of a line that the box prints itself, which the cursor is in: how that looks is a step further in. */
  const onward = $derived(is === 'taken' ? writing.onward() : null);
  /** Takes a step of the way in. In a text that is written in the cursor stays where it is. */
  function take(way: Way) {
    if (taking.follows && way.thing) writing.takeLine(stepOf(way) === 'line');
    else void taking.take(way);
  }

  // ---- its settings ----

  /** What is told of what is taken has not come yet. */
  const waits = $derived(
    (!!taking.taken || !!taking.several.length) && taking.known !== taking.takes,
  );
  let held: Group[] = [];
  const groups = $derived.by(() => {
    const all = adjusting.groups;
    return waits && !all.length ? held : (held = all);
  });
  /** What stands with *Applies to* itself, and what is asked for most. */
  const isWithApplies = ({ id, dials }: Group) => !id && dials[0]?.id === WITH_APPLIES;
  const withApplies = $derived(groups.find(isWithApplies)?.dials ?? []);
  const first = $derived(groups.filter((group) => !group.id && !isWithApplies(group)));
  /** The choices of the document stand first among what is said of all of it, and all its styles last. */
  const rest = $derived.by(() => {
    const named = groups.filter((group) => group.id);
    if (is !== 'taken' || !first.length || stepOf(now.way) !== 'document') return named;
    const own = (id: string, told: string) => ({
      id,
      name: t(`adjust-group-${id}`),
      dials: [],
      told,
    });
    return [own('choices', changing.told), ...named, own('styles', '')];
  });
  /** The kind that is taken, or that the paragraph that is taken is of, and what is said of it besides how it looks. */
  const kind = $derived.by(() => {
    if (is !== 'taken' || !first.length) return null;
    const { kind: over, thing } = now.way;
    const style = over
      ? over.id
      : stepOf(now.way) === 'thing' && thing?.kind === 'text' && thing.style;
    const id = style ? kindTaken(about, style) : undefined;
    return id ? { id, said: kindSaid(about.project, about.at, id) } : null;
  });
  /** The paragraph that is taken is written in, or several are: they can be given another kind. */
  const paragraphs = $derived(
    is === 'taken' && stepOf(now.way) === 'thing' && now.way.thing?.kind === 'text'
      ? writing.paragraphs
      : null,
  );
  const kindTold = $derived(
    kind &&
      (beginsTold(beginsRead(kind.said.begins, about).value) ||
        (kind.said.key && keyLabel(kindKeys(kind.said.key)))),
  );

  /** What is told of it and cannot be turned: how sharp an image is, how small a text was made, how much of it has no room. */
  const facts = $derived.by(() => {
    const all = factsOf(now.way, about, now.there).filter(
      ({ id }) => (!groups.length || ALWAYS_TOLD.includes(id)) && (id !== 'carries' || !contains),
    );
    const left = leftOver(pages.trouble, now.way.page, box?.name);
    return left ? [...all, { id: 'left-over', name: '', value: left }] : all;
  });
  const dots = $derived(now.told?.dots ?? null);
  const leads = $derived(taking.taken ? leadsOf(taking.taken, taking.look) : null);

  const box = $derived(stepOf(now.way) === 'box' ? now.there?.box : undefined);
  /** The box that is taken, where what it contains is chosen. */
  const contains = $derived(offersContains(box) ? box : null);

  function whereMenu(event: MouseEvent) {
    const place = adjusting.place;
    openMenu(
      event.currentTarget as HTMLElement,
      adjusting.places.map((one) => ({
        label: one.name,
        whole: true,
        checked: !!place && keyOf(one) === keyOf(place),
        disabled: !!one.off,
        action: () => adjusting.choose(one),
      })),
    );
  }

  // ---- finding one ----

  let sought = $state('');
  let active = $state(0);
  let field = $state<HTMLInputElement>();
  let body = $state<HTMLDivElement>();
  const uid = $props.id();
  const hits = $derived(
    sought.trim()
      ? found(
          sought,
          {
            now,
            about,
            on: (way) => adjusting.on(way),
            with: doing.on,
            can: (id, on) => doing.can(id, on),
            ofKind: kind ? { id: kind.id, ofWords: isOfWordsAlone(kind.said) } : undefined,
            together: adjusting.together[0],
            groups: adjusting.groups,
          },
          kindOf,
        )
      : [],
  );

  /** Shows something that stands in the panel once it is there: a setting, or an action. */
  async function show(css: string) {
    for (let turn = 0; turn < 40; turn++) {
      await tick();
      const at = body?.querySelector<HTMLElement>(css);
      if (at && !waits) {
        at.scrollIntoView?.({ block: 'nearest' });
        at.classList.add('sought');
        setTimeout(() => at.classList.remove('sought'), 1400);
        const inner = at.matches('button')
          ? at
          : at.querySelector<HTMLElement>('.field :is(input, button, select, [tabindex="0"])');
        inner?.focus({ preventScroll: true });
        return;
      }
      await new Promise((done) => setTimeout(done, 25));
    }
  }

  /** Goes to what was found, or does it. */
  function choose(hit: Hit) {
    if (!hit.can) return;
    const { what, way } = hit;
    sought = '';
    if (what.is === 'add') return add(what.id);
    if (what.is === 'action') {
      if (hit.on) {
        const asked = doing.asked(what.id, hit.on);
        if (asked.length && field) return openMenu(field, asked);
        doing.run(what.id, hit.on);
        return onkeys();
      }
      if (way) void taking.take(way);
      return void show(`[data-action="${what.id}"]`);
    }
    if (what.is === 'row') {
      const { group } = ROWS[what.id];
      if (group) panel.opened.add(group);
      if (!way) taking.letGo();
      else if (way !== taking.taken) void taking.take(way);
      return void show(ROWS[what.id].css);
    }
    if (what.group) panel.opened.add(what.group);
    if (way) {
      if (way !== taking.taken) void taking.take(way);
    } else if (!hit.together) taking.letGo();
    // What a contents has is one setting, with a row for each level.
    const row = `[data-setting="${what.id}"], [data-setting^="${what.id}/"]`;
    void show(`[data-group="${what.group}"] :is(${row})`);
  }

  /** What is found is shown from the first of it, which the keys are at, however far down what stood there was scrolled. */
  function onsought() {
    active = 0;
    if (body) body.scrollTop = 0;
  }

  function onfind(event: KeyboardEvent) {
    if (event.isComposing) return;
    const by = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (by && hits.length) active = (active + by + hits.length) % hits.length;
    else if (event.key === 'Enter' && hits[active]) choose(hits[active]);
    else return;
    event.preventDefault();
    event.stopPropagation();
    if (by)
      document.getElementById(`${uid}-found-${active}`)?.scrollIntoView?.({ block: 'nearest' });
  }

  /** Gives the field of the search the keys. */
  export const find = () => field?.focus();

  // ---- the panel as it was, and its keys ----

  onMount(() => {
    if (body) body.scrollTop = panel.top;
  });

  /**
   * Undo and redo are those of the pages also where a field has the cursor, as it keeps it when
   * what was written in it is said; but while something is written there they are of that.
   */
  function undoes(event: KeyboardEvent): boolean {
    const { ctrlKey, metaKey, altKey, shiftKey, target } = event;
    const letter = letterOf(event);
    if (!(ctrlKey || metaKey) || altKey || !['z', 'y'].includes(letter)) return false;
    if (event.defaultPrevented) return false;
    if (!(target as Element).matches('input, select, [contenteditable]')) return false;
    if ((target as HTMLElement).matches('[data-being-written], [data-find]')) return false;
    const { project } = about;
    if (letter === 'y' || shiftKey) project.redo();
    else project.undo();
    return true;
  }

  function onkeydown(event: KeyboardEvent) {
    if (undoes(event)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (event.key !== 'Escape' || event.defaultPrevented || !sought) return;
    event.preventDefault();
    event.stopPropagation();
    sought = '';
  }
</script>

<!-- The head of a group that is opened and closed: what it is called, whether something is said there, and what it is set to. -->
{#snippet head(id: string, name: string, told: string, said = false)}
  {@const open = panel.opened.has(id)}
  <button
    type="button"
    class="group"
    class:open
    aria-expanded={open}
    data-group-head={id}
    onclick={() => panel.toggle(id)}
  >
    <ChevronRight size={14} aria-hidden="true" />
    <span class="what">
      {name}
      {#if said}
        <span class="mark" title={t('adjust-said-here')}></span>
      {/if}
    </span>
    {#if !open}<span class="now">{told}</span>{/if}
  </button>
{/snippet}

<!-- The settings that are asked for most, and the others in their groups. -->
{#snippet asked()}
  {#each first as group, i (i)}
    <div data-group="">
      {#each group.dials as dial (dial.id)}<Row {adjusting} {dial} />{/each}
    </div>
  {/each}
{/snippet}
{#snippet others()}
  {#each rest as group (group.id)}
    {@render head(
      group.id,
      group.name,
      group.told,
      group.dials.some((dial) => adjusting.stands(dial).said),
    )}
    {#if panel.opened.has(group.id)}
      <div class="in" data-group={group.id}>
        {#if group.id === 'choices'}<Choices {changing} />{/if}
        {#if group.id === 'styles'}
          <StylesRows
            project={about.project}
            at={about.at}
            change={(what) => adjusting.change(what)}
            onlook={(kind) => taking.take({ over: 'kind', kind, page: doing.lent.pageNow() })}
          />
        {/if}
        {#each group.dials as dial (dial.id)}
          <Row {adjusting} {dial} alone={group.dials.length === 1 && UNDER.has(dial.of)} />
        {/each}
        {#if group.id === 'places' && canMove(box)}<Centre {moving} {onkeys} />{/if}
      </div>
    {/if}
  {/each}
{/snippet}

<!-- What is written here is no key of the pages. -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<section
  class="panel"
  data-undoes
  aria-label={name}
  data-panel-of={is === 'taken' ? stepOf(now.way) : is}
  {onkeydown}
>
  <header>
    <div class="top">
      <label class="find">
        <Search size={14} aria-hidden="true" />
        <input
          bind:this={field}
          type="text"
          role="combobox"
          autocomplete="off"
          spellcheck="false"
          placeholder={t('doing-panel')}
          aria-label={t('doing-panel')}
          aria-expanded={!!sought.trim()}
          aria-controls="{uid}-found"
          aria-activedescendant={hits.length ? `${uid}-found-${active}` : undefined}
          bind:value={sought}
          oninput={onsought}
          onkeydown={onfind}
          data-find
        />
        {#if sought}
          <button type="button" aria-label={t('adjust-find-clear')} onclick={() => (sought = '')}
            ><X size={13} /></button
          >
        {/if}
      </label>
      <IconButton label={t('common-close')} size="sm" data-panel-close onclick={onclose}>
        <X size={15} />
      </IconButton>
    </div>
    <div class="path">
      {#each path as way, i (i)}
        <button
          type="button"
          class="step"
          data-step={stepOf(way)}
          onmousedown={(event) => event.preventDefault()}
          onclick={() => take(way)}
        >
          {nameOf(way, about, adjusting.on(way))}
        </button>
        <ChevronRight size={11} aria-hidden="true" />
      {/each}
    </div>
    <h2>
      <span data-taken-name>{name}</span>
      {#if line}
        <ChevronRight size={11} aria-hidden="true" />
        <button
          type="button"
          class="step"
          data-step-in="line"
          onmousedown={(event) => event.preventDefault()}
          onclick={() => writing.takeLine(true)}>{t('pages-line')}</button
        >
      {:else if onward}
        <ChevronRight size={11} aria-hidden="true" />
        <button
          type="button"
          class="step"
          data-step-in="onward"
          onmousedown={(event) => event.preventDefault()}
          onclick={() => void taking.take(onward)}>{nameOf(onward, about)}</button
        >
      {/if}
    </h2>
    {#if is === 'taken' && (facts.length || dots !== null)}
      <p class="facts">
        {#each facts as fact (fact.id)}<span data-fact={fact.id}>{fact.name} {fact.value}</span
          >{/each}
        {#if dots !== null}<span data-fact="dots"
            >{t('adjust-dots', { count: Math.round(dots) })}</span
          >{/if}
      </p>
    {/if}
    {#if is === 'taken' && leads}
      <button type="button" class="leads" data-leads onclick={() => onfollow(leads)}>
        {#if 'address' in leads}<ExternalLink size={13} />{:else}<ArrowRight size={13} />{/if}
        <span>{leadTold(leads, about.pages, now.way.page)}</span>
      </button>
    {/if}
  </header>

  <div class="body" bind:this={body} onscroll={() => (panel.top = body?.scrollTop ?? 0)}>
    {#if sought.trim()}
      <FoundList {hits} {active} id="{uid}-found" onchoose={choose} />
    {:else}
      <Actions {doing} {onkeys} />
      {#if is === 'tie' && tying.tie}
        <TieRows {tying} tie={tying.tie} labels={about.pages} />
      {:else if is === 'several'}
        <Centre {moving} {onkeys} />
        <div inert={waits}>
          {@render asked()}
          <div class="groups">{@render others()}</div>
        </div>
      {:else if is === 'taken'}
        {#if paragraphs}
          <div class="kind">
            <Field name={t('pages-kind')} row="kind">
              <ParagraphKind
                project={about.project}
                element={paragraphs.element}
                selection={paragraphs}
                field
              />
            </Field>
          </div>
        {/if}
        {#if adjusting.place && (taking.taken || adjusting.places.length > 1)}
          <div class="applies">
            <span class="of">{t('doing-applies-to')}</span>
            <button
              type="button"
              class="where"
              aria-haspopup="menu"
              aria-label={t('pages-holds', { place: adjusting.place.name })}
              disabled={adjusting.places.length < 2}
              data-holds={keyOf(adjusting.place)}
              onclick={whereMenu}
            >
              <span>{adjusting.place.name}</span>
              <ChevronDown size={12} />
            </button>
          </div>
        {/if}
        <div inert={waits}>
          {#if withApplies.length}
            <div class="with-applies" data-group="">
              {#each withApplies as dial (dial.id)}<Row {adjusting} {dial} />{/each}
            </div>
          {/if}
          {#if stepOf(now.way) === 'page'}
            <PageRows {doing} page={now.way.page} {onkeys} />
            <PageDesign {taking} {adjusting} {onkeys} />
            {#if telling}<AdjustedHere page={now.way.page} {about} />{/if}
          {/if}
          {#if contains}
            <Contains {adjusting} box={contains} {onkeys} onwrite={doing.lent.write} />
            <InStep {adjusting} box={contains} {onkeys} />
          {/if}
          <PlacedRows {adjusting} {taking} {onkeys} />
          {#if box && adjusting.through}<BoxOf through={adjusting.through} />{/if}
          {#if box}
            <AddPages {adjusting} {onkeys} />
            <OnPages {adjusting} {onkeys} />
          {/if}
          {#if isNumberBox(about.project, box)}
            <PageNumbersRows {adjusting} page={now.way.page} {onkeys} />
          {/if}
          {#if !taking.taken}
            <TypeRow project={about.project} at={about.at} onchoose={ontypes} />
          {/if}
          {@render asked()}
          <ShortCaption {adjusting} />
          {#if !taking.taken}<NewTextsIn {adjusting} {onkeys} />{/if}
          <div class="groups">
            {#if kind}
              {@const { id, said } = kind}
              {@render head(
                'kind',
                t(isOfWordsAlone(said) ? 'editor-words-kind' : 'adjust-group-kind'),
                kindTold || '',
              )}
              {#if panel.opened.has('kind')}
                <div class="in" data-group="kind">
                  <KindRows
                    project={about.project}
                    at={about.at}
                    kind={id}
                    {said}
                    onsay={(changes) =>
                      adjusting.change(() => sayKind(about.project, about.at, id, changes))}
                  />
                </div>
              {/if}
            {/if}
            {@render others()}
          </div>
        </div>
      {/if}
    {/if}
  </div>

  <Layers lent={doing.lent} state={panel} {onkeys} />
</section>

<style>
  .panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: var(--paper);
    color: var(--ink);
    font-size: var(--text-sm);
  }
  header {
    flex: none;
    padding: 8px 16px 8px;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-right: -6px;
  }
  .find {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 7px;
    min-width: 0;
    height: 30px;
    padding: 0 9px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink-3);
  }
  .find:focus-within {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  .find input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: none;
    background: none;
    color: var(--ink);
    font: inherit;
  }
  .find button {
    display: inline-flex;
    padding: 2px;
    border: 0;
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  /* As high where there is no way in, so that the name stands at the same place whatever is taken. */
  .path {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1px 3px;
    min-height: 19px;
    margin: 9px 0 1px -3px;
    color: var(--ink-4);
    font-size: var(--text-xs);
  }
  .path :global(svg) {
    flex: none;
  }
  .step {
    max-width: 22ch;
    padding: 1px 3px;
    overflow: hidden;
    border: 0;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-3);
    font: inherit;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
  }
  .step:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  h2 {
    display: flex;
    align-items: center;
    gap: 1px 3px;
    min-width: 0;
    margin: 0;
  }
  h2 > span {
    min-width: 0;
    overflow: hidden;
    font-size: var(--text-lg);
    font-weight: 650;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  /* The line that the cursor is on, a step further in than the paragraph. */
  h2 > .step {
    font-size: var(--text-xs);
    font-weight: 400;
  }
  h2 > :global(svg) {
    flex: none;
    margin-inline-start: 4px;
    color: var(--ink-4);
  }
  .kind {
    margin-bottom: 8px;
  }
  .applies {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0 0 8px;
  }
  .applies .of {
    flex: none;
    color: var(--ink-3);
  }
  .where {
    display: inline-flex;
    flex: 1;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    min-width: 0;
    height: 28px;
    padding: 0 8px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .where:hover:not(:disabled) {
    border-color: var(--line-strong);
  }
  .where:disabled {
    cursor: default;
  }
  .where:disabled :global(svg) {
    display: none;
  }
  .where span,
  .leads span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .where :global(svg),
  .leads :global(svg) {
    flex: none;
  }
  .facts {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 14px;
    margin: 4px 0 0;
    color: var(--ink-3);
  }
  .leads {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    max-width: 100%;
    margin: 4px 0 0 -6px;
    padding: 3px 6px;
    border: 0;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-2);
    font: inherit;
    cursor: pointer;
  }
  .leads:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .body {
    flex: 1;
    min-height: 0;
    padding: 0 16px 24px;
    overflow-x: hidden;
    overflow-y: auto;
  }
  .groups {
    margin-top: 10px;
  }
  .group {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    min-height: 34px;
    padding: 4px 0;
    border: 0;
    border-bottom: 1px solid var(--line);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .group:hover {
    color: var(--accent-strong);
  }
  .group > :global(svg) {
    flex: none;
    color: var(--ink-3);
    transition: transform var(--fast) var(--ease);
  }
  .group.open > :global(svg) {
    transform: rotate(90deg);
  }
  .group.open {
    border-bottom-color: transparent;
    color: var(--accent-strong);
  }
  .what {
    flex: none;
    font-weight: 600;
  }
  .mark {
    display: inline-block;
    width: 6px;
    height: 6px;
    margin-left: 4px;
    border-radius: 50%;
    background: var(--accent);
    vertical-align: middle;
  }
  .now {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    color: var(--ink-3);
    text-align: end;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .in {
    margin: 0 0 8px 20px;
  }
  /* What was found and gone to is lit for a moment. */
  .body :global([data-setting].sought) {
    border-radius: var(--radius-s);
    animation: sought 1.4s ease-out;
  }
  @keyframes sought {
    0%,
    40% {
      background: var(--accent-soft);
      box-shadow: 0 0 0 4px var(--accent-soft);
    }
  }
</style>
