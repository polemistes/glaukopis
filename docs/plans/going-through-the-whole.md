# Going through the whole program

**Done, 2026-12-27.** What came of it: `what-the-trials-showed.md`. What of it is to be built the owner says.

An instruction for a session that knows nothing of what was done before it, settled with the owner 2026-12-26. Much of the
program has been changed in a short time. Now the code is reviewed, the interface is checked, and the program is tried on real
tasks. **The owner is away and does not supervise.** Nothing here waits for an answer: what cannot be decided without the
owner is written down for them, and the work goes on.

**It begins** when all of `chosen-from-the-doubts.md` is built and joined on the branch `modular`, all tests of the workspace
and of the window pass, and GitHub has passed them. The session that builds that starts it.

**What the owner wants in the end:** the bugs mended, and told of in a line each; and a short, clear summary of the changes
to the interface that are *proposed*, which the owner reads and decides about. **No change to what the interface does is made
without the owner.**

Read `CLAUDE.md` first. All of it holds here, and above all these: *Tools, not decisions*; *The plain, conventional interface
first*; what must never be read, written, driven or sent.

## The order

1. All tests and scripts, so that what is known to be broken is out of the way.
2. The trials. They are what the owner wants most, and so they come before the review, which may be cut short.
3. The summary, which is handed over as soon as it is written.
4. The code.
5. The interface, after what the owner chose of the summary is built (`chosen-from-the-trials.md`; settled 2026-12-27), so that it is checked once.

What parts 4 and 5 find that is a choice, and the bugs that were mended there, are added to the summary at the end.

Nothing new is built while this goes on. Each part is done by agents of its own, on Opus, no more than four at a time but in
the reading of the code, that have not built what they look at. One heavy build at a time runs through `./capped.sh`. The computer has little memory and disk to
spare: look at both before each larger run.

**What matters less now:** sharing and working together (`sharing`, `crates/server`, `sync`), the phone, and bringing in files
(`import`). They are looked at last, and only for what could lose or overwrite someone's work. The other kinds of file than the
PDF (Word, LibreOffice, LaTeX, web, e-books) and the numbers of lines are not looked at: the owner makes plans for them.

## 1. All tests and scripts

All tests of the workspace and of the window, and all scripts of `e2e/`, are run once, but for those of what matters less. What fails is mended
before anything else is begun. Then the program is built that the trials are made with, and copied to `target/copies/trials/`, so that
what is mended meanwhile does not change it under those who work (`GLAUKOPIS_E2E_BINARY` says which program is opened).

## 2. The trials

Agents make real publications with the program, as someone would who knows their trade and has not used it before. **The aim is not the
publications.** It is to learn how easy it is to find the tools, how easy they are to understand, and how well they are fitted to the
work.

### What is made

1. A novel.
2. A play by Shakespeare.
3. A book with ancient Greek on one side and English on the other, page against page.
4. Two posters unlike each other: one mostly image, one mostly text, as of a conference or a festival.
5. A magazine: a cover, contents, three or four articles that are not laid alike, a page that is mostly image.
6. A newspaper: a front page with several stories, stories that go on on another page, columns, small notices.
7. An academic monograph by one author: what stands before and after the text, parts and chapters, headings of several depths, notes, long
   quotations, tables, images with captions and the lists of them, citations and a bibliography, the heads of its pages.
8. An academic book whose chapters have different authors: an introduction by the editors, each chapter with its author or authors under its
   name and in the contents, with its own notes and its own bibliography, and at the end a list of those who wrote it.

**For each the agent chooses a real publication to go by**, one that is well made and that it knows well: an edition of a novel from a
certain publisher, a certain series of plays or of texts in two languages, a certain magazine or newspaper. It strives to set it
rightly, as that one is set.

**It is not made whole.** As much is made as is needed for every type of element in it to be there and to be seen to look as it should, and
to try how the interface is used to get it so: of a novel perhaps the title page, the contents, the opening of a part and of two chapters
and some pages between, with a letter or a poem quoted in the text; of a play the persons, the opening of an act and of a scene, verse, prose,
a line shared by two speakers, a song and stage directions of each kind. What is only more of the same is left out. The agent lists the
elements first, and holds the finished pages against that list.

**These are examples, chosen to be unlike each other. They are in no way the only kinds of publication that the program is to be
able to make.** Nobody is to make the program better at posters, or at newspapers.

### How each is made

Each is made twice, by an agent that has not made one of the others in the same way before:

- **first from nothing**, in the plain document, with no other document type;
- **then from one of the document types** that come with the program, the one that fits best. Where none fits, as may be so of a newspaper or
  of two languages side by side, that is said, the nearest is taken, and none is made for it.

**Before the program is opened** the agent writes down, in half a page, which publication it goes by and what that looks like: its size, its
margins, its type, what stands at the head and foot of its pages, how it is divided, and every type of element that it has. The wish comes
first, so that the program does not shape it.

**It then works as a person does**: it looks at the screen, as an image, and presses what is seen, writes, drags, uses the keys and the menus.
It does not read the code, the `README.md` files, the plans or the scripts to find out how something is done. `e2e/hands.mjs` is its
hands and eyes, and all it has: the program stays open, and each call makes one movement in it, a press, a drag, some words, a file that is
dropped or chosen, and shows the window as an image. **It looks after every movement or two**, as a person does; what is pressed without
looking is pressed beside. When it does not find something it tries as a person would: the menus, the panel, the search for actions and
settings, and only then the guide. *Open* and *Show in folder*, after an export, are not pressed. The finished PDF is looked at with `pdftoppm`.

**The words and the images:** the texts in `crates/pages/tests/books/` (Austen and Hamsun for the novel, Plato's *Apology* in Greek and
English for the two languages), Shakespeare as one remembers him, and plain articles and chapters written for the purpose.
The works that the academic books cite are put into the program's own references by hand or from `e2e/fixtures/sample.bib`, and are cited from
there. For images
`e2e/fixtures/photograph.jpg` and simple drawings of circles and lines, made by hand as SVG. No art is generated, and nothing is fetched
from the net. Texts come in by pasting, or as a plain text file.

**It is finished** when it is exported as a PDF, every page has been looked at as an image, and it has been held against what was written down
first. What could not be had is said.

### When a bug is met

It is written down with what was done and what was seen, and the work goes on around it. One that stops the work, or spoils what is made, is mended
at once by another agent, with a test that fails without it, and the trial goes on in the program as it is then. The one who makes the
publication mends nothing. Whether something is a bug or only awkward is said plainly: what is awkward is not mended but told of.

### What is written down on the way

As it happens, and not from memory afterwards, in `e2e/output/trials/<publication>-<from nothing | from a type>/log.md`, with screenshots:

- each thing that was wanted, in the words of the trade;
- where it was looked for, first, second and third, and what was searched for;
- where it was, what it is called there, and how many steps it took;
- what was expected to happen, and what did;
- what had to be done again and again;
- what was done in a roundabout way, or given up.

What went well is written down too: it is what must not be spoiled.

### The assessment

For each trial, in a page: how did the work go from beginning to end, and in what order did one have to do things? Which tools were easy to
find, which were not, and why? Which did what they seemed to promise? Which were too weak for the work, or too many for it? Where did the
document type help, and where was it in the way? What would someone of the trade say after a day with it?

## 3. The summary

An agent that has made none of the publications reads all the logs and assessments, and looks at the program itself.

**The program is one organic whole.** The owner's words: every problem should be solvable from the few and simple generic tools that are there
already. Workarounds and solutions for one problem in one task are not to come back into the program. If a new kind of tool or a
workaround is brought in, it must be because the thing cannot be done in a simple way; *and even then, we may not want to have it.*

So each observation goes through these questions, in this order, and the first answer that will do is the proposal:

1. **Is it a bug?** Then it is mended, and is no proposal.
2. **Could it be done already, with what is there?** Then the fault is that it was not found or not understood. Propose a better name, a better
   place, or that something is taken away that stood in front of it.
3. **Can a tool that is there be made a little more general**, or two that do nearly the same become one?
4. **Only then: a new tool.** Say why it cannot be done otherwise, what else it would be used for, and what the program would be without it.

And each proposal is tried against these:

- **Does it help in at least two kinds of publication that are unlike each other**, of which one is none of those that were made here: a
  cookbook, a hymnal, a timetable, an exam, a catalogue, a programme for a concert? If not, it is a solution for one task, and is left out.
- **Does the program have fewer things in it afterwards, or no more?** Taking away and putting together is better than adding.
- **Does it keep to what the owner has decided?** The program never guesses what the writer means, prints nothing that they did not place,
  names things and does not describe them, and has no hints. `CLAUDE.md` has it.
- **Is it on the way already?** The owner has decided on an index, a PDF that can be read aloud, text from top to bottom and text along a curve, and makes
  plans for the numbers of lines and the other kinds of file. That they are missing is no finding.
- **Do the proposals go together?** Look at them all at once. Do several come from one cause? Would one change make three others needless?

**What is handed over** is `docs/plans/what-the-trials-showed.md`, short enough to be read in a quarter of an hour, in plain words, with no name
out of the code and nothing the owner would have to look up:

1. **The proposed changes**, numbered, the most useful first, so that the owner can answer with numbers. Of each: what one meets today; what is
   proposed; in which trials it was met and what else it would help; what it would cost in the program, and what might be lost by it. A
   sketch or a marked screenshot where words are not enough.
2. **What should stay as it is**: what worked well in several trials.
3. **What was considered and is not proposed**, with the reason, in a line each.
4. **The bugs that were mended**, in a line each, those of the review too when it is done.
5. **Where the publications are**, the PDF files and the logs, by their whole paths.

Nothing of the proposals is built.

## 4. The code

**The code is read, part by part**, by the parts in `src/parts.json` and `crates/core/parts.json`, each with its `README.md`.
What was changed since 2026-12-20 (`git log`, `git diff`) is read closely, the rest more lightly. The order is by what a fault
would cost:

1. What the writer has written: saving, opening, undo, the form of the texts, copies and history; what a move, a copy, a paste or
   a deletion takes along or leaves behind.
2. The pages: that every word and image is printed, once and in its order; that the window and the PDF show the same; that pages
   followed through changes are as those made anew.
3. The text and its editor, tables, captions, notes, citations, references, cross-references, fields.
4. The panel by the pages, styles, levels, document types.
5. Search, files, the library, surfaces, the diagram, settings, windows.

Look for: work that is lost; crashes and hangs; what is wrong at the edges (nothing, one, very many; other scripts; an empty name);
what is done in proportion to the whole text at every keystroke; two things that say the same and may come apart; code that
nothing uses; what a `README.md` or the guide says that is no longer so.

**The reading is done by many agents, within reason.** The owner has allowed a workflow (*ultracode*) for this and for nothing else here
(2026-12-26), and has not an endless limit. The workflow `review-code` (`.claude/workflows/`) does one round of the four, with `args: {round: 1}` and on:
six agents read a part each, and two try to disprove what they found. So it is eight agents a round and thirty-two at the most, which only
read. After each round what came of it is mended before the next is begun. **A round that finds little is the last**: where fewer than
three faults of the round are real, the rounds after it are left out, and the summary says so. A round is not run again to be more certain.
Where the limit is near, the review stops after the round that is going on.

**A fault counts when it has been shown to happen**, by a test or a script that fails. Whoever finds one does not judge it:
another agent tries to show that it is none. What cannot be shown is left out. Showing and mending needs builds, and is done by four agents at the
most. Each is mended with its test, in a commit of its
own, in plain words. Nothing is rewritten because it could be prettier. Code that nothing uses is taken out in commits of
its own. What is a choice, and not a fault, goes to the list for the summary.

## 5. The interface

In the real program, off-screen, as the scripts of `e2e/` drive it. No long random sequences.

- **Every action and every setting once, on every kind of thing** that has it: does it do what its name says, is it seen at once, is it one
  step of undo, does undo bring back what was, is it there after closing and opening again?
- **Every window, panel, menu and dialog is looked at**, as an image: in a small and a large window, light and dark, with long names, with
  nothing in it and with very much: a whole long book too (`crates/pages/tests/books/`), since the trials are short. Look for what is cut off, on top of something else, unreadable, called by two names, or in the way.
- **By the keyboard alone**: can each thing be reached, is it seen where one is, and does Escape lead out?
- **The guide is followed**, step by step: does the program do what it says? Where it does not, the guide is mended if the program is
  right, and the program if it has a fault.

Bugs are mended as in part 4. All else goes to the list for the summary.

## While nobody supervises

- Work is committed on `modular` after each mended fault, and pushed. Look once at how GitHub's tests went before the next larger piece.
  What fails there is mended first.
- **Never**: `main`, tags, releases, packages, force; the owner's own data, screen or keyboard; another project; anything sent to a service.
- A progress note, `PROGRESS-review.md` at the root, is written anew after each step: what is done, what is going on, what is next. **If the work
  is broken off, whoever goes on reads that first** and begins nothing again that is done.
- When something is stuck, it is written down and left, and the next thing is begun.
- The proposals are the agents' own judgement and are said to be so. What was not tried, not seen or not certain is said plainly.
