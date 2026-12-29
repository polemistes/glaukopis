/**
 * A font chosen for the letters of a script that another lacks some of on the pages (`remarks.ts`), wherever that is said
 * (`document/fonts-said.ts`): in a menu of the fonts that have every one that the document has, under whose they are.
 * Which these are is asked as the menu is opened.
 */

import { familyKey, fonts, grouped, whoseTold } from '$lib/fonts/fonts.svelte';
import { languages, t } from '$lib/i18n';
import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
import type { Adjusting } from '../adjusting.svelte';

export async function chooseFontFor(
  lacks: string,
  script: string,
  button: HTMLElement,
  adjusting: Pick<Adjusting, 'carried' | 'fontsFor' | 'sayFontFor'>,
): Promise<void> {
  const [found, list] = await Promise.all([
    adjusting.fontsFor(script),
    fonts.listed().catch(() => []),
  ]);
  if (!found || !button.isConnected) return;
  const has = new Set(found.map(familyKey));
  const items = grouped(list, adjusting.carried, languages.current).flatMap(
    ({ whose, families }): MenuItem[] => {
      const those = families.filter((family) => has.has(familyKey(family)));
      return those.length
        ? [
            { kind: 'heading', label: whoseTold(whose) },
            ...those.map((family) => ({
              label: family,
              action: () => adjusting.sayFontFor(lacks, script, family),
            })),
          ]
        : [];
    },
  );
  const none: MenuItem = { label: t('dials-font-not-found'), disabled: true, action: () => {} };
  openMenu(button, items.length ? items : [none]);
}
