# 0178 — A long text held at its place without listening for the wheel

Date: 2026-12-06. Status: a mend, made on the owner's report of 2026-12-05 that the window stood still; nothing the writer sees is changed.

## Context

The owner opened Glaukopis 0.3.1 with a large project in view as text, the typesetting pane beside it, and the window stood still: nothing answered, and it went on so. It was the first start after the system had brought WebKitGTK from 2.54.3 to 2.54.4 the evening before.

The project and everything else that is kept were sound. On a copy of the project in a folder of its own the same happened off-screen, but only where WebKitGTK draws with the graphics card, as a window on a desktop does. The harness runs every script without the card, and no script had seen it.

What the page's process was doing, read from its stacks with WebKit's own symbols: at each redraw (`Page::updateRendering`) the compositor makes the areas of the layers in which listeners apply (`RenderLayerCompositor::updateEventRegions`), which draws the layer of the scrolled text once more for that purpose alone, and each line of text was joined on its own into the area of the wheel's listeners (`EventRegion::uniteEventListeners`, `Region::unite`). Joining one rectangle into an area of many takes as long as the area is large, so the whole takes the square of the number of lines. A blinking cursor is a redraw twice a second. On the copy one redraw took 12 to 30 seconds with the owner's settings, which make the text large and its column narrow, and 1.9 seconds with the settings as they come.

Those areas are only made where the page scrolls beside its own thread, which is where the card is used; hence nothing without it.

The listeners were Glaukopis's own. When a text is first shown at the place it was left, the text view holds the element at the top for three seconds while fonts come and the window takes its size, and stops holding as soon as the reader does anything. To see that, it put passive listeners for `wheel`, `pointerdown`, `keydown` and `touchstart` on what scrolls the text, and took them away after the three seconds. With WebKitGTK 2.54.4 the wheel's listener there makes the lines of the text be joined one by one, and it goes on after the listener is taken away, until something makes the styles of the text anew. The other listeners for the wheel in the interface (the typesetting pane's pages, the viewers, the diagram) stand for as long as what they are on, on things that hold no long text, and were measured to cost nothing.

It takes a text whose elements stand under one another. A book made up for the purpose, of parts alone, a million pixels high, never stood still; the same with chapters, sections and what stands under them here and there took five to seven seconds a redraw. Why the depth matters, and why WebKit goes on after the listener is gone, was not found: it lies in how WebKit keeps the mark of a listener in the styles under it, and was not followed further once the mend held.

Whether 2.54.3 did the same was not tried; the owner had worked in the same project with it.

Two things were tried besides:

- Started with `WEBKIT_DISABLE_COMPOSITING_MODE=1`, or with `WEBKIT_DISABLE_DMABUF_RENDERER=1`, the installed 0.3.1 opens the copy and answers. `LIBGL_ALWAYS_SOFTWARE=1` does not help, and `WEBKIT_DISABLE_ASYNC_SCROLLING` is read by WebKit's builds for developers alone.
- WebKit's feature `ThreadedScrolling` turned off for the window, through `webkit_settings_set_feature_enabled`, ends it as well, with the listeners as they were. It changes how everything scrolls on Linux, and it is reached by the feature's name, which no binding of ours knows.

## Decision

The text view holds a text at its place without listening for the wheel, a touch or the pointer. That the reader scrolls is seen from the scrolling itself: the holding remembers where it last put the text, and a `scroll` that finds the text elsewhere ends it, whether it came by the wheel, a finger, the keys or the bar. A press of the mouse and a key end it as before (`READING` and `readFromTop` in `src/lib/project/text/MapText.svelte`).

A listener for the wheel is not put on what holds a long text for a while and then taken away. One that stands for as long as the thing it is on is as it was.

`ThreadedScrolling` is left as WebKit has it. It is the next thing to reach for should a text stand still again where the card is used and no listener of ours is the cause.

## Consequences

- A project that is opened where it was left answers at once, however long its text. On the copy, with the card in use and a build for trying: nothing stood still, the page's process worked 0.7 to 0.8 seconds in ten with nothing done, and fifteen letters were written in a second.
- `e2e/long-text-with-the-card.mjs` is the one script that asks for the card. It brings in a book of four hundred elements, three levels under one another, closes the application with the text open beside the typesetting pane, starts it again, and holds the page to answering at once while the cursor blinks, while words are written and after the wheel. It fails on the installed 0.3.1 (6 seconds a redraw) and passes on the mend; where the computer has no card it says so and passes.
- The harness as every other script uses it still runs without the card. What depends on how a real window is drawn is not seen by them; a script that must see it asks as this one does, by `WEBKIT_DISABLE_COMPOSITING_MODE`, `WEBKIT_DISABLE_DMABUF_RENDERER` and `LIBGL_ALWAYS_SOFTWARE` set to `0`.
- Until a package with the mend is installed, 0.3.1 is started as `WEBKIT_DISABLE_COMPOSITING_MODE=1 glaukopis`.
- Windows and macOS do not run WebKitGTK; the change is the same code there and does the same.
