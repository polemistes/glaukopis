/**
 * An image being edited (record 0071; the plans of the pages of a scan, and
 * of the surface anew, part 5): what the editor of images knows and does,
 * apart from where it is shown, so that a side of files and the page of
 * Snippets edit an image the same way (`ImageEditor.svelte` draws it). Given
 * a file, it begins with a lighter copy of it (a smaller copy first, where it
 * is too large, after asking); it holds the edit, the crop, the line that
 * splits a double page and the straightening, finds the fold and the angle
 * in the core, and keeps the edit as a new file of the library, or as two
 * where it is split. What is done with what was kept, or with its being
 * left, is told to whoever edits (`EditingTold`).
 */

import {
  fileEditFacts,
  fileEditFold,
  fileEditKeep,
  fileEditPreview,
  fileEditSkew,
  fileEditSplit,
  fileSmallerCopy,
  type Crop,
  type Edit,
  type EditFacts,
  type FileView,
  type Split,
} from '$lib/api/files';
import { files } from '$lib/files/store.svelte';
import { t } from '$lib/i18n';
import { confirm } from '$lib/ui/confirm.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { clampedLine, firstSplit, isNothing, nothing, splitFollowing } from './editing';

/** An image being edited. */
export interface Editing {
  /** The file being edited. */
  file: string;
  facts: EditFacts;
  edit: Edit;
  /** The lighter copy shown while it is edited, as a URL of its own. */
  preview: string;
  cropping: boolean;
  keeping: boolean;
  /** The line the image is split along, where it is to be split in two; none where it is not. */
  split: Split | null;
  /** Whether the fold is being looked for, and which asking is the last, so that an answer that comes late is let go. */
  finding: boolean;
  asked: number;
  /** Whether the slider of the slight turn is held or moved: lines are drawn over the image. */
  adjusting: boolean;
  /** The element whose picture is edited, which the edit takes the place of; none for a file of the library. */
  snippet: string | null;
}

/** What is done with what the editing comes to, by whoever edits. */
export interface EditingTold {
  /** The file is too large and a smaller copy of it is made, which is edited instead. */
  replaced?: (hash: string) => void;
  /** The edit is kept as a new file. */
  kept: (made: FileView, now: Editing) => Promise<void> | void;
  /** The edit is kept as two files, in the order they are to be read. */
  keptSplit: (halves: readonly [FileView, FileView], now: Editing) => Promise<void> | void;
  /** The edit is kept for every image of the stack the picture lies in; whether it was. */
  keptForAll?: (edit: Edit, now: Editing) => Promise<boolean>;
  /** The editing is left, or could not begin. */
  left?: (now: Editing | null) => void;
}

export class ImageEditing {
  editing = $state<Editing | null>(null);
  /** Whether a question is being asked: Escape is the question's then. */
  asking = false;
  #foldTimer: ReturnType<typeof setTimeout> | undefined;
  readonly #told: () => EditingTold;

  constructor(told: () => EditingTold) {
    this.#told = told;
  }

  /**
   * Begins to edit an image: a smaller copy first, where it is too large;
   * for an element of a tree (`snippet`), the edit is kept in the place of
   * its picture. `still` says whether what asked still shows that file once
   * the copy is made. Gives whether it began.
   */
  async begin(
    file: string,
    snippet: string | null = null,
    still: (hash: string) => boolean = () => true,
  ): Promise<boolean> {
    if (this.editing) return false;
    let hash = file;
    let known: EditFacts;
    try {
      known = await fileEditFacts(hash);
    } catch (e) {
      notifyError(t('viewer-edit-not-opened'), e);
      return false;
    }
    if (!known.editable) return false;
    if (known.tooLarge) {
      this.asking = true;
      const smaller = await confirm({
        title: t('viewer-edit-too-large-title'),
        message: t('viewer-edit-too-large-message', { most: 50 }),
        confirm: t('viewer-edit-make-smaller'),
      }).finally(() => (this.asking = false));
      if (!smaller) return false;
      try {
        const copy = await fileSmallerCopy(hash);
        await files.reload();
        this.#told().replaced?.(copy.hash);
        hash = copy.hash;
        known = await fileEditFacts(hash);
      } catch (e) {
        notifyError(t('viewer-edit-not-kept'), e);
        return false;
      }
    }
    let preview: string;
    try {
      const bytes = await fileEditPreview(hash);
      preview = URL.createObjectURL(new Blob([bytes as BlobPart]));
    } catch (e) {
      notifyError(t('viewer-edit-not-opened'), e);
      return false;
    }
    // What asked may have gone to another file while the copy was being made.
    if (!still(hash)) {
      URL.revokeObjectURL(preview);
      return false;
    }
    this.editing = {
      file: hash,
      facts: known,
      edit: nothing(),
      preview,
      cropping: false,
      keeping: false,
      split: null,
      finding: false,
      asked: 0,
      adjusting: false,
      snippet,
    };
    return true;
  }

  /** Whether nothing was changed: no edit, no split. */
  untouched(now: Editing): boolean {
    return isNothing(now.edit) && !now.split;
  }

  /** Ends the editing, keeping nothing and telling nothing. */
  end() {
    clearTimeout(this.#foldTimer);
    if (this.editing) URL.revokeObjectURL(this.editing.preview);
    this.editing = null;
  }

  /** Leaves the editing: after asking, where something was changed. */
  async cancel() {
    const now = this.editing;
    if (!now || now.keeping) return;
    if (!this.untouched(now)) {
      this.asking = true;
      const leave = await confirm({
        title: t('viewer-edit-leave-title'),
        message: t('viewer-edit-leave-message'),
        confirm: t('viewer-edit-leave'),
        danger: true,
      }).finally(() => (this.asking = false));
      if (!leave) return;
    }
    this.end();
    this.#told().left?.(now);
  }

  /** Keeps the edit as a new file of the library; or, split, as two. */
  async keep() {
    const now = this.editing;
    if (!now || now.keeping || this.untouched(now)) return;
    now.keeping = true;
    try {
      if (now.split) {
        const halves = await fileEditSplit(
          now.file,
          $state.snapshot(now.edit),
          $state.snapshot(now.split),
        );
        await files.reload();
        this.end();
        await this.#told().keptSplit(halves, now);
        return;
      }
      const made = await fileEditKeep(now.file, $state.snapshot(now.edit));
      await files.reload();
      this.end();
      await this.#told().kept(made, now);
    } catch (e) {
      now.keeping = false;
      notifyError(t('viewer-edit-not-kept'), e);
    }
  }

  /**
   * Keeps the edit for every image of the stack the picture lies in (record
   * 0139). Where it is stopped or fails, nothing is changed and the editing
   * goes on.
   */
  async keepForAll() {
    const now = this.editing;
    const forAll = this.#told().keptForAll;
    if (!now?.snippet || !forAll || now.keeping || now.split || this.untouched(now)) return;
    now.keeping = true;
    if (await forAll($state.snapshot(now.edit), now)) this.end();
    else now.keeping = false;
  }

  change(edit: Edit) {
    const now = this.editing;
    if (!now || now.keeping) return;
    const before = now.edit;
    now.edit = edit;
    // The line goes with the frame it stands in: found anew where the image is turned, mirrored where it is flipped.
    if (now.split) {
      const following = splitFollowing(before, edit, $state.snapshot(now.split));
      now.split = following.split;
      if (following.find) {
        if (following.later) this.#findFoldSoon();
        else void this.findFold();
      }
    }
  }

  /** Turns the crop on or off. The crop and the split are not on together: the split is put away. */
  setCropping(on: boolean) {
    if (!this.editing || this.editing.keeping) return;
    this.editing.cropping = on;
    if (on) this.editing.split = null;
  }

  /** Turns the split on or off; on, the crop is put away and the fold is looked for. */
  setSplitting(on: boolean) {
    const now = this.editing;
    if (!now || now.keeping) return;
    if (!on) {
      now.split = null;
      return;
    }
    if (now.split) return;
    now.cropping = false;
    if (now.edit.crop) now.edit = { ...now.edit, crop: null };
    now.split = firstSplit();
    void this.findFold();
  }

  changeSplit(split: Split) {
    if (this.editing && !this.editing.keeping && this.editing.split) this.editing.split = split;
  }

  changeCrop(crop: Crop) {
    if (this.editing && !this.editing.keeping) this.editing.edit = { ...this.editing.edit, crop };
  }

  /**
   * Looks for the fold in the frame the edit has made, and puts the line
   * there. A line the writer moved meanwhile, or an image turned again, is
   * not put back by an answer that comes late; where nothing is found, the
   * line stays where it is, in the middle.
   */
  async findFold() {
    const now = this.editing;
    if (!now?.split) return;
    const asking = ++now.asked;
    const was = now.split.at;
    now.finding = true;
    try {
      const fold = await fileEditFold(now.file, $state.snapshot(now.edit));
      if (this.editing === now && now.split && now.asked === asking && now.split.at === was)
        now.split = { ...now.split, at: clampedLine(fold.at) };
    } catch (e) {
      console.error('the fold could not be looked for', e);
    } finally {
      if (now.asked === asking) now.finding = false;
    }
  }

  /** Looks for the fold again once the slider of the slight turn has rested: it is asked of the core, which reads the whole image, not at every step. */
  #findFoldSoon() {
    clearTimeout(this.#foldTimer);
    this.#foldTimer = setTimeout(() => void this.findFold(), 300);
  }

  /**
   * Looks for the angle that straightens the image, in the frame its turns
   * and flips make: the turn in tenths of a degree, which the slider takes,
   * or none where no lines of text were found.
   */
  async findAngle(): Promise<number | null> {
    const now = this.editing;
    if (!now || now.keeping) return null;
    try {
      const skew = await fileEditSkew(now.file, $state.snapshot(now.edit));
      return skew.sure ? skew.angle : null;
    } catch (e) {
      console.error('the angle could not be looked for', e);
      return null;
    }
  }

  /** What the e2e scripts reach the editing by (`__glaukopisImageEditing`): the edit set exactly, rather than by dragging. */
  hooks(begin: () => Promise<unknown>) {
    return {
      begin,
      set: (part: Partial<Edit>) => this.editing && this.change({ ...this.editing.edit, ...part }),
      cropping: (on: boolean) => this.setCropping(on),
      splitting: (on: boolean) => this.setSplitting(on),
      split: (part: Partial<Split>) =>
        this.editing?.split && this.changeSplit({ ...this.editing.split, ...part }),
      splitNow: () => (this.editing?.split ? $state.snapshot(this.editing.split) : null),
      find: async () => {
        const angle = await this.findAngle();
        if (angle !== null && this.editing) this.change({ ...this.editing.edit, angle });
        return angle !== null;
      },
      keep: () => this.keep(),
      cancel: () => this.cancel(),
      edit: () => (this.editing ? $state.snapshot(this.editing.edit) : null),
    };
  }
}
