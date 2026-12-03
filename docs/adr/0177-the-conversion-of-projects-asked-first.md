# 0177 — The conversion of projects asked first

Date: 2026-12-03. Status: asked for by the owner on 2026-12-03, before 0.3.1 was published (their words are in the brief, *the conversion asked first, several snippets chosen, a folder onto the surface*). It changes what was built earlier the same day, which had no record of its own: every project on the computer brought into the shape of this version at the first start, whether it is opened or not, with a notice afterwards.

## The owner's words

> I have not published the 0.3.1 release. It converts all the projects and then gives a notice. It should give a notice before converting, with the option to cancel and exit the program.

## Why

A notice after the conversion tells of something that can no longer be declined. Whoever starts a new version without meaning to have every project converted, or wants a copy of their data first, must be able to say no before anything is written.

## What was decided

**The first window asks before it converts, and before it does anything else.**

- At the first start of a version that converts (the setting `projectsShaped`, which stays on the computer), the first window looks through the projects on the computer before it shows anything of itself or goes to the place it was left at. Nothing is written while it looks. Where that takes more than a moment the window is shown saying *Looking through the projects*.
- Where any project is of an earlier version, the window is shown with one question and nothing else: how many projects were made by an earlier version, that they are converted to this version now, and that each is kept as it was among its earlier versions; **Convert** and **Quit**. The question is closed by its two buttons only: Escape and a press beside it do nothing, so that the program is not left by mistake.
- **Quit** leaves the program at once: nothing was converted, the pass is not marked done, and neither where the window stands nor the place in the program is written, so the place the window was left at is kept for the next start, which asks again.
- **Convert** converts them, each kept first among its earlier versions as before, and the window says how far it has come. Then it goes on as at any start. Nothing is said afterwards: the notice that said how many were updated is gone.
- A project that could not be read or converted is said in a notice once the window is shown, and the pass is tried again at the next start, as before.
- Where no project is of an earlier version, nothing is asked or said.

It comes before the place kept is gone to because opening a project converts it: asked after, the project the window was left at would be converted already. Snippets is opened only once the window goes on, so the notebook is not made Snippets where the writer chooses Quit.

## Choices made in building this

- The projects are converted before the window goes on, where before they were converted behind it while it was already in use. So every project of an earlier version is kept as it was among its earlier versions, the one the window was left at too, which before was converted as it was opened, without that.
- The projects are read twice: once to see how many there are, without keeping what would be written, and each of those again as it is converted. Counting them all is what lets the question say how many.
- The words are *convert*, the owner's word, where the notice before said *updated*; the notice of a project that could not be converted keeps its words.
- The window is destroyed, not closed, on Quit: closing writes the settings with the window's place and the place in the program.

Nothing that was written is lost, fails to open or is damaged by this.

The checks: `home/shaping.test.ts`; `e2e/projects-shaped.mjs`, which starts the application on a project of an earlier version, chooses Quit, and finds the program ended and nothing written, then starts it again and chooses Convert.
