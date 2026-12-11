# 0052 — Nothing fails quietly: a damaged file is set aside, the page's faults reach the log, workers answer or fail, a failure is never shown as an absence

Date: 2026-10-18. Status: decided by the owner on 2026-10-18, after a review of the whole code; built in the waves of the plan of that review.

## Context

A review of the code on 2026-10-18 found the owner's rule that nothing may fail quietly kept in some modules and broken in the one beside them. A damaged file was handled four ways: the library refused to open over a damaged `collections.json`, the files store set a damaged `files.json` aside with a warning, the settings were replaced by the defaults without a word, and the writer's own words were overwritten when their file could not be read. What the page wrote to its console reached no log, so a fault the page met was seen by no one. Three workers (the search through everything, the history, the writer of the readable copy) had no way to say they had failed: a question to a worker that died was never answered, and a project whose writer had died could not be closed. And in many places a failure was shown as an absence: "no dictionary" for a dictionary that could not be read, "no history", "no versions", "not found", "not on this computer".

## Decision

- **A damaged file is set aside, and the work goes on.** Every store that reads a file of its own (the library's side files, the pictures, the files, the settings, the folders, the own words, a project's files, a language package's manifest) reads it through one helper: a file that cannot be read or understood is renamed with `.broken-<time>` added, beside where it was, what it held is taken as empty or as the defaults, and this is said in the log and in a message at the foot of the window. Nothing is refused, nothing is defaulted without a word, nothing is overwritten that could not be read.
- **The page's faults reach the log of the run.** What the page writes with `console.warn` and `console.error` is written into the log of the run as well, a few lines a second at most and the rest counted, so that a fault the user cannot see is there to be read.
- **A worker answers or fails.** The workers of the page are asked through one client: each question is numbered, a worker that throws or cannot be reached fails every question waiting on it, every question has a time after which it fails, and a worker is ended when what it served is closed. A worker begun again fails only the questions of the one before, and those who asked may ask again.
- **A failure is never an absence.** Where something could not be read, looked up or made, the interface says it could not, with the reason as the log has it, and does not show the empty state that means there is none.
- **At the edge, the cause is kept.** An error met where the program meets the disk, the network, Pandoc, Tesseract or a child process is logged with its cause, and said in a message when the user asked for the thing that failed. A help that is not a condition (a suggestion, a lookup of duplicates) may fail without a message, but never without the log.

## Consequences

- A helper in the core reads a side file or sets it aside; every store uses it.
- A command lets the page write a line into the log; `src/main.ts` sends the console through it.
- One worker client in `src/lib/util/` serves the search, the history and the readable copy.
- The tests read damaged files, have workers throw and stall, and check what the user is told.

## Addendum, 2026-12-09: the size and the scale a window is drawn at

On 2026-12-09 the owner's window came up on Hyprland showing the project alone, with neither the list at the left nor the row at the top; closed and opened again it was as it should be. The log of that run had no fault in it: the page drew everything and said nothing, and the log said nothing of the size or the scale the window was drawn at, so what happened could not be read from it. The owner suspects the scale, which differs between the laptop's own screen and the screens of the dock. On the owner's word, "put these things in the log":

1. **The page says what it has of the window** (`shell/as-drawn.ts`, a line of the page at `info`): the size it believes it has, how many points of the screen one of its own is, the zoom of the interface, the size inside and outside and the scale the window itself says, the view shown and whether the list is; as the window is shown, a second and five seconds after, and each time its size has changed and settled.
2. **The shell says what GTK has of the same window** (`starting.rs`, on Linux): the size of the window and of the page in it, the scale each is drawn at, the page's zoom, the screen it is on with its scale, and the scale the environment asks of GTK where it asks; as the window comes on the screen, a second and five seconds after, and whenever its scale changes.
3. **A page scrolled as a whole is a fault, and is said as a warning**: nothing of what stands around a view scrolls, and where the page or any of that is scrolled, what stands at its edges is pushed out of the window. It is looked for each time the line is written, and said at once when the page itself is scrolled.

Nothing is mended by this: the next time it happens, the log says which of the two it was.


## Addendum, 2026-12-12: the page was scrolled, and no longer is

It happened again on 2026-12-12, this time also after a restart, and the log said which of the two it was: never the scale, but the page as a whole scrolled, 166 points while the owner wrote and 85 at each of the two starts after it. The row at the top, with every way out of the document, was above the window.

**What it was.** In Look each row of a colour has the system's chooser of colours, which is not seen, placed by `position: absolute` with nothing placed around it. It was therefore placed in the window, as far down as its row is in the panel, and the page was some four thousand points high with Look open. `overflow: hidden` on the body takes away the bar, not the scrolling. A section of the text taller than the window, brought into view or given the cursor, then scrolls its own column and, for what is left, the page: by the height of the rows over the text, or more. The cursor and Look are as they were left when the program starts, and so it was stuck there too.

1. **The choosers stand in their rows** (`settings.css`).
2. **Nothing can hang below the page**: `#app` is where what is placed is placed, and clips it without being scrollable (`app.css`).
3. **Where the page is scrolled all the same, it is put back**, and the log says so as before (`putBack` in `shell/as-drawn.ts`).

Tried in `e2e/page-in-place.mjs`, which failed as the owner's window did before this, and in `shell/as-drawn.test.ts`.
