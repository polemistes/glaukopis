<script lang="ts">
  /**
   * The button beside a font that adds one for a script to it (`fonts/said.ts`). It opens a menu of the scripts that
   * have none there yet, those that the document has letters of first. What is added is the font itself, until
   * another is chosen (`FontsForScripts.svelte`).
   */
  import Plus from '@lucide/svelte/icons/plus';
  import type { FontSaid, Scripts } from '$lib/api/pages';
  import { familyOf, scriptsOf, withScript } from '$lib/fonts/said';
  import { languages, scriptName, t } from '$lib/i18n';
  import IconButton from './IconButton.svelte';
  import { openMenu, type MenuItem } from './menu.svelte';

  interface Props {
    font: FontSaid;
    /** The scripts that there are: asked as the menu is opened. */
    scripts: () => Promise<Scripts | null>;
    onchange: (font: FontSaid) => void;
  }

  let { font, scripts, onchange }: Props = $props();

  async function open(event: MouseEvent) {
    const button = event.currentTarget as HTMLElement;
    const there = await scripts();
    if (!there || !button.isConnected) return;
    const { compare } = new Intl.Collator(languages.current);
    const items = (codes: readonly string[]): MenuItem[] =>
      codes
        .filter((script) => !Object.hasOwn(scriptsOf(font), script))
        .map((script) => ({
          label: scriptName(script),
          action: () => onchange(withScript(font, script, familyOf(font))),
        }))
        .sort((a, b) => compare(a.label, b.label));
    const used = there.used.map(({ script }) => script);
    const others = there.all.filter((script) => !used.includes(script));
    openMenu(button, [...items(used), { kind: 'separator' }, ...items(others)]);
  }
</script>

<IconButton
  label={t('dials-font-add-script')}
  size="sm"
  aria-haspopup="menu"
  data-add-script
  onclick={open}
>
  <Plus size={14} />
</IconButton>
