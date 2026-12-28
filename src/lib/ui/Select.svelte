<script lang="ts" generics="T extends string">
  /**
   * A list to choose from, which looks the same wherever it stands. What is seen of it is drawn here: the web view
   * cuts a name it has no room for in the middle, and draws the rest as the system has it. Under that lies the web
   * view's own chooser, which takes the press and the keys and opens the list: so the list itself is the system's,
   * and on a phone the one its other apps have.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import type { HTMLSelectAttributes } from 'svelte/elements';

  interface Option {
    value: T;
    label: string;
    group?: string;
    /** It is grey, and cannot be chosen. */
    disabled?: boolean;
    /** It does something, as opening a window, and is no value: what was chosen stays. */
    acts?: boolean;
  }

  interface Props extends Omit<HTMLSelectAttributes, 'value' | 'size' | 'onchange' | 'disabled'> {
    value: T;
    options: Option[];
    label?: string;
    /** The name a screen reader gives it, where no label is shown. */
    ariaLabel?: string;
    /** `lg` is as large as a finger wants it. */
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    /** What is chosen already can be chosen once more, and is told: it goes for others too, which have something else. */
    again?: boolean;
    onchange?: (value: T) => void;
  }

  let {
    value = $bindable(),
    options,
    label,
    ariaLabel,
    size = 'md',
    disabled = false,
    again = false,
    onchange,
    id,
    ...rest
  }: Props = $props();

  const uid = $props.id();
  const its = $derived(id ?? `select-${uid}`);

  const groups = $derived.by(() => {
    const out: { name: string | undefined; options: Option[] }[] = [];
    for (const option of options) {
      const last = out[out.length - 1];
      if (last && last.name === option.group) last.options.push(option);
      else out.push({ name: option.group, options: [option] });
    }
    return out;
  });
  const chosen = $derived(options.find((o) => o.value === value));

  function choose(select: HTMLSelectElement) {
    const taken = select.value as T;
    if (options.find((o) => o.value === taken)?.acts) select.value = value;
    else value = taken;
    onchange?.(taken);
  }

  /**
   * The web view tells of what is chosen only where that is another than was chosen as the list opened: so nothing is then,
   * which is not seen, as the face is drawn here. Where one goes from the list without choosing, what was chosen is so again.
   */
  const opens = (select: HTMLSelectElement) => (select.selectedIndex = -1);
  function back(select: HTMLSelectElement) {
    if (select.selectedIndex < 0) select.value = value;
  }
  const OPENING = new Set([' ', 'Enter', 'F4']);
  const once = {
    onmousedown: (event: MouseEvent) => opens(event.currentTarget as HTMLSelectElement),
    onkeydown: (event: KeyboardEvent) => {
      const select = event.currentTarget as HTMLSelectElement;
      const isOpening =
        OPENING.has(event.key) || (event.altKey && /^Arrow(Up|Down)$/.test(event.key));
      if (isOpening) opens(select);
      else back(select);
    },
    onblur: (event: FocusEvent) => back(event.currentTarget as HTMLSelectElement),
  };
</script>

{#snippet one(option: Option)}
  <option value={option.value} disabled={option.disabled}>{option.label}</option>
{/snippet}

<div class="field {size}">
  {#if label}<label for={its}>{label}</label>{/if}
  <div class="box">
    <select
      {...rest}
      {...again ? once : {}}
      id={its}
      aria-label={label ? undefined : ariaLabel}
      {value}
      {disabled}
      onchange={(e) => choose(e.currentTarget)}
    >
      {#each groups as group}
        {#if group.name}
          <optgroup label={group.name}>
            {#each group.options as option (option.value)}{@render one(option)}{/each}
          </optgroup>
        {:else}
          {#each group.options as option (option.value)}{@render one(option)}{/each}
        {/if}
      {/each}
      <!-- A value among none of the options, such as a font removed since, is shown as it is, not as an empty chooser. -->
      {#if !chosen}
        <option {value}>{value}</option>
      {/if}
    </select>
    <span class="face" aria-hidden="true">
      <span class="face-text">{chosen?.label ?? value}</span>
      <ChevronDown size={14} />
    </span>
  </div>
</div>

<style>
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }
  label {
    font-size: var(--text-sm);
    font-weight: 500;
    color: var(--ink-2);
  }
  .box {
    position: relative;
    display: flex;
    min-width: 0;
    align-items: center;
  }
  select {
    appearance: none;
    -webkit-appearance: none;
    width: 100%;
    min-width: 0;
    /* WebKit lays out the options as wide as the longest is, past the
       chooser: they would widen what it stands in, and have it scroll. */
    overflow-x: clip;
    height: var(--control-h);
    padding: 0 28px 0 9px;
    border: 1px solid transparent;
    /* It is there to be pressed and to have the focus: what is seen is drawn after it. */
    opacity: 0;
    cursor: pointer;
  }
  .face {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 0 8px 0 9px;
    background: var(--paper-raised);
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    pointer-events: none;
  }
  .face-text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .face :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .sm :is(select, .face) {
    height: 26px;
    font-size: var(--text-sm);
  }
  .lg :is(select, .face) {
    height: 44px;
    padding-left: 12px;
  }
  select:is(:focus-visible, :global([data-by-keys]):focus) + .face {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  select:disabled {
    cursor: default;
  }
  select:disabled + .face {
    opacity: 0.5;
  }
</style>
