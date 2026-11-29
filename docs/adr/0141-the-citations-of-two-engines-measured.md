# 0141 — The citations of two engines measured

Date: 2026-11-29. Status: measured; the owner chose the first way the same day, Pandoc's citeproc for the citations, "for now at least" (proposal 19 of `docs/plans/a-general-writing-program.md`). Stage 2 of that plan. Nothing of the application is changed.

## Context

- The plan would have the core write the document for Typst itself (stage 13), and a device of Android make PDF without Pandoc (decision 14). The citations are now done by Pandoc's citeproc; Typst has an engine of its own, Hayagriva (0.10.1 in the core), behind `cite` and `bibliography`.
- The owner, 2026-11-29: "What matters is that the reference style is followed correctly. That should make them look very similar at least. If there are substantial differences, the problem is not the difference, but the fact that the style is incorrectly implemented."

## What was measured

`crates/core/src/export/citations_measured.rs`, a test run only when asked for (`cargo test -p glaukopis-core --lib citations_of_two_engines -- --ignored`), writes its report to `target/citations-measured/report.md`. For each of the 47 reference styles that come with Glaukopis, one document of twenty citations, of one BibLaTeX file of ten works (a book with a subtitle, an article of two authors, one of five, a book of three, a chapter in an edited book, two works of one author in one year, a web page, a thesis, a translation in a second edition, a report by an institution), set by Pandoc 3.11 with `--citeproc` and by Typst with the same style file. The citations: a work alone; a page said as "p. 45" and as the number alone; pages; a chapter; words before and after; two works at once; the same work again; the author named in the sentence; the author left out; and a citation before a comma. Text and italics are compared, citation by citation, note by note, entry by entry; small capitals and bold are not.

## What was found

Typst differs from Pandoc in 611 of the 940 citations and in 362 of the 460 entries of the bibliographies. Every kind of difference judged against the style is a fault of Typst's engine, but the one noted last:

- **Two styles are refused**: Bluebook and History and Theory, which have no bibliography ("CSL style is not suitable for bibliographies"). A document in them cannot be set at all.
- **What kind of place a locator names is not known.** Typst is given what stands after the work as words, not as a page or a chapter: "45" stays "45" where APA asks "p. 45" and IEEE "p. 45"; "p. 45" stays "p. 45" where Chicago asks "45"; "chap. 3" stays where APA asks "Chapter 3" and IEEE "Ch. 3"; page ranges are not written as the style writes them (APA "210–212"). 35 of the 47 styles.
- **No words before a citation**: "see" stands outside it, and in a style of notes outside the note (46 styles).
- **The author cannot be left out** (the year alone is printed, without its brackets and its letter: "Hall says so 2001" for "(2001a)"; 47 styles); the author named in the sentence breaks in styles of notes ("Sara Ahmed et al. (_Lines on Water_ (Coast Books, 2010). argue so").
- **Two works of one author in one year** get their letters in the order cited, not by the style's order (APA "2001a" for *Coastlines*, before *The Shape of Rivers*), and are joined by the wrong mark ("Hall, 2001a; 2001b" for "Hall, 2001a, 2001b").
- **Titles are not set in the style's case**: APA and IEEE ask sentence case ("Lines on water"), Typst leaves the title as written.
- **The full stop and the comma are not put inside the quotation marks**, as American styles ask (“Tides and the Calendar”. for “Tides and the Calendar.”).
- **What Typst reads of BibLaTeX loses fields**: the subtitle (27 styles), the institution of a thesis and of a report, the organization of a web page; the type of a thesis or a report is printed as the BibLaTeX word ("phdthesis", "Techreport"); the title of an edited book is printed twice ("_Maps of the North Sea_, _Maps of the North Sea_"). These faults are in the reading, and would go if the core gave Typst its references in Typst's own form, Hayagriva's YAML; the faults above are in the engine and would not.
- Where a note's mark stands beside punctuation (after the full stop in Chicago) is not the engine's to do: the core places it today (record 0030) and would place it in its own writer.
- **To be judged**: in IEEE, words after a page ("emphasis added") stand inside the brackets in Typst and after them in Pandoc; the specification of CSL puts them with the citation, which is Typst's way.

## Consequence

By the owner's measure, Typst's engine does not follow the reference styles correctly, in things every writer who cites meets: pages, "see", a work cited twice, a book with a subtitle. Pandoc's citeproc followed them in every case judged but one. The decision is put to the owner:

1. **Pandoc's citeproc does the citations**, on every computer where Pandoc is installed, as now: the core's own writer for Typst (stage 13) asks Pandoc for the citations and the bibliography as they are written, and sets them into what it writes. On Android, where there is no Pandoc (decision 14), Pandoc is also published as WebAssembly, which a web view can run; whether it runs in Android's, at what size and how fast, is measured in stage 19, and until then a document that cites is set there without its citations made, with a remark.
2. **Typst's engine, made correct**: the faults reported to Hayagriva and mended there, and the references given in its own form. Not in our hands, nor soon.

The assistant advised the first, and the owner chose it: "we use pandoc for now at least". Arrangements are no reason against it: they need the core's own writer, not Typst's engine of citations. Of the plan it changes nothing before stage 13, whose writer then takes the citations from Pandoc where the plan had them taken from Typst.
