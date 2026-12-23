# The window that marks a part of the screen

*Glaukopis image grab*: the picture of the screen, on which a rectangle is dragged. The shell takes
the picture and labels the window `cut-<n>`. `mount.ts` is the page, `CutPage.svelte` what is seen,
and `marking.ts` reckons the rectangle in the picture's own pixels, whatever the scale of the
screen.

It loads as little as it can, since it is to be there at once: it uses `api/`, `shell/` and nothing
else.

Script: `cut`.
