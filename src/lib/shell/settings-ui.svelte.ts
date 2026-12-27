/**
 * Whether the settings are open. They are a window laid over whatever view
 * is open, so that closing them leaves the view as it was: the gear in the row
 * and Ctrl+, open and close it, and the old place `#/settings` opens it over
 * the projects. One window lies over the view at a time: opening the
 * settings closes Help.
 */
import { leaveField } from '$lib/util/leave-field';
import { helpUi } from './help-ui.svelte';

class SettingsUi {
  open = $state(false);

  show() {
    helpUi.hide();
    this.open = true;
  }

  hide() {
    // By a key too: there is no Save in the settings, and what is being written in a field of them is kept as it is left.
    if (this.open) leaveField();
    this.open = false;
  }

  toggle() {
    if (this.open) this.hide();
    else this.show();
  }
}

export const settingsUi = new SettingsUi();
