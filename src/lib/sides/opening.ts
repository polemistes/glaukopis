/**
 * The ways a place is opened, as every menu of something that can be shown has them: in the window as
 * it is, and in a window of its own.
 */

import AppWindow from '@lucide/svelte/icons/app-window';
import Columns2 from '@lucide/svelte/icons/columns-2';
import SquareArrowOutUpRight from '@lucide/svelte/icons/square-arrow-out-up-right';
import { t } from '$lib/i18n';
import { formatRoute, type Route } from '$lib/state/router.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { newWindow } from './list.svelte';

/**
 * *Open*, *Open beside* where there is something to stand beside, and *Open in a new window*. What is
 * `here`, shown where one is, is not opened again.
 */
export function openItems(
  place: Route,
  here: boolean,
  open: () => void,
  beside?: () => void,
): MenuItem[] {
  return [
    {
      label: t('home-open'),
      icon: SquareArrowOutUpRight,
      hint: here ? t('home-open-now') : undefined,
      disabled: here,
      action: open,
    },
    ...(beside && !here
      ? [{ label: t('home-open-beside'), icon: Columns2, action: beside } as MenuItem]
      : []),
    {
      label: t('home-open-window'),
      icon: AppWindow,
      action: () =>
        void newWindow(formatRoute(place)).catch((error) => notifyError(t('home-failed'), error)),
    },
  ];
}
