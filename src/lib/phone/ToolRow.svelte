<script lang="ts">
  /**
   * The row of tools at the foot of a text written on the phone, and so over
   * the keyboard: the one row of every place a text is written in
   * (`editor/WritingTools.svelte`, record 0163), told that it is pressed by a
   * finger in little room, that the phone writes no settings and checks no
   * spelling, and that pictures come by the phone's own way. Undo and Redo
   * stand between Italic and More; *Picture* and *Photograph* at its end.
   * The row is one line that never scrolls, whole on a phone 360 pixels
   * wide: the four buttons of the phone are 40 pixels, as the row's own
   * are for a finger. A press keeps the cursor in the text and the keyboard up: the
   * buttons refuse the press its usual effect, and a menu of the row leaves
   * the focus where it is. Picture and Photograph are there to be pressed
   * whether the text has the cursor or not, and not while a file is being
   * taken in.
   *
   * Those two press a hidden field of files: the system's picker of
   * pictures, several at once, and the phone's camera, which on a computer
   * is the dialog of files, since nothing there takes a photograph for a
   * page. The files are handed on with the tool they came by; what is made
   * of them, a picture in the text each, is the place's (`WritePlace`).
   */
  import Camera from '@lucide/svelte/icons/camera';
  import ImageIcon from '@lucide/svelte/icons/image';
  import Redo2 from '@lucide/svelte/icons/redo-2';
  import Undo2 from '@lucide/svelte/icons/undo-2';
  import WritingTools from '$lib/editor/WritingTools.svelte';
  import { t } from '$lib/i18n';
  import IconButton from '$lib/ui/IconButton.svelte';
  import type { FileTool } from './tools';

  interface Props {
    canUndo: boolean;
    canRedo: boolean;
    /** Whether a file is being taken in: the two that take files are not there to be pressed. */
    taking?: boolean;
    onundo: () => void;
    onredo: () => void;
    /** Files chosen or photographed. */
    ontake: (files: File[], from: FileTool) => void;
  }

  let { canUndo, canRedo, taking = false, onundo, onredo, ontake }: Props = $props();

  /** The hidden fields of files, by the tool that presses them. */
  const fields: Record<FileTool, HTMLInputElement | undefined> = {
    file: undefined,
    photograph: undefined,
  };
  /** The press keeps the cursor where it is, and the keyboard up. */
  const keep = (event: MouseEvent) => event.preventDefault();

  /** Presses the field of a tool: the picker or the camera opens. */
  function open(tool: FileTool) {
    fields[tool]?.click();
  }

  /** The files a field has been given are handed on, and the field is emptied so that the same file can be chosen again. */
  function chosen(tool: FileTool, event: Event) {
    const field = event.currentTarget as HTMLInputElement;
    const files = Array.from(field.files ?? []);
    field.value = '';
    if (files.length) ontake(files, tool);
  }
</script>

<div class="tools" data-phone-tools>
  <WritingTools project={null} narrow finger alone pictures={false}>
    {#snippet middle()}
      <IconButton
        label={t('common-undo')}
        side="top"
        disabled={!canUndo}
        data-phone-tool="undo"
        onmousedown={keep}
        onclick={onundo}><Undo2 size={20} /></IconButton
      >
      <IconButton
        label={t('notebook-redo')}
        side="top"
        disabled={!canRedo}
        data-phone-tool="redo"
        onmousedown={keep}
        onclick={onredo}><Redo2 size={20} /></IconButton
      >
    {/snippet}
    {#snippet end()}
      <IconButton
        label={t('phone-picture-or-file')}
        side="top"
        disabled={taking}
        data-phone-tool="file"
        onmousedown={keep}
        onclick={() => open('file')}><ImageIcon size={20} /></IconButton
      >
      <IconButton
        label={t('phone-photograph')}
        side="top"
        disabled={taking}
        data-phone-tool="photograph"
        onmousedown={keep}
        onclick={() => open('photograph')}><Camera size={20} /></IconButton
      >
    {/snippet}
  </WritingTools>
  <input
    bind:this={fields.file}
    type="file"
    accept="image/*"
    multiple
    hidden
    data-phone-input="file"
    onchange={(event) => chosen('file', event)}
  />
  <input
    bind:this={fields.photograph}
    type="file"
    accept="image/*"
    capture="environment"
    hidden
    data-phone-input="photograph"
    onchange={(event) => chosen('photograph', event)}
  />
</div>

<style>
  .tools {
    flex: none;
    padding: 0 6px;
    border-top: 1px solid var(--line);
    background: var(--paper);
  }
  /* As wide as the row's own buttons for a finger, not the 44 of the phone's other buttons: so the row is whole at 360 pixels. */
  .tools :global(.icon-button[data-phone-tool]) {
    width: 40px;
    height: 40px;
  }
</style>
