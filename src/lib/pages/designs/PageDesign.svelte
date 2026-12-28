<script lang="ts">
  /**
   * The design of a page that is taken, in the panel beside the pages: what it is made by, which,
   * pressed, shows the designs of the document as small pages. Pointing at one
   * shows the page made by it in its place (`Designing.svelte`); choosing one
   * writes it, for this page alone or for every page like it. The last is a new
   * design, made of the page as it is, by a name the writer gives it; of a page
   * laid by hand that stands under the small pages at once.
   *
   * Where the page cannot be laid by hand its design is told all the same, and is grey. Nothing of it
   * outside a view of pages (`designsHere`).
   */
  import Plus from '@lucide/svelte/icons/plus';
  import { untrack } from 'svelte';
  import type { DesignShown } from '$lib/api/pages';
  import { designSaidIn } from '$lib/document/designs';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Opened from '$lib/ui/Opened.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import TextField from '$lib/ui/TextField.svelte';
  import type { Adjusting } from '../adjusting.svelte';
  import Field from '../panel/Field.svelte';
  import type { Taking } from '../taking.svelte';
  import { stepOf } from '../ways';
  import { designName } from '../names';
  import { holdsOf, laidWord, smallOf } from './designs';
  import { designsHere } from './designs.svelte';
  import SmallPage from './SmallPage.svelte';

  interface Props {
    taking: Taking;
    adjusting: Adjusting;
    /** Gives the pages the keys, when something has been done here. */
    onkeys: () => void;
  }

  let { taking, adjusting, onkeys }: Props = $props();

  const designs = designsHere();
  const page = $derived(taking.taken && stepOf(taking.taken) === 'page' ? taking.taken.page : null);
  const of = $derived(page ? adjusting.about.pages[page - 1] : undefined);
  const laid = $derived(of?.laid);

  $effect(() => {
    if (designs && of) void designs.read();
  });

  const now = $derived(
    designs && page
      ? laidWord(
          laid,
          designSaidIn(designs.project, designs.at),
          designs.list,
          taking.maps.get(page)?.design,
        )
      : null,
  );
  const holds = $derived(designs && laid ? holdsOf(laid, designs.list) : null);

  let open = $state(false);
  /** Whether what is chosen holds for every page like this one. */
  let every = $state(false);
  /** Whether a new design is being made of a page that is not laid by hand. */
  let making = $state(false);
  let name = $state('');

  $effect(() => {
    if (open) return;
    untrack(() => {
      designs?.letGo();
      making = false;
      name = '';
    });
  });
  // Another page taken is another choice.
  $effect(() => {
    void page;
    untrack(() => {
      open = false;
      every = false;
    });
  });

  /** The page as a small page of its boxes, without what they contain; nothing before its map has come. */
  const small = $derived.by((): DesignShown | null => {
    if (!page || !of || !(laid?.own || making)) return null;
    const map = taking.maps.get(page);
    return map ? smallOf(map, of.width, of.height) : null;
  });

  function point(design: string | null) {
    if (designs && page) designs.point(page, design, every);
  }

  async function choose(design: string) {
    if (!designs || !page) return;
    open = false;
    const to = await designs.choose(page, design, every);
    if (to) taking.take({ page: to });
    onkeys();
  }

  async function make() {
    if (!designs || !page || !name.trim()) return;
    const at = page;
    const called = name;
    open = false;
    const to = await designs.make(at, called);
    if (to) taking.take({ page: to });
    onkeys();
  }
</script>

{#snippet face()}
  <span class="now" data-design-now={now?.name ?? ''}>{now?.word}</span>
{/snippet}

{#if designs && of && now}
  <div data-page-design>
    <Field name={t('pages-design')} off={!laid}>
      <Opened label={t('pages-design')} {face} width={436} disabled={!laid} bind:open>
        <div class="inside" data-designs>
          {#if holds}
            <Segmented
              size="sm"
              label={t('pages-design-holds')}
              value={every ? 'every' : 'here'}
              options={[
                { value: 'here', label: holds[0].label },
                // One that follows the text is like no other.
                { value: 'every', label: holds[1].label, disabled: !!laid?.follows },
              ]}
              onchange={(value) => (every = value === 'every')}
            />
          {/if}
          <div class="grid" role="listbox" aria-label={t('pages-design-all')}>
            {#each designs.list as design (design.name)}
              {@const chosen = design.name === now.name}
              <button
                type="button"
                class="one"
                class:chosen
                role="option"
                aria-selected={chosen}
                data-design={design.name}
                onpointerenter={() => point(design.name)}
                onpointerleave={() => point(null)}
                onfocus={() => point(design.name)}
                onblur={() => point(null)}
                onclick={() => void choose(design.name)}
              >
                <SmallPage {design} />
                <span class="word">{designName(design.name, design.called)}</span>
              </button>
            {/each}
            <button
              type="button"
              class="one new"
              data-design-new
              aria-pressed={making}
              onclick={() => (making = true)}
            >
              <span
                class="plus"
                style:height="{of ? Math.round((92 * of.height) / of.width) : 120}px"
                ><Plus size={18} /></span
              >
              <span class="word">{t('pages-design-new')}</span>
            </button>
          </div>
          {#if laid?.own || making}
            <div class="make" data-design-make>
              {#if small}<SmallPage design={small} width={84} />{/if}
              <form
                onsubmit={(event) => {
                  event.preventDefault();
                  void make();
                }}
              >
                <TextField
                  size="sm"
                  label={t('pages-design-of-page')}
                  bind:value={name}
                  data-design-name
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={!name.trim()}
                  data-design-make-it
                >
                  {t('pages-design-make')}
                </Button>
              </form>
            </div>
          {/if}
        </div>
      </Opened>
    </Field>
  </div>
{/if}

<style>
  .now {
    max-width: 24ch;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .inside {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 10px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px 6px;
    max-height: 400px;
    overflow: auto;
  }
  .one {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    min-width: 0;
    padding: 6px 4px;
    border: 1px solid transparent;
    border-radius: var(--radius-m);
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-xs);
    cursor: pointer;
  }
  .one:hover,
  .one:focus-visible {
    background: var(--paper-hover);
    outline: none;
  }
  .one.chosen {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-weight: 600;
  }
  .word {
    max-width: 100%;
    overflow-wrap: anywhere;
    text-align: center;
  }
  .plus {
    display: grid;
    place-items: center;
    width: 92px;
    border: 1px dashed var(--line-strong);
    border-radius: 2px;
    color: var(--ink-3);
  }
  .make {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    padding-top: 10px;
    border-top: 1px solid var(--line);
  }
  form {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  form :global(.field) {
    width: 100%;
  }
</style>
