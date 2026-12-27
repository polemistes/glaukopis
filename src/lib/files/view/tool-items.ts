/**
 * What can be done with one file of the library: one list,
 * made here for a file of each type, shown in its pane as rows and as the
 * menu of the file in the list, the same and in the same order. In groups:
 *
 * - **looking**: View, Open in another program (or in the program chosen
 *   for its type), Open with…, Show in the file manager;
 * - **out of the library**: Add to a project's tabs…, Copy, Print…,
 *   Export…;
 * - **what its type allows**: of a PDF, Make searchable…, Import the text as
 *   a map…, Make smaller…, Make a copy without…, Pages to the Inbox…; of an
 *   image, Import the text as a map…, Without its details; of a document,
 *   Bring in as elements…;
 * - **its references**: Find its reference…, Assign to a reference…, which
 *   the pane shows under *References* and the menu among the tools;
 * - **the file itself**: Rename, Name by the reference, Move…, Remove.
 *
 * A tool is done at once, or opens a menu of its own: a submenu in the
 * list's menu, a menu under the row in the pane.
 */

import Copy from '@lucide/svelte/icons/copy';
import Eraser from '@lucide/svelte/icons/eraser';
import ExternalLink from '@lucide/svelte/icons/external-link';
import Eye from '@lucide/svelte/icons/eye';
import FileSearch from '@lucide/svelte/icons/file-search';
import FolderInput from '@lucide/svelte/icons/folder-input';
import FolderOpen from '@lucide/svelte/icons/folder-open';
import FolderOutput from '@lucide/svelte/icons/folder-output';
import Link from '@lucide/svelte/icons/link';
import MapIcon from '@lucide/svelte/icons/map';
import Network from '@lucide/svelte/icons/network';
import PanelRight from '@lucide/svelte/icons/panel-right';
import PenLine from '@lucide/svelte/icons/pen-line';
import Printer from '@lucide/svelte/icons/printer';
import ScanText from '@lucide/svelte/icons/scan-text';
import Tag from '@lucide/svelte/icons/tag';
import Trash2 from '@lucide/svelte/icons/trash-2';
import type { Component } from 'svelte';
import { fileWithoutDetails, type FileView } from '$lib/api/files';
import { t } from '$lib/i18n';
import { keysFor } from '$lib/shell/keys.svelte';
import { pagesItems } from '$lib/notebook/pdf-pages.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError, notifyOk } from '$lib/ui/toast.svelte';
import { fileEnding } from '$lib/util/file-name';
import { anyProject, tabsItems } from '$lib/sides/show';
import { copyWithoutItems } from '../tools/copy-without.svelte';
import { openLabel, openStored, typeOf } from '../tools/open-with.svelte';
import { canCopy, copyFiles, openWithItem, outwardOf, revealFile } from '../tools/outward';
import { smallerItems } from '../tools/smaller.svelte';
import { files } from '../store.svelte';
import { bringInFile } from '$lib/documents/bring-in-file';
import { exportFiles, findReference, nameByReference, removeFile } from '../tools/doing.svelte';

export interface FileTool {
  /** What it is, for the tests and the scripts. */
  id: string;
  label: string;
  icon?: Component<{ size?: number | string }>;
  /** Done at once. */
  run?: () => void;
  /** Or a menu of its own. */
  items?: () => MenuItem[];
  disabled?: boolean;
  danger?: boolean;
  shortcut?: string;
}

export type ToolGroupId = 'looking' | 'out' | 'type' | 'references' | 'file';

export interface ToolGroup {
  id: ToolGroupId;
  tools: FileTool[];
}

/** What the tools ask of the view they are shown in. */
export interface ToolsHost {
  /** Shows a PDF or an image on the side of the details. */
  view?: (hash: string) => void;
  /** Prints a PDF or an image through the system's dialog. */
  print?: (hash: string) => void;
  /** Begins renaming the file by its name at the head of its pane. */
  rename: (hash: string) => void;
  /** The folders the files can be moved to, as a menu. */
  folders: (hashes: string[]) => MenuItem[];
  /** Asks for a reference to give the file to (`ReferenceChooser.svelte`). */
  assign: (file: FileView) => void;
  /** Opens a dialog over the view: Make searchable…, Import the text as a map…. */
  dialog: (kind: 'searchable' | 'map', file: FileView) => void;
  /** Another file is to be shown in its place: a copy without its details. */
  replaced?: (hash: string) => void;
  /** The file has been removed. */
  removed?: () => void;
}

/** A tool made of an item of a menu that the rest of the window offers too. */
function fromItem(id: string, item: MenuItem): FileTool | null {
  if (item.kind === 'separator' || item.kind === 'heading') return null;
  if (item.kind === 'submenu')
    return { id, label: item.label, icon: item.icon, items: () => item.items };
  return {
    id,
    label: item.label,
    icon: item.icon,
    run: item.action,
    disabled: item.disabled,
    danger: item.danger,
  };
}

function fromItems(ids: string[], items: MenuItem[]): FileTool[] {
  return items.flatMap((item, i) => fromItem(ids[i] ?? `tool-${i}`, item) ?? []);
}

/** Whether the file is shown by Glaukopis itself: a PDF or an image. */
export function viewable(file: FileView): boolean {
  return file.exists && (file.kind === 'pdf' || file.kind === 'picture');
}

/** The tools of one file, in their groups, those with nothing in them left out. */
export function fileTools(file: FileView, host: ToolsHost): ToolGroup[] {
  const shown = viewable(file);
  const out = outwardOf([file]);
  const groups: ToolGroup[] = [];
  if (file.exists) {
    // Opened, copied and shown in its folder as everywhere a file is seen (`files/tools/outward.ts`).
    groups.push({
      id: 'looking',
      tools: [
        ...(shown && host.view
          ? [
              {
                id: 'view',
                label: t('files-view-file'),
                icon: Eye,
                run: () => host.view!(file.hash),
              },
            ]
          : []),
        {
          id: 'open',
          label: openLabel(typeOf(file.path)),
          icon: ExternalLink,
          run: () => void openStored(file.path),
        },
        ...fromItems(['open-with'], [openWithItem(file.path, file.name)]),
        {
          id: 'reveal',
          label: t('files-reveal'),
          icon: FolderOpen,
          run: () => void revealFile(file.hash),
        },
      ],
    });
    const copying: FileTool[] = canCopy(out)
      ? [
          {
            id: 'copy',
            label: t('files-copy'),
            icon: Copy,
            shortcut: keysFor('files-copy'),
            run: () => void copyFiles(out),
          },
        ]
      : [];
    groups.push({
      id: 'out',
      tools: [
        ...(shown
          ? [
              {
                id: 'show',
                label: t('files-show'),
                icon: PanelRight,
                items: () => tabsItems([file.hash]),
                disabled: !anyProject(),
              },
            ]
          : []),
        ...copying,
        ...(shown && host.print
          ? [
              {
                id: 'print',
                label: t('viewer-print'),
                icon: Printer,
                run: () => host.print!(file.hash),
              },
            ]
          : []),
        {
          id: 'export',
          label: t('files-export'),
          icon: FolderOutput,
          run: () => void exportFiles({ kind: 'files', hashes: [file.hash] }, 1),
        },
      ],
    });
    groups.push({ id: 'type', tools: typeTools(file, host) });
  }
  groups.push({
    id: 'references',
    tools: [
      { id: 'find', label: t('files-find'), icon: FileSearch, run: () => findReference(file.hash) },
      { id: 'assign', label: t('files-assign'), icon: Link, run: () => host.assign(file) },
    ],
  });
  groups.push({
    id: 'file',
    tools: [
      {
        id: 'rename',
        label: t('files-rename'),
        icon: PenLine,
        shortcut: keysFor('tree-rename'),
        run: () => host.rename(file.hash),
      },
      ...(file.references.length
        ? [
            {
              id: 'name-by-reference',
              label: t('files-name-by-reference'),
              icon: Tag,
              run: () => void nameByReference([file.hash]),
            },
          ]
        : []),
      {
        id: 'move',
        label: t('files-move'),
        icon: FolderInput,
        items: () => host.folders([file.hash]),
      },
      {
        id: 'remove',
        label: t('files-remove'),
        icon: Trash2,
        danger: true,
        shortcut: keysFor('tree-delete'),
        run: () =>
          void removeFile(file).then((removed) => {
            if (removed) host.removed?.();
          }),
      },
    ],
  });
  return groups.filter((g) => g.tools.length);
}

/** What the type of the file allows. */
function typeTools(file: FileView, host: ToolsHost): FileTool[] {
  const out = outwardOf([file]);
  switch (file.kind) {
    case 'pdf':
      return [
        {
          id: 'searchable',
          label: t('files-searchable'),
          icon: ScanText,
          run: () => host.dialog('searchable', file),
        },
        {
          id: 'map',
          label: t('files-read-into'),
          icon: MapIcon,
          run: () => host.dialog('map', file),
        },
        ...fromItems(['smaller'], smallerItems(out)),
        ...fromItems(['copy-without'], copyWithoutItems(out)),
        ...fromItems(['pages'], pagesItems(out)),
      ];
    case 'picture':
      return [
        // A drawing has no pixels to be read.
        ...(fileEnding(file.path) === 'svg'
          ? []
          : [
              {
                id: 'map',
                label: t('files-read-into'),
                icon: MapIcon,
                run: () => host.dialog('map', file),
              },
            ]),
        {
          id: 'without-details',
          label: t('files-without-details'),
          icon: Eraser,
          run: () => void withoutDetails(file, host),
        },
      ];
    case 'document':
      return [
        {
          id: 'bring',
          label: t('files-bring-in'),
          icon: Network,
          run: () => void bringInFile(file),
        },
      ];
    default:
      return [];
  }
}

/**
 * Keeps a copy of the image that shows the same and says nothing of itself,
 * beside it, and shows the copy. One that says nothing already is said to.
 */
async function withoutDetails(file: FileView, host: ToolsHost) {
  try {
    const made = await fileWithoutDetails(file.hash);
    if (made.hash === file.hash) {
      notifyOk(t('files-without-details-nothing'));
      return;
    }
    await files.reload();
    notifyOk(t('files-without-details-done', { name: made.name }));
    host.replaced?.(made.hash);
  } catch (error) {
    notifyError(t('files-without-details-failed'), error);
  }
}

/** The tools as the menu of the file in the list: each group after a line. */
export function toolMenu(groups: ToolGroup[]): MenuItem[] {
  return groups.flatMap((group, i) => [
    ...(i ? [{ kind: 'separator' } as MenuItem] : []),
    ...group.tools.map((tool): MenuItem =>
      tool.items
        ? {
            kind: 'submenu',
            label: tool.label,
            icon: tool.icon,
            items: tool.items(),
            disabled: tool.disabled,
          }
        : {
            label: tool.label,
            icon: tool.icon,
            action: tool.run ?? (() => {}),
            disabled: tool.disabled,
            danger: tool.danger,
            shortcut: tool.shortcut,
          },
    ),
  ]);
}
