/**
 * The name of where one is, made editable in the path over a side (record
 * 0181). The element in view has no name drawn over its text: F2 in its
 * text, or Rename in its menu, asks the path of its side to do it, which a
 * press on the last crumb does too.
 */
class PathRenaming {
  /** The side whose path was last asked, and a count, so that the same side asked again is seen. */
  asked = $state<{ side: string; count: number } | null>(null);

  ask(side: string) {
    this.asked = { side, count: (this.asked?.count ?? 0) + 1 };
  }
}

export const pathRenaming = new PathRenaming();
