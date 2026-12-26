/**
 * The ways a place is opened, as every menu of something that can be shown has them: in the window as
 * it is, and in a window of its own.
 */

import AppWindow from '@lucide/svelte/icons/app-window';
import SquareArrowOutUpRight from '@lucide/svelte/icons/square-arrow-out-up-right';
import { t } from '$lib/i18n';
import { formatRoute, type Route } from '$lib/state/router.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { newWindow } from './list.svelte';

/** *Open* and *Open in a new window*. What is `here`, shown where one is, is not opened again. */
export function openItems(place: Route, here: boolean, open: () => void): MenuItem[] {
  return [
    {
      label: t('home-open'),
      icon: SquareArrowOutUpRight,
      hint: here ? t('home-open-now') : undefined,
      disabled: here,
      action: open,
    },
    {
      label: t('home-open-window'),
      icon: AppWindow,
      action: () =>
        void newWindow(formatRoute(place)).catch((error) => notifyError(t('home-failed'), error)),
    },
  ];
}
