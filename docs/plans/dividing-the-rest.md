# Dividing the rest of the program

A plan, written 2026-12-23. The owner reads it before anything is moved, and says when to begin.
Its place among all that is to be done is in `the-rest-of-the-program.md`.

**The aim**: a part can be changed by someone who has read its `README.md` and its code, and nothing
else, so that a change in one place makes no fault in another. The page engine and the pages in the
window are such parts already. This is about all the others.

## What must not change

Nothing the writer can see, and not how quickly the program starts. **A commit either moves code or
changes what the program does, never both**, and in this plan all of them move. A fault that is found
is told to the owner, and not mended here.

## How it stands

Counted 2026-12-23, tests left out.

- **The window**: 943 files, 222,000 lines, 45 folders, of which 40 depend on each other in a circle.
  Laid in the best order from top to bottom, 343 imports still go the wrong way, between 96 pairs of
  folders. Of what is really loaded, and not only named as a type, there are just three circles of
  files, of 13, 5 and 2. So the code is mostly sound, and things lie in the wrong place.
- **The core**: 34 parts, 89,000 lines, of which 20 parts are in one circle. Cutting 28 links undoes
  it, and most of those name the other part once or twice.

`python3 scripts/count-links.py window` and `core` count it anew in less than a second.

## How it is done

- **The parts lie in layers, and use only what is under them.** One list says the order, for the
  window and for the core, and a test for each fails on what goes the other way.
- **What goes the wrong way today stands in a list in that test**, which may only grow shorter. So one
  can stop after any commit, and the program is whole.
- **A door is the files that others may use, named in the same list.** It need not be one file. An
  index file that hands on everything loads everything: that is why the pages needed a second door,
  and why 367 files of the window now name each other in a circle.
- **A link is cut by moving a file to where it belongs.** Where that does not do it, what is needed is
  handed in from above, as a list or a function. Nothing is written anew.
- **What cannot be cut without changing what the program does stays in the list, with its reason.** It
  does not keep the step from being done.
- **The core stays one crate.** The page engine, the document and what they stand on are crates by
  themselves, and what is still to be built touches little of the rest. A test guards its borders as
  well as a crate would, for far less work.
- **Large files are not divided for their length**, and the inside of a part is left alone.

## Step 1. The tools

1. **A script that moves files** and mends every import of them, in the window and in the tests.
2. **The two lists and the two tests**, with all that goes the wrong way today as exceptions. The test
   of the pages (`src/lib/pages/door.test.ts`) keeps what it says of what is loaded at the start.
3. **The numbers of old records go out of the comments.** 1,130 of 1,307 stand in brackets, as
   *(ADR 0064)*, and a script takes them out, in a commit where nothing but comments differs. The rest
   go as each part is reached.

*Done when* both tests hold, and a file moved by the script passes `pnpm check` with nothing mended by
hand.

## Step 2. The window: four large moves

Tried on paper with the script, these alone bring the 343 down to 169:

1. **What a project is made of becomes a part of its own**, low down: `project/model/`, with the
   kinds, the parts, the levels, what a text may hold (`editor/schema.ts` and three beside it), and the
   plain functions on time and on places that now lie in `timeline/`, `figures/` and `tables/`. Nearly
   everything uses these, and they are why nearly everything uses `project` and `editor`.
2. **The frame of the window becomes a part at the top**: `ProjectView`, the sides and their bar,
   the path, the list of documents. It knows every view. No view knows it: a view that has to ask a side
   for something is handed it.
3. **The text and the diagram of a project are parts of their own.**
4. **Small things that all share go down**: which window of settings or help is open, the keys, which
   platform it is.

## Step 3. The window: the rest

The 169, between 78 pairs of parts, from the bottom up. The heaviest are `library` to `files` (14),
`files` to `viewer` (11) and `api` to the types of a project (9). Then none has more than six. References
come to lie over files, which is how the two stores are to be.

## Step 4. The core

At the same time as steps 2 and 3, by another session: it is Rust, and they are not.

1. **`document` to `export`**, the heaviest: `pandoc.rs`, `passages.rs` and `placing.rs` write a
   document for Pandoc, and go to `export`.
2. **`isolated`** runs dangerous work in a child process, and has a list of all such work. It is handed
   the list from above, and then knows neither `pdf`, `ocr` nor `import`.
3. **The files are parted from the references** in `library`. The store of files stands alone and knows
   no reference; the store of references lies over it, knows which files belong to a work, and gives the
   list of files what it shows of that. What makes files smaller and works through many of them
   (`small.rs`, `figures/batch.rs`) goes over both. Nothing is changed on the disk.
4. **The rest**, some fifteen, each named once or twice.

## Step 5. The papers

Each part gets a `README.md`: what it is for, its doors, what must be kept when it is changed, and how
it is tested. A page is enough for most, and a small part has a few lines. What still holds of
`docs/old/claude-md-until-2026-12-22.md` goes into them, and then `CLAUDE.md` no longer points there.
Written by whoever divided the part, while it is fresh.

## How it is checked

- **After each move**: `pnpm check` and `pnpm test`, half a minute each. An import that leads nowhere
  is seen by the first. In the core, the tests of the parts that were moved.
- **Once, when the window is divided, and once when the core is**: all tests, and the 194 scripts of
  `e2e/`, four at a time. Twenty of them took four minutes, so all should take about forty.
- **That the start is no slower**: what is loaded by the first window, the notebook's and the phone's is
  counted before step 2 and after step 3.

*Done when* no part of the window or the core uses one that lies over it, but for what stands in the
list with its reason, every part has its paper, and everything passes. Then it goes into `main`.

## By whom

One session for the window and one for the core, in the same folder and on the branch `modular`. They
meet only in the contract (`contract.generated.ts`), which no move should change. Each stages its
files by name. The sketches (`docs/plans/`) are in nobody's way. One heavy build runs at a time.
