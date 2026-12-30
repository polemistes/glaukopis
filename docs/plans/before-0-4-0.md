# Before 0.4.0

A plan, written 2026-12-30 from what the owner said that day. **Nothing of it is built**, and it waits for their word. It is
read from the code, and nothing of it was tried in the program.

0.4.0 converts what older versions wrote. Later versions are to have no converter, so whoever has an older version must go by
way of this one. A later version must then know with certainty whether a document has been converted, and it can only know that
by what 0.4.0 writes.

## 1. The file format has a version

**What is there already.** A document can say a number for its format, and a program that meets a higher number than it knows
does not open the document. But a document says it only when something is put into it that needs it, so most say nothing.

| Version of Glaukopis | The number it knows |
| --- | --- |
| 0.1.0 to 0.2.13 | none in a document; 1 in a document file |
| 0.2.14 and 0.3.0 | 2 |
| 0.3.1 to 0.3.3 | 3 |
| Today | 8 |

**What it is to be.**

- **Every document says the version of its format, always**: from when it is made, converted or joined. That of 0.4.0 is **9**.
  The count goes on from 8, since 0.3.3 knows this number and stops at a higher one.
- **It is raised when the format changes**, and not with each release.
- **What the program does with it:**

  | The document says | 0.4.0 | A later version, without the converter |
  | --- | --- | --- |
  | The version of the program | opens it | opens it |
  | A higher one | does not open it, and says that Glaukopis must be updated, as today | the same |
  | 9 or more, but lower than its own | | opens it, and brings it forward itself where the format has changed |
  | Lower than 9, or nothing | converts it | does not open it, changes nothing, and says that Glaukopis 0.4.0 converts it |

- **Everything that makes a document says it**: the window, the core where it makes a document of what a phone is given, a
  document file that is opened, a readable folder that is read back, and the surfaces, which are kept as documents are.
- **A phone does not mark as converted what it has not converted.** Today it does, and a computer then passes the document
  over. It is to leave the document as it is, and say that it must be opened on a computer first.
- **The other files of the data folder** (the settings, the lists of folders, of files and of collections) say no version. Each
  is to say one, from 1. The library itself, `library.bib`, is BibLaTeX that other programs read, and says none.

**What follows.** 0.3.3 opens no document that 0.4.0 has made or converted, also not a shared one. Those who share documents
must update together. Today 0.3.3 is let into some of them, and does not know all that is in them.

## 2. What cannot be converted

- **The window says which documents could not be converted**, by their names, and not only how many. It has *Try again* and
  *Go on*. After *Go on* it is not asked at every start; the documents stay as they were, and are tried again when they are
  opened.
- **The same for Snippets.** What was made a document and then deleted for good is not made again.

## 3. Computers that are synchronized

A computer that still has 0.3.3 may have written something that the others have not received when they convert. When it is
updated, that text may be lost or stand twice.

1. **It is tried first**, with two data folders that 0.3.3 wrote, since it is only read in the code: a caption, a numbered line
   and an ordinary paragraph, each written on the second computer after the first has converted.
2. **What the others have sent is fetched before anything is converted**, as is done for Snippets today.
3. **A document as it stood on this computer is kept among its earlier versions** also where the converted one comes from
   another computer, so that nothing that was written is gone.
4. What the trial shows beyond this is put to the owner.

## 4. The release

In this order:

1. The three parts above, and the translations.
2. A trial build of the installers for Windows and macOS, which have not been built since 0.3.3.
3. All the scripts of `e2e/`, those of sharing and the phone too, and the long test of the pages.
4. The owner's own trial.
5. The plugin for Firefox, 1.1.0, signed by Mozilla. That is done from the owner's account.
6. The release, with the packages for Linux on ARM from the second computer.

**That it is not finished** is said in the description of the program, on GitHub and on the page of packages, and not in a
paragraph of its own among what is new: that much may not work as expected, and may break things.

**The warning about older versions** stands at the top of the release and of the page of packages, and says:

- Whoever has an older version installs 0.4.0 before any later one, starts it, and chooses *Convert*, on each computer.
- Computers that are synchronized are synchronized first, and then all updated.
- Document files that lie elsewhere, as backups, are opened in 0.4.0 and saved.
- The installer of 0.4.0 is worth keeping: the copies from before the conversion need it too.

The page of packages goes on offering 0.4.0 beside later versions, since Windows and macOS are told only of the newest.

## To be answered by the owner

1. **Are web pages, e-books, LaTeX and Markdown to be gone from *Export…* in 0.4.0?** Proposed: yes, by one switch and with
   nothing removed, as the document types for publications are left aside. PDF, Word and Writer stay.
2. **The copies from before the conversion** can be opened only by a version with the converter. Proposed: a later version says
   so, and names 0.4.0.
3. **If the program is started again while it asks about converting**, a second window opens that does not ask, and a document
   opened there is converted. Proposed: the window that asks comes to the front instead.
