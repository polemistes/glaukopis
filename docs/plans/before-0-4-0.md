# Before 0.4.0

A plan, written 2026-12-30 from what the owner said that day. **It is built** (2026-12-30), on their word, and waits for them to try
it. How it is now is said by the `README.md` of each part and by the guide, and where they differ from this file, they hold.

What is otherwise than one may think:

- **The data folder says one version for all its files but the documents**, in a file of its own, `format.json`, and not each file one: the
  lists in it are read by several parts, and one number is enough to know what one meets.
- **What two computers wrote in the same caption before either was converted stands twice**, and nothing is lost. A computer in which
  something was written that it had not sent converts its own document before it takes in the converted one of another. Tried with documents
  that 0.3.3 wrote: taken in first, what was written in a caption was lost.
- **The app for Android** was tried on an emulator with Android 16, and not on a phone.
- **The translations** were made and read by agents, each language by two. Nobody who speaks the languages has read them but as the owner
  reads the Norwegian.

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
- **If the program is started again while it asks**, the window that asks comes to the front. Today a second window opens that
  does not ask, and converts what is opened in it.
- **The copies from before the conversion** can be opened only by a version with the converter. A later version says so, and
  names 0.4.0.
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

## 4. What *Export…* offers

PDF, Word and Writer. Web pages, e-books, LaTeX and Markdown are not offered for now, by one switch and with nothing removed,
as the document types for publications are left aside.

## 5. The release

In this order:

1. A trial build of the installers, which have not been built since 0.3.3, and the long test of the pages, both begun at once on
   GitHub.
2. The four parts above, and beside them the translations.
3. All the scripts of `e2e/`, those of sharing and the phone too, and GitHub's tests.
4. The version, the tag, the installers, the packages for Arch and Android, the page of packages, the notes and the folder of the
   release. On GitHub it is a draft, which the owner publishes when they have tried the Arch package and uploaded the folder.
5. The packages for Linux on ARM, from the second computer, when the tag is out.

If the conversion is found to lose text, or an installer cannot be built, no tag is made: the rest is made ready, and the owner
is told. The plugin for Firefox, 1.1.0, is signed (2026-12-30) and lies in `packaging/firefox/`.

**That it is not finished** is said in the description of the program, on GitHub and on the page of packages, and not in a
paragraph of its own among what is new: that much may not work as expected, and may break things.

**The warning about older versions** stands at the top of the release and of the page of packages, and says:

- Whoever has an older version installs 0.4.0 before any later one, starts it, and chooses *Convert*, on each computer.
- Computers that are synchronized are synchronized first, and then all updated.
- Document files that lie elsewhere, as backups, are opened in 0.4.0 and saved.
- The installer of 0.4.0 is worth keeping: the copies from before the conversion need it too.

The page of packages goes on offering 0.4.0 beside later versions, since Windows and macOS are told only of the newest.

## The translations

Complete in 0.4.0, besides English: the eight that were complete in 0.3.3, Bokmål, Nynorsk, Swedish, Danish, German, French,
Italian and Japanese; and nine more, Finnish, Romanian, Polish, Dutch, Spanish, Czech, Portuguese (Portugal), Ukrainian and
Russian (the owner, 2026-12-30). The others that were begun stay as they are.

- What is missing is translated, and what was translated before its English was changed is done again. The words that are
  printed in a document (`document.ftl`) are among it. By `locales/TRANSLATING.md` and the glossary of each language.
- Each language is done by one agent and read by another, all on Opus, never more than four at a time, and is committed as
  each file is done.
- The page of packages says that nobody who speaks the languages has read them through.
- The English words that the first three parts add are written first, so that they are translated with the rest.
