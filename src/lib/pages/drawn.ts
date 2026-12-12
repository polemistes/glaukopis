/**
 * The picture of a page, shown in its place: an action for the element that
 * holds it. The next picture takes the place of the one before in one step,
 * when it has been read: until then the page stays as it was, and is never
 * white in between. A page is drawn as a picture from an address and not as
 * drawing in the document itself, whose thousands of letters would be felt in
 * all that the window does.
 */
export function drawn(holder: HTMLElement, url: string | undefined) {
  /** Each picture has its turn; one asked for after takes over. */
  let turn = 0;

  async function show(next: string | undefined) {
    const mine = ++turn;
    if (!next) {
      holder.replaceChildren();
      return;
    }
    const picture = new Image();
    picture.draggable = false;
    picture.alt = '';
    picture.src = next;
    try {
      await picture.decode();
    } catch {
      // What cannot be said to be read is shown as it comes.
    }
    if (mine === turn) holder.replaceChildren(picture);
  }

  void show(url);
  return {
    update(next: string | undefined) {
      void show(next);
    },
    destroy() {
      turn++;
    },
  };
}
