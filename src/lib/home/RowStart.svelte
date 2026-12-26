<script lang="ts">
  /**
   * The start of the row at the top of the window: the house, then the
   * list's button. It stands in the head of the pane at the left while that
   * is shown, else at the left end of the row over the view.
   */
  import House from '@lucide/svelte/icons/house';
  import PanelLeft from '@lucide/svelte/icons/panel-left';
  import { listPane, toggleProjectsPane } from '$lib/sides/list.svelte';
  import { t } from '$lib/i18n';
  import { router } from '$lib/state/router.svelte';
  import { settingsUi } from '$lib/shell/settings-ui.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import { keysFor } from '$lib/shell/keys.svelte';

  const view = $derived(router.route.view);
  /** The house is of the documents, the surfaces and the start screen. */
  const atHome = $derived(view !== 'library' && view !== 'files' && view !== 'settings');

  /** The house goes back to the project shown last, where it was; else to the start screen. */
  function toProjects(event: MouseEvent) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    settingsUi.hide();
    router.go(router.lastProject ?? { view: 'home' });
  }
</script>

<div class="row-start" data-row-start>
  <a
    href="#/"
    class="place"
    class:current={atHome}
    aria-label={t('shell-projects')}
    data-place="projects"
    onclick={toProjects}
    use:tooltip={{ text: t('shell-projects') }}
  >
    <House size={17} strokeWidth={1.7} />
  </a>
  <button
    type="button"
    class="place"
    class:current={listPane.shown}
    aria-label={t('home-pane-toggle')}
    aria-pressed={listPane.shown}
    data-place="list"
    data-projects-button
    use:tooltip={{ text: t('home-pane-toggle'), shortcut: keysFor('projects-pane') }}
    onclick={toggleProjectsPane}
  >
    <PanelLeft size={17} strokeWidth={1.7} />
  </button>
</div>

<style>
  .row-start {
    display: flex;
    align-items: center;
    flex: none;
    gap: 2px;
    padding: 0 6px;
  }
</style>
