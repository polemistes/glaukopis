# The brief

This file holds what the project owner asked for, in their own words. It is the
starting point for everything else. Where this file and `PLAN.md` disagree, this
file wins. Later instructions that settle something are appended at the end, dated.

## 2026-09-27 — the initial description

> I would like you to first plan then develop a standalone Linux desktop application for scholarly work. Its name is Glaukopis. We have previously made an attemt to make this, which I have now archived, so we will start from scratch. Do not look at the old application. Use this promt as the starting point. I think we should use solutions with Rust and Svelte, but please give me advice for the languages and frameworks that will be best to use for this project. Although we mainly aim for the Linux desktop application. It would be a benefit if the application also can be used on Mac and in Windows.
>
> It will be a hub where most of the work with an academic book or article can be conducted. It will promote a reference and idea oriented workflow for research. Most research papers and books start with collecting references along with exploring and developing ideas. The writing process is subordinated under these two processes, and although text is produced from the start, the main output which will be published is normally not produced until the reference and idea stage has become mature. The application should be useful for researchers of all academic fields, but if there are conflicting concerns, scholars and researchers of humanities are the primary audience, and social sciences second.
>
> There are five main parts to the application, which need to seamlessly work together within each project and accross projects:
>
> 1) A mindmap with two kinds of links, hierarchical and associative. Each element can contain text and citations. Citations are references that may contain page numbers, prefixes and suffixes. The mindmap display has two modes. One is the graphical diagram where each element is placed on a canvas with lines showing the links. Straight lines for hierarchical links and curved for associative links. Element text is shown in a tooltip when hovering. Double-clicking the element opens an edit box, for entering and editing its text. The second mode is a structured text, with the names of the elements as section headings. The hierarchical links are shown by the structure itself, the associative links should be shown with narrow lines in the right border of the text.
>
> 2) A reference framework. References will be stored in a biblatex file. It should be possible to import .bib files and zotero repositories. There should also be a way of importing citation data for books and articles from external databases, if they allow this and are reliable. It should be possible to import pdfs of books and articles etc. for references. Everything loaded into the application should be stored in the application's own store, and not be linked to the files that have been imported. There should be a sound system for avoiding duplications. References are registered universaly for all projects, but there can be made collections of references, where the added references are just links of the ones in the main repository, so changing one changes all. References and collections of references can also be added to projects, and to elements in the mind map.
>
>    Adding new references and editing references should be streamlined and simple, with a form with the common fields available from the start, according to publication type, and other fields easily available from a menu. It should be possible to edit the .bib file entry manually, but this should be a rare need, and the not shown prominently in the edit form. Adding, editing and importing references should be available at all relevant places in the application where references are used. In the text editor and the mind map editor as well as the reference mangement.
>
> 3) The document editor. This is perhaps one of the most tricky things to get right for this application. Ideally the user should feel that the process of writing the academic work is, to make the mind map of ideas while collecting references to literature and putting text into the structure. After that, what is left is to rearrange and edit the texts written during the first part, and just add some text to solidify things. This will normally not be the case. The academic will probably need to make more than one mind map for each project, with much overlapping content and text written several times. We cannot and should not control the researcher's process, only suggest (not verbally, by the functionality of the application) a reference and idea oriented process, as mentioned.
>
>    The normal workflow, anyway, as I predict, is that the user chooses the most complete mindmap and section, and just copies whatever is missing from the other maps, rearranges and edits things, until the finished document appears. One problem with this is that the initial mind maps may be valuable in themselves and perhaps the most valuable of them will be reduced into the final document. An easy way for the user to avoid this, is of course to start a fresh map to make the final document inside, perhaps just copying the best of the already present mind maps. Also for books, the workflow may be that there is a mind map for the whole book as well as separate maps for each chapter, or evan for different themes spanning the book. All of this is probably something the academic writer will be able to collect and keep in order somehow, but when planning the application, we should think of how we can make this process as streamlined, intuitive and simple as possible.
>
> 4) The preview and export of documents.
>
>    The document should have export options for Latex, odf and docx at least. It should be possible to see a preview of the document at all times, but it should also be hidden when not needed. All the standard and common reference styles should be available. We should also offer a reference style editor, where standard styles can easlily be altered to reflect idiosyncratic requirements of some publishers.
>
>    In additon to reference styles, publications have specific requirements for the formatting of documents. When you develop the application, you should look up the requirements for the most well known publications and offer these as default options. It should be possible to edit all the parameters of these defaults, in an easy to use interface.
>
> 5) Online collaborative documents. The application should work fine as a standalone program on one desktop computer. But we should offer a simple server program which can establish colaborative connections of projects. To share editing privileges with other users, the project author and owner has to enter the url of the server, which will make it possible for simultaneous editing. The owner of the project will send a code to the collaborators, who, after adding the same server url, will be able to edit the project.
>
> Lastly, some general project goals:
>
> 1) Simplicity. Do not show the user functionality until it is needed. When needed it should be there almost without any thought.
> 2) Intuitiveness. The functionality should appear in the way users would expect, where expected and when expected.
> 3) Attractiveness. An elegeant, but still simple, user interface is one of the most important features of an app that has a goal to incite academic creativity.

## 2026-09-27 — after the first look at the application

> When I look at it now, I think the assosiative links in text mode should be on the left side. When writing text, I am not sure how to add citations to references in the text itself. Also formating and styles should be easier to make. I notice that standard key-codes work like ctrl-b for bold, but There should be some tool for it. How is the text itself stored now? Markdown could be a good option, if you don't see limitations with that. But I really like the way the editor feels now, so do not make big changes to that.

What this settles:

- In the text, associations are drawn in the **left** margin. This replaces "in the right border of the text" in the initial description.
- Citing, the marks and the kinds of paragraph have tools that are in view while writing, besides the keys.
- The editor is to keep the feel it has.

Earlier the same day: commits are made when a piece of work is whole, without asking; packages are made for Arch Linux only, for now.

## 2026-09-28 — three simplifications

> If we are not using Markdown as the main format, we do not need to write Markdown either. I think adding references to the map elements just creates complexity. Just let any reference added in a text add it to the project and the relevant map. When previewing now, it seems the display is redrawing the view every second or something. Is it not sufficient to redraw it when something changes?

Asked which Markdown was meant, the files beside the projects or the signs typed in the editor, the answer was: both.

What this settles:

- No Markdown copies of maps are written. Markdown remains as one of the formats a document can be exported to.
- Signs such as `*so*` are not turned into italics as they are typed.
- References are not attached to elements. A reference belongs to a map and to the project by being cited in a text. This replaces "References and collections of references can also be added to projects, and to elements in the mind map" in the initial description.
- The preview is drawn again when the document changes, and not otherwise.

## 2026-09-28 — after some use

> How is the pdf review/export made? The interface is nice, but I think perhaps it should be possible to change the size of the different views, if it is not mess up anything else. We were talking about seeing two trees side by side either in text or diagram mode. The note button in the text editor opens a dialog, but it immediately before it is possible to write anything. Using the shortcut key works fine. The numbering of the notes should be per map, not per section when in text mode. In diagram mode I am not sure. Perhpas numbering per element makes sense there. One question about the notes. Are there any styles where some notes should be footnotes and others endnotes. In that case, it should be possible to override the style default. The preview has a warning icon at the bottom. It says "1 remark", and is about a missing font, which is fine. The problem is that the message does not fit the message box appearing when I click the remark icon, and there is no way of seeing the rest of the warning text. Another feature we need is a system for writing text attached to references. This is the user's reflections and comments about the source, and not necessarily something that will be used in the document. But it should be viewable wherever the reference is shown, either as a choice to add or in a text, or in the lists of bibliography. I think, in the lists of references in the project as well as the library, it should be easy to read the note already pertaining to each reference, but only by clicking an icon. And then it should also be easy to edit it. But even when searching and adding citations in the text, the notes should be viewable and writable. There should be two kinds of notes, local to the project and global, which will appear in all projects. When writing notes in the library, it will become global automatically, of course, but in other cases, the note will be local by default, but the one writing it or editing it can make it global. When one joins someone else's project, all the notes coming with the project's references will be local by default, even if they are global in the source project. There is a bug in the edit reference window that appears when double clicking a reference in the project references. When clicking the add field button, the field menu appears behind the edit reference window and is difficult to reach. This also happens with the New Reference window.

What this settles:

- The parts of the project view can be given more room or less.
- Notes are numbered through the map in the text, and within the element in the box of the diagram.
- A single note can be set to stand elsewhere than the format has its notes.
- Notes on references, of two kinds, as described (docs/adr/0008).

## 2026-09-28 — new features

> Great! Now for new features! I think it would be a good idea to be able to export a pdf based on LateX. And we should also be able to add images, figures and equations. These should be part of elements and the text, of course, and they should be part of the preview and export, formated as the reference style or the format requires, or as the author requests. I am not sure exactly how this should be handled, but please suggest what you think.

What was suggested, and built as a suggestion that can be changed (docs/adr/0009):

- A PDF that is set by LaTeX, beside the one that is set by Typst.
- Pictures as figures in the text, with what is said of them; kept with the project, and sent between those who share it.
- Mathematics in the notation of TeX, in the line and on a line of its own.
- The document format says how figures and the numbers of equations are set; the author says how wide a figure is and whether it is numbered.
- Not yet: tables, and pointing to a figure or an equation by its number.


## 2026-09-28 — a store of pictures, and cross-references

> We do not want to connect to Google drive. There should be a store of pictures, which can be seen per map, per project or all pictures in the application, somehow like references. It should be possible to add default captions, as well as notes, like in references, which will not be shown. Why does the figure not arrive with the picture? All projects and maps using an imported picure, should share the same in the picture store. And yes, what do you mean with "figure" then? We do need to be able to refer to the insertions, as well as create cross references in the document.

What this settles:

- Pictures are kept in one store for the whole application, as references are in the library, and not in each project. Every project and map that uses a picture uses the one in the store. This replaces the first form of the feature, in which each project kept its own.
- The store can be looked at for the map, for the project, and whole.
- A picture has a caption that is given to a figure made with it, and notes, which are not part of any document.
- What stands in the text by itself, figures and equations, can be referred to from the text, and so can the parts of the document.
- Nothing connects to services outside, such as Google Drive.

Words: a *picture* is the file; a *figure* is a picture as it stands in a text, with what is said of it there and its number in the document.

## 2026-09-28 — tables, documents brought in, and where things stand on the page

> Yes, there should be a tables feaure. I think we should have an import feature for tables, csv, ods and Excel, perhaps. Let us also have a document import from odt, docx and  markdown, as well as other relevant formats. These should be imported as their own maps. Also, figures and equations are now centered on the page. It should be possible to choose orientation and whether text flows around the image or not. The default should be whatever the reference style or format says, if anything. The same goes for tables. It should be possible to have more than one figure, table or equation beside each other. One thing to fix somehow. When resizing a figure, the whole display moves because the picture changes size, while the mouse click is still on the resize bar, which then is moved rapidly to max or min, so it is difficult to actually set the size with the bar.

What this settles:

- There are tables, which can be written, and brought in from CSV, ODS and Excel.
- A document can be brought in from ODT, DOCX, Markdown and other formats, and becomes a map of its own.
- Figures, equations and tables stand to the left, in the middle or to the right, and text may flow around a figure or a table. What the format says holds until the writer says otherwise.
- Several figures, tables or equations can stand beside each other.
- The width of a figure must be settable without what is shown moving under the pointer.

## 2026-09-28 — the icon, and parts of the text that can be folded

> Letting a AI model code for me is fine, but it is not ok to use AI to make art. So I have made a new icon for the appliction. You can find it here: /home/proteus/glaukopis-logo/glaukopis-logo.png . Please use this instead. It is not finished yet, but it will do for now. An then, a new feature: Collapsible elements in text view. Let it be possible to collapse sub-elements under an element. Remember the collaps state of the elements being colapsed, but let there be a simple way to open all collapsed elements under an element.

What this settles:

- Nothing that is drawn is made by a machine. The icon of the application is the owl its author has drawn, and replaces the mark that was there; it is not finished, and will be replaced by the author.
- In the text, what stands under an element can be folded away, and is as it was left when the text is opened again.
- All that is folded under an element can be opened at once.

## 2026-09-28 — folding takes the text as well, the licence of the owl, and citations brought in

> I think the text of the folded element should also be folded. There seems to be a small bug. The top element can be folded, but not the first sub-element, while the sub-sub-element can be folded. When the application is released, it will be under the GPL-3 license. The logo is based on a picture I found online, which is under the Creative Commons Attribution-Share Alike 3.0 Unported, so my drawing needs to have the same license. The original is found here: https://commons.wikimedia.org/wiki/File:SNGCop_039.jpg. When that is done, we can go on with a more complex task: Citation import from files. I do not know how complex of an import we should have, but we should have one. For example, if a word or odt document has references made by Zotero, and these referenes have been imported, it should not be too difficult to implement. I suggest that we have an import citations window, which optionally opens when importing external texts, and can be opened for any map. It will try to detect the citations in the document, and provide suggested citations from the library, or if it cannot find anything, let the user search and enter the citation herself, as when adding citations normally. The suggested citations should be presented as a list, which the user can go through and deal with one after the other, with the option to dismiss it, accept the suggestion or edit the citation. Apart from zotero links in word or libreoffice files, pure text formats, like org, markdown or latex can have tags with references. These should be detected, but can perhaps not be guessed, but the user will probably be able to add the citation easily based on the tag name, and pick the right reference from the library. One challenge is that the different citation styles promote different forms of citations. In Chicago note styles and other styles with foot/endnotes, many texts write extensive prose incorporating the citations in the foot/endnote, where the prose resides in the prefix and suffix of a multi citation note. Most other citation styles have just the author and date in a parenthesis in the text, and almost never include any prose. This is put in a note by itself or, more often, is kept as part of the running text itself. It is unrealistic that the citation import will be able to handle all, or even most cases. Still I think it should be implemented, especially since many documents will have zotero citations which can be detected and imported directly. I suggest that the importer will have an option to automatically import recognized zotero citations, meaning citations of references in the library that have been imported by Zotero. If not in the library, zotero citations must also be part of the list of detected citations, and the user will deal with its suggestion as all others. There should be an option to assume that paranteces with years inside are citations and an option to assume that all footnotes have references inside. For citations in notes, it should be possible to choose whether this will be transformed into a citation, which will be inline or a note according to the reference style, or keep it in the note. Exactly how to help the user transform the text into a citation, I am not sure, but hope you have a good suggestion.

What this settles:

- An element that is folded has its own text folded away as well, and shows its name.
- The application will be released under the GPL, version 3. The drawing of the owl is made after a picture that is under Creative Commons Attribution-Share Alike 3.0 Unported (https://commons.wikimedia.org/wiki/File:SNGCop_039.jpg), and has that licence itself.
- Citations are brought in from texts that were written elsewhere. There is a window for it, which may open when a text is brought in, and can be opened for any map. It finds what may be citations, proposes references of the library for them, and lets the writer go through them one after the other: accept what is proposed, change it, or leave the text as it is. Where nothing is proposed, the writer searches as when citing.
- What is found: citations made by Zotero in Word and LibreOffice files; tags in Markdown, Org, LaTeX and their like; and, where the writer says so, parentheses with a year in them, and notes.
- Citations by Zotero of works that are in the library and came there from Zotero can be brought in without asking.
- Of a citation in a note the writer chooses whether it becomes a citation, which the reference style sets in the line or in a note, or stays in its note.

## 2026-09-28 — the citation box, the arrows, and a large document that lags

> This looks quite good. A couple of things: When opening a citation window from the text, there is a close window symbol in the corner of each citation in the note. This deletes the citation. The delete citation button should be placed elsewhere and have a more idiomatic symbol for delete. When moving around in the text with the arrow keys, the citation edit box opens when the cursor traverses the citation note. It should only select it and open on pressing enter, so it is possible to move around in the text without opening the citation window. I am quite sure there has been some kind of regression after the last pass or so. I imported a huge document with more then 100 000 words. When I first opened it, I noticed no lag, only the first time the preview was made. Writing in the text was reflected in the preview as I wrote without much delay, and I noteced no lag in the typing at all. Now the whole system becomes lagging, even without the preview open. Could you see if I am right, and in any case see if it is possible to make it less laggy to work with a large document?

What this settles:

- What takes a work out of a citation is not a cross in the corner, which reads as closing, but a sign that reads as taking away, in another place.
- The arrows go through a citation in the text without opening its box: it is selected, and Enter opens it.
- A document of more than a hundred thousand words is to be written in without lag, with the preview closed and with it open.

## 2026-09-28 — on GitHub, and Windows and macOS

> How difficult is it to make windows and mac packages of this now? Could you push this to github in the polemistes/glaukopis. Wipe the previous version residing there completely first, so nothing form that intrude into this version.

> I moved the old glaukopis repo away and created a new one. I really don't want you to get infected by any of that code.  So now it is just to push it to polemistes/glaukopis.

> Using WebView2 on windows, will it be in conflict with the GPL-3 license. Is there an open source alternative on windows? I would not like to distribute a program that depends on closed source programs.

> No, I just prefer not depending on more closed-source parts than necessary. Of course running on Windows and Mac will depend on closed source parts, as does running on Linux on machiens with closed source bios and hardware firmware everywhere. So, no worries. In the future when Servo is mature, we might change, but until then, we stay the course. We are not building any windows of mac installs yet.

What this settles:

- The code is at github.com/polemistes/glaukopis, a repository made new for it. The repository of the first attempt was moved away, and nothing of it is to be looked at.
- No closed parts are depended on beyond what is necessary. What a system itself brings, such as the web view of Windows or macOS, is acceptable.
- Installers for Windows and macOS are not built yet.
- When Servo, an open web engine, is mature enough to run the application, it may take the place of the web views of the systems.

## 2026-09-28 — search, OCR, spelling, and languages

> Now I will describe four new major features we should implement. The first is search and replace functions. The editors that may edit a considerable amount of text, such as the map text editor and each editor of elements in the diagram view, should have search, as well as search and replace functions. For search, there should be an option whether or not to include citations, and all other labels outside the text itself. This should obviously not be an option for replace. Another option is to search only within the selected text. There should also be a system wide search function, with the option to search only one project or all projects. No search and replace for this, I think. An option to search content outside the texts themselves should also be here. Next, I really would like include an ocr function for pdfs and images. For pdfs, the text could either be extracted or be embedded into the pdf, like the app pdfsandwich does. Feel free to look at that, or if you know of better cross platform solutions, do what you think is best. I think Tesseract is the best open source ocr engine around for all platforms. Third, we should also implement spell checking. Unless you know of some viable and well functioning open source solution for grammar that I have not heard about, we will not offer grammer checks. I am not sure what open source spell check solution is best, so feel free to suggest. Last, the program should have localization features, both for the interface and the documents. The interface and text languages should be the language of system locale by default, or English if that is not available. The user can change language manually also. For now, let us implement Norsk bokmål in addition to English.

What this settles:

- The editors where much is written, the text of a map and the edit box of an element in the diagram, can search, and search and replace. A search can take in the citations and the other labels that stand outside the text itself; a replace cannot. Both can be kept to the selected text.
- There is a search through everything, in one project or in all, without replacing, which can take in what stands outside the texts.
- Text is read from PDFs and pictures by OCR, with Tesseract. The text of a PDF is either taken out of it, or laid into it unseen under its pages, so that the PDF can be searched and its text copied.
- Spelling is checked as one writes. Grammar is not, unless a free checker is found that works well.
- The interface and the texts have a language. Both are that of the system where the application has it, and English where it does not, and both can be changed. The interface is in English and in Norwegian Bokmål.

## 2026-09-29 — installers for Windows and macOS

> Could you build the windows and mac versions now?

Asked whether they should be built on GitHub's machines, which means pushing the work there, the answer was yes.

What this settles:

- Installers for Windows and macOS are made, on GitHub's machines, by `.github/workflows/installers.yml`. They carry Pandoc, Typst and Tesseract with them. They are not signed.

## 2026-09-29 — the full history of a project, and reviewing changes

> How complex would it be to implement optional document history for a project on a quite detailed level? Also, perhaps related, how hard would it be to make a track changes system, where changes are tagged with the author and we have a way to either accept or discard changes?

Two ways of tracking changes were set out: proposals held back until they are accepted, as in Word and LibreOffice, and changes that are made at once and reviewed afterwards, which the history makes possible.

> In 2. Reviewing changes afterwards, how fine grained should each change that the user have to accept or reject be? Each character would be meaningless, as would each word, unless just a character or word was changed.

> Let us go for the optional full history. It should be optional. Could a way to deal with the disk space and history load time be to let the user archive or delete older history? Making older history less fine grained is also an option, perhaps. Let us also go for  2. Reviewing changes afterwards. It seems almost as convenient as the word and libreoffice track changes function. Two concerns. How will it look if a sentence or paragraph has changed many times between the present state and the state compared to? Will the full history be shown or just the to endpoints? Endpoints should be default, I guess, but perhaps it should be possible to see the full history as an option, and accept another point than the present one? And I think it should be possible in the review process for the reviewer to edit the text he is reviewing, and either accept it or defer it for later review (I mean just go on to the next change).

What this settles:

- A project can keep its full history: every change, with who made it and when. It is optional, for each project.
- Older history can be kept less finely, archived, or deleted, so that it takes neither too much room nor too long to read.
- Changes are reviewed afterwards. What others have changed since a moment is gone through, change by change, and each is accepted, rejected, or left for later. A change is a sentence, with the words that changed marked in it; or more, where more changed together: a paragraph written or deleted, a paragraph moved, an element added, moved or deleted.
- A change is shown from the text as it was at the moment compared to, to the text as it is. What happened in between can be shown as well, and a version in between can be accepted instead.
- The reviewer can change the text while reviewing, and then accept it as it stands, or go on to the next change and leave this one for later.
- Proposals held back until accepted, as in Word and LibreOffice, are not built now. Pandoc reads and writes them in DOCX only; ODT would need the application's own reading and writing.

## 2026-09-30 — Nynorsk, and the installers

> I am guessing a reboot and the update of the code plugin might fix the problem. Wait with the installers now. Remeove the worktrees. Bokmål for now. We will make Nynorsk later.

What this settles:

- A computer set to Nynorsk is spoken to in Bokmål, as ADR 0020 has it, until the interface is in Nynorsk as well, which is to come.
- The installers for Windows and macOS are not made again for now.

## 2026-10-01 — the writing tools and the formats, thought through anew

> For the Glaukopis system, we need to make a full rethinking and redesign of the writing tools as well as the format and styling system. Let us "invent the wheel" again for this, and perhaps end up with a very similar wheel as the one used for Word or Writer, but perhaps also not. Now the formatting tools in the writing toolbar seem quite arbitrarily chosen. Of course bold and italic etc. are very common tools, but we do want to provide a wider range than the one available now, I think. I would like you to think hard on this, and give suggestions. This is of course connected to the different needs of writers of different kinds of texts. As I have mentioned, I do not think we should have different types of projects or maps. The different choices for different types of texts should be readily available, but easily configured. Choices made on behalf of the one writing should be taken for her convinience, but should should not feel enforced or be felt to assume too much. The difficult balance is to let the styles, formats and writing tools of passages of text, elements and whole maps, that is documents, work seamlessly and intuitively together, providing the settings and tools needed, without persuming too much and without getting in the way, and in a configurable way. I was also concerned to hear that the text styles as they work now are not exported to word and writer documents, only the names of the styles. It is a goal that the documents created in Galukopis should be exported quite well to the main document formats, but how well is of course something to weigh against the usability, versatilitiy, power and intuitivity of the user interface of Glaukopis itself. Could you please think closely on solutions for this, and provide suggestions for how this reworking could be done? Just suggestions now, please. We will decide what to do afterwards.

What was suggested, in short: a passage has a *kind*, which is a meaning
and not a look; the look of every kind lives in the format, as a row of a
table, and never in the text; a kind is a delta on the kind it is based
on, so that a writer's own kind works in every format; there is no bucket
of direct formatting, only a few adjustments a style guide asks for; the
kind menu shows the kinds in hand and learns from use; each kind says what
Enter makes next; a strip says where a look comes from; every kind becomes
a defined style in Word and Writer; and styles are mapped back to kinds
when a document is brought in. Four decisions were put to the owner: no
direct formatting at all; a writer's own kinds kept in the project; the
editor staying neutral paper; and italic staying one mark, which a
manuscript format may set as underline.

> I like your suggestions, and let's follow your recommendations for the decisions too.

What this settles (docs/adr/0029):

- The kinds of paragraph and of words are a catalogue, grouped, and a
  writer may make kinds of her own, based on another kind; they are kept
  in the project, as the kinds of elements are, and are offered by name
  across projects.
- The format has a look for every kind, and a kind of the writer's own
  carries its differences from the kind it is based on. There is no
  direct formatting: no font, size or colour in the tools. A few
  adjustments stay: centred, a new page before, kept together, the
  language of a passage.
- The tools show the kinds in hand: the plain ones, those the map uses,
  those pinned, and those the format suggests. The whole catalogue is
  under "More…", with "Make a kind…" at its foot.
- A kind says what Enter makes next, and Tab cycles within its group.
- Every kind, built in or the writer's own, is a defined paragraph or
  character style in Word and Writer, made from the format; adjustments
  become derived styles. The same table drives Typst, LaTeX and the
  e-book.
- Italic stays one mark; a format may say that italics are set as
  underline.
- The editor stays neutral paper; each kind has a screen look of its
  own, derived from the kind it is based on.

## 2026-10-01 — the timeline: nothing without a time, and a margin either side

> In timeline view, exclude elements with no time assigned. A point time can optionally have a span of +/- time which will be shown with a fading span both ways from the point in time.

What this settles:

- A lane is shown only when its element, or something in its branch, says
  when it is; what says nothing of its time is not in the timeline.
- A written time, of a point or of either end of a span, may have a margin
  either side: a length of time (`5 years`, `3 months`, `10 days`, or a
  number of the timeline's units), drawn as a band fading away on both
  sides of the time. What is placed relative to it may be anywhere within
  the margin.

## 2026-10-01 — what comes with the application, and what comes from the system

> the dictionaries both for spelling and tesseract should be optional packages for Linux. For Windows and Mac do what is best for those platforms.

Asked earlier why the fonts that come with Typst were bundled rather than
installed as dependencies, the answer agreed on was that Typst stays
compiled in (ADR 0023), for the speed of the preview, but its fonts come
from packages on Linux.

What this settles:

- On Arch Linux the dictionaries of spelling are packages of their own,
  `glaukopis-dictionaries-en`, `-nb` and `-nn`, and optional; the
  dictionaries of Hunspell that the system has serve as well. Tesseract is
  optional too, with the data of its languages.
- The fonts that come with Typst are a feature of the build,
  `embedded-fonts`, on by default and off in the package for Arch, which
  depends on `otf-libertinus` and offers `ttf-dejavu` and
  `otf-latin-modern` instead.
- The installers for Windows and macOS bring everything, since those systems
  have no packages to lean on: Pandoc, Tesseract with its data, the
  dictionaries, and the fonts compiled in.

## 2026-10-01 — the Norwegian dictionaries, made from the word lists of Bokmålsordboka and Nynorskordboka

> No build the packages. They should be bundled with windows and mac.

Asked whether the Norwegian dictionaries should go on being LibreOffice's,
with a second list beside each for the compounding and the genitive, or be
made anew from the official word lists of Bokmålsordboka and Nynorskordboka
that the University of Bergen publishes, the answer was to make them.

What this settles:

- The Norwegian word lists, `nb_NO.dic` and `nn_NO.dic`, are made by
  `scripts/make-norwegian-dictionaries.py` from `lemma_expanded.json` of
  each language at ord.uib.no: every form of every word, with the flags of
  compounding and of the genitive given by word class. The rules of
  spell-norwegian stay as they are. The extra lists are gone.
- The words are under CC BY 4.0, to be named as *Bokmålsordboka/Nynorskordboka,
  Universitetet i Bergen og Språkrådet, ordbøkene.no, CC-BY 4.0*; the
  inflections are those of Norsk ordbank (Nasjonalbiblioteket, CC BY 4.0);
  the rules are GPL-2. The packages for Arch say so, and the guide names
  the source under *Spelling*.
- On Windows and macOS the dictionaries are bundled with the application,
  as everything in `resources/` is; on Arch Linux they stay packages of
  their own.

## 2026-10-04 — after trying it: eleven proposals

> I have tested it and have some proposals for enhancing it: 1) In zotero etc. import, have an option to switch all the same quetions into the same answer, such as if it is the same book or not. 2) When importing from Zotero, and asking to make all the Zotero citations automatically, it does not do so, it seems. 3) Make it possible to do the check for citations that now happens when importing a document also after the text is imported, even if it is not imported. 4) When going through duplications in the reference library, the note says two works have the same title, author and year, even when this is not true. […] 5) When an element that has a time range has subelements, the subelements should be shown under that element in the time, and not anywhere, or am I misunderstanding the logic? 6) Make text windows in the diagram mode movable. 7) Language settings per map and project. 8) Turn on/off autospellcheck in the toolbar, or at least somewhere easily reached when writing. 9) Keep linebreaks when importing textfiles. 10) In text mode, it is not intuitive how to add new headings (elements). Is it a good idea to adopt the orgmode keyboard shortcuts? 10) Could we have the citation converting in a panel instead of a separate window when going through the citations of an imported document? Then the passage in with the citation could be shown in context in the text view (and perhaps the preview) view if open.

What this settles:

- An import answers for all candidates in the same case at once, by a row
  at its head for each certainty; each can still be answered on its own.
- "Make citations at once" was failing for want of the keys of Zotero's
  items on the references: the library now learns them wherever they are
  said for certain (ADR 0015, addendum).
- The citations that were found are gone through in the panel at the side,
  for any map, with the passage shown in the text beside it; the preview is
  left for later.
- The reason two references are taken for one says what actually agreed.
- An element without a time, under one that has one, is within that one's
  time: drawn there, faint and dashed, until the writer says when it is.
- The box in which an element's text is written in the diagram is dragged
  by its header, and the next opens where it was put.
- A map's language and a project's language for new maps are set under
  **Languages…** in the map's menu; foreign words are checked in their own
  language.
- Spelling is turned off and on from the writing tools.
- Lines of a text file stay lines of their paragraph.
- Org mode's keys are taken as additions: Alt+Enter, Alt+Shift+Enter, Alt
  and the arrows; Ctrl+Enter, Tab and Alt+Shift stay; a **New element**
  button stands first in the writing tools.

## 2026-10-05 — many projects, the library sifted, the settings a window

> The project page will be messy after tens if not hundres of projects have been started. In addition to the veiw of the last used projects, that can be similar to now, there should also be a more compact list of projects, where they can be placed in "folders". An option that we almost have to include, then, although it probably will not be much used, is to turn the tree of projects into a new tree, either with the whole hierarchy beneath each project intact, or with just the titles of the folders and the projects inside them. In the library, it should be possible to filter on type of citation (book, article etc.), publisher and publication date. It should be possible to make a tree of the publication list or a set of collections. So subcollections should be possible. There is a tiny bug in the interface and font size selector, where the colour of the line behind the knob does not exactly align with the knob when moving it. The user settings should be a window, so we come back to where we were after changing them. The only thing pressing shift does now is to disconnect all the element's subelements and connect them to the moved element's parent. Movement should not do anything other than move the element. The only excelption is when moving one element into another. The element that is moved should be a bit more transparent, so it is possible to see when it is exactly over another element and will be moved there. This is now difficult for elements with names that span several lines. And, when creating a new project or map, open it the first time in text view. Build the package when you are ready.

What this settles:

- The page of projects has two forms, remembered: the last used as cards,
  and all projects as a compact list in folders that nest. The folders are
  kept on this computer, not in the projects (ADR 0031). **A map of the
  projects…** makes a new project of them: the folders and projects by
  name, or everything in them, maps and elements copied as they are.
- The library is sifted by kind of work, publisher and year, from a filter
  at its head; collections lie within collections; and a collection, or the
  whole library, can be made a map in a new project.
- The filled part of a slider ends under its knob: both are measured over
  the track less the knob's width.
- The settings are a window over whatever is in view, from the gear in the
  rail or Ctrl+,; closed, they leave the view as it was. The old place,
  `#/settings`, opens the window over the projects.
- Dragging an element with Shift moves it without moving its subelements,
  which stay where they stood and stay its own; nothing is ever disconnected
  by a drag. Dropped onto another element, it goes under that one with all
  that is under it, Shift or not. (Read twice wrongly the same day, as
  letting the subelements go to the old parent; put right the third time,
  before the packages were tried.) The element dragged is seen through, and
  the element it would go into is ringed plainly.
- A new project or map opens on its text the first time.
- The text drawn without an editor takes away marks it did not make: WebKit
  gives a text set again by `innerHTML` the nodes it parsed before, marks
  and all.

## 2026-10-05 — which map the panel at the side is about

> In the side pane, the information is usually connected to a map. It is possible to have two maps open at the same time, and the information pertains to the view that is active, which is shown by highlighting the head of the active side of the split screen. But there should be some indication in the side pane as well of which map the information is about. Also, when clicking the changes tab, the active view changes into text mode. I am not sure if that is necessary.

What this settles:

- The panel at the side names its map in a line over its tabs; with two
  maps side by side the line is marked as the head of the pane in view is.
  The history, which is of the whole project, has no such line.
- Opening the changes leaves the view as it is. Going on to a change from
  the panel turns the pane of its map to the text, where the changes are
  shown.

## 2026-10-05 — the first release, to test

> I am putting out the packages for people to test now. [...] I would also like to put the PKGBUILD out, but it should then take the code from github. We should perhaps make this a release?

What this settles:

- Version 0.1.0 is tagged `v0.1.0` on the commit that was tested, and is a
  pre-release on GitHub with the Arch packages, the installers for Windows
  and macOS and their checksums, the same files as on the page of packages
  put out for testing (`packaging/web`).
- `packaging/arch/release/PKGBUILD` builds from the archive of the release,
  with its checksum; it is the PKGBUILD to publish. The one beside it goes
  on building from the tree. Neither goes to the AUR yet.
- A deb and an rpm, for Ubuntu 24.04 and Debian 13 or newer and for Fedora
  40 or newer, are made by the installers workflow beside the installers,
  on an Ubuntu runner, and are in the release. They bring Pandoc along, since
  the Pandoc of Debian and Ubuntu is older than the application asks for,
  and recommend Tesseract from the system's packages, which has it as new as
  any. Flatpak, which would reach every distribution with one build, waits.

## 2026-10-06 — the languages of the interface, and how the languages of spelling and OCR are to come

> Now, we are not really satisfied with the number of interface languages. We want Nynorsk, Swedish, Danish, Finish, Icelandic, if you are able to translate reliably into the Samic languages and Kvensk, that would be great, German, French, Dutch, Spanish, Italian, Greek, Polish, Ukrainian, Czech, Slovakian, Slovenian, Bosnian, Serbian, Croatian, Romanian, Albanian, Turkish, Belarusian, Russian, Chinese, Japanese, Hindi and other large indian languages, Portugese. That is for a start. I think what makes sense is to make a system for importing spelling languages and ocr languages, instead of bundling or making our own packages. On Linux the system Hunspell or Tesseract languages would work, but imported packages take precedense. We could import from official hunspell or tesseract archives, or store them on our own server, where we can control their content and stability. [...]

> Ok, do all the interface translations in the two first groups, so include the group with Finnish and Icelandic, but not the ones worse than that. Let us do the spelling and ocr when that is done.

What this settles:

- The interface is translated into the languages asked for, by a language
  model under rules and checks (ADR 0020, addendum of 2026-10-06): one
  agent for each language, a glossary of the application's words, a check
  of names, variables and plural forms. Portuguese comes in both standards,
  Serbian in both scripts, Chinese simplified and traditional. English and
  Bokmål are the only languages that must be complete. The Sámi languages
  and Kven, the Indian languages beyond Hindi, Marathi, Bengali, Gujarati,
  Tamil and Telugu, and the languages written from right to left wait: the
  first for a reader who knows them, the last for the layout.
- The languages of spelling and of OCR are to be imported, not bundled with
  the application and not packaged by the project: from an index of the
  project's own, signed, with the files wherever is convenient, so that
  their content and stability are the project's to control. On Linux the
  system's Hunspell and Tesseract languages serve as well, and an imported
  language comes before them. The Norwegian dictionaries become import
  packages like the others. That is the next piece of work, after the
  translations.

## 2026-10-06 — languages of spelling and of OCR imported

> Could you make the spelling and ocr changes. I suggest that the import comes from my server robertemilberge.no/glaukopis/ by default, but it should be possible to change this. Also it should be possible to import single spelling or ocr languages with single files, with instructions about how these files should be formed (a zip file with the files needed I guess). Make the spell and ocr files for GB and US English, Bokmål, Nynorsk, Swedish, Danish, German, French and Italian for now.

What this settles (ADR 0032):

- Languages of spelling and of OCR are imported under *Settings*, from
  `https://robertemilberge.no/glaukopis/` unless another server, or a
  folder, is said; or from files: a language package (a zip with a
  `manifest.json`), a dictionary extension of LibreOffice or Firefox, the
  `.aff` and `.dic` of a dictionary, or a `.traineddata`.
  `docs/language-packages.md` says how a package is made.
- What the server offers is checked against the size and the SHA-256 its
  index says. The index is not signed, as was thought before, since the
  server can be changed to one's own.
- An imported language comes before the system's. Tesseract, where any
  language is imported, is given a folder of its own data and the imported
  languages together.
- `scripts/make-language-packages.py` makes the packages: dictionaries of
  English (American and British), Norwegian (Bokmål and Nynorsk, the
  project's own), Swedish, Danish, German, French and Italian, from
  LibreOffice's; and the data of `tessdata_best` for English, Norwegian,
  Swedish, Danish, German, French, Italian, and, asked for after,
  Ancient Greek and Latin, Tesseract having one Norwegian and one English. They are put on the server by hand.
- Nothing is bundled but Tesseract itself, with its English: the
  dictionaries leave the application and the packages of dictionaries for
  Arch are given up; the deb and the rpm recommend the system's English.

## 2026-10-08 — breaks in search, elements across projects, the pane of projects

> There are now two types of line break, and it is a bit unpredictable what gets imported from different types of files. The regex search and replace does not work properly for line breaks. Only \n is detected and no linebreak type can be in the replacement string. Simple question: Would it not be better for this program to have only one type of line break?

Answered: keep both, as documents need both, but let search and replace find and make both, bring documents in by one rule, show the break within a paragraph, and offer to turn breaks into paragraphs.

> Just do 1. and 3. Also, could you make it possible to copy and move elements between maps and projects? Could you also make the All projects list which is now on the home page also available as a pane that can be opened on the left side when projects are open, so it becomes easy to move between projects?

What this settles (ADR 0033):

- In regular expressions `\n` is a break within a paragraph and `\p` a
  paragraph break, in what is searched for and in what replaces it; a search
  with `\p` reads the paragraphs of an element's text as one, so that what is
  found may cross them, and a replacement may split and join paragraphs.
- The break within a paragraph is shown by a faint ↵, on the screen only.
- Elements are copied and moved to the maps of other projects, from the menu
  of elements and by copying and pasting, carried with their kinds; comments
  and the bond of a copy to its original stay behind.
- In a project a pane at the left holds the list of projects, to go from one
  to another; Ctrl+Shift+L opens and closes it.
- Bringing documents in by one rule, and a command that turns breaks into
  paragraphs, were proposed and not asked for now.

## 2026-10-08 — the words as a project, the sign of breaks turned off, a loose element made the centre

> Back to the language edit script. Why not export to a Glaukopis project instead of Libreoffice Calc? The script places it as one of the current user's Glaukopis projects, and also reads it from there?

> Yes, make the project based translation edit.

> Also, it must be possible to turn off the line break symbols. An icon beside the spell check while typing icon, perhaps?

> Also, it should be possible to move the head of a tree into a loose element, and make the loose element the head.

What this settles:

- The words of any language become a project from the settings, and are
  written back as Fluent files from a bar over it (ADR 0034).
- A button beside that of spelling in the writing tools hides and shows the
  sign of a break within a paragraph (`breakSigns`).
- **Make it the centre**, in the menu of a loose element, makes it the
  centre of its map, the centre that was going under it.

## 2026-10-08 — cut and paste, paste in more places

> When undoing a cut and paste of elements between maps, it is now necessary to undo in both maps, both where the cut was done and where the paste was done. Is should be the same undo operation. Is that possible? Also, the position of a deleted element should be restored when undoing the delete. There should be a paste under it menu item also for the head element of a map, and also a paste item in the right click menu directly on the diagram and in the text mode. When pasting into a map itself as a loose element, and not another element, the loose element should appear near the mouse pointer, if possible.

What this settles:

- Elements can be cut (Ctrl+X, and **Cut** in their menu): they stay until
  pasted, and are then moved, within the project as one step that one undo
  takes back; into another project they are made there and taken away from
  the one they came from. A move by the menu or by dragging was already one
  step; a copy, a delete and a paste are three.
- **Cut**, **Copy** and **Paste under it** are in the menu of every element,
  the centre too, in the diagram and in the text; **Paste here** in the menu
  of the map's background, where it was opened; Ctrl+V with nothing selected
  pastes where the pointer is over the map.
- An element deleted and brought back by undo was found in its place, loose
  or not, in the model and in the running application; how it was lost is to
  be learnt from the one who saw it.

## 2026-10-08 — own words without a new package, a project as one file

> How hard is it for the changed langauge strings to be detected by the app without making new packages?

> Yes, build it. Also, it should be possible to save and load projects as single files. References that are in both must be resolved in the process, unless they are identical. And make new packages again without the end-to-end tests.

What this settles:

- Own words, in a folder of the data directory, are laid over the words
  built into the program, the interface's and the core's, each message
  checked first; **Use them now** over a project of words puts its changes
  there and shows them at once (ADR 0035).
- A project is saved as one `.glaukopis` file, with its pictures and the
  works it cites, and opened from one as a new project; the references of
  the file are resolved against the library, what is the same without a
  question, what differs or looks like a work the library has by a choice,
  and the citations follow where a work is cited by another id (ADR 0036).

## 2026-10-11 — one tree per project, entered at any element; the owl map

A first proposal of the day, maps of several top elements and no centre, was
weighed and set aside for this.

> Nobody uses Glaukopis seriously yet, so we do not make substantial efforts to preserve old projects and maps. If what is already there can be opened and look ok, without a lot of effert, it would be great. I am not yet conviced that my new suggestion is the right thing to implement. Let us consider another option first. It may be a little more drastic change. The goal is to make the workflow as seamless and intuitive as possible. I think it should be possible to view everything in the app as a big map. Let the Glaukopis owl be the central element of the topmost map. There you can see all the project folders as separate elements with their projects as sub elements. The folders can only contain projects, and cannot hold any text, of course. Projects without a folder  connect directly to the owl. Then you can select a project and see it as a map. There, you will se the project as the top element, with its sub elements. You can choose to view any of these elements as the top element in a map again, and so on. There are no loose elements.The project pane on the side lets you see where in the hierarchy you present top element is. Now, let it be possible to preview and export any element in this hierarchy as a document, from the project itself to any sub element. This will work more easily with the template feature I am planning to implement, where a document template can be attached to any element. New elements can have a simple template as default, which for example only consists of a title field (with rich text), getting the first title of the element assigned as defailt, but which can be edited. I know this is a big redesign, but what do you think of it? Do you think it will be intuitive, flexible and easy to use? Tell me again about how it could be done, and the upsides and downsides to this.

> Yes, I think we will go for this. When seeing the map of projects and folders, with the owl as the top, make the "elements" look different than when inside a project or element. Also folders different from projects. That should make the distinction clearer, that the top map is not the same as those starting with a project, and further down. Elementes representing shared projects and joined projects should look differently also, perhaps? And yes, it should be possible to always see where one is in the full tree, and this should be very clear when looking at the pane with the list of projects (which now must be able to expand to the full tree), but do not make it too prominent, since one of the reasons to make a subelement the top of a map, is to hide the full project and focus on this one part. A question is whether to allow maps from two projects in the split views. I lean towards yes, but it should be clearly indicated when the views are from different projects. Perhpas a double line between the views is sufficient, but again, perhaps not. What do you think? And yes, elements should now be marked as part of the document or not part of it. I have tried it out a bit now, and for me at least, the work flow is to make several maps where nothing will be part of the text yet. Moving the elements that should be part of the text into a suitable hierarchy will normally come later in the process. Your idea of loose thoughts will normally be trees of their own or inside such trees, outside of the tree that holds the document(s). That is why a big project will have several trees, where one of them eventually becomes the document to be exported, while small projects may be the head document themselves, without any side trees inside, since most of its elements fit into the text. The flexibility we are building now, will make that workflow more intuitive and flexible, I hope. Are there more questions before we go on? I have one, by the way. I have no idea what you are talking of when you refer to such things as ADR xxxx. What is that?

> Any element should be considered a document that can be previewed and exported. They will have a minimal template as default. There is already a setting per element called "Leave out of the document". This may be a convenient setting if a text should be exported while some section is not ready yet. Or for some it will be a convenient place to store text that they have not decided will be part of the text or not yet. Do you agree, or have I misunderstood your suggestion? I am not sure what you mean by a tab or the bar. Where are those on the page now? Yes to 3. Yes to 4, automatic first. Yes to nested folders. And even another question before we go on. Should we design the template system before going on, or can that conveniently be left to after this is done?

What this settles:

- A project is one tree whose top is the project itself; any element is
  entered as a map and printed as a document; there are no maps and no loose
  elements; **Leave out of the document** is the one mark (ADR 0037).
- The owl map over folders and projects, as a third form of the home page,
  with looks of its own, badges for shared and for joined projects, laid out
  automatically; folders nest.
- Where one is, shown fully in the pane of projects and briefly in the bar;
  two projects side by side, told apart in the bars and by the divider.
- The project's text takes the place of its description.
- Templates are left for after, with their place in the settings kept.

## 2026-10-12 — the kind of a paragraph, and passages, thought through anew

> The paragraph style system needs some reworking. Now it is unclear when a style pertains to a paragraph or a whole element (at least sometimes changing the style changes all the paragraphs in an element, other times it only changes the paragraph with the caret. And I don't know when or why). But most important, there is a mix up between type of text and formatting. Type of text should not bring any formatting in the export (but should for most types be indicated somehow in the text view). The formatting should be part of the template and layout system. Now, for example, the explanation of stage direction says it will be in italics. I guess this is only something the help text says, and the system actually works almost as I say, that the appearance is not hard coded in the text type, but it shows that there is something we need to work on for the logic of the whole thing. For example, I can no longer remember what the "Kinds in hand" menu is supposed to be. It has almost the same things inside as the More menu. It seems to me that the text types and the kinds of paragraph somehow has overlapping functions, and it does not at all seem unintuitive to me. There are also some assumptions made about types of text that seem too strict or not well thought out for me. I will use verse as an example, but it pertains to most types, like scripts also. Verse includes the function of line numbering. The first problem with this is that there are a lot of text types that may need line numbering, perhaps all text types could at some point need it. The other problem is that the appearance of line numbers in verse is unflexible it seems. Sometimes we want them on the right side. And as I have mentioned before, sometimes they do not follow the actual lines, and need to be set manually. Now it is made possible to change the number at a place, and the next numbers will follow. But sometimies there is need of numbering that is complex, so like ten lines were five of the lines are numbered 45 77, 46, 50, 53. Now, I have only given you some of the symptoms of the problems with the logic of the text types. I want you to rethink the whole logic, not only find adjustments that fix the problems I have presented, but to rework how text types works in a way that makes it much more intutitve, flexible and logical than it is now. Try to see what similar problems could arise from the system we use now for all kinds of texts, and see if you can come up with a new way of treating text types that makes sense, where such problems get resolved by the logic itself, not by making admissions for all kinds of things. I thik you understand what I am after. Think hard about this, and come back to me with a plan, or some options if you see more than one good way of dealing with this.

What was found: a paragraph of a kind was stored three ways (a container,
a typed paragraph, the role of a line in a container), and the menu listed
the three as one; the catalogue carried the looks, and no layout said
anything of a kind; line numbering was the verse container's. Seven rules
were proposed — one choice, the kind of a paragraph; passages as
consequences; families; what is said of a passage said on it; no look in a
kind; numbers belonging to what they number; one list of kinds — with six
choices put to the owner.

> My choices: A Yes, lists as kinds. B Yes, Screen cues as you suggest. But in the future it we should make settings for the appearance of the screen cues as well. C. D. and E. I agree with you. F. We call it Verse, but it could be used in any type of text. Many dramas do not have verse. Some poetry does not have verse. Intuitive and sensivle default should be presented, with flexibility and versatility as well as simplicity built in. That is the way to go. Let's do it.

What this settles (ADR 0040):

- Every paragraph has one kind, set on the paragraphs selected; passages
  form of themselves from paragraphs of one family, shown by a bracket,
  and what is said of a passage is said from the bracket; nothing acts on
  the element.
- Lists are paragraphs of kind *item* or *numbered* with an indent; the
  list structures go.
- No kind carries a look: the base looks live in the core as the table
  every layout is resolved against, and the layout editor shows every kind.
  The editor's cues (a bracket, small capitals for a speaker, italics for a
  direction) are its own and reach no document; settings for them are a
  later piece.
- Any passage can be numbered: not at all, counted from the first number
  given, or only by the numbers given; the side and every-how-many are the
  layout's, with a passage's choice over it; numbers are edited in place.
- One list of kinds, no pinning; the verse family is called *Verse* and
  serves poetry, drama and transcripts alike.

## 2026-10-14 — the files of the library

> One more new feature. Now it is possible to import attachments to references. What kinds of attachments make sense to attach? Only pdf? In any case, we should have a repository of all attached files, much like images. The function to make pdfs readable or add a pdf or an image as an element, should be easily reachable from the repository. The question is whether images and attachments, like pdfs, are part of the same repository, ordered by file type. Or if even references are in this menu. I lean towards not mixing references with files. But how do you suggest implementing this?

A first answer proposed two stores, a files view inside the library, and
that every file has a reference and goes with it. The owner objected:

> Some users, and I am one of them, have a big store of pdfs with books and articles. I would like to import it, so it it becomes easily available from inside Glaukopis. I am not against the idea that each of these will get a reference. The problem is that my reference library already have references to most of these texts. Will the import system recognize that the pdf and the reference belong together? I am also a bit uneasy about the rigidity of the idea that all the pdfs must belong to references. No manual going through pdfs and assigning them to references? Perhaps this is the best way to do it, but it does feel a bit like "don't worry, the machine knows best", and the user becomes a bit estranged to how things actually belong together. The idea that the files I have imported will disappear when its reference makes me hesitate to embrace the solution.

> This sounds great! Just one small question. How would you organize the files? I think at least they must have a folder system of sorts. How would you do it?

> Let us do it your way. It should be possible to export folders or single files, where the folder structure then becomes what we see, and file names contain editor/author, title and year, where they exist. Make a plan for this that I can give to Opus 5.5 afterwards.

What this settles (ADR 0043, built from `docs/plans/the-files-of-the-library.md`):

- The files of the library are a store of their own beside the pictures,
  divided from them by their role, not their kind; any kind of file is
  taken, and what can be done with it depends on its kind. A file crosses
  to the pictures, or a picture to the files, on purpose.
- A file may belong to no reference, one or several; files are never
  removed with a reference unless asked; folders of their own, nested, kept
  in a record beside the store, with the store on disk unchanged; a folder
  taken in keeps its structure.
- A files view in the library's place, with the actions of each kind; the
  going-through, where the machine proposes by identifier, name and first
  page with its reason shown, and the writer decides, any day.
- Export of a folder, chosen files or all, the folders becoming folders on
  disk and every file named by author or editor, year and title where it
  has a reference, with a `references.bib` beside when asked.

## 2026-10-15 — the text a PDF has, kept or read anew

> A question: How does the ocr work on pdfs that already has text? I just tried to scan one with ancient Greek text, where the text that comes with the pdf is almost only giberish, and then the ocr also presented mostly giberish. There should be a function to totally disregard any text that comes with the pdf, becuase it is not rare that this is unreadable. Could you tell me how this works now, and suggest how you think it should be.

> What I did, actually, was to read into an element. This does it differently, and I am not provided the option to not take the text already there into account. I cannot see any reason anyone would want two layers of text on their pdf. Should we not let them choose, either keep the text already there or substitute it with the newly read, both for reading into an element and for making a pdf readable?

> Good, make this. And build the arch package when done.

What this settles (addendum to ADR 0018):

- One choice wherever a PDF is read: keep the text the PDF has, or read
  every page anew in its place; laying new text over old is gone.
- The text a PDF has is judged as well as counted; where it does not read
  as text, that is said, and reading anew is chosen at first. Its first
  lines are shown before anything is taken.

## 2026-10-15 — the text a PDF has: read right, shown whole, translated

After the reading of an Oxford text of Aristophanes gave gibberish twice,
from the PDF's own text and from Tesseract:

> The text read from the pdf is still a grabled mess. I refuse to believe Tesseract cannot make a better job of it. The pdf is a modern ebook, made digitally, so not a poor scan. On screen the text is crisp and flawless.

> What worries me the most now, is that we have made an option to very exlicitly not take the text coming with the pdf into account. I have suspected that it did that anyway, and have repeatedly asked if it does, and you have said no. Now it turns out that what it has done, is to read the text coming with the pdf, and not used tesseract to read the actual forms of the letters. Is there something I don't understand about this?

> What I think we should have, is a clean an understandable inferface for this. If there is text in the pdf already, show a preview of it in a scrollable view, so I can look at the whole thing before I decide what to do with it. If it is, for example, Porson glyph (is that a standard thing, or are there a lot of non-standard ways of encoding Greek and other texts in pdfs?), then we should inform of that and give the option to translate them into readable unicode text. And for pages that cannot be read. I think we must solve that problem. All my open source pdf readers can read this pdf without problems, so there is a serious problem with the pdf reading library used, I suppose.

> Making an ocered text based on this pdf as it is displayed as images of pages, no matter what its current included text is, will be one of the options for what we are making now?

What was found on the book: the drawing library draws every page; the
PDF's own map from glyph to Unicode is wrong, while the font names every
Greek glyph by what it is; the text library drops glyphs whose names it
does not know; Tesseract errs on rows of accents, on the lunate sigma, and
when Latin-script languages are read with Greek; and a page Tesseract
could not read fell back in silence to the PDF's text.

What this settles (ADR 0044, built from `docs/plans/the-text-a-pdf-has.md`):

- The glyph names reach the application, through the text library taken
  into the tree and changed in that one respect.
- Schemes recognise and translate how a font or a text keeps its letters:
  composed Greek glyph names, Adobe's expert names, Beta Code.
- Wherever a PDF is read: the whole text to look through, a line that says
  what was found, and three choices, keep, translate, read anew. For a
  searchable PDF, translation puts right the PDF's own tables.
- Reading anew is Tesseract alone: a page that cannot be read is empty and
  says so; the counts are said and logged; lines of accents are dropped,
  final sigmas mended, Greek with Latin languages warned of.

> I would like you to do the plan as written here: /home/proteus/koding/glaukopis/docs/plans/the-text-a-pdf-has.md

Built the same day; on the owner's Aristophanes, page 98 of the print reads
as printed when translated, speakers, breathings, accents, iota below and the
apparatus.

## 2026-10-15 — the shape of a page, and a rule for the whole program

Asked what it would take to keep a PDF's layout when making elements of it,
a first answer proposed reading speakers and verse off the page, from the
owner's Aristophanes. The owner set a rule:

> I have a suspision that you have become somewhat stuck in my single problematic Greek drama pdf. Glaukopis is a general app for any type off text. The fact that I am sometimes woring with Greek texts does not say anything about the general purpose of the program. Please do not make design descisins based on my pecullar needs, but on making the program genrally useful for anyone working with texts. So here, for example, we do not want the ocr engine to specifically look for Greek drama texts, as it seems you are suggesting. Then it must do the same for any type of text. But all pdfs have a layout. It would be nice, if a text has headings, that it is detected, and if there are recurring elements with different styles, they could get their own kinds, but unless the program can deduce that this is a drama, this is a novel, this is a news paper scan and so on, it should not automatically give meaning to the kinds. […] I am not making a tool just for myself, but a tool useful for anyone writing texts. I do want it to meet my needs, but it should not center around those. It should make sure it meets anyone's needs.

> Make the plan for me to give to Opus 5.5.

What this settles (ADR 0045, built from `docs/plans/the-shape-of-a-page.md`):

- The rule, for every feature: design from what texts in general have;
  find structure, never give it a meaning the program cannot know; name what
  is found by its look; the owner's texts are a case to test against.
- The shape of a page read from its geometry, the same for a PDF's own text
  and Tesseract's: headings become elements; lines kept where the page keeps
  them, as text with line breaks; numbers in the margin the given numbers of
  their lines; recurring styles shown with samples and named by the writer,
  as a kind of the catalogue, a kind of their own, or plain text; running
  heads and page numbers dropped; two columns ordered.
- The warning on Greek with Latin languages made general, for any two
  scripts whose letters look alike.


## 2026-10-15 — the shape of a page, built

> Please build after this plan: /home/proteus/koding/glaukopis/docs/plans/the-shape-of-a-page.md

Built as planned: lines with their style and runs of marks, `ocr/shape.rs`
(written by an agent from a brief) and `ocr/shaped.rs`, the choice *Keep the
shape of the pages*, the styles found named before the document is brought
in, the warning on scripts whose letters look alike, and the guide.

Done otherwise than the record, and why:

- A first line set further in is left to the layout, not made an indent of
  the whole paragraph, which is what the indent of a paragraph is.
- Numbers within the text's edges are taken where they count upward, and
  lines are kept where they are short by choice, not only ragged: both
  rules of the agent's, held by tests against tables, years and prose.
- A line remembers where the spaces between its words stand, from the PDF
  and from Tesseract's words, so that a number is taken from the end of a
  line by the room measured before it, not by a guess from the width of
  letters; and a number at the end of a line flush with the column of
  numbers given beside lines of its size is one of them.
- A spacing accent drawn over the letter before it becomes the combining
  accent, in any script.
- `pdf-text` reads the widths a CID font gives as a range, and tells a CID
  font's name.

The owner's Aristophanes, print pages 98 to 120, as one test: running heads
and page numbers gone; the verse kept as lines, speakers at their heads, 107
line numbers given, all counting up, none left in the text; the smaller
text at the foot a style found. That smaller text comes as three styles, as
the edition sets its Greek and its Latin in two fonts a point apart: to be
named the same, which makes one kind. Fonts set together in one line as one
face is a later step.

## 2026-10-15 — files given to their references one by one

The owner added a folder of over a thousand PDFs, selected all and chose *Assign to a reference…*, expecting a going-through:

> I assumed that there would be some kind of batch process, trying to automatically assign them to a reference, so when the dialog asked: "Choose", I thought I was choosing which book to assign, not which reference to assign all my 1000 pdfs to. I did the mistake twice, and now there are two pdfs with 1000 references, and it seems the only way to remove them is one by one, with confirmation for each. Do not worry about my reference problem now. Worry about how this cannot happen again. I cannot see any reason for providing mass assignment of one reference to a lot of pdfs, can you? What I would like, instead, is a streamlined way of assigning pdfs to the right reference, or if not, suggest to make a reference. I cannot see why this cannot be very similar to the converting citations when importing a text.

The going-through that was wanted existed since 2026-10-14; it stood third in the menu, and the one action that gave a reference to many files said nothing of what it did. Proposed and accepted (ADR 0046, plan `docs/plans/files-given-to-their-references.md`, for Opus 5.5):

- No reference is given to many files in one step from a selection; *Assign to a reference…* only in the pane of one file. Several files of one work are added from the work's side, *Add files of the library…* in the reference's pane; attaching several from the disk asks first, with the count.
- The going-through is the one action over several files: first in the menu, the main button, and offered by a bar at the head of the folder that stands until the files are gone through. It learns the folder's name as a clue, where the folder is named as files are, with a year, and groups its rows by case, each group with a head row.
- A rule for the program: a button over many things says how many and to what; what was done to many can be undone at once (*Undo* after a going-through, *Remove all N from this reference*).
- No threshold that asks only above some number, and nothing assigned without the writer's say.

> Yes, make a plan for Opus 5.5 to build it.

## 2026-10-15 — files given one by one, built

> Please work from this plan: docs/plans/files-given-to-their-references.md

Built as planned, in five steps: every file taken from a reference at once
in the core; the folder's name as a clue; no assignment of several files to
one reference, the going-through first and offered by a bar at the head of
the files; its rows grouped by case, its button counting, and Undo at once;
the pane of a reference with *Add files of the library…*, *Remove all N from
this reference*, and a question before several files are attached from the
disk; the guide; the files script.

Done otherwise than the plan, and why:

- The folder named for a work leads, and the file's own name fills only what
  the folder leaves out: a file in such a folder is named for its part
  (*chapter 3*), and its name is not the work's title.
- Every new word is in Norwegian as well as English: Norwegian is kept
  complete, and the test of the words holds it so.
- The undoing removes the references made in the form of a row, *New
  reference…*, as well as those made from the services, since both were
  made in the going-through.
- The new checks of the files script come in a fourth part after the
  export, so that the export counts what it counted.

> Build arch packages when finished.

## 2026-10-15 — the settings window, ordered and said briefly

The owner asked for most help texts to go, and for an order: Appearance
(with an editor font and *Document structure*, and a pangram as the sample,
in English and Bokmål only for now); New documents; Language, holding the
interface, new texts, Spelling and OCR, each list of languages saying
*System* or *Imported* with a cross for an imported one, an import button
whose list closes, no importing from files, and the words added to
dictionaries in a window of their own; Your details (first and last name,
organization, title, address, phone, email, ORCID); then the translation
project of Glaukopis's strings at the foot, before About, which shows the
credits and licences behind a button.

Built the same day; the credits were gathered by an agent from the
packages' own metadata. Kept, though not asked for: a line under Email
saying it is sent to bibliographic services with each lookup, as before;
Tesseract's place among the programs. Other languages keep their old sample
sentence until someone gives a pangram.

## 2026-10-15 — the structure of a document read from a PDF

> The "Read as new element" should be renamed to something like "Import text to new map". When keep the shape is selected. We get each page as an element still. Would it not be better to try to recreate the actual structure of the document in question, so a title becomes a title and headings of different levels come in the right place in the structure of the map? Do you think this is possible and useful? If you think that, make a plan for it to be built by Opus 5.5.

Renamed the same day: *Import the text as a map…*, with the button *Import*.
Judged possible and useful: the shape already finds the headings and their
levels over the file; what is left is the title, the tree across the pages,
and the pages kept as marks. Record ADR 0047, plan
`docs/plans/the-structure-of-a-document.md`, for Opus 5.5:

- With the shape kept, the document is imported by its headings: a tree of
  the headings' levels, the title naming the document's element, what stood
  before the first heading as its own text; the pages not elements.
- The levels from the surest source: the PDF's own outline where it has
  one, matched to the lines by their words; numbered headings by their
  numbers; the rest by size, as before.
- Paragraphs and kept lines go on across a page's edge; a reference mark
  with the page's number where each page begins, chosen in the dialog, on
  at first.
- *By its pages* stays as the other way, chosen at first where no heading
  is found, and for editions cited by page.
- The outline shown in the dialog before the import is made.
- No heading by its words, no fields from the title page, no table of
  contents read: for later or never.

## 2026-10-15 — the structure of a document, built

> Plase do the work of this plan: docs/plans/the-structure-of-a-document.md

Built in five steps: the title and numbered headings in the shape; the
file's own outline read and matched with the lines; the structure across
the pages, with page marks, in the core; the choices and the outline in the
dialogs; the fixture, the OCR script and the guide.

Done otherwise than the plan, and why:

- The title stays among the pieces of its page as a heading of level 0, not
  a separate return value: by its pages it keeps its place, and by its
  headings it is taken out to name the document.
- `imported_pdf` keeps its signature: the way and the marks travel in what
  `read_pdf` returns. `Imported` gains `structured`, so that the dialogs
  show the outline only where the parts are the document's headings.
- A one-line paragraph that the outline names is the heading whole: the
  subheadings of the fixture, set in bold a little larger than the text,
  came out so.
- The remark that no heading was found is said only of files of more than
  one page.
- A page mark inside a joined paragraph stands before the first word of
  the new page.

The owner's Aristophanes, print pages 98 to 120: no heading on those pages
(the middle of a play), so by its pages, with the remark; the rule worked as
written and was not changed.

## 2026-10-15 — release 0.2.0

> Now, let us make a full new release. It will be 0.2.0, I think. Make the packages of all the supported operating systems for Linux, bake Arch packages, deb and rpm. And make the windows and mac installers. Put all the files in one folder with the updated index.html for my Glaukopis download page.

- Version 0.2.0, tagged `v0.2.0` and pushed with main; the installers for
  Windows (NSIS and MSI) and macOS (Apple silicon), the deb and the rpm made
  by the workflow `Installers` on GitHub; the Arch packages built here from
  the release's archive with `packaging/arch/release/PKGBUILD`, made anew from
  the PKGBUILD of the tree (the dictionaries' packages of 0.1.0 are gone).
- The tests on GitHub had failed since 13 October, and the first run of the
  installers stopped in its tests: the format check went over the vendored
  pdf-text (now left alone by a `rustfmt.toml` of its own), a remark's
  example caption depended on the order a newer Pandoc gives (now the first
  in the order of the alphabet), and Poppler wrote the Greek of a test in
  the code page of Windows (now asked for UTF-8). The tag was moved to the
  commit with these mends, before anything was published from it, and
  everything was built again from it.
- All the files, the page with what is new, `SHA256SUMS` and the language
  packages, are in `packaging/release-0.2.0/`, to be uploaded into
  `glaukopis/` of the site.
- A pre-release on GitHub, *Glaukopis 0.2.0, a version to test*, on the tag
  `v0.2.0`, with the installers, the packages, the PKGBUILD and
  `SHA256SUMS`, as 0.1.0 had (the language packages are on the site only).

## 2026-10-17 — the owl map behaves as a tree

> Did we make a plan for making the top level tree of folders and projects a similar interface as the trees inside projects?

> Yes, I want to keep the distinct look, and bring over the behaviour. Make a plan that I can give to Opus 5.5.

What this settles (ADR 0050, built from `docs/plans/the-owl-map-behaves-as-a-tree.md`):

- The owl map keeps its look: the owl, folders as labels without a box,
  projects as cards; nothing added looks like an element of a project.
- What is done in a project's diagram is done on the owl map: selecting one
  or several, going about with the arrows, making a project with Enter and a
  folder with Tab and naming it in place, renaming with F2 or a letter,
  moving with Alt and the arrows or by dragging onto a folder, the owl or a
  card, folding with Space, deleting with Delete, undoing every change of
  the home from its toast and with Ctrl+Z, for the session; menus on
  folders and on the background; a place of its own in the key sheet.
- A folder is entered as an element is, with a route of its own, the bar
  saying where one is, and going up from a project coming to its folder.
- Not brought: an order by hand (folders and projects stand by name
  everywhere), positions, copying and pasting, associations, comments.
- Choices made in the plan that the owner has not been asked about: a
  single click selects and a double click opens; Enter makes and no longer
  opens; where new things go; what *deeper* means; the undo is the home's
  and the session's.

## 2026-10-17 — the map of the projects as one map

> The project titles in the top owl map should wrap, so we can see the whole title. It should be possible to open the map under each project also on the top map, and jump in anywhere. I would also like to be able to move the project elements around just as in the normal maps.

What this settles (ADR 0051):

- Titles of projects wrap on their cards.
- A project's map is shown under its card, read from disk, and any element
  of it opens the project there.
- "Move the project elements around" was read both ways, and both are
  built: folders and projects are put by hand where they are dropped, kept
  on this computer; and the elements of a project's map shown on the top
  map are moved as in that project's own map, by dragging and by Alt and
  the arrows, and carried to another project by dragging onto it, each
  move written into the project and undone from its message.

## 2026-10-17 — the maps of projects on the top map, seen as in a project; the view that was lost

> What would be best, is that when opening the project trees from the top owl tree, the project element looks like a top element in the other trees, and that it opens closed. When opening sub elements of a project, they should look like they do in the normal tree, but not be editable before you enter a project (or element). Now somthing happened to the view, so I was able to se one of the connecting lines, but could find any of the map elements anymore. Pressing the zoom to see the whole tree button did not work.

What this settles (ADR 0051, amended):

- A project's map on the top map begins with the project's own element,
  drawn as the top of a map and closed; the elements under it are drawn as
  in the project's own map, and are not changed on the top map: moving
  them there, built earlier the same day, is taken out.
- *Show all of it* fits the whole top map, down to a twenty-fifth; a view
  that loses its place is fitted anew. What was seen, one line and nothing
  else, is what a map wider than a diagram's smallest scale showed when
  centred on its middle.

## 2026-10-17 — the top map: projects as the top elements of their maps, and the chaos after moving a tree

> There are many strange things happening with the top owl tree. I want it to function as much as possible as the trees under the projects. Now the project becomes an element under the projects. That is very unintuitive. Let the project elements look like top elements in the project maps, and let it be possible to open these in the same way as in the project maps. I tried to move a big tree around, and it all became chaos, and even after undoing everything and closing the project with so many childeren, things are still very messy.

What this settles (ADR 0051, amended again):

- A project on the top map is drawn as the top element of its own map and
  stands for it: no card, no element of its own under it. Its map opens as
  an element's does, by the fold button at its side or Space, the trees
  under it as the project's own map draws them.
- The chaos was found and mended: a thing folded or unfolded was kept
  where it stood on the screen for ever, and a drag that followed moved the
  view under the pointer without end until the drawing broke. The keeping
  now lasts a moment, and never during a drag.

## 2026-10-17 — the top map: nothing else moves, no message, one level at a time, elements moved

> When moving the project elements, the other elements move randomly around somewhat. The "this was put there" message is just disturbing. When opening the elements under a project, open only the top levels, not the whole tree. It must also be possible to move the elements around.

What this settles (ADR 0051, amended):

- A thing placed by hand on the top map keeps its room among the rest, so
  that nothing else moves; the project's own maps are as they were.
- No message is made of placing a thing, nor of moving an element within
  its project; Ctrl+Z undoes both, and says so.
- Opening a project's map shows its trees only, each folded; every
  unfolding shows one more level.
- The elements of a project's map are moved on the top map as in the
  project's own map, by dragging and by Alt and the arrows, each move
  written into the project; renaming, making and deleting stay in the
  project.


## 2026-10-17 — release 0.2.1

> push and make all packages for all systems, version 0.2.1. Update the index.html file and put everything in one folder

- Version 0.2.1, tagged `v0.2.1` and pushed with main. The installers for
  Windows (NSIS and MSI) and macOS (Apple silicon), the deb and the rpm made
  by the workflow `Installers` on GitHub, all three systems built and tested;
  the Arch packages built here from the tag's archive with
  `packaging/arch/release/PKGBUILD`, which carries its checksum.
- The page of packages says what is new in 0.2.1: the map of the projects
  worked as a map, pasting and menus on Linux, making a PDF searchable on
  Windows, projects made in folders.
- All the files, the page, `SHA256SUMS` and the language packages are in
  `packaging/release-0.2.1/`, to be uploaded into `glaukopis/` of the site.
  No release on GitHub is made yet.


## 2026-10-22 — one home, one tree, one set of keys

> I am still not happy with how the hierarchy owl->project->element works (with possibility of folders between the project and the owl. Why can I not move a project into another? I know that it is possible to open two projects side by side, but I forget how to do it, and am not able to understand what to do intuitively. Based on this, could you make a general assessment of how the interface handles this hierachy, with focus on simplicity, making it intuitive av obvious how to do things, and that things should just make sense. Give me some suggestions for how to fix it, and I will choose what ideas I think are good.

The assessment found two homes (the page and the map, with crossing ways
between them), the same folders and projects shown three times with
different menus, the seam at the project hidden by the picture, four
meanings of *All projects*, the list at the left off by default yet the
only door to a project beside, and several keys for one thing. Twelve
suggestions were made.

> We leave aside moving projects into projects. Do 1, 5, 7, 9, 10. Another suggestion I have is to let orgmode keyboard shortcuts for navigating the tree of elements/projects should be the one way. It is confusing with several ways of doing the same thing. Could you make a plan for this, which I can give to Opus 5.5, so it must be quite detailed.

What this settles (ADR 0062, to be built from
`docs/plans/one-home-one-tree-one-set-of-keys.md`):

- The map of all projects is the home; the page of cards and list goes,
  with the back arrows. *Last used* is a form of the list at the left.
- Folders are drawn as regions around what is in them; a project takes no
  project dropped on it.
- One menu for a project and one for a folder, the same everywhere; going
  in is *Enter* everywhere, and *Enter beside* opens a project in the
  second side.
- *Side by side* is a menu: this element as diagram and text, another
  element, another project; Ctrl+Shift+S.
- Moving a project into another is set aside.

A first draft took Org mode's keys whole. The owner:

> No, I think I retract the idea of following orgmode so strictly. The logic is not really the same. Could you just suggest a keyboard shortcut scheme where each thing has only one combination, and I prefer the orgmode alt+enter for new element, and that it is the same in text mode and diagram mode where it makes sense? Also when pressing alt+enter at the start of a paragraph, it should make it into the title of an element at the same level, with the text below inside it. What do you think?

A scheme was proposed: one key per act, the same in the diagram, the text,
the map and the list where the act exists; Alt+Enter a new element after,
Alt+Shift+Enter one under (on the map, a folder), Alt and the arrows move,
Alt+Shift+Down and Up go in and up, Enter opens, Tab folds, Shift+Tab all,
F2 renames; in the text Alt+Enter makes a heading at the cursor, the tail
of the paragraph its name and the paragraphs below its text, first among
the sub-elements where there are any.

> Yes, I agree. The only one key for each thing is a general principle, but not a rule. We should do what makes sense. So make the new plan.

- One key for each act through the tree, as proposed; Ctrl+Y and F3 stay
  as second keys that harm nothing. The record's key section and the
  plan's stage 3 are rewritten to it.

## 2026-10-23 — the list is the tree, the path says where you are, the window as it was left

> The last interface reworking of Glaukopus does not work. We must simplify and clarifay a lot. I think we must give up on the idea of a mindmap going from the owl to the inmost element. We lose the owl and its digagram. The left pane with the tree of projects, with folders, and with the possibility to display the whole tree under the projects, that will be the thing. When Glaukopis is opened, it should look as much as possible as it was when it was closed. The same project(s) open, the same map(s) open. If possible, the text view should be where it was in the text when closing. That also goes for the diagram view. It is possible to close open projects. If no project is open, the screen shows the owl, a "Create new project" button, a list of the last opened projects, if any. The "Side by side" button is renamed "Split view". It must be much easier to see whether the two views are from the same project or from two different. Let us copletely redesign the tool bars. They are in serious need of tidying up anyway. The top bar should contain the full path of the open element, with a dropdown icon, with a hierarchical menu of all projects. When the view is split, it is split all the way up to the top bar, where both sides will show the path to the current element. If the whole path cannot fit, it must be elided so the topmost levels and the bottommost levels still are visible. There must be a quite high contrast colour difference between the active view and the other view. It should be possible for the views to switch sides. After this is done, we can start to plan how to completely rearrange the toolbars. Please tell me what you think of what I have proposed. Are there any concerns? If not, make a plan for it that I can gove to Opus 5.5.

The assessment agreed: the map promised one tree and could not keep the
promise at the project, and the list at the left already does what is
wanted; the proposal is the shape every program with documents and folders
has. Concerns raised, none against the proposal: what is open is what is
shown (no tabs); the second project stays a guest of the first for the
panels, the preview, the sharing and the history until the toolbars are
rearranged; the text keeps the element at its top, not a pixel; a project
is opened and closed, an element entered and left; the tools of the window
stand outside the cells of the sides; the *Last used* form of the list
goes; the window's size is kept by the application, not a plugin.

What this settles (ADR 0063, proposed; to be built from
`docs/plans/the-list-the-path-and-the-window-as-it-was-left.md`):

- The owl map goes; the list at the left is the one tree, on by default,
  with the ways to begin, the deleted projects and the project of all the
  projects in its head; a project is opened, shown beside and closed from
  its menu; the list marks the project of each side.
- `#/` is the start screen: the owl, *New project*, the projects last
  opened.
- The settings keep the place, the projects last opened and the window's
  size; the view keeps the element at the top of the text, the focused side
  and whether the sides are switched.
- *Split view*: a cell per side in the top row, the active one in the
  accent, × and Ctrl+W close a side, *Switch sides* mirrors them.
- The top row holds the path with a chevron that opens the menu of all
  projects, elided in the middle when it does not fit.

After the assessment, the owner:

> The real decisions about the tools of the window will come afterwards. The top bar will only have the current element path with a dropdown, except perhaps the split views button. Let the rest be on a bar under that again for now. I will think hard on how to rearrange things afterwards. Is that ok? If it makes the changes simpler, I agree to let the second project stay a guest for now, but in the end both projects will be of the same status. I guess the two projects will need its own history (but two projects can be open now, too, and they keep their history, so I am not able to see why that should be a problem now). Perhaps, also only one of the open projects can be a shared project? I am not sure, perhaps it does not matter if both are shared with others? Now, those questions are for the next phase, if that is what you think is best. Could you adjust the plan according to this?

- The top row holds the paths and *Split view* alone; the bar of the
  project, less *Side by side*, stands under it as it is, and the bars of
  the sides stay, with × always; nothing else moves until the
  rearrangement.
- The second project stays a guest for now; in the end both are of the
  same status, decided with the rearrangement. Each project has its own
  history on disk and its own connection already; the questions of the
  history and of two shared projects are for the next record.

## 2026-10-23 — equal sides, the typesetting pane, the document pane, and the bars

> Some comments on what has been done now: The top bar dropdown should go down to the deepest elements, so one can choose to enter any element in any project. When opening the dropdown, the path to the current element should be opened and shown. I cannot see a way to make the views switch sides. That should be possible. The outline now opens and closes for both views no matter on which side one clicks the button. They should be independent. Opening a project from the left pane should open it in the active view, and leave the other view as it was.
>
> Now for some reworking. The preview pane is wrongly named. It is the place where the typesetting happens, and it conains a preview and a looks pane. The "About this document" does not belong here anymore. There is also a conceptual mixup which must be fixed with the pane which has Look as a tab. Look does not belong on this pane. "Look" should be directly connected to the typesetting pane, the other tabs should not. The others should be reachable as info and options of the document in view. So they should be on a pane of their own, reachable also when the typesetting pane is closed, by clicking the pane button in the toolbar. Contrary to the typesetting panes, the document pane always shows what pertains to the document in the active view. I am not sure what to call typesetting (if that is the correct in English...) in Norwegian. Ombrekking or perhaps typografi, but I hope there exists a better term. I would like you to suggest what it should be called, both in English and Norwegian, and choose what to go for. A project should not remember its typesetting pane window status when it is closed (but if it was open when the program closed, it should still be open when the program starts again). Each view should have a typesetting button which opens the pane if it is closed, and sets the preview to the view where the button was clicked. The preview does not change if the focus goes from view to view, but the user must select it. If the view that is previewed closes, the typesetting pane closes too.
>
> Now to the general reworking of the toolbars and menus: The menu after the element path in the top bar goes away. "What this document is" is moved inside the "About this document" window (again) as a tab. "About this document" changes name to "Document properties" and is reachable from the context menu of whichever element we are in. "What this document is" is renamed "Document type". The "Document type" tab can also be reached from the "Looks" pane where this is set now. The button should not look like a dropdown menu, since it opens a window. The button over the preview window that also goes there now, should be removed. Move the "Look" button that opens the Look pane there.
>
> The button for opening and closing the projects pane should be all the way to the left on the top toolbar. The next toolbar should be duplicated for each view. I think we should go for icons without text with tooltips. First the outline button. A separator. Then the Diagram and Text icons. Then as separator. New element goes away. It is in the context menu. I find the kind of paragraph menu and the other menu (kind of words?) confusing. We must be clear about what they are (which does not meant to write a helpful explanation text). What is the difference between what is in the "Words" menu and the bold, italics and smallcaps buttons? Can they only apply to words? So a letter in a word can be bold, but not underlined? If they are not something else than what is in the Words menu, they can all move in there. But both menus must be made clearer. It must be intuitive. Also the line numbering must be moved to the context menu(s), perhaps of the element, or the top element, which is the document. At least, it does not belong in the toolbar, and we have to figure out how it should work. Separator. Spell check. See linebreaks. This should show all the common marks for different types of whitespace, so also tabs, paragraphs and differenciate between soft and hard spaces (if we allow that. We should probably allow that). A separator before the insert menu. We should move "Citation" "Note" and "Comment" into the insert menu. Remove the help texts in the menu. The menu item names are self-explanatory. But rename some of them: "Image", remove the dots from "Table", Reference mark should be someting like "Inline number", altough it can contain letters. Only one "Image" item. The user can add images from the Images store (which should also be renamed Images). Separator. Then Typesetting and Document pane. Share does not belong on the toolbar. Sharing should be a choice in the context menu of projects in the project pane. I think this could be a good start to make this clear and intuitive. Say what you think of this, and come with suggestions for what is still not fully worked out.

The assessment: four of the points run into the guest model of the second
side, so the sides must be made equal first; the marks and the kinds of
words are two things, which the toolbar hid; the "#" menu held three things;
*Typesetting* and *Ombrekking* for the pane. The owner:

> No, all the marks in the menu. No buttons. Bold and italics, alt least, should have shortcuts. The others are rare. Document type is in the Document properties. I do not think we need it as a tab on the document pane. That would be a tab opening the document properties, would it not? Not very intuitive. Undo/Redo come before spell check. The "Not saved" text I have never seen. A crumb sounds good. People present when hovering the head? Yes, typesetting button lit. Yes, timeline also, of course. I confirm equal sides also. Is everything clear then? If it is, make the build plan.

What this settles (ADR 0064, to be built from
`docs/plans/the-sides-the-panes-and-the-bars.md`):

- Equal sides: each with its project, its sharing, its saved view and its
  outline; the window keeps its arrangement; a project opens in the active
  side; the place names the active side.
- The typesetting pane (*Ombrekking*), with the Look column, shows the side
  whose button was pressed; the document pane follows the active side with
  the references, the images, the comments, the loose citations, the
  history and the changes; Document properties with a Document type tab.
- The top row: the list's button, the paths, a switch button, Split view.
  A bar of icons per side, in the owner's order; all marks in one menu;
  Paragraph kind and Words kind; Insert with Citation, Note, Comment,
  Image, Table, Inline number; the whitespace marks with a hard space;
  line numbering in Document properties and the text's right-click menu;
  Share… in the project's menu; Not saved on the crumb; Images.
- The path's dropdown is a tree unfolded to the current element.

## 2026-10-24 — the owl, the top row, the menus' hints, and the Look pane in plain words

> We are reworking the interface of Glaukopis to make it more intuitive and simple to use. We have come quite far. In the other session, just finished, the model ended by mentioning three things left for later:
>
> - Some words still say "picture" in the parts about documents, formats, styles, files and credits, and in some of the core's messages.
> - The text's right-click menu loses the focus, so Escape does not close it.
> - No script checks that a review in progress closes when the focus moves to the other side.
>
> Please read the last section of the brief and the newest record first.
>
> Here are my further comments and suggestions for improvement:
>
> The We will sacrifice the owl in the upper left corner, and put the project list toggle button there. Don't put a count on the number of projects in a folder in the project lists. Put the view close button on the top bar to the right in both views, but before the Split button. The split button should have a different background than the rest of the top bar, also when there is only one view.
>
> I want to to remove all the help texts in these menus:
>
> - Right click on a diagram where there is not element
> - Right click on an element (here we remove the "Print the name as a heading" option too. This is not a feature we want. And I don't understand what the "Stand for another element" means. I think we can get rid of it. But tell me what it is first.)
> - The "New reference" button
> - Every help text in the Look pane
>
> All of these help texts say obvious things, and I assume that everything is also explained in the documentation.
>
> Here are some more suggestions for chagnes in the Look pane: Instead of writing "Paragraphs are told apart by", just present two setting with cm: Indent first line and Space between paragraphs. Are the settings for the Long quotations only for the quotations that are transformed into quotations? That would be strange. Should they not just be styled as any other paragraph with the quotation kind? Or have I misunderstood? If these settigs are needed here, I suggest that the heading should just be "Quotations", and the "When a quatation is set off" should be "Warn about long inline quotations". It is also confising that the kinds of paragraphs and of words come under the same heading. Who can know what is a kind of paragraph or a kind of word here? "Runs into the text" should be called "Begins the paragraph". "Begins" should then just be "Placement". The heading "Numbers" should be "Line numbers". The preview "As it stands" for figure and table captions is uneccesary. I don't understand what is meant by "The table itself". It looks like the heading "Front page" is smaller than "Equations". "What is shown" should be "Include". "Without the names of the authors" should be "Anonymize the front page". This should also make sure that the identifying information is left out of the metadata of whatever exported version of the document.  Her we could perhaps use "Formatting" instead of "How it is set"? Instead of "What the document contains" write " "Parts of document type", and "Moveable parts" for "The pars of the document" and "Placed parts" instead of "Elements with a place of their own". I still disagree that some elements should be hard coded with either printed front or back. This should be up to the layout, even though the abstract often is placed in front, and appendix in the back. But here "you" have decided that "Acknowledgements" are always printed in the back, which is often not the case. Why do we need to introduce the distinction between front and back matter? "What is required" should be "Requirements of document type". It looks strange to have "The layout" as a heading for a section with only one element "Layout". Let the heading be "Layout" and the option "Choose a layout". "What this document changes" should be "Modifications to the Template", or is it "Layout"?. Remove the "Where the requirements are from" section.
>
> In the Loose Ciations in the document pane, say "Plain text citations" instead of "What is taken for citations". Remove the "What a program made, and tags".
>
> I think this is it for now. Please tell me if anything is unclear, or if you have reservations about any of my suggestions. If not, make a plan for Opus 5.5 to implement this.

The assessment, in short: *Stand for another element* lets one element print another element's tree in its place, which is how a book is assembled from chapters kept elsewhere in the project, and the only way a text can be printed in two documents; it is kept until the owner says otherwise. *Print the name as a heading* goes, and the flag behind it is no longer read. The rows under *Long quotations* are nothing but the base look of the kind Quotation, which the kinds list sets too, so they go, and the two thresholds under them, which did nothing, become a warning of the checklist. The order of the parts is the document type's already (its contents list; Bloomsbury's type prints the acknowledgements in the front); the catalogue's front and back are only the fallback for a kind the type does not place, the grouping of a menu and the words "printed at the back", and these words go: the parts are shown in one list in print order. The metadata of every export is already without the authors while the front page is anonymous; the checklist will say so where a type requires it and the switch is off. The help texts of the named menus and all of Look go, the renamings are taken as asked, the lengths are shown in centimetres. No help text was found on a *New reference* button.

What this settles (ADR 0065, proposed; to be built from `docs/plans/fewer-words-the-top-row-the-menus-and-the-look-pane.md`):

- The list's button takes the owl's place at the top of the rail; each side's × stands in the top row at the right end of its cell, before Split view; Split view has a background of its own; no count of projects on a folder.
- No help texts in the diagram's and the element's menus, nor anywhere in Look; *Print the name as a heading* goes.
- Look in plain words: two lengths for paragraphs, in centimetres; *Quotations* as a warning; *Paragraph kinds* and *Words kinds* apart; *Begins the paragraph*, *Placement*, *Line numbers*, *Inside the table*, *Include*, *Formatting*, *Anonymize the front page*; the parts of the document type in one list in print order; *Requirements of the document type*; *Layout*, *Choose a layout*, *Modifications to the layout*; the source of a layout's requirements out of Look.
- *Plain text citations* in the loose citations, without the line about programs and tags.
- The three things left: *image* for *picture* everywhere the user reads, Escape closes any menu, and a script for the review that closes when the other side takes the focus.

The owner's answers, the same day:

> We keep the "Stand for", but the terminology must change. Let us instead call it "Clone other element". A cloned element cannot have its own text or its own sub elements. Or do you think there are reasons to allow that? It seems to be quite random how this would be handled. Now, a cloned element only appear where it is cloned. If the cloned element is also a part of the document, it should appear at its own place as well as where it is cloned. Does this sound ok?
>
> Why not count lines for the quotation number of lines threshold? Because we don't know how many lines the quotation will have?
>
> No, remove the "As it will stand" for equations also.
>
> We do not care about projects and documents already made. No real work has been done on Glaukopis yet. It is nice if the testing projects don't break, but it is not worth using much work or energy on. So removing "Print the name as a heading" will be fine.
>
> In the library, a pulldown menu appears if you click on the down arrow on the right side of the new reference button. There are two help texts there to be removed. Instead of the BibTex help texts, make the choice "Import Bib(La)Tex. Place "Import from Zotero" right under it.
>
> Here are some more suggestions for adjustments:
>
> The opposite of fold should be unfold. In the contex menu, "Open it" should be "Unfold this element". "Open all that is folded under it" should be "Unfold all sub-elements". "Fold it away" should be "Fold this element". "Fold away all under it" should be "Fold all sub-elements". "Add an element under it" should be "Add child element". "Add an element after it" should be "Add sibling element". "Say when it is..." and "When it is..." should be "Time stamp...". "Delete, keeping what is under it" should be "Delete and promote content". "Delete" should be "Delete with content".
>
> Consider these suggestions, and tell me what you think, and whether you have reservations or better suggestions. If not, remake the plan.

The assessment: the original already prints at its own place as well as where it is cloned; today the standing element may have text and sub-elements of its own, which print around the original's tree, and nothing needs that: a clone has none, shows the original's name and cannot be renamed. Lines are known only after typesetting; the checklist estimates them from the layout's measure and type size. The library's menu is found and reworded. The renamings are taken, with *sub-elements* in place of *content* in the two delete items, plain *Delete* where there are none, and *Time stamp…* as asked with *Place in time…* offered instead; the text menu's four help texts go with the rest. The record and the plan are remade accordingly.

The owner's word on the last three:

> 1. Time stamp. 2. sub-element it is. 3. Let the clones have their own names, so their title in the document can be different from the original. But no content or children. Other than that, do the plan.

## 2026-10-24 — the settings window in plain words, the preview's zoom, keys for the kinds, and five faults

> Also remove the help texts from the settings window. "New projects open in" should be "Default view for new projects". "What new documents are" is "Default document type" and then also "Default look" and "Default citation style". I made a new project. I have set the Document type, look and style on the settings. I want to reset them. Or at least, when I choose another document type, change the look and style to its defaults. "Name what a line of the preview is" should be "Display look chips in the preview window". Keep the Hunspell help message. The Fraktur (Gothic type) should say which language(s) it is trained on. The Your details fields have double borders around them.
>
> The preview window should be zoomable. In the Look pane, under paragraph kinds, choosing small capitals in letters shows normal letters. When changing the Text kind and other kinds, the kind box closes everytime one thing is changed. It does not happen with for example the Speaker kind.
>
> In the text view, I would prefer that none of the kinds are indented, except Quotation, Code and Attribution. Tell me if other kinds need to be indented.
>
> Each dokument type should have its own custom keyboard shortcuts for choosing kinds. What about ctrl+alt+0-9? Let it be possible to reassign kinds to these shortcuts in the Looks pane.
>
> The preview and export to pdf do not reflect the manually changed line numbering. In export to Word and Libreoffice, it works. The export to pdf, set by LaTeX failed with the message "LaTeX failed: Package babel Error: Unknown option 'norsk'.".
>
> Look at these comments, and say what you think about them.

Then: "Remove help texts from the table, from the kinds menus, the reference pane's duplicate, the prefix and suffix help text, under add a folder, from the line numbering menu. I did not see a help text in loose citations. Take away the "forget what you accepted" help text too." (done the same day); "The line numbers that are not displayed are only those I set manually in the margin. The others work as they should. I have now installed all the texlive language packages. Is it possible to make it use the norwegian babel when it is there, and not fail if it isn't?"; and a picture of the text of Antigone beside its page, the numbers 7, 5 and 9 given by hand in the text and missing on the page, 10 and 15 on both. Then: "Please make the plan, and I will hand it over to Opus 5.5."

The assessment, and what was found: the settings' three defaults cannot be unset because their choosers have no "none", and a default look applies only where the document type brings no layout; Typst sets small capitals only from the font's own, and Times New Roman has none, while the text view fakes them; the kind boxes of Look do not remember being open; the text view indents eleven kinds by its cues; Ctrl+Alt+digits is the convention of Word and Google Docs, and the key dispatcher already lets AltGr through; babel takes Norwegian from its own locale files with the option `provide=*`, with or without the language package, and the result is the same; a number given on a later line of a text paragraph is placed by Typst from a position asked before the line break is laid out, so that it falls off the page, and an empty box before the placement mends it (tested with the lines of Antigone). Record 0066 and the plan `docs/plans/settings-zoom-keys-for-kinds-and-five-faults.md` follow.

## 2026-10-24 — the translators, the shared lines of drama, the numbering of lines in two windows, and the bracket

> We are working on the user interface of Glaukopis. We have come quite far, and things are looking good. But I have some more tweeks that I think should be done.
>
> Translator as a document detail. I am translating ancient texts, and for such translations the common way is to have a title like "Aristophanes: Lysistrata" or "Lysistrata by Aristophanes", and hold the author field empty. Then, there is a translator field in place of the author field, and on the title page you get "translated by ..." or "oversatt av ..." in Norwegian. Also for translations of modern works the translator field should be used, but then the author field is also filled out. Please implement this as a general thing, not something accomodating my specific need, which I am just mentioning as an example. Do not introduce more help texts in the menus and dialogs. The labels should speak for themselves.
>
> Also, when I translate Greek drama, some lines are shared by two or more speakers. Then the normal thing is to let the speech that starts in the middle of a line, have an indent so it aligns with the end of the previous speech. How do you propose to do that? Also here, the solution should be a general way to specify indents, not a specific new function tailored to this specific fringe situation.
>
> The line numbering dialog is very confusing. First of all, get rid of the help texts. And the dialog should be split in two, with two menu items: "Line numbering from here" and "Numbering of this line". When displaying every 5th number from a line, and that line is number 1, its number should not be displayed. It would be the same if we start from 41, then 41 should not be displayed, and 45 is the first line number in that run. In the line number from here dialog, there should be an option to number only text with one paragraph kind, with a dropdown of kinds. When setting the numbers in the margin manually, the numbering after ignors it if the number contains letters. If it says "11b" the next line should be counted as "12". "Words in the margin" should be renamed "Annotation in the right margin".
>
> Sometimes the lines in the margin that shows which kind the paragraphs are get unaligned, so a part of it jumps further into the page, and for for example runs over the line numbers. I have not been able to understand exactly when it happens.
>
> Tell me what you think of my concerns and suggestions. Please come with other suggestions, if you think it can be done better than what I propose. If not, make a plan that I can give to Opus 5.5.

The assessment, and what was found: the details of a document have no place for a translator, and the title page is made in one place for Word, Writer, LaTeX and the web and by show rules for Typst, so a translators field with a line *Translated by …* in the language of the document (the words a document prints already come from `document.ftl` per language) reaches every kind of document; a header item, a Look switch and the Org property come with it. The second half of a shared line cannot be aligned by any length, since the first half's width depends on its words and the font: the proposal is a setting of the line, *Begins where the line before ended*, measured on the page (Typst, LaTeX, the web) and in the text view, approximated with non-breaking spaces in Word and Writer, with the step of Tab made a length of the layout (*Indentation step*) and steps honoured on the page for every kind, where today only lists and verse take them. The window of the numbers becomes two, *Line numbering from here* (from the cursor's paragraph on, with *Count the lines of* one kind) and *Numbering of this line* (*Counted*, *Its number is shown: As the others are / Always / Never*, *Annotation in the right margin*, named by the side); a number given by hand follows *every* unless it holds letters, so 1 and 41 are not shown and 5 and 45 are; the count after *11b* is 12 in both counters already, with tests, so the owner's case is to be reproduced first. The bracket jumps because its segments are moved out past the numbers paragraph by paragraph, only on paragraphs that lie in a numbered stretch, while the bracket is drawn along the run; a run of text that is numbered in part draws a bracket along every paragraph of text standing together, with the unnumbered segments 3 em further in. Record 0067 and the plan `docs/plans/translators-where-a-line-begins-and-the-numbering-of-lines.md` follow.

The owner, on the assessment: "I think the list of authors in the document should be a list of contributers, with roles, author, editor, translator. No reason to implement this later, when now is possible. The uncounted option is in the same dialog, so let the user decide which of the partial lines are uncounted (if any). There are different traditions, some count the first part, some the last. An approximately right amount of spaces is the best way to implement it for word and libreoffice. This is how the page setters at my publisher want to have it. When I tried, the annotations were shown on the right side, also when the numbering was on the left side. Should it be an option, perhaps? Please resolve my questions and suggestions, and adjust the plan."

Resolved: the authors become contributors with roles (author, editor, translator), one list, with *Edited by* and *Translated by* lines on the title page in the document's language, items for the header and footer, three Org properties; the setting-in of a line leaves the count alone, which the line's window decides; spaces for Word and Writer stand; the annotations stand across from the numbers by design (what the owner saw), and their side becomes a choice of the layout in Look, *Annotations on the: Other side from the numbers / Left / Right*, outside the numbers where on their side. The record was renamed and the plan with it: `docs/adr/0067-the-contributors-of-a-document-where-a-line-begins-the-numbering-of-lines-in-two-windows-and-the-bracket.md`, `docs/plans/contributors-where-a-line-begins-and-the-numbering-of-lines.md`.

## 2026-10-26 — the diagram as a picture, and the formats of mind maps

> Could you make a plan for adding two more export formats? Diagram as svg and Diagram as image? By the way, are there any other well known mind map formats that we could import and export? Say what you think, and make a plan that I can give to Opus 5.5.

The assessment, and what was found: the diagram is drawn by the page, not by the core (boxes placed by `layout.ts`, lines and curves in one SVG, names as HTML with the four marks a name can have, the marks of status, text, clone and left-out, the fold badge; the colours are the theme's tokens; the fonts Literata and Inter come with the application, split by range of letters), so the picture is best drawn from the screen itself, as a small SVG writer that reads the boxes, the line boxes of the names and the icons as they stand, with the fonts put into the file, and the image made from that SVG in the page at two pixels a pixel; the items belong to the diagram's own menu, the Export dialog being the document's. Of the formats of mind maps, the file of Freeplane and FreeMind (`.mm`) is the one nearly every program reads and writes, XMind the one most used, and OPML the outline format that outliners share and that Glaukopis already reads as a document; MindManager, iThoughts, SimpleMind, MindNode, MindMeister, Scapple and the text diagrams (Mermaid, PlantUML) are not worth their menu items. Record 0068 and the plan `docs/plans/the-diagram-as-a-picture-and-the-formats-of-mind-maps.md` follow; the formats are stages the owner may strike.

## 2026-10-26 — a file in a view

> Can we make a pdf-viewer that can be in a view instead of a map?

The assessment: the core draws PDF pages already (for the window of a reading, in a child process with bounds), and has the text of every page with the place of each line, which the typesetting pane lays over its pages for copying; the library keeps the files and knows their references and the printed number of each page. So a viewer needs no new engine. The first proposal tied the file to the side's project, so that the path, the document pane and the typesetting pane had something to show; the owner:

> I am not sure. Having a file in a side while the side still has its map seems confusing, or have I misunderstood you? I think it would be much clearer if any view, split or not, can show either a map or a file, and the view then is not linked to a map. I think your ideas of remembering the relation between a map made from a pdf and its pdf, and opening the file of a reference, are nice.

Then, on the proposal of a File button beside Diagram, Text and Timeline, and of the page marks of a map read from a PDF opening the PDF:

> I think the diagram, tex, timeline buttons belong to a map, and adding a file button would be confusing. A file is shown in the active view when it is selected in the library, a reference or images window. When displayed from the split view, it will appear in the new view, of course. And when it is opened from a citation, it will open in the other view. I think we will abandon the idea that there is a connection between a pdf and the map made from it. It is enticint, but I see no real use for it. What do you think?

Agreed, with one amendment: selecting a file in the library opens its pane, where it is renamed and moved, so showing is an act, a double-click, Enter, or *Show* at the head of the pane, and *Open it* becomes *Open in another program*. And on "coming back" to the map:

> What do you mean by coming back? When a file is in a view, the map is gone, bit can opened, in any view in the way maps are opened. It should not reappear when the file view is closed. That should close the view, as always.

> great, do it.

Record 0069 and the plan `docs/plans/a-file-in-a-view.md` follow.

## 2026-10-27 — one place for files

> I think the separate place of files and images is somewhat unintuitive. The files menu in the library just lists all the files that has been imported to the project, except the image files, which gets its own pane. Should we not just have one files pane, where all files are listed, no matter where it was imported from? You have advised me against this before, but I still cannot see why the way it is now is better. The files pane would need to be organized some way, perhaps, three categories: pdf, image and other? Or just be like a normal file manager, where you can sort on file type, date, or file name? What do you think?

The assessment agreed: the two stores were divided by their storage (a picture is material of a document, shared and carried in the project file; a file is a source, private, belonging to references), and that reasoning should not have decided what the writer sees; the same image lands in either store by the way it came in, with nothing between the copies. Proposed: one Files view shaped like a plain file manager, folders, sorting by name, kind and date, a filter row rather than three fixed groups, *where it is used* as the extra fact, the image's extras in its pane, the project's picture panel kept, sharing following use. Then:

> I am not sure about the image caption. Images may be used in many documents, and would probably need different captions (or none) in each document. So, should not the caption stay with the document, not the image itself? Also, images now have a note field, while other files do not. Adding a notes field to pdfs would create some confusion, since also a reference has a note field, so a user may forget if she added a note to the pdf or the reference of a work. Should we just remove the image note? Or do you have another suggestion?

Agreed on both: the image's caption was only a starting point copied into each figure, and the field says otherwise; it goes, and a figure's caption is the document's. The image's note goes too, the store's and the project's under `picture:<hash>`; notes belong to works, and what there is to say of a file is said on its reference. The alternative text stays with the file: it says what the image shows, the same wherever it is used.

> Nobody has made an image note yet, that needs to be saved, so just discard them. I am unsure that we should allow notes even to files that have no reference. That will cause confusion if the file is ever added to references, don't you think? I also have some ideas and questions about the files view. It would be good to have a well functioning preview function for all supported files, and different listing modes, like thumbnails in different sizes and a list view, with or without recursion. What do you think?

Resolved: no notes on files at all; a file that deserves a note is given a reference first. A preview in the file's pane (an image as it is, a PDF by its first page, drawn once and kept), a list and a grid of thumbnails in three sizes, a switch *Include subfolders*, sorting in both modes.

> Yes, make the plan. I will give it to Opus 5.5, so please make sure it is detailed enough, and that it points to the files that will be part of the plan.

Record 0070 and the plan `docs/plans/one-place-for-files.md` follow.

## 2026-10-28 — a simple image editor

> I have been thinking that it would be very helpful for Glaukopis to have a simple image editor. It does not need to be very advanced, but rotating, cropping, some colour functions, like contrast, brightness and saturation would be nice to have. How hard would it be to implement something like this?

Assessed as a modest job: the core already has the `image` crate with turns, flips, crops and colour operations; the library already makes copies of an image without touching the original, recorded as made from it; the viewer already shows an image at a zoom. Proposed: a live preview in the page by the browser's own filters and transforms, one command in Rust that applies the same settings to the full image and keeps the result as a new file made from the old; the open question being what happens to the figures that show the old file.

> I think the user must change the image into the edited version manually. Remember, an image can be a figure in many different documents, so automatically changing it would need to change it in all places, right? That is probably not what the user intends in most cases. When a user wants to edit a very large image, should we perhaps tell the user that the image is too big to be edited, and offer to make a scaled down copy of it?

Agreed on the first: the edited image is a new file beside the old, no figure follows it, and the writer swaps a figure for it by hand, document by document, the pane and the figure's panel making that one step. On the second, separated: the preview is what stalls on a big image, and it works on a scaled-down version, while the apply runs on the full image in Rust, so that a scan keeps the resolution print wants; only a file above the limit figures already have, 50 MB, is refused, with the offer of a smaller copy. Also proposed: an edit of an edited copy starts from the file in view and records it as what it was made from.

> I misunderstood you. I agree, we should not impose limits that are not necessary. And, yes, the source of a copy is the image it is based on, whether the base is a copy or not. Make the plan so I can give it to Opus 5.5.

Record 0071 and the plan `docs/plans/a-simple-image-editor.md` follow.

## 2026-10-29 — sources in tabs, bookmarks in a file, and the scrolling of pages

> I have tryed out the new file (pdf/image) viewer in Glaukopis, and I realize that it needs some changes to the implementation. For many types of text, I constantly need to look up in different pdfs of books and articles. That is why I thought it would be nice to have a pdf view beside the text view while working on the text. But it is cumbersome to go and change which pdf is shown every time I need another text. Sometimes I also want to switch between several places in the same pdf. I think it would be great to have a set of files connected to the project, and that these can be selected from tabs in the pdf/image view. So, instead of just viewing a new pdf from the files list, it should be added to the project's files. This list should be remembered, and even the place in each pdf in each tab should be remembered, so that if I have the same pdf open in two tabs, the tabs remember the place of each. Additionally, it should be possible to add bookmark to pdfs. The bookmarks should pertain to the pdf file itself, and not just the tab of the project, so a bookmark in a pdf will still be there in another project. These, as well as pdfs in general, are not shared between projects. One other thing. I find that scrolling pdfs is lagging much more than in other pdf viewers. Do you think it is possible to optimize it? What do you think about this idea? Please tell me if something is unclear, or if you think it should be done in a different way.

Assessed as sound, with one change of shape: the tabs are the list itself, each a place in a file, and the files connected to a project are those its tabs show; the list kept in the project's own memory of how it was looked at, on this computer alone; a file side belonging to the project beside it, which reverses a choice of 0069; bookmarks in the library's record of the file, the same in every project; the file's own table of contents, which the core reads already, offered beside them. The lag traced in the code and the cache: every page crossing the bridge as base64 inside JSON (1.7 MB a page as PNG, 2.2 MB as text, some 11 MB a batch parsed on the page's thread), every batch of uncached pages starting a child that parses the whole file again, up to forty pages kept as strings, pages drawn at a width rounded up and scaled at every paint, the text layer forcing a layout per line, PNG at the slow default compression. Five things to confirm: local only; the tabs follow the project in the other side; a file shown again goes to its tab, a second tab made on purpose; a bookmark keeps page and position, not zoom; the file's contents beside the bookmarks.

> Just one quetion. What if there is no project up, but only the document. How should we handle that? Tabs from the last open project? Or do you have another idea?

Answered: yes, the last project, but the side has to say so. A file side belongs to a project and names it in the top row; it gets its project when it opens, the one beside it or the one the window was last in; it keeps it when the map side closes; when a project opens in the other side again the tabs follow it, and the cell names the new one. With no project at all, the tabs are the window's own, under no name. What the rule costs: one cannot read A's sources beside B's text.

> Yes to all. Make the plan.

Record 0072 and the plan `docs/plans/sources-in-tabs-bookmarks-and-the-scrolling-of-pages.md` follow.

## 2026-10-29 — the tabs opened, files by their references, and a file read in the library

> Now I have a project with a files' view with 2 pdf files. It is not clear at all how I can open the files view without adding a new file to the project. Also, I think it would be nice if it was possible to show the files in the files list by author(s)/editor(s)/translator(s), year, title or publisher, at least where the reference has been found. Also, moving an image or pdf to the preview window for files is to small. I have to open it in order to read the author and title etc. to create a new reference, but then it is moved into the active project, which is usually not what I want, while I am just creating a reference for it.

Proposed: an item of Split view that opens the file side of the project beside the text with its tabs as they were; the files list with columns for the people with their role, the year, the title and the publisher where the file belongs to a reference, each sortable, and the same words naming the file in the tabs, the chooser and the tree; and a reading column in the files view, the file shown large with the viewer of the window, nothing of the window's sides touched.

> Yes to all, but should not "Show" then be renamed something like "Add to project tabs"?

Agreed: the act is named for what it does. A double-click or Enter among the files reads the file; adding to the tabs is a deliberate act.

> Sources is not a good name for the list. The pdfs will often not be sources but reference material like dictionaries etc. We should not use language that restricts the possible usages of the function.

Agreed: the row of tabs and the acts are named for what they are, *tabs*, in every word the user sees; the record of 2026-10-29 on sources in tabs keeps its name, and the code its inner names.

> I also think it should be remembered whether a project files' tabbed view was open or not last time the project was open. This goes against an earlier decision, but now the view belongs to the project, so I think it makes more sense. I am not sure about other constellations. Two different project views should not be remembered the next time one of the projects are opened (but still be remembered if they were open when Glaukopis was closed). But perhaps it makes sense remember it if the same project is in both views. That reflects a mode of working, I guess. Perhaps there should be an option for what happens in such cases? What do you think.

Proposed, and agreed ("I agree. Make the adjustments."): one rule and no option. A project remembers how it was shown when it was left, alone, with its tabs beside it, or both ways at their elements, and comes back that way when it is opened from the list, provided the other side is free, empty or showing tabs; another project's map stays. The window as a whole is still laid out as it was left when Glaukopis starts. A project opened at an element, from a citation or the search, still brings its other side. This revises the decision of 2026-10-23 that a project remembers only where it was left.

Record 0073 and the plan `docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md` follow.

## 2026-10-30 — files by their references, named by them on request, and a menu of projects for the tabs

> I am not sure it is helpful to see the filename of the files everywhere. The author, year and title are the interesting information. I think also, there should be an option to rename the pdfs to author(s) last name, year and title. A lot of repositories of articles and books come with nonsense names, so that could be useful. When hovering the mouse pointer over the pdf imaga, it has a form of a magnifying glass. Then I expect that clicking the preview will magnify it. Instead it opens it, which of course is what it should do, but the pointer's form should be something that points towards that. I also suggest that instead of jumping to the project page when adding a file to a project, the add button opens a menu of projects which it can add the file to, and that it does not automatically change page to the project in question. What do you think?

Proposed: the list and the thumbnails show a file by its reference where it has one, as the tabs, the chooser and the tree do already, the file's own name only where the work has another file to tell it from; the pane names the file by its reference at its head and keeps the name among the facts, where it can still be changed; *Name by the reference*, an act of its own on one file or many, giving the name the core gives a file attached from a reference and an exported file, *Nagy 1979 - The Best of the Achaeans*; a hand over the preview; and *Add to a project's tabs…* opening a menu of projects, the file added to the one chosen without leaving the files view, a notice saying so with *Show* in it. Two questions: whether the name should follow the reference by itself when a file is assigned, and whether a file named by its reference may still be renamed by hand.

> I think renaming files should be a separate function, run manually. Files should possible be renamable.

Agreed: naming by the reference is an act run by hand, never a consequence of assigning; every file stays renamable. Record 0074 and the plan `docs/plans/files-by-their-references-named-on-request-and-a-menu-of-projects-for-the-tabs.md` follow.

> One question first. The add a file on the tabbar and the add a file to the tabs in the split menu, should be multiple choice. Is that part of the plan?

It was not; it is now. The chooser under the plus and in Split view's menu lets several PDFs and images be chosen, as the chooser of a reference's files does already, the button saying how many it adds; all go to the tabs in the order chosen, the last shown; files already among the tabs are not offered. The words become *Add files to the tabs…*. The record and the plan carry it.

## 2026-10-30 — a build for Intel Macs

> How hard is it to make a version for intel macs?

Answered: not hard. Nothing in the code depends on the processor; GitHub still has an Intel Mac, `macos-15-intel`, the last it will offer, until the autumn of 2027; Pandoc has an Intel build for the Mac, and Homebrew on the Intel Mac gives an Intel Tesseract. After 2027 the Intel build would have to be cross-compiled on Apple silicon. A universal app, both processors in one, was set aside: twice the size, and two Tesseracts to join.

> Make it.

- The workflow `Installers` makes the application and the collaboration server on `macos-15-intel` as well as on Apple silicon: `Glaukopis_X.Y.Z_x64.dmg` beside `Glaukopis_X.Y.Z_aarch64.dmg`, and `glaukopis-server-X.Y.Z-macos-x86_64.zip` beside the `macos-aarch64` one. Pandoc is fetched for the processor of the Mac that builds.
- The log of Tesseract's step says which macOS Homebrew built it for. Homebrew builds for the macOS it runs on, so the Tesseract that comes with either Mac build may need macOS 15 though the application asks only for 11; Intel Macs are the ones more often left on older systems. Not yet seen, since no run has been made.
- The page of packages for 0.2.6 is left as it is, since 0.2.6 has no Intel build; the steps of a release in `packaging/web/README.md` say what the page gains at the next one, and `docs/server.md` names the Intel zip.

## 2026-10-30 — printing

> Should not Glaukopis be able to print?

Answered: yes, and nothing in it prints today. The word is nowhere in the interface; a document reaches paper by Export, PDF, Open and the system's PDF program, and the record of the file viewer said outright that files in a view are not printed. The pieces are there: Typst sets the pages inside the application and the typesetting pane draws every page as vector SVG with the glyphs as outlines; the webview prints on all three platforms (GTK's print dialog on Linux, Edge's with its preview on Windows, the print sheet on macOS, checked in the sources of wry 0.57 and Tauri 2.12); the pages of a library PDF are drawn page by page already. Proposed: *Print…* beside *Export*, the pages laid as SVG into a print-only page of the document's size with no margins and handed to the system's dialog, which owns printer, copies, range and two-sided; a file in a view printed the same way with its drawn pages. Two things for the owner: Ctrl+P, which shows the typesetting pane today, should print, the pane moving to another key; and the earlier "no printing" of files in a view should be reversed. One thing to test: whether WebKitGTK honours the page size asked, so that an A4 document does not land scaled on Letter; the GTK dialog prints to a PDF file, so the Xvfb harness can check it without a printer. The alternative of handing the PDF to CUPS is cleaner on Linux and macOS, but Windows has no such door.

> Just a question. On Linux, there used to be several ways documents came to CUPS, from writing a obscure address in a text field, to nice dialogs, letting the user chose among all kinds of options in a user friendly way. I haven't printed anything for years, so how will it be with what you propose? For mac and windows I guess the solutions avalable are pretty user friendly?

Answered: the nice dialog, on all three, and the obscure text field survives only as one row of the Linux list. WebKitGTK hands the job to GTK's own print dialog, the one of Evince and gedit: tabs for the printer and copies, page setup with two-sided, pages per sheet and paper size, the job, and the printer's own options from its driver or IPP; printers from CUPS, printers on the network driverless by IPP Everywhere, *Print to File* for PDF, PostScript and SVG; GTK still ships the old lpr backend, which Arch installs, so one row *Print to LPR* with a command field sits among the printers. The application can preset the paper from the document. On the owner's machine CUPS is not installed, so the dialog would show *Print to File* and *Print to LPR* alone; the `cups` package and its service fill the list, and print to file is how the harness tests it. Mac: the standard print sheet with presets, copies, pages, paper, two-sided and the PDF button. Windows: Edge's dialog through WebView2 with a full preview, Microsoft Print to PDF among the printers, paper size, scale and two-sided under *More settings*; the title-and-date line browsers add has nowhere to go on a page drawn whole with no margins. Linux lacks the preview Windows has; the typesetting pane is the preview.

> Ok, make the build plan.

Record 0075 and the plan `docs/plans/printing.md` follow: *Print…* in the typesetting pane's header before *Export* and in the bar of a file side; **Ctrl+P** prints the document of the side one is in, opening the pane where it is closed and waiting for the pages, or the file when a file side has the focus; the pane takes **Ctrl+T**; the pages go through the window's own page with a print style, the paper set from the document on Linux before the dialog opens; a PDF asks the range of pages first, since they must be drawn, at 300 dots per inch; the harness prints to a PDF file through a hook and reads it with poppler's tools. Whether WebKitGTK 2.54, which renders with Skia, prints at all is the first thing the builder tries.

## 2026-10-31 — the distance of the numbers and the annotations

> I guess the Look test fails are problems with the tests, not the actual line numbers?

Answered: yes, the tests. Three of the four checks look for the number 1 beside the Muse line on the page, and the fourth expects the annotation written 3 em further out, past that number; both rest on the first line of a count showing its 1. The script was written on 24 October; the next day the rule became that a count's first number is a setting of the numbering, shown as the others are, so a count from 1 every fifth shows 5 first, and the Muse line prints no number. With no number on the line, the annotation stands in the number's place. The kept run's Typst shows exactly that. Where one writes, a held-back number stands faint, which is why the editor-side checks pass. Noted for the owner's judgement: when annotations sit on the numbers' side, an annotation on a line whose number is shown stands 3 em further out than one on a line whose number is held back, so a column of annotations jumps between two distances every fifth line.

> Should not the behaviour in such cases be up to the user as an option, and not something hard coded?

Answered: yes, with one distinction: where only one behaviour is right a setting is a burden, and nobody wants a column that zigzags; what differs between editions is how far from the text the numbers and the annotations stand. Proposed: two lengths under *Line numbers* in Look, in centimetres as the other lengths there, *Numbers … from the text* and *Annotations … from the text*, the layouts that ship carrying their defaults, a document changing them in Look as any other value of the layout, the text view following the same lengths; with fixed distances the annotations form a column whatever the line shows. (What was said of one centimetre was the verse's indent, not the distance of the numbers, which is 0.6 em at the left and 0.8 em at the right; the record says so.)

> Yes, do it.

Record 0076 and the plan `docs/plans/the-distance-of-numbers-and-annotations.md` follow: two optional lengths of the layout's `verse`, defaults 0.25 cm for the numbers and, for the annotations, the numbers' length across from them and 1.5 cm on their side; Typst, LaTeX and the text view take them in place of the em, on every line; the four Look checks are rewritten for the column, with a line that shows its number.

## 2026-11-06 — the data folder, more than one window, favourite projects, and a copied space

> It is time to implement the possibility to choose where the data folder resides. And I have asked before, but why is it so difficult to open more than one window of Galukopis? Is it because the windows must synchronize? Why can't both windows just hold the exact same data, no matter what? Libreoffice Writer seems to be able to do it without any problems. Are you assuming that someone will write in more than one window at the same time? That seems unlikley. And why would that matter, anyway? We also need a list of favourite projects. I copied this text after writing it in an diagram text edit box in Glaukopis. And some strage letters were included in the end: "\ {}".

> So, say what you think of my suggestions and remarks, and if you have no questions, make a plan for Opus 5.5 to implement.

Answered. **The data folder**: agreed, and it is more than a setting, since the setting of where the settings are cannot live in the settings, and the folder is held open the whole run: a small file in the system's place for a program's settings says where the data is; *Change…* under *Where everything is kept* moves everything to an empty folder, or uses a folder that holds Glaukopis's data already, and Glaukopis closes and starts again. **More than one window**: nothing in Glaukopis assumes that someone writes in two windows at once, and with Yjs that would not matter; what makes it hard is where the data lives. In LibreOffice the document is one object in the program's memory and every window is a view of it. In Glaukopis the core holds the library and the files, but an open project lives in the window's page as a Yjs document, and the page holds its own copies of the list of projects, the library's list and the settings; a second window is a second page with a second copy of each, and the two must be kept the same. For the project that is exactly what the sharing does already across the network, and it can be done through the shell instead; the lists are told to reload. A second start has been refused because a second process would be a second core writing the same library file; it is to join the running one instead. Proposed: *New window* and *Open in a new window*, every window showing the same data, each with its own place in the program. **Favourites**: agreed; a group at the top of the list of projects, and first on the start screen, kept on this computer. **The copied space**: the text put on the clipboard is the Org form of the text, by the record of the Org form, and a space at the end of a line is written `\ {}` there so that an Org file, whose lines are trimmed, keeps it; the text copied ended with a space. On the clipboard the escape is noise: a space at the end or the start of a line goes to the clipboard as it is.

Records 0084, 0085 and 0086, an addendum to 0041, and the plan `docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md` follow.

## 2026-11-06 — memory, and whether the frameworks would have been chosen again

> I would like you to assess the solutions chosen for building Glaukopis in view of memory useage and the possibility of having more than one Glaukopis window open at the same time, of the same project or different projects. As I understand it, implementing that requires that all of the data is held in memory for each open window. Even before I started to contemplate implementing more than one open window, I thought that the program consumes too much memory. So my question to you is: If I had specified more than one open window and that we should optimize on memory use, would you have chosen the same frameworks and solutions for making Glaukopis in the first place, or would you have looked for other options. In case the last is true, which solutions would you have explored?

Answered by measuring the installed release off-screen, with a book of 44,000 words and one of 432,000. Three hundred megabytes is the price of the web view before any project is open, and any program on a web view pays it; a project's data is the small part, some 110 MB in the page for the big book at rest, given back when it is closed; what is felt is the typesetting, which keeps the big book's 1.5 GB in the Rust process after the project is closed, since the core keeps the last four documents Typst set. A window costs the web process's baseline of some 150 MB and the page's copy of what it shows; the core's data is held once, so the fear that every window holds all the data is true of the smaller part only. The frameworks would have been chosen again, since the editor decides it and ProseMirror runs only in a web view; GTK 4, Qt 6, the Rust-native toolkits, Flutter, Electron and Servo were weighed and set aside. What would have been different lies inside the architecture: the typesetting in a child with a bound, ended with its pane; the text view drawing only the elements near the view; and the windows sharing one web process on Linux where that is measured to pay.

> Could you change this plan so it reflects your considerations?

Record 0087 follows, and the plan `docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md` is changed: the typesetting is bounded before the windows are built, with a script that measures; the windows stage carries what a window costs and tries the shared web process; the text view drawing what is near is the last stage, the one to leave where it will not come whole.

## 2026-11-10 — notes read in the text

> In Glaukopis, when there are foot/end-notes in the text view, they are all numbered "1", and the text can only be seen when hovering over the text. I think we should see the whole text, as we see the whole citation text for citations, just with the current note number in front of it.

Built: a note stands in the text as its number and then what it says, and its number is the one it has in the document, counted from the project as the figures are; the style sheet's counters, which WebKit did not carry from one element's text to the next, are gone. Record 0088.

> A couple of other bugs: When folding the text in text view, it is not reflected in the scroll bar, so it becomes possible to scroll many times beyond the bottom of the text. Also, I imported a odt file, and the footnotes that were not converted to citations became end notes. Changing the look to have notes as footnotes does not work.

> I was mistaken. It was not notes that had made into end notes. It was a numbered list that had been messed up a bit. My document has a numbered list with several normal text paragraphs between the numbered entries. The import numbers each of the paragraphs, not only the lines that are numbered in the odt file.

Mended: the text grows shorter when something is folded away (the picture of the associations in the margin held the page as high as it was), and the paragraphs of a list without a number come in as text set in under the point before them, the count going on past them; a point given its number by hand is now shown with it where one writes and where the text is drawn. The notes of a document brought in follow Look, as a new script shows. Record 0012 has an addendum.

## 2026-11-12 — elements dragged in the outline, and a finer wheel in the diagram

> It would be great if it were possible to move elements around in the outline pane. Also, in diagram view, the mouse zoom should be more fine grained.

Built: a name in the outline is dragged to another place among the names, with all that is under it, as deep as the pointer has gone sideways, and what is dragged is what the text and the diagram drag, so that elements go between the three; the wheel with Ctrl zooms the map by a thousandth for each pixel it turns, a notch a twentieth or so where it was a tenth or more. Record 0089.

## 2026-11-12 — references and citations copied

> It should be possible to copy both references and citations. References in the default citation style, and citations in the style of the document in which it resides.

Built: references are copied as the usual reference style writes them in a list of references, by Ctrl+C in a list of them and by Copy in their menu; a citation as the style of its document writes it, by Copy the citation where it is opened and by Ctrl+C when it is selected alone; both as words and with the italics for programs that take them. Record 0090.

## 2026-11-13 — export and print from a side, a chat, and associations with arrows

> A user has asked if export and print could be reached without opening the typesetting pane. Also, there should be a chat for shared projects. And it would be nice if the associations could have arrows and colours. And the label of the arrows should be text fileds that can have more than one line. Could you make this and delegate to less expensive models as long as it does not compromise the quality?

Built the same day from `docs/plans/export-and-print-from-a-side-a-chat-and-associations-with-arrows.md`, in three parts with a record each, nothing of it in Rust:

- **Print… and Export… stand in the bar of every side that shows a project**, after Typesetting, and act on the side's document with the typesetting pane open or closed; Ctrl+P prints without opening the pane, the document set out of sight and let go of when its pages are handed over, and Ctrl+E exports. Record 0091.
- **A shared project has a chat**, a tab of the document pane while the project is shared or holds messages. The messages are kept in the project, so they reach the others through the server as every change does, with no change to the server, and are there for whoever opens the project the next day; they are outside undo and no part of anything written. A message that arrives is told at the foot of the window, and a dot stands on the Document button until it is read. Record 0092.
- **An association may have an arrow**, to either end or both, **and one of the colours the kinds have**, and its words are written in a field of several lines, Enter being done and Shift+Enter a new line; all given in one menu of the association, the same in the diagram and in the margin of the text, and carried by copies, the picture of the diagram, Org, Freeplane and search. A new association has neither arrow nor colour, as before. Record 0093.

The building was delegated as asked: the plan and the choices were made in the main thread (Fable), the associations and the chat built by Opus and export and print by Sonnet, each in a working copy of its own with the interface's checks; they were merged, read, and tried in the running application in the main thread, where one fault was mended (a black connector of a mind map came in green). The three new scripts passed as the agents had written them, unrun.

## 2026-11-13 — no "a version to test"

> COuld you cut the "a version to test" thing? I have tried to get rid of it several times, so please record it, so it does not come back. There is a warning that it is a test version on top of the download page. That is enough. Take it away for all other places.

What this settles, and it holds over the 0.1.0 and 0.2.0 entries above:

- A release on GitHub is named **Glaukopis x.y.z**, nothing after it. Its
  notes begin with what Glaukopis is, with no paragraph about testing.
- The one warning that a version is for testing is the one at the top of
  the page of packages (`packaging/web/packages/index.html`). It is said
  nowhere else: not on GitHub, not on the page of release notes, not in the
  notes kept for a release in `.claude/briefs/`.
- Every release from 0.1.0 to 0.2.11 on GitHub was renamed and its notes
  cut the same day; the page of release notes lost its own three mentions.

> Yes, turn off the pre-release. These are releases.

- A release on GitHub is a release, not a pre-release, and the newest is
  marked the latest. All twelve were changed the same day.

## 2026-11-14 — what is written and not yet sent is kept

> When I start writing a comment in the chat of a shared project, and go somewhere else to check something, the comment I had started has vanished when I come back. This happens often, so whatever is typed into the field before submitting it should be saved until it is either cancelled or submitted.

What this settles:

- **What is written in a field and not yet sent stays there** until it is
  sent or given up, whatever is looked at meanwhile: another tab of the
  document pane, the pane closed, another project, the library, the
  application closed and opened again. So for the field of the chat, and
  for the fields of the comments, which lost what was written in the same
  way: an answer, a comment that is being begun, a note that is being
  changed.
- It is kept on this computer with the project's view, and not in the
  project: nobody a project is shared with sees what was not sent.
  Record 0094.

## 2026-11-14 — the lists of the document pane, and the row over the window

> We need to rethink some of the way the Library page works in contrast to the Library and Image tabs in the document pane. A user got very confused because he was told to import a pdf file in the Library. He went to the Library tab instead of the Library page, and was only able to import references. One solution is to rename the library tab, but there is more going on that needs to be looked at. On the library page, images, pdfs and other files are one type of thing, while there is a library tab and an image tab on the document pane. It is not concistent. The user wants to be able to add files in the pane (it is, after all, where he intuitively went to do just that). I am not sure it is the best design to have that function two places. It will make the handeling of references and files even more messy than it is. Unless we rethink the whole thing, perhaps. At least, the distinction between "This map" and "This project" does not exist anymore, does it? And Library is a bad name for the list of all references, since that is the name of the page containing both references and files. So "All References" perhaps, or just "All". "References" is on the tab, so it needs not be stated. I would like to know your views on suggestions to this before doing anything. I also have another suggetsion. What if we move the project, library, keys, search and settings icons to the top pane instead of having a side pane for them. Horizontal space is precious for this program. Perhps only the projects and list of projects icons are on the left side, with the others on the right side, in place of the split button. I do not think the split button is placed in an intuitive place now. What if it was a button all the way to the right in the tool bar of the project, instead of the title bar, when the view is not split, and in the middle of the views when it is split. It could replace the switch sides icon (which then would be in the toolbar,  between the two vies, instead of in the title bar. What do you thin about this?

The views were given, with four things to decide, and the owner answered:

> 1. The whole project. 2. The same adding. No files tab. 3. Yes. 4. One button was what I meant, yes. If the button will be in the title bar when the view is split, it should be there also when it is not split. But let it just be the button, beside the close window button. Please write a plan and delegate the work between less expensive models when it does not compromise the quality.

What this settles:

- **Only the page is called Library.** The lists of the document pane have
  two choices where they had three: the references the project cites, or
  **all**; the images the project uses, or **all**. *This map* is gone: the
  first choice is always of the whole project.
- **The pane lists what the document has, the page what one has.** There is
  no tab of files in the pane. The references and the images are the two
  things that go into a text.
- **Adding is the same act wherever it stands.** The references of the pane
  are added to as those of the page are: a new reference, from a `.bib`
  file, from PDFs, from Zotero, pasted; and a file dropped on either list
  goes where its kind belongs.
- **The rail is gone.** Its places stand in the row at the top of the
  window: the list's button and Projects at the left, Library, Search, Keys
  and Settings at the right, where Split view stood. The width is the
  text's.
- **Split view is one button in that row, beside the × of the side**, a
  button and no word; with two sides it stands on the line between them,
  where the button that switched them stood. Switching the sides is in its
  menu, as it was.

Plan: `docs/plans/the-lists-of-the-document-pane-and-the-row-over-the-window.md`.
Records 0095 and 0096.

Built the same day, nothing of it in Rust. The building was delegated as asked: the views, the plan and its choices were the main thread's (Fable); the lists of the pane were built by Sonnet and the row over the window by Opus, each in a working copy of its own with the interface's checks; they were merged, read, and tried in the running application in the main thread, thirty-two scripts, which passed as the builders had written them but for one check that was wrong in a script.

Chosen in the building, and not asked: the word *Projects* and the × leave the head of the list, where the list's button now stands; the switch *References | Files* stands in the row over the library; what is added in the pane is shown under *All*, selected; the Split button is not lit with two sides. The line over the tabs of the pane still says *Map* before the name of the element in view: it was not part of this.

## 2026-11-14 — the row reordered, and a file of a reference shown

> The icons on the title bare should be placed like this: Left side: Projects, Library, List of Projects. Right side: Search, Keyboard, Settings. When I press the file name of an added file to a reference on the library page, I get a menu with all the projects. What is that for? I suspect we do not want it. Would it be possible to have a show button for pdfs and images added to references where it is listed in the info view of the reference?

What this settles:

- **The row**: the house, the library and the list's button at the left; the
  search, the keys and the settings at the right.
- **The menu of projects** in the pane of a reference added the file to the
  tabs of the project chosen. It leaves that pane; it stays in the files of
  the library, and the tabs are added to from their plus in the project.
- **Show**: a PDF or an image of a reference is read in the library, in the
  place of the list of references, the reference beside it, by an eye beside
  the file or a press on its name; Back to the references, or Escape, returns.

Record 0097.

## 2026-11-14 — the search in the list, Find in the bar, and fewer words

> There does not seem to be a way to reach the search within a project except by ctrl+f. There should an icon for it, I guess in the toolbar. The search for all projects should not be in the title bar. Instead the find a project search field should be reworked so it can do both. Searching for a project is something few people will need, so searching within the projects should be the default. "Close this side" sounds strange when there is only one side. "Close View" is better, I think. We do not need the eye icon in the reference info view for pdfs and images, when it opens by clicking the file name. In the Your Notes, lose the "What you make of it..." help text. It is patronizing.

What this settles:

- **Find in the bar of a side**: a magnifying glass beside undo and redo
  opens the search over the text, as Ctrl+F does, and closes it.
- **The search through everything is the field of the list of projects.**
  It searches what is written, in all projects; what it finds stands in the
  list in the place of the tree, and the project opens beside it. The menu
  of its glass chooses *The last project*, or *Find a project* by its name.
  The page of the search, and its glass in the row at the top, are gone.
- **Close view** is the × of a side.
- **No eye** beside a file of a reference: its name shows it.
- **No hints** in the fields of what one thinks of a work.

Record 0098.

Chosen in the building, and not asked: what is found stands in the list
rather than in a page beside it; the field searches all projects when
nothing is chosen, where the page searched the last; the choices are in a
menu of the field's glass, and the options of the search over what was
found.

## 2026-11-14 — told of a new version

Asked how easy it would be for Windows and Mac to tell that a new version
is released, and to download and install it, the owner was told it would
take a key of its own to sign updates with, files of the update made on
GitHub, and trials on a real Windows and a real Mac. The owner then wrote:

> Let us instead just notify about the release (only win and mac) with a link to the download page: www.robertemilberge.no/glaukopis.

What this settles:

- **Told, not installed.** On Windows and macOS, Glaukopis asks the site at
  its start whether a newer version is out, and says so once, with
  **Download page**, which opens www.robertemilberge.no/glaukopis.
- **Linux is not asked**: its packages are updated by the system.
- **The site names the version** in a file, `version.json`, uploaded with
  the installers of each release.

Record 0099.

Chosen in the building, and not asked: on unless turned off under
*Settings › About*; asked at every start; the message stays until it is
closed, and the version stays named under About.

## 2026-11-15 — the notebook

The owner began by thinking aloud about a new main part of Glaukopis, and
settled what it is over a conversation in which the assistant proposed and
the owner corrected. The owner's words, in their order:

> I am contemplating a whole new main feature of Glaukopis: Notes. It is a place to collect your notes of things you may want to look at later. It may be something you read, some website, something in a social media post, just a thought or idea. It is not something you are necessarily thinking of as part of a project yet, or it may me something you think may be useful, but you don't know its place yet. The Mind Map can of course be used for that kind of notes too, but it enforces a kind of hierarchy which all things are not necessarilly ready for. It may be a place outside all the projects, or a place within each project, separate from its map. I am still only contemplating it. One association is the MS Office OneNote app. I do not want to mimick it, but some of the ease by which you can just throw everything into it without worring about finding it later, is what I am looking for.

On the name, after *Scraps* in a *Scrapbook*, *Notisblokk* and *notis*, and
a scratch pad had been weighed:

> The problem with notes is not really the overlap. I don't think it would cause any confusion. The problem is rather that the type of "notes" people would put in the repository will probably be much more diverse than what we would call notes. That goes for all the other terms we have come up with also.

Asking whether Glaukopis could take a screenshot and know its page:

> If I go to nb.no and read a book, and want to take a screenshot from a book. Could Glaukopis have a screenshot function that would be able to know that the screenshot is from a browser, and record the webpage I took it from?

The owner was told that only the browser knows the page, and that a plugin
in the browser can say it. Then:

> Let us just make it with "notebook" with "notes" in English and "notatblokk" with "notater" in Norwegian for now. I think perhaps the analogies will break, but there should be ways to organize the notes, but I am not sure how. I think perhaps it should be possible to put notes in different boxes, and to rearrange them. Annotate them and connect them. One should of course be able to write different kinds of notes, lists and plans. Perhaps tags is an idea? And of course import from other programs. I want the browser plugins.

To the proposal that a note be an element, and the notebook a project of
its own standing:

> No, I don't think notes should be elements. A note can go in to become a reference, an image, a quote, worked into the text, copied into the library and probably many other things I have not thought about. Making it an element takes away some of the point with a separate notebook feature. Why not just make a notes project, then? We want tags. We support only Firefox for now. I don't want to pay a fee, as things are now.

Asking for the plan to be gone through again with clear eyes:

> The point is to have a way of collecting anything that turns up while studying or browsing the internet, or anything turninng up wile watching tv or reading a book, anyting while walking outside, taking a picture, making a drawing, whatever that you think you would like to keep for later. This repository of a mishmash of all kinds of things should then provide strategies for finding things, modifying them, organizing them, connecting them, perhaps even merging them into bigger wholes, or splitting them up into smaller units, but in the end, some of these collected items might turn out to be useful for a project, as any of the mentioned things, or other things I have not thought about yet. All this should be possible, while also keeping track of where everything comes from.

Asked whether a link between two notes is enough for connecting them, and
whether a folder that Glaukopis watches is enough for what is on a phone:

> I like the idea of a surface to surface on which to arrange notes an look at them together, and then arrange them into units, or divide them, whatever seems right. I also like the idea of an app. But if we are having an app, it needs to be more than a notes collection app. It needs to at least be a project viewer. That imples a server, of course, which we have. I think a folder is not a good idea.

And, when told what such an app would ask of the server:

> No, we leave out the phone for now, as well as the app. Users will just have to get whatever they have on their phone on to the computer. From there they can add files or drag and drop them into Glaukopis. I see no need of a folder, agree?

What this settles:

- **A place of its own for what is collected**, with the ease of throwing
  anything in: the **Notebook**, which holds **notes**; in Bokmål
  **Notatblokk** and **notater**. The names are for now.
- **A note is not an element, and the notebook is not a project.** A note
  may become a reference, an image, a quotation, text, a file of the
  library, and what nobody has thought of yet.
- **Anything is collected**, and what is collected is found, changed,
  organised, connected, joined into larger wholes and divided into smaller.
- **Where everything comes from is kept**, through all of that.
- **A surface** to arrange notes on, to look at them together, to make
  units of them and to divide them. **Boxes**, and rearranging. **Tags**.
- **Different kinds of notes, lists and plans**, and **import** from other
  programs.
- **A plugin for the browser**: Firefox only, for now. Nothing that costs a
  fee, as things are now.
- **No phone, no app and no watched folder**, for now: what is on a phone
  is brought to the computer by its owner, and added as files or dropped.
  An app, should it come, is to show projects as well, through the server.

The plan is `docs/plans/the-notebook.md`. It says, beside what the owner
decided, what the assistant proposed in the conversation and the owner has
not yet confirmed. Nothing is built; each stage is given its record when it
is.

## 2026-11-16 — the chat answered, set, marked and changed, and a paragraph made an element

> In the shared project chat, it would be nice with some adjustments: Answering specific messages, which then are placed as answers to them. Formatting in the chat text, at least bold, italics etc. Emojis. A mark telling who has read the message. Possibility to edit the text. Then a feature in the text view. When pressing alt+enter with the cursor inside a paragraph, the paragraph text should be made an element. If alt+enter is pressed when text is selected, the selected text becomes the element. The text before the selection belongs to the previous element, and the text after belongs to the new element.

Asked three things before anything was built, the owner chose:

- that an answer stands **under the message** it answers, however old that
  message is, rather than at the foot with the message quoted over it;
- that Alt+Enter at the very end of a paragraph makes **the paragraph the
  element**, as everywhere else in it, rather than an empty element as
  before: one rule, and Enter before Alt+Enter for an empty one;
- that emojis are **in the text and reactions** to a message, not in the
  text alone.

What this settles:

- **A message is answered**, and the answer is placed under it.
- **What is written in the chat can be set** in bold, italics and the like.
- **Emojis** are chosen into a message, and put on a message as a reaction.
- **Each message tells who has read it.**
- **One's own message can be changed** after it is sent.
- **In the text, Alt+Enter makes the paragraph the cursor is in an
  element**, wherever in the paragraph the cursor is. **With text
  selected, what is selected becomes the element**: what stands before it
  stays with the element it was in, and what stands after it belongs to
  the new one.

The plan is
`docs/plans/the-chat-answered-set-marked-and-changed-and-a-paragraph-made-an-element.md`.
Records 0107 (the chat) and 0108 (the paragraph made an element).

### Later the same day

Told what was built and which choices had been made without asking, the
owner wrote:

> Just remove unused messages. Let it be an option in settings to turn off notification of having read comments. I think any paragraph type should be turned into the name of the element. An exception I thought about now is when there are line breaks in a paragraph. Only the part that is after and before a line break becomes the name of the element. In comments I forgot to ask for one thing. If I mark some of the text in a message or a reply and then reply to it or another message, or add a new message, the marked part of the text will show as what I am commenting on at the top of my new message, and pressing it takes me to the message/reply where it stands.

And, while that was being planned:

> One more thing: I would like to have an executable that opens a note window in which I can write whatever. When I submit it, it goes to the notebook. It would be great if it works also when the main Glaukopis app is closed.

What this settles (*comments* here are the messages of the chat, which is
what the owner had been told of):

- **The two messages no longer used** go from every language.
- **Telling the others what one has read can be turned off**, in the
  settings.
- **Any paragraph becomes the name** of the element made of it, whatever it
  holds. **Where a paragraph has line breaks, only the line the cursor is
  in**, from the break before it to the break after it, becomes the name.
- **Words marked in a message or an answer of the chat are quoted** at the
  top of what one writes next, an answer to that message or to another, or
  a new message; pressing the quote goes to the message it is from.
- **A window of its own to write a note in**, opened by a program of its
  own, whose words go to the notebook when they are sent; also while
  Glaukopis itself is closed.

The plan has a second round for these. Records 0107 and 0108 are added to,
and 0109 is the note written in a window of its own.

Told that the note window would be of plain words, the owner wrote:

> Let it be possible to format in the note window, and also to add pictures. Perhaps also other files, what do you think?

> It should be possible to make lists also.

So **the note written in a window of its own can be set in bold and the
like, hold lists, pictures and other files**. Asked what the assistant
thought of other files, it said yes: a note of the notebook holds files
already, and they come the same way as pictures.

Told that a citation or a note in a paragraph made a name was moved to the
start of the new element's text, the owner wrote:

> If a paragraph or selection contains a note or a citation, let the message say so, and refuse the conversion.

So **a paragraph or a selection that holds a note or a citation is not made
an element**, and the message says what it holds.


## 2026-11-19 — rich text in a box

> Would it be possible to make a new kind of text, called for example "rich text", where the user can write a more conventional rich text, which is not dependent on the looks or document type in the same way as the other kinds are? The problem is of course how to represent this in the orgmode markup. I would like you thoughts on the possibilities for this, and what the disadvantages and problems would be.

What was answered, in short: that it can be done; that Org has the forms
for it already (a settings line before a block, the bracket for what Org
cannot say of words, the words a look is written in); that it fits better
as something said of a stretch than as a kind, since a paragraph has one
kind and rich text has lists; and that the costs are the Org of a text
with much set by hand, every form of a document, fonts, the editor no
longer neutral paper, headings made by hand, pasting, and that it becomes
the easy way.

> Perhaps the strech should be shown as a rich text editor in place, with all the formatting tools on the top of the strech (but not scrolling off screen), where the writing surface is white if the background is white, so we get a real and clearly marked wysiwyg editor for the strech?

> I am guessing this is something people will mostly use when writing a simple text that they just want to make look this way or that, as they are used to in Word. It is a feature I am very reluctant to include, but users are frustrated about not being able to work as they are used to. When it comes to the page size etc. that cannot be set in the strech, these things can still be set in the look, right? There is also a challenge with footnotes and citations.

Told that the page stays in the Look, that what is not set by hand should
then follow the Look too (so that the notes, the bibliography and the
headings are not in another font than the text), and how notes and
citations would go, and asked whether a plan should be written:

> Yes, make the plan.

What this settles:

- **A stretch where the look is set by hand** is wanted, with reluctance,
  because users are frustrated at not working as they are used to in Word;
  it is for a simple text that someone wants to look this way or that.
- **It is shown as a rich text editor in place**: its tools at the top of
  the stretch, not scrolling off the screen; a white surface where the
  paper is white; clearly marked.
- **The page stays in the Look.**
- **Nothing is built yet.** The plan is `docs/plans/a-box-of-rich-text.md`,
  to be read by the owner first; what in it is the assistant's and not
  confirmed is listed there.

Asked four things the plan left to the owner (the name, *Rich text* and in
Bokmål *Formatert tekst*; whether the guard against older versions goes
out a release ahead of the box or with it; whether the box is offered in a
note, proposed for the notebook's page and not for the window of a note
alone; whether *Make it ordinary text* takes away what was set by hand
without asking):

> 1. yes. 2. what you say is best. 3. both. 4. warn.

So **the name is *Rich text* and *Formatert tekst***; **the guard goes out
a release ahead of the box**; **the box is offered in a note, on the
notebook's page and in the window of a note alone**; and ***Make it
ordinary text* warns** before it takes away what was set by hand.

## 2026-11-19 — moving rich text, the document's look in it, dragging words

Having tried rich text in the package built for it:

> It is now impossible to move the rich text box around. Also, when the
> document look has a paragraph indent, the rich text does not reflect
> this. I guess that goes for other formatting that is set in the document
> too. Another unrelated thing you may fix at the same time: In both normal
> and rich text mode, it should be possible to drag selected text around.

- **Rich text can be moved** to another place in the text.
- **Rich text shows the look of the document**: its paragraph indent, and
  the other formatting the document sets.
- **Selected text can be dragged** to another place, in ordinary text and
  in rich text.

## 2026-11-19 — headings in rich text

> At least some way to make headings is needed in the rich text. Perhaps
> not implement kinds. Perhaps headings in rich text are not elements? What
> do you think is best?

Proposed in answer: a heading in rich text is a paragraph that looks like a
heading and is no element (not numbered, not in the outline or the table of
contents); a chooser first in the head, *Text*, *Heading*, *Subheading*;
set as the document's own headings one and two levels under the element the
sheet stands in; the levels relative, and not Word's *Heading 1, 2, 3*; the
other kinds of paragraph left as they are on the sheet.

> Yes, let us try that.

- **Headings are needed in rich text.**
- **They are not elements**, and are tried as proposed.
- **The looks of the kinds of paragraph are not drawn on the sheet**, for
  now ("Perhaps not implement kinds").

## 2026-11-19 — the background colour of text, and highlighting

> The background colour of the text should also be adjustable. This should
> also be possible in the normal editor. Highlighting text should be
> generally possible.

- **The background colour of words can be set** in rich text.
- **And in the ordinary editor.**
- **Highlighting is possible everywhere.**

## 2026-11-19 — the highlight goes into the document; earlier versions are no worry

Of the highlight as it was first built (in the document only from rich
text, and a question in a shared project for the sake of earlier versions):

> Do not worry about anyone using earlier versions. We are two-three test
> users, and nothing we have made must be kept yet. The point of the
> highlight is for it to go into the document too. What is the best way to
> implement it? To me it seems strange for it to be treated differently
> than bold and italics, but perhaps you see a reason for it to be a kind
> with a look. But it should be easy to set a highlight in any colour from
> the text editor.

- **Earlier versions are no worry**, for now: there are two or three test
  users, and nothing made so far must be kept.
- **A highlight goes into the document.**
- **It is to be as bold and italics are**, unless there is a reason for a
  kind with a look. (There is none: it is a mark.)
- **Easy to set in any colour from the text editor.**


## 2026-11-21 — a huge project joined; export and import; nothing unfolds by itself

Of a shared project of thousands of elements:

> I have joined a project which is really huge. When I was opening the
> project, Glaukopis just hang and became unresponsive. I had to kill the
> process, but now it tries to open the same project no matter what I do,
> and just hangs again. (I tried a wait for a long long time, and it did
> eventually become resonsive again, but this is not exactly how it should
> work, right?)

- **A huge project must not make the window stand still.**
- **A project that does must not be walked into again at every start.**

Of the menus of projects, and of the list:

> Some small details in the projects menu: Save as should perhaps be called
> export to, since what is "saved" is exported outside the program, and must
> be imported back. So also the "Open" in the add project menu should be
> renambed "Import", do you not agree? Another detail: When opening a
> project, the top elements are automatically unfolded in the project pane,
> and it is not possible to fold them. That is not what we want. Unfolding
> should be done manually, also for the top elements.

- **What leaves the program is exported, and what comes back is imported**:
  a project as a file, as Org, as a mind map. *Save* and *Open* said
  something else: that the file is the project.
- **Nothing in the list unfolds by itself**, the top elements of a project
  that is opened neither; what is unfolded can be folded.

## 2026-11-21 — what the Enter key makes

> Could the paragraph icon in the text editor open a menu with "Marks of
> whitespace", "Enter key:", "Paragraph break", "Line break"? Or something
> like that? When enter makes a line break, two line breaks make one
> paragraph break.

- **The button with ¶ opens a menu**: the marks of whitespace, and what the
  Enter key makes, a paragraph break or a line break.
- **Where Enter makes a line break, two of them make one paragraph break.**

## 2026-11-22 — Document properties: what a type brings, and no help texts

> Let us fix the Document properties window. The Details tab is fine. The
> Document type tab: Remove the help text inside the search. Do not call
> document type a kind of text, since "kind" is already two things in
> Glaukopis, so that is confusing enough. I cannot see a reason to have the
> "take plain document again" button. It does the same as choosing Plain
> document, does it not? All the descriptions of document type must become
> much more clear and concise. They are now based on our conversations about
> how document types should work. A user does not care about the process by
> which something is made. She wants to see in a glance what something does.
> For example the "Plain document" description makes no sense. It should
> just say: "Generic text." And list the main features of that, like font
> etc. And in general, we do not need to tell the users what a novel type
> is. They are not stupid. Just tell them in concise form what the type
> brings (and don't write "What the type brings:" That sounds really bad.
> Just list the features, without explanation. Actually, remove all the
> help texts in the document settings and template editor. I will tell you
> later if something became less clear by that. I think it will be less
> confusing.

- **A document type is never called a kind of text.** A kind is a kind of
  element or of paragraph and words, and nothing else.
- **Under the name of a type stands what it brings, at a glance**: listed,
  not explained, and with no heading over the list. The plain document is
  *Generic text*.
- **Choosing is the only way to say what a document is**: no button takes a
  type "again".
- **Document properties and the template editor explain nothing.** No help
  texts, in fields or under them. What becomes less clear is said later.

## 2026-11-22 — one name, one form, and nothing on the page that was not put there

Of the names, and of the editor of a document type:

> Let us lose the "template" and always call it "document type". I am also
> confused about the difference between Look and Layout. We must change all
> the "As the ... has it" or "my own from this". I know what it means, but
> still don't understand it. We must be concrete. […] Perhaps it is better
> to have a button at the top: "New document type" and then the document
> type editor lets you choose which type to start from, if any. We need to
> make the type editor much more intuitive. For example, if I start from a
> novel, why can I not take away some of the parts that it has? […] The
> type editor should be a place where you very intuitively and easily can
> decide every detail about how the document will be.

Of where the parts of a document stand:

> Why must parts of documents have a specific place in the document, and not
> just come in the order the elements come? It seems like an unnecessary
> complication to me. We can inform about each document style's required
> order of parts if there is any, as for publisher's or journal's
> requirements, but we should not need to enforce it.

And, of the two ways proposed for what Glaukopis makes itself, and of the
one form proposed for a document and for a document type:

> I think I prefer placeable elements, and that no title page, table of
> contents etc. is shown unless it is placed somewhere. I find it confusing
> that text is put on pages that I have not done anything to get there. I
> also think things should not be placed at the standard place, but rather
> where the user puts them. Informing about the standard, but letting it be
> up to the user to follow it or not. Do this, and the single form A.

- **"Template" is not said**: it is a document type, always.
- **Concrete words**: nothing is "as the … has it", nothing is "my own from
  this"; a thing is named, and a button says what it makes.
- **The document is printed in the order of the tree.** A type and a
  publisher's requirements inform about an order; nothing is moved.
- **Nothing is on a page that the writer did not put there**: a title page,
  a table of contents, a list, a bibliography is an element, printed where
  it stands, and not printed where there is none.
- **One form for how a document is made**, for one document and for a
  document type alike, in which every detail can be decided; a layout is no
  thing of its own to the writer.

Asked, once the one form was built, whether the parts a document type of
one's own suggests should be changed in Parts while the type is edited,
each with a way to take it out and a way to add one:

> Yes build that.

## 2026-11-22 — the same on every device

Of working on more than one computer:

> It would be nice to be able to be able to work on the same projects on more
> than one device. I guess the server could be used for this, by sharing the
> project with oneself. But I think it should be a separate thing, since
> sharing a project is something else than setting up synchronization between
> devices.

Of choosing what is synchronized (asked, then answered by the owner):

> For synchronization would it be a good idea to have settings for what parts
> will be synchronized, even which projects?

> Synchronization is also a kind of backup, so perhaps we just say that two
> synclonized divices hold the same things and settings? The problem, as you
> say, is what to do if two devices come out of sync. If they work on the same
> project at two places without being connected to the server, for example.
> Then I guess we must ask the user to change the name of one of the projects,
> and resolve the changes themselvs? Or would we be able to do that
> automatically? It sounds risky to me.

And, of the answer (what is written apart is brought together by itself, a
version from before is kept, and the changes are shown), with the rules for
what was deleted on one and written in on the other, for the settings and
the library, and for two that both hold things when they first meet:

> Ok! Make it!

- **A thing of its own**, not sharing with oneself: it is turned on once for
  a computer, not for each project.
- **Two synchronized devices hold the same things and settings.** Nothing is
  chosen, part by part or project by project.
- **It is also a kind of backup.**
- **What is written apart is brought together by itself**; the writer is not
  asked to keep two copies and compare them.

## 2026-11-22 — an app for Android

Of the phone, which was left out when the notebook was planned (2026-11-15:
"we leave out the phone for now, as well as the app"), asked on the day the
synchronization between the writer's computers was built:

> I think i may be a good idea to make an android app that captures notes and sends them to the Glaukopis Notebook. The app should also be able to sync and show notes. It may also be a good idea if the app can show and edit maps, but that will come later. What do you think. If you think it is a good idea, make a plan for it where work can be delegated to less expensive models if it does not compromise quality at all.

- **An app for Android** that collects notes and sends them to the notebook.
- **It synchronizes, and shows the notes.**
- **Maps shown and edited may come, later.** On 2026-11-15 an app had "at
  least" to show projects; now the notes come first and the maps after.
- **Work goes to less expensive models** where that does not compromise
  quality at all.

The assistant's answer was yes: what an app asked of the server on
2026-11-15 was built on this day, so that a phone is one more of the
writer's computers. The plan is `docs/plans/an-app-for-android.md`. It says
what the assistant proposes and the owner has not confirmed. Nothing is
built.

Asked when the plan had been read:

> How hard would it be to implement the ocr functions in the phone? Mostly for photos of text, but it could also be good to be able to ocr pdfs from the phone.

Answered in the plan (*Text read on the phone*): a stage of its own after
the app is given out, not decided; photographs of pages are measured on a
computer before anything is built for it.

Of what the plan left to the owner (what a phone holds; two dependencies
for Android only; *device* for *computer* in the words of the
synchronization; which phone the owner has):

> I agree with 1.-3. and my phone is samsung galaxy s22 ultra, with android 16. But the app should work for any android phone that people still use.

- **A phone holds the notebook, the files its notes hold, and the
  references without their files.**
- **Two dependencies for Android only**: `rustls`, and WorkManager.
- **A *device*, not a *computer***, in the words of the synchronization.
- **It works on any Android phone that people still use.** The plan takes
  that to mean Android 7 and later, both kinds of ARM processor, and a web
  view of version 111 or later, which the owner has not confirmed.
- **The owner's phone** is a Samsung Galaxy S22 Ultra with Android 16.

And, of the trial that the plan puts before all building:

> Start it.

Done on the same day: record 0121 says what was found. Glaukopis runs on
Android as the window of a note; the editor holds under Google's keyboard;
nothing made with Tauri starts on Android 7, so the oldest is 8. Samsung's
keyboard is the owner's phone's to answer.

Of the work after stage 1, with the session's model set to Opus:

> Follow the plan.

Stage 2 was built on 2026-11-23 so, the parts given to the models the plan
names: record 0123.

Of what stage 2 left to the owner (asked what the sentence under
*Synchronization* is, and what an old phone is):

> 3. It should sync the notes as between computers, so notes deleted one place is deleted everywhere. But there should be a trash can system for notes. 4. I will look at that later.

- **A note deleted on one device is deleted on all**, as between computers.
  (So it is already: the notebook is one document on every device. What
  stage 2 left was the files of deleted notes, which a phone keeps on its
  disk.)
- **There is to be a trash for notes**: a note deleted goes there, on every
  device, and can be brought back; what it holds goes when the trash is
  emptied. Not built; a stage of the plan.
- The phone's new words are the owner's to look at later.

Answered when the words were shown:

> 1. Change the sentence to: "Projects, the library, the notebook and your settings will be synchronized between devices". On the phone: "Only the Notebook is synchronized." 2. If the format has changed, the synchronization stops. The older device (it could also be the desktop program that is out of date, you know), gets the message: "Update is needed for syncronization." 3. I am not sure yet if for example an image is the note or an attachment of the note. How is it now? It should at least be possible to make a picture in a note into a picture that can be used in a document.

- The sentences and the message are as the owner wrote them (built the same
  day, in English and Bokmål).
- **Where the form has changed, the synchronization stops** on the older
  device, a computer or a phone, as a whole: today a computer goes on with
  what it can, and a phone goes on with the references where only the
  notebook is of a later form. Not yet built: for the next stage.
- **What a picture in a note is**: undecided. A picture in a note is to be
  usable in a document.

## 2026-11-24 — snippets and stacks

Of the notebook, after it had been in use for a week, asked as suggestions
to be reviewed before anything was done:

> The notebook system is starting to work ok, but there are quite a few details and bigger issues to fix. Here are some suggestions that I want you to review and comment on before we act on them: First the name. Notebook and notes are problematic terms in English, and do not really say what I want this to be. What about snippet and snippets? Snutt og snutter in Norwegian? A snippet is either a piece of text or an image. It is collected through the different collection channels (the firefox plugin, the andoid app or the standalone snippet window), or it is added on the snippet page. The standalone snippet window and the android app should then either make a text snippet of selected text or an image snippet by selecting an area of the browser window. I am not sure if we still want to be able to catch a whole webpage. In that case it must take both the text and the images and store them in separate snippets in a box (maybe we will call the box scrapbook or scratchpad). All snippets should have a name. If the user does not provide a name, let the name be a time stamp. Snippets should collect as much relevant matadata as possible when it is collected. For example, when making a snippet in the firefox plugin, the url of the webpage should of course be collected, but also the title of the page, the time the snippet is made and the name of the user making it. There could be other things that I have not thought of. When making a photo snippet from the phone, make use of the exif information, and it should be recored which phone and which user has made the snippet. Now, what to do with the snippets? Now it is possible to place snippets of a box on a canvas and move them around to find some order in them. But what to do from there? I have insisted earlier that snippets are not elements, and I think that should continue to hold to some degree. But it should be seamless to add a text snippet anywhere in a map as an element. Perhaps also an image snippet, which will result in an element with the snippet's name containing just the image. But the real power of the snippet system would be if we could build more complex collections of snippets before adding these to a map as an element of its own. Such collections would have much of what elements have, but not what pertain to a map, of course, before it is added to a map. I am uncertain about how this should be constructed, and would like you to help me device it. I will describe some use cases that are quite different from each other. I would like to be able to cut out all the pages of a book, either photographing them with my phone or using the firefox plugin. Then I would like to be able to make a document of all these images, ocred, and generate a pdf of the book. Another use would be to sort through images and texts and sort them on a canvas like surface, select what is relevant for my project, ocr the images with text I need, copy the text notes I need into a structured document, like an collection that can become an element, perhaps being able to already here say that a collection is a subelement of another, so we are beginning to see a map, really? A third use is similar to the first, but the document I want to make is a presentation. This is a document type we have not defined yet, I think. Here it would be nice to be able to place images and text boxes on the page in a somewhat freer way than I experience that it is now, but I am not really after a wysiwyg interface here. Just the ability to take the snippets and throw it together on pages that mostly would be their own elements in a map. Please think carefully about how I could achieve these features in the best way, and how to transform the notebook system into a snippets system that can be part of making this simple and user friendly.

The assistant answered that the larger change is that a snippet is one
thing; that the place can be named by what it holds, as *References* and
*Files* are; that only the plugin can cut an area of a page; and proposed
the **stack** (*bunke*) for the collection, a name and snippets in order
with stacks in it, which becomes an element with its sub-elements when it
goes into a map, *collection* being the library's word already. It asked
five things: whether the stack is the idea and the word, with one place
for a snippet; whether the time is shown as the name or written as it;
what a file that is neither text nor image is; whether a text snippet may
hold the writer's own words around a quotation; and whether the box keeps
its name. The owner:

> 1. yes. 2. I don't understand "written in". The timestamp should be part of the metadata. If the user don't make a name (which would normally be the case for taking a lot of pictures at a time or a lot of screenshots at a time), then give it the time stamp as a name. Make sure it can be sorted in the right order. Perhaps we could add an setting with a standard prefix, in addition to setting the standard box (or will box be stack now? I am not sure what you have thought)? 3. How would other files be used as snippets? I cannot think of any. If they cannot be used as snippets, they should go to Files (I don't think anybody has made a note with a file yet, so it does not matter that much). 4. A text snippet should not be treated automatically as a quotation. The source, normally a webpage, should not automatically be thought of as a reference. A text snippet is a just that, a piece of text, which remembers as much as it can about where it came from. How to use that information must be up to the user from time to time. 5. Yes, I agree. Keep the box. Please make a plan for this that I can give to Opus 5.5 to implement.

What this settles:

- **The names**: *Snippets* and *snippet*; in Bokmål *Snutter* and
  *snutt*. They take the place of *Notebook* and *notes*, which were "for
  now" (2026-11-15).
- **A snippet is a piece of text or an image**, one thing. A file that is
  neither goes to Files.
- **Every snippet has a name**: the time stamp where the writer gives
  none, given as a name, so that it sorts in the right order; and a setting
  for what such names begin with, beside the box that receives. The time is
  part of what is known of the snippet too.
- **A snippet collects as much as it can of where it came from**: the
  page's address and title, the time, who made it; from a phone what the
  photograph says of itself, which phone and who.
- **A text snippet is not a quotation by itself, and its source is not a
  reference by itself.** What is done with what a snippet remembers is the
  writer's to say each time. (Record 0101 made a passage a quotation with
  its citation, and its source a reference first: no longer the rule.)
- **A snippet is still no element**, "to some degree": it is to be
  seamless to add a text snippet anywhere in a map as an element, and an
  image snippet as an element with its name that holds just the image.
- **The stack** (*bunke*), with one place for a snippet: the collection
  that has much of what elements have and nothing that pertains to a map,
  one under another, added to a map as an element.
- **The box keeps its name**; the box is not the stack.
- **Three uses to judge it by**: a book cut out page by page, read and
  made a PDF; sorting on a surface towards a structure for a project; a
  presentation, a kind of document not yet defined, with pages put together
  more freely and not as WYSIWYG.
- **Opus 5.5 builds it**, from a plan.

The plan is `docs/plans/snippets-and-stacks.md`. It says, beside what the
owner decided, what the assistant proposed and the owner has not confirmed.
The presentation is left to a plan of its own. Nothing is built.

When the plan had been read, and the assistant had said that a photograph
carries its place and its camera inside the file into every document:

> Just two concerns to be reflected in the plan: We do not need to concern ourselves with the quality of phone photos at this time. Do not care about straightening images at all now. And we should have a function to strip exif and other metadata from images, which should employed automatically when a document is anonymized.

- **How well a phone's photographs are read is no concern now, and
  images are not straightened at all.** The measuring the plan put before
  the PDF of a book is gone from it.
- **A function takes Exif and other metadata out of images**, used by
  itself when a document is anonymized. The plan takes that to be where
  *Anonymize the front page* is on in Look, and adds a command for one
  image; both are a stage of their own.

And then:

> If a library is needed, add it. We should have a setting for choosing jpg or png, with quality settings, for the images captured by Glaukopis. What do you think about images sent from the phone, added from image files?

- **A library may be added** for taking the details out of images, where
  one is needed.
- **A setting chooses JPEG or PNG, with the quality, for the images
  Glaukopis captures.**
- Asked what it thinks of images sent from the phone and added from
  files, the assistant answered that they are kept as they came, being the
  originals, and that the setting reaches what Glaukopis cuts itself and
  the copy it makes of an image to show it. In the plan as proposed, not
  confirmed.

And of the phone:

> Please make a setting in the phone app about converting photos for snippets. Make sure the prefix and box settings are also available in the phone app.

- **The app on the phone has a setting for converting photographs for
  snippets.** The plan makes it a choice between photographs as they are
  and photographs made smaller, with a longest side and a quality, for
  photographs only; proposed, not confirmed.
- **What names begin with and the box that receives are set in the app on
  the phone too**, the same on every device.

And two details more:

> Just two more details. As it is now, it is not possible to add more than one note from a box onto the serface at once. It should be possible to select one by one by holding ctrl or a range by holding shift, as normal. Make sure the operation of catching snippets on the phone is stream lined so each form of catching is intutive and reqires no more key presses than normal. Like, when adding a text snippet and pressing apply or send or whatever it will be called, we go back to the snippet list, and with photos there should be two modes, one for many photos in a row, and one for taking one photo. Or perhaps just one mode, with a button saying that one is finished, but there must be an indicator of how many photos has been taken. What do you think?

- **Several snippets are selected and put on the surface at once**, one by
  one with Ctrl and a range with Shift, as is normal.
- **Catching on the phone is streamlined**: each way plain, and no more
  presses than is normal. A text snippet that is done leads back to the
  list. Photographs can be taken many in a row, with a count of those
  taken in view.
- Asked whether two ways of photographing or one, the assistant answered
  one: the camera stays open, counts, and is left by *Done*, which costs a
  single photograph no press more than the system's camera does today. It
  needs a camera screen of the app's own, and leave to use the camera. In
  the plan as proposed, not confirmed; so is that a thing shared from
  another app is kept at once with nothing opened.

Asked whether a thing shared from another app is to be kept at once with
nothing opened, or opened as now:

> Keep it silently.

- **A thing shared on the phone is kept silently**, and the writer stays
  in the app they were in.

Of the presentation, which the plan for Snippets left to a plan of its own:

> Is it a good idea for you to plan the presentation now, while you have it in memory? I will ask for it to be built after all the rest (and asking a fable session if changes are required based on choices made in building the rest)?

The assistant answered yes, and asked four things. The owner's answers:
of how what is on a page is placed,

> A choice per page, as you recommend, but this should not be a document type that has a special status apart from the other document types. We should implement a way that presentations can be made within the document type and look system we have, do you not agree? Tell me how you envision this could be done.

of what a presentation is made as,

> If presentations are not a special document type, it should be possible to export it to any output (but with different results, as with all docuemnt types). I guess pdf will be the export that will work best in most cases.

of how it is shown, "In any PDF reader"; and of words for the speaker
that the audience does not see, "Not now".

- **A presentation is no special kind of document**: it is made within
  the document types and looks there are.
- **A choice for each page** of how what is on it stands.
- **It is made into every kind of document**, with different results, as
  every type is; the PDF is expected to serve best.
- **Shown in any PDF reader**; nothing is built for showing it.
- **No words for the speaker**, for now.
- **It is built after all of Snippets**, and the plan read again then, by
  a session that can judge what the building of Snippets changed.

The plan is `docs/plans/a-presentation-with-the-looks-there-are.md`. The
assistant found that nearly all of it is there already: a look sets the
page and its columns, a level of heading begins a new page, an element's
own changes to the page hold for its pages, and a column break is a block
of every text. The plan adds what is missing for every document, and a
type and a look that are ready. Its proposals are not confirmed. Nothing
is built.

## 2026-11-25 — the plan for presentations read again

When Snippets had been built, as the owner had said it would be asked:

> Please assess this plan now that the snippets have been made, make the necesssary adjustments to the plan, if any.

The assistant read the plan against what was built (records 0125 to 0131)
and the code it stands on. The design holds, and nothing in Look, the
types or the formats had changed meanwhile. What it found and wrote into
the plan:

- **The plan was wrong about headings.** It said an element can say of
  itself that its heading is not printed. Every name is printed (the
  owner's word of 2026-10-24), only an element without a name prints none,
  and such an element begins no new page today. A stack made by hand
  arrives in a map named *Stack*, and a snippet dropped by itself named by
  a time.
- **Three proposals more, not confirmed**: an element begins its page
  whether it has a name or not, in every document; a stack without a name
  arrives in a map as an element without a name; a stack can be made of
  one snippet, so that a page of one picture can lie among the pages of a
  stack of stacks.
- **A stack arrives as one run of text**, which is what the putting of
  column breaks reads; two texts side by side get their break by hand.

Nothing is built.

The owner's answer:

> I agree to 1, 2 and 3. When making a presentation from snippets, the user must find a title or delete the date if no title is wanted. That should not be a problem. We do not care so much about earlier versions. We will make ways to manipulate photos when making books etc. later. All is just testing now, anyway.

- **The three proposals are decided**: an element begins its page whether
  it has a name or not; a stack without a name arrives in a map as an
  element without a name; a stack can be made of one snippet.
- **A name made of the time is the writer's to mend**: a title is written,
  or the time deleted where no heading is wanted. Nothing is built for it.
- **Earlier versions are no great concern**: nothing is guarded for their
  sake in this plan.
- **Ways to change photographs come later**, with those for making books.
- **All is testing for now.**

And of the four proposals that were left in the plan, with a question why
the assistant had made anything of the names of snippets (it answered that
there is nothing complex in them: only that a name is printed as a
heading, which the owner had already answered):

> Columns: yes, but it should be possible to adjust the width of each column. Every element a page: Yes, as the default in the presentation document type, and it should be a setting in Look, which any document type should be able to take, as everything else. Could there be a general setting for overflow too? Either running on to the next page or no be shown, perhaps with a warning? Please assess these decisions, and how the new features will fit in with the whole application.

- **Columns are the choice for a page, and the width of each can be set.**
- **Every element a page is a setting in Look**, on in the presentation's
  type, and any type can have it, "as everything else".
- **What a page cannot hold**: a setting, asked as a question: it runs on
  to the next page or is not shown, with a warning. The assistant answered
  yes, as a setting under *Each element on a new page*, since only where an
  element is a page is there anything to choose; it runs on where nothing
  is said, and is told either way where the pages are set.

How the three are made is in the plan as proposed, not confirmed, with
how it sits in the application. Nothing is built.

And of how those three would be made:

> Perhaps we must have both columns and boxes, columns must be of eaqual width, and text run into the next, while boxes can have different widths (and heights, perhaps?), and text does not run into the next. What do you think? And why are we saying that columns are a special thing outside Look? And what do you mean by Whole page as a figure. Is that about making a pdf from books? I think it would be better that this too was something that integrates into the system we have already made, just with a helper form that makes it easy to set the right settings for it to look right. What do you think?

Not decided; asked as questions. The assistant answered that the texts
already have what stands side by side without running on (*Two texts side
by side*, and the row of figures), that this is what the owner's boxes
are, made general with widths, while columns stay as they are and wholly
in Look; and that a helper form which sets only ordinary settings can take
the place of both the choice of columns on an element and the picture
that fills its page. In the plan under *Under discussion*, with what is
withdrawn until the owner has answered.

## 2026-11-28 — pictures as they are, and the pages of a scan

> In Glaukopis images are now always seens as figures, and it seems to be impossible to remove the figure lable from them. This is a remnant from when Glaukopis was planned as a mainly academic writing program. That is far from the case now. As a start, we should make the figure lables on images something that can be turned on in Look, instead of something that is there whatever one does. Something else: Now it is possible to convert a stack of images into a pdf. I noticed that the text snippets of the stack did not become part of the pdf. That is unexpected behaviour, and should be fixed. Also, it should be possible to export the images of a pdf into a stack. It should then be possible to edit the images. One practical function would be to have batch processing functions. Let us say we have a pdf with scans of a book, but each page is a double page. If we could somehow semi-automate the process of dividing the pages into single pages, coming in the right order in a new stack, then it could save a lot of work. Another very useful function would be to reduce the file size of pdf files by converting the image format and resolution of the embedded image files. Some scans use very large image formats without contributing much to the quality. Please make a plan for all of these functions, which does one at a time (since the limit is not far off), in this order: 1) figures added, not obligatory 2) reduce size of pdf 3) make an image stack of a pdf 4) splitting images 5) batch splitting. And whatever I forgot in the end.

- **Glaukopis is not mainly for academic writing**: a picture is not a
  numbered figure unless the writer wants one, set in Look.
- **The order is the owner's**, one stage at a time: numbered pictures by
  choice, a PDF made smaller, a stack of a PDF's pages (and its images
  edited), an image split, the images of a stack split together; then the
  text snippets in the PDF of a stack, and what else was forgotten.

The plan is `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`,
with what was chosen in writing it marked as proposed and five questions.
Nothing is built.

The owner's answers, the same day:

> Add your suggestied things in the plan for later. Answers 1. only specifically academic document types. 2. sit beside. 3. you mean page numbers or the term for them? "split halves", or what seems natural. 4. Yes, the old stack should stay. 5. If there is a record of the placement of the words, yes. Start the work, but stop between each stage.

And, while the first stage was built:

> Let us run the tests at the end of it all. Or would that be a problem?

- **The suggestions are later stages** of the plan, 7 to 14.
- **The answers** are in the plan under *Answered*, each at its stage.
- **The work stops between each stage.**
- **The off-screen scripts are run at the end of it all**; the tests beside
  the code are run with each stage, since each stage is committed (the
  assistant's answer, that they are quick and catch at once what the
  scripts would find late).

And, after the first building of stage 1, of a rule that had not stuck:

> Could you enter as a standing rule that we do not yet need to consider that Glaukopis has been used to type anything before. I have tried to get this into the rules before, but it will not stick, it seems. We are only testing for now. Just tell me if using old data with a new version will corrupt it.

> Do the change, and include thesis as an academic text, which it is. Then do stage 2.

- **Nothing written before has to be kept yet**: a standing rule, in
  `CLAUDE.md`. Only what would corrupt old data is told.
- **A picture's number is a choice of three**, as first proposed.
- **A thesis is an academic text**, and numbers its pictures.

## 2026-11-29 — a general writing program, and what hangs on from the first idea

Asked as an assessment, to be thought over and answered, with nothing to be
built:

> Glaukopis is now functioning quite well, but some decisions made early in development is making it unnecessary cluncy to use. The first idea was that it should be used mainly for creating academic texts, but this is no longer the case. It is a program for making any kind of text. It should still be a great program for making academic texts, but it should not be built around that function. It is a general purpase writing program. For example the idea that images and tables etc. should always be numbered was one thing that was lingering from old abandoned ideas. It is partly fixed now. I would like you to make an assessment of how we can get rid of the feeling that old abandoned ideas are hanging on to how Glaukopis words, making it more complex and more clunky than necessary. I have a couple of reflexions and wishes. I want to keep the clear separation between content and presentation, so we write text with markup that is styled according to document type etc. But the way things work now is too inflexible and at the same time it is complicated and obscure. As it is now, it would take weeks of learning for a user to even start to understand how they can get a document to look the way they want, and even then there are a lot of limitations. For example, I have been planning to make a new document type for presentations. Then you suggested to make a whole new infrastructure for that, seening that the present document type and look system cannot accomodate presentations in a good way now. I think that is the wrong approach. If the document type and look system cannot accomodate presentations, we need to refine the system, not make a new one beside the old. An idea would be to add the ability to place elements around on a page. We have been dicussing different forms of boxes. We could have a set of predefined arrangements of elements, like a portrait page with a headline and three boxes under, or two boxes, or one box, or six boxes in two rows. I mean not so different from the different layouts you can choose from in Powerpoint or Libreoffice Presenter. It should be easy to make one's own arrangements. There could be a choice of whether the content that flows over is just not shown, or if the content is made smaller to fit. I have also introduced a new type of thing which we first called the notebook and not it is snippets. In that system we can make stacks, which now are basicly the same as elements. We have also just discussed how we can make stacks actually be elements, which is not so difficult. The snippet, surface and stack system would then just be a very practical way of collecting and sorting things that we eventually want to go into a map. You said the stacks had to become projects for this to work. Are you sure. Is it impossible to have elements that have not yet been put into a project? So, I want you to reflect on all of this, and think how we can make things more seamless and streamlined. Make it much simpler to make things look how one wants, and at the same time make it more flexible. I know these two last wishes go against each other, but my gut feeling is that we have a lot to go on, both in flexibility and useability. So contemplate all of this and tell me what you think.

What the owner says in it:

- **Glaukopis is a general purpose writing program.** It is still to be a
  great program for academic texts, and it is not built around them.
- **Content and presentation stay apart**: text with markup, styled by what
  the document is.
- **How a document is made to look is too inflexible, and at the same time
  complicated and obscure.** It is to be much simpler, and more flexible.
- **Where the document types and Look cannot hold a new kind of document,
  they are refined.** No second system is made beside them. The presentation
  is the case.
- **An idea, for the pages**: what a page holds is placed by an arrangement,
  chosen from a set that comes with the program (a headline with three boxes
  under it, or two, or one, or six in two rows), and one's own are easy to
  make; of what a box cannot hold, a choice between not shown and made
  smaller to fit.
- **Stacks are to be elements**, and Snippets a way of collecting and sorting
  what is to go into a map. Asked: whether elements cannot be outside a
  project.

The assistant read the brief, the plan for presentations, the guide on
document types and Look, and the code of the looks, the types, the elements
and the stacks. Its answer, of which nothing is decided:

- **What hangs on.** A new document is set as a journal manuscript (Times
  New Roman 12 point, double-spaced, Chicago's notes and bibliography), and
  36 of the 43 looks are journals, publishers and style guides. A look is
  modelled on a publisher's style sheet: about a hundred settings, all there
  for every document, in ten parts of Look. Every document type has
  requirements and a checklist. Tables are numbered unless each is told
  otherwise. The window is built round the reference library, with Snippets
  and Files inside it. What stands side by side was made three times
  (columns, two texts side by side, a row of figures). A heading cannot have
  a font or a colour of its own, while how a piece of text looks is
  described in at least six different forms.
- **One chain.** A document type is the only named thing, and a look is no
  longer chosen by itself: a type says what it changes of the type it is
  based on, a document of its type, an element of its document.
- **One form for how anything looks**: text, each level of heading, a
  quotation, a caption, a note, the title, the page number, each with the
  same few settings.
- **Look shows what the document has, and the thing pointed at.**
- **A page has an arrangement**, as the owner proposes: boxes, each saying
  what it holds and what happens when that is too much (runs on, is not
  shown, is made smaller to fit); the ordinary page is the arrangement of
  one box that runs on. Columns, texts side by side, the row of figures, the
  header and the footer, the title page and a picture that fills its page
  are then arrangements, and a presentation is a document type whose
  elements are pages. What an element holds goes into the boxes in order:
  the pieces of its text, divided by the break there is, then the elements
  under it. One's own arrangement is made by splitting a box and dragging
  the divide; placing freely is later.
- **Stacks need not become projects, and elements can be outside one.** The
  tree of elements is freed of the project as the editor was when Snippets
  came, and the document of Snippets holds elements as a project's does. The
  assistant would have a snippet be an element too, with one thing in it and
  what is known of where it came from, so that going into a map is a move
  and loses nothing.
- **The order it proposes**: Look showing what the document has, a plain
  page for a new document and tables numbered by choice; then one chain and
  one form; then arrangements, with the presentation as their first type and
  its plan written anew; then Snippets on elements.
- **Told, as the standing rule asks**: what documents have changed in Look
  and the document types of the writer's own are kept in the present shape,
  and would be lost without a conversion.

It asked three things: whether a snippet is to be an element too, or only
the stack; whether arrangements are made by splitting boxes first, with
placing freely later; and whether the look goes as a thing chosen by itself.
The owner:

> 1. Snippets can be elements, yes. 2. It should be easy to make one's own arrangements. 3. Could you explain a bit more clearly how this works now, and how you suggest it should be? And another question: When stacks and snippets are elements, could not stacks just be another mode of viewing and working with maps and elements? The snippets and surface page will be a place where it is easy to take separated parts of many kinds and put them together into elements and documents. Agree?

- **A snippet is an element**, as a stack is.
- **One's own arrangements are to be easy to make**: that is what any way of
  making them is judged by.
- **Asked, and not decided**: whether a stack is a way of seeing and working
  with a map and its elements, the page of Snippets with its surface being
  where separate things of many kinds are put together into elements and
  documents.

The assistant's answer, of which nothing more is decided:

- **Arrangements by splitting**, since ease is the measure: one box over the
  page, split across or down, the divide dragged, and of each box what it
  holds.
- **How type and look work now**: a document type names a look and sets a
  few things over it, and a look is a whole file of settings that names a
  reference style; an element keeps its type, a look chosen by itself, a
  reference style chosen by itself and its changes, each inherited by
  itself; a type of the writer's own is two files, its look a whole copy
  that no longer follows what it was made from.
- **How it would be**: one kind of file, the document type, each saying only
  what it has otherwise than the one it is based on, as documents and
  elements already do; the reference style a setting among the others; one
  choice for the writer, *Look taken from* gone, one default for new
  documents. Given up: another type's pages held as a standing choice, for
  which a command would take them into the document as its changes.
- **It agrees about stacks**, and further: with everything an element, a box
  is the element looked into, a stack an element with elements under it, a
  snippet one with none; the surface is a third view of any map, beside the
  diagram and the text, and the page of Snippets that view on the elements
  in no project yet, where things arrive and remember where they came from.
  Snippets then belongs with the projects in the list more than in the
  library, and the word *box* may be free for the boxes of a page. A plan
  would first settle whether an element's place on the surface and on the
  diagram are one place or two.

And then, of what an element remembers and of what the surface is for:

> Should not any element remember where it came from? To settle the element's place on the surface, we need to think about the work flow. The main point of the surface is to get an overview of a bunch of things collected over time, some things related, other things not related, move them around to get a feeling of them, and then order them into the correct places. There may be use cases for doing this with trees and elements that are already made too, I guess, for example a tree made through a brainstorming session. Sometimes one would like to spread out snippets from both the snippets not connected to a project and snippets connected to projects on the same surface to get a feel of them, and from that create a new stack/element of things that belongs together, but some perhaps coming from the snippets sent from the phone and others from earlier projects. This is just envisioning possible use cases, not something we should take for granted that anyone will do, but it is the kind of use cases that made me want to have the snippets in Glaukopis. Based on these reflections, how do you propose to build it?

- **Any element is to remember where it came from**: asked as a question,
  and the assistant's answer is yes.
- **What the surface is for**: an overview of things collected over time,
  some related and some not; moving them around to get a feeling of them;
  and then ordering them into their places.
- **Uses it is to allow**, "not something we should take for granted that
  anyone will do", and the kind that made the owner want snippets in
  Glaukopis: a tree already made, as one from a brainstorm, laid out so;
  and loose snippets and things of projects on one surface, from which a
  new stack or element is made of what belongs together, some of it sent
  from the phone and some from earlier projects.

The assistant's proposal, of which nothing is decided:

- **What an element remembers**: one written where it stands, when and by
  whom; one collected, the page, the file or the photograph; one copied out
  of a project, the project and the element, with what the original
  remembered; one joined, the sources of all it was made of. It goes with
  the element into a shared project and a project file, so the device, the
  camera and the place of a photograph would be left behind there.
- **The place on the surface is the surface's**, apart from the element's
  place on the diagram, so that arranging the one never disturbs the other.
- **A surface belongs to an element** and shows what is under it as cards,
  as a box of Snippets does today. What is loose is moved onto it; what has
  a place in a project is copied, the copy remembering the project, or
  moved with a key held. No element is shown in two places, so nothing done
  on a surface changes an earlier project.
- **A stack made on a surface is an element under the surface's element**:
  the same thing is then a map in the diagram, a text in the text view, and
  a project when it is dragged to the list.
- **A shorter way than freeing the tree from the project**, which the
  assistant had proposed earlier that day: the document of Snippets, which
  is kept on disk as a project's is and whose texts are the same texts,
  takes the shape of a project's document and is opened by the same code,
  out of the list of projects.
- **The stages**: what an element remembers, in projects; the surface as a
  third view of any element of a project; Snippets on elements, with what
  arrives made elements, and tags and "looked at" given to elements; the
  phone's page on elements, released with it; moving and copying between
  the trees, and the document pane listing the loose tree; Snippets' tools
  (Join, Divide, reading the text in pictures, splitting pages) on any
  element.
- **Told, as the standing rule asks**: the snippets there are now are not
  read in the new shape without a conversion, which is small and which the
  assistant would include; and a phone not yet updated says that an update
  is needed and stops synchronizing.

Asked whether the rule is right (loose things move, things of a project are
copied), whether device, camera and place are left behind in shared and
exported projects, and whether this goes before the work on Look:

> 1. This sounds good. But I am wondering how you have envisioned seeing a tree or element as a stack, and whether the elements of a part of a project can be put on a surface and be reorganized in place? Will that then be working only on copies of the elements of the project, so it is not possible to move things around in that way for an existing project?

- **The rule sounds good**: what is loose is moved onto a surface, what has
  a place in another project is copied.
- **A part of a project is to be reorganized in place on a surface**, not
  on copies: asked, and the assistant's answer is that it is so.

The assistant's answer, as proposed: the surface is a third view of the
element in view, of the elements themselves. Each element directly under it
with nothing under it is a card, and one with elements under it a column,
its head and then what is under it in the order of the tree, as a stack is
drawn today; at first they stand in a row in the order of the tree. A card
moved within a column changes the order, moved to another column it goes
under that element, moved out onto the open surface it stands directly
under the element in view: each a change of the project itself, as a drag
in the outline is, in the same undo. Elements of several parts of one
project are seen together from the element that holds those parts. Copies
are made only of what comes from another project. The two other questions
are not answered yet.

Of what an element remembers, where a project goes to others:

> Great! Could it be an idea that when sharing or exporting a project, the program asks whether source inforamtion should follow or not?

- **The surface as a view of the elements themselves is approved** ("Great!").
- **Proposed by the owner**: when a project is shared or exported, the
  program asks whether the source information follows.

The assistant's answer: yes, and better than a fixed rule of what is left
behind. Three things it added, not decided:

- **For an export the question is asked once; for a shared project the
  answer is a standing choice of that project**, asked when the sharing
  begins, shown and changed where the sharing is set, and held for whatever
  enters the project afterwards. What the others have received is not taken
  back by changing it.
- **Where it does not follow, it is not in what is sent**: what the elements
  remember is then kept with the project on the writer's own devices, as
  what is written and not yet sent is, and not in the document; held by a
  test of the bytes sent.
- **The pictures are part of the question.** Today the pictures of a shared
  or exported project go as they are, with what a photograph says of itself
  (where, when, with what); they are taken out only of an anonymized
  document and by *Without its details*. Where the source information does
  not follow, the pictures go without it too.
- One question, all or nothing, with *does not follow* as the answer that
  stands unless the other is chosen.

Asked whether this goes before the work on Look or after:

> We will do it all, so make the most sensible order of it. Make the plan.

- **All of it is to be done**: the look of a document made simple (one
  chain, one form, Look showing what the document has), arrangements with
  the presentation, snippets and stacks as elements with the surface as a
  view, what an element remembers, and the question at sharing and export.
- **The order is the assistant's to make**, the most sensible one.
- **A plan is to be written.**

And, before the plan was begun:

> Sorry, one more thing before making the full plan. We have to rethink the android app. It does not really make sense for it to sync snippets as it does now. Either it just sends what is collected, with an option to hold or not hold what it has collected, or we must go much further in what the app does. How diffcult would it be to make it a Glaukopis viewer, with access to the projects, with the ability to navigate in the different views, and even make the document preview? And even further than that, how hard would it be to make an actual full Glaukopis version for Android?

- **The app for Android is to be thought through again**: as it is, holding
  and showing the snippets, it makes little sense. Either it only sends what
  is collected, holding it or not as the writer chooses, or it does much
  more.
- **Asked, not decided**: how hard a viewer of the projects would be, with
  the views navigated and the document's pages made; and how hard a full
  Glaukopis for Android.

The assistant's answer, of which nothing is decided:

- **The rebuilding of Snippets on elements changes it**: the phone's page
  must be made anew on elements whatever is chosen, and a page that shows a
  tree of elements as rows and an element's text in the editor is such a
  page for any project.
- **Sends only**: small. What is collected is sent as changes of its own,
  which are taken in without the phone holding the document.
- **Projects listed, navigated, their texts read and written**: moderate,
  mostly in the synchronization: a project is fetched when it is opened,
  with its pictures, as the plan of the app foresaw.
- **The diagram and the surface by finger**: the view that pans and zooms
  knows the wheel and dragging and has no zoom by two fingers; menus are by
  the right button; moderate to read and navigate, larger to change things.
- **The pages are the one hard point**: Typst is compiled in, but the
  document is written for it by Pandoc, a program of its own, which is large
  and not known to run on Android. A trial first. Should it not run, a
  writer for Typst and a handling of citations of the core's own would be
  needed, which the assistant would not make for the phone alone.
- **A full Glaukopis on a phone is advised against**: a second interface
  for everything, and every later change made twice. On a tablet with a
  keyboard the interface nearly fits, and what lacks is the programs,
  printing and memory; to be weighed after the viewer.
- **Proposed for the plan**: one app that grows, with a setting of what the
  device takes (nothing, Snippets, or Snippets and the projects opened on
  it); the phone's page as a tree in rows from the start; then the diagram
  and the surface read by finger; the pages decided after the trial.

The owner, of that answer:

> I guess much of Glaukopis will be more useful on a tablet than a phone, but it should not be so different to make it work, or am I wrong? What if a phone/tablet can only export pdf? Then we do not need Pandoc, right? I have aldready made an android app that imports tesseract when it needs it, so that should not be a problem.

- **Much of Glaukopis is expected to be of more use on a tablet than on a
  phone**, and making it work on the one is not expected to differ much
  from the other: asked.
- **Proposed by the owner**: a phone or a tablet makes PDF and nothing
  else, so that Pandoc is not needed there.
- **Tesseract on Android is no obstacle**: the owner has made an app for
  Android that brings Tesseract in when it needs it.

The assistant's answer, of which nothing is decided:

- **The owner is mostly right about tablet and phone**, and the assistant
  had put it too hard, having taken for granted pages made for the phone
  alone, as today. The work is of two kinds: the finger in place of the
  mouse and the keys, which is the larger part and the same for both; and
  the narrow screen, where the panes are shown one at a time and not beside
  each other, which is the phone's alone and the smaller part, since many
  panes are columns already. What needs width (two sides, the workbench of
  a reading) is offered where there is width. So one interface that fits
  itself to the screen, and not a page of the phone's own; the cost is a
  rule for every later change, not every change made twice.
- **PDF alone does not do without Pandoc as the code stands**: the pages
  and the PDF are set by Typst, but Pandoc writes the document for it and
  does the citations and the bibliography. Without Pandoc the core does
  both. Writing Typst from the core's own document is plain work, checked
  on a computer by setting the same documents both ways; and it is no
  longer for Android alone, since arrangements need the core to say what
  stands where on a page, and the preview on a computer then starts no
  program. The citations are the open point: Typst has an engine of its own
  that reads the same styles, and it is not Pandoc's; how they differ on
  the styles that come with Glaukopis is to be measured. A document that
  cites nothing is not touched by it. Without Pandoc a tablet makes no
  Word, Writer, LaTeX, web page or e-book, and brings in no document
  written elsewhere.
- **Tesseract**: the unknown is gone. The assistant has not read the
  owner's other app, which is another project, and asks which it is.

And then:

> Make the plan. I think we should have two android apps. One called Glaukopis, which is the almost full app, and one called Glaukopis snippets, which only collects and sends, as we discussed. Let both be part of the plan, but the full Glaukopis Android app should be the very last part of the plan. Make the plan so it can be built by an Opus session.

> By the way the app using tesseract is called oikonomos. You can look inside, but don't touch anything there.

- **Two apps for Android**: *Glaukopis*, the almost full app, and
  *Glaukopis snippets*, which only collects and sends.
- **Both are in the plan, and the full app is the very last part of it.**
- **The plan is written so that an Opus session can build it.**
- **oikonomos may be read, and nothing in it is touched.** What was found
  there: Tesseract is the library Tesseract4Android, used in the app's own
  process, and what is fetched when it is needed is the language models,
  each checked against a pinned checksum.

The plan is `docs/plans/a-general-writing-program.md`: nineteen stages in
five parts. Look that shows what a document has, a plain page and tables
numbered by choice, and the citations of the two engines measured; then
elements everywhere (what an element remembers, the surface as a view,
Snippets on elements, *Glaukopis snippets*, between the trees, Snippets'
tools on any element, the source information at sharing and export); then
one chain of document types, one form and Look by the thing pointed at;
then the core's own writer for Typst, arrangements, what was made several
times, and the presentation; then the interface by finger and on a narrow
screen, and last *Glaukopis* for Android. It says what the owner decided,
what the assistant proposed and the owner has not confirmed, and what each
stage would lose of what is there. Three things in it differ from what the
assistant had said earlier in the day: two texts side by side and a row of
figures stay blocks of the text, since that they stand together is content;
*Glaukopis snippets* holds no document of Snippets and sends through an
inbox of the home, a map of the home document; and the phone gets no page
of its own on elements, since the collector takes its place and the full
app is the application itself. The plan of the presentation is marked as
taken into it. Nothing is built.

### The citations measured: correct, not the same

Asked whether it matters that Typst's citations look as Pandoc's do, if
Typst is to make them from now on, or whether it is enough that they are
correct and look good as Typst makes them:

> If Typst will do the citations from now on, should it matter whether they
> look the same as the ones from Pandoc? Is it not sufficient that they look
> correct and nice as they Typst make them?

The assistant answered that sameness is not the aim; that Pandoc's engine
serves as a yardstick, since where the two differ one of them follows the
style wrongly; that Word, Writer and the other kinds of document still go
through Pandoc, so a difference would show between the PDF and Word; and
that whether Typst's engine reads every style that comes with Glaukopis,
and the writer's own, must be measured whatever is decided. The owner:

> What matters is that the reference style is followed correctly. That
> should make them look very similar at least. If there are substantial
> differences, the problem is not the difference, but the fact that the
> style is incorrectly implemented.

- **The measure is the style**: a citation is judged by whether it follows
  its reference style. A difference between the engines is where to look;
  a substantial one is a fault of the engine that follows the style wrongly.

### Pandoc keeps the citations

After the measuring (record 0141) the owner asked whether there was another
reason, connected to arrangements, for not using Pandoc for the citations,
and said: "In not, we use pandoc for now at least." There is none:
arrangements need the core to write the document for Typst itself, not
Typst's engine of citations; the core's writer takes the citations and the
bibliography, as Pandoc's citeproc writes them, in the order of the
document.

- **Pandoc's citeproc does the citations, for now at least.**

### The conversion of Snippets tried on the owner's own

Asked whether the conversion of Snippets onto elements (stage 5) may be
tried on a copy of the owner's Snippets, as was allowed once on 2026-11-24:

> You may test on my snippets.

- **A read-only copy** of the folder of Snippets is converted in a folder of
  the assistant's own; the owner's folder is never written, opened in the
  application or synchronized.

## 2026-11-30 — one chain of document types, asked

Stage 10 of the plan (one chain of document types) asks first. The owner was
asked three things, each with how it is today, and chose by the options put:

- **No look and no reference style chosen by themselves**: the document type
  is the only thing chosen; the reference style is a setting of Look among
  the others; *Look taken from* goes, and *Look as in…* takes what another
  type comes to into the document as its own changes, in one step of undo.
  (Yes, as proposed: proposal 15.)
- **The plain document is the writer's to change**: *Edit* on it in the
  chooser, what is changed holds for every type that does not say
  otherwise, *Reset* brings it back, and it follows the writer to their
  other computers with their own types; *Settings › New documents* keeps
  *Default document type* alone, and *Default look* and *Default citation
  style* go. (Yes, as proposed: proposal 16.)
- **Nothing is converted**: the writer's own document types and looks, and
  the looks and reference styles documents chose by themselves, are not
  carried into the new shape. Own types made before are gone from the list,
  and a document that chose a look or a style by itself takes its type's.
  ("Start fresh", against the assistant's recommendation to convert.)

## 2026-11-30 — arrangements, asked

Stage 14 of the plan (arrangements: a page divided into boxes) asks first.
The owner was asked the word for a box of a page and for the whole, and
whether an element's name is printed only where a box holds the heading,
and answered:

- **A box of a page is a *frame*, in Bokmål *ramme*** (as proposed; Snippets
  keeps its boxes).
- **The whole is an *arrangement*, in Bokmål *sideinndeling*.** The owner
  first asked: "Could Arrangement / Sideppsett be good choices?"; told that
  *sideoppsett* is also where Word and Writer set the margins and the paper,
  chose *sideinndeling*.
- **Whether a name is printed is a setting of every element, not of
  arrangements**: "The setting whether the name of the element is printed
  as a heading or not should apply to all elements, not only elements on
  pages with arrangments." Asked where, the owner chose **both**: a row for
  each level of heading in Look (a document or a type says that names at a
  level are not printed, and one element with what is under it can differ,
  as Look's changes do), and a switch on the element itself, which wins for
  that element. This takes back in part "every name of an element is
  printed as a heading" (2026-10-24, record 0065): it is so wherever
  nothing says otherwise.
- **Where an arrangement has no frame that holds the heading, the name is
  not printed on that page**, and Look says so (against the assistant's
  recommendation to print it above the frames).
- **What is a page, where each element begins one** (asked once the code
  was read: since stage 5 the snippets of a stack are elements, and every
  element its own page would never set them side by side): **an element
  with nothing under it stands on the page of the element it is under**, in
  that page's frames; an element with elements under it is a page of its
  own; the elements directly under the document are pages, all of them. A
  stack dropped in from Snippets is one page. (As recommended: "Holders are
  pages". It refines decision 6 of 2026-11-25 and decision 18 of the plan.)

## 2026-11-30 — what was made several times, and the presentation, asked

Stage 15 of the plan (what was made several times) asks first, and the owner
was asked the questions of stage 16 with it, before leaving for a while with
the word that both be built once stage 14 was done. Chosen by the options
put:

- **All four of stage 15**: columns become arrangements whose text runs from
  frame to frame; the header and the footer are shown and set as frames
  that stand on every page; the title page is an arrangement of an element
  of the kind *Title page*, and *Front page* leaves Look (Anonymize stays);
  two texts side by side and a row of figures stay blocks of the text, set
  by the same machinery.
- **Where a document has no element of the kind *Title page***, the title
  stands at the top of the first page, as today, "but it can be turned
  off". (The owner thought this was built in stage 14; what stage 14 built
  is whether an element's name is printed, which the core did not apply to
  the title: the switch is built in stage 15, in the same two places.)
- **A presentation's page is 16:9** (4:3 to be chosen in Look).
- **A presentation begins with its title on a page of its own** (the title,
  the subtitle, the author, the date), before the first element.

## 2026-11-30 — a collection of PDFs handled

Asked first how *Make smaller* writes its images, and why a book of 600
pages and 80 MB was not made smaller by it whatever was chosen (it is packed
as JBIG2, which *Make smaller* does not read). Then, in Norwegian, what it
was all for:

> Jeg har en stor samling med pdfer, og vil finne en hendig måte å håndtere dem på, det er derfor jeg spør om alt dette. Jeg vil gjerne ha det sånn at Glaukopis kan gå gjennom alle filene og gjøre sånt som å fjerne overflødig informasjon i fila, så bare det essensielle står igjen, prøve å avgjøre hva tittelen og forfatteren er, og finne referansen basert på det, endre filnavnet basert på referansen, når fila har en, og se om fila kan bli gjort mye mindre med de måtene vi har tilgjengelig.

And to the answer:

> Just to be clear, just because I use my spesific needs as an example, all of Glaukopis' development will be for general use. It does not matter how many files I have. I am not sure how Glaukopis will know that a stamp is part of the book or made by a website? It should be possible to choose what to remove. All comments and markings should also be removable, since I might want to send the pdf to someone without them. Now it is not possible to find the reference for a single pdf, it seems. That should be possible.

- **A collection of PDFs is to be kept in order from within Glaukopis**: what
  is superfluous in a file removed, its title and author found and its
  reference by them, the file named by its reference, and the file made
  smaller where it can be made much smaller.
- **The writer chooses what is removed.** Glaukopis does not decide whether a
  stamp belongs to the book.
- **Comments and markings can be removed**, for a file to be sent without
  them.
- **The reference of a single PDF can be found.**
- **English is the working language of the project**, also where a message
  happens to be written in Norwegian.

The plan is
`docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md`, in the
order the owner agreed to: the reference of one file and the services
searched by title, a copy of a PDF without what is chosen, *Make smaller*
reading more and writing fax, the same over many files. What was measured on
a book of the owner's is in the plan. Its questions were answered the same
day:

- **Many files are searched by title only where the writer ticks it**: the
  box is not ticked from the start.
- **The words** *Make a copy without…* and *name (copy).pdf*: "For now."
- **Only what cannot be seen is ticked for removal from the start.**
- **Nothing is deleted for many files at once**: "Let us not batch delete.
  So for now, the users must manually delete the big files. Later we might
  make an interface to do it more efficiently, but not yet."
- **Black and white is written as fax**: "Just fax for now."

Nothing is built: the plan is for another session to take up.

## 2026-12-01 — Snippets' folders in the list, the surface, and the pane of a file

> I am wondering if the snippets pane with the boxes should not now become just folders under snippets in the project pane. This solves our two types of boxes problem. The folders can work just the same as the boxes do now anyway, right. And we get more space on the surface. Now that all snippets are elements (projects even?), should it not be possible to write a title into the standalone snippet window? Perhaps even a full text view window should be provided? There should also be a standalone image snippet program, that works like the image snippets in the firefox plugin. It should be possible with sorting option of at least snippets, but perhaps also projects, references and files too. Sort alphabetically, by newest or oldest? Tell me again how the surface is supposed to work now. However it is supposed to work, something is not working as it should. Snippets are flickering when I move one around, and sometimes several snippets disappear. There seems to be different ways of connecting them with lines or in rows, but it is not possible to understand how it works. We used to have stacks, but now things seem just chaotic. There are also some things that need to be clearer in the library. There seems to be a system for placing images in their own folder, but not pdfs. The pdfs I have imported keep the folder structure they had on the disk I copied them from, which is helpful. But for images, I now have a folder called Bilder and one called Images. Perhaps we should mandate a distinction between file types, so all images are shown in the Images folder, called whatever Images is in the ui's language? And the same for pdfs, and perhaps a other for everything else, or should other file types get the same treatment? Please advice me on this. When images are opened from the file details view, it opens in the file list. I think it should open above the file details instead. The file details pane is very messy. In the image details "What it shows, in words" should just be "Description". The tool panel is especially messy. "Read" shows the image. It should be "Show" or "View". Here also, it should be shown on the details side, not the file list side. Read the text should be the same as pdf's import text as a map, and work the same way. Is it possible to let the user choose which program into which an image (or other file) is opened? Now it opens in the system default, I guess. That does not always work great. Could we find a nicer way to lay out the tools? Remove and Move should be among the tools. We do not need to inform about which folder it is in, since the folder is shown just to the left of it. The order on the details down the pane should be: File name, thumbnail,  Description (same style of the heading as the other headings), The tools lined up or put into a menu or at least presented more orderly than now, Used in, References, File Details (instead of About the file) also presented less clumsily. Kind should be File type. Pixels should be Resolution. Size should be File size. The file name is on the top, so we do not need to repeat it at the bottom. Rename should be in the tools, and by double clicking on the file name at the top. Make the same changes for pdfs. Say what you think of these suggestions and make a plan.

To the plan put first, which had the surface mended as its first stage, and
to the advice against a window of the text view (asked whether that would
not spare keeping two kinds of window right, and told that there is one
editor already and that the row of tools over it is written three times):

> Yes, add it. But we will change the plan somewhat. Mending the surface needs some more thinking, so we leave that for later, so leave it out of the plan for now. And why no alphabetical sort of snippets? And when it comes to file types, where will an image imported into a text come? I also think the images of snippets should be shown in the file list. What do you think?

- **One row of tools** for every place a snippet is written in.
- **The surface is left for later**, and out of the plan.
- **The images of Snippets are shown in the list of files.**

Asked five things (the types of files as rows and no folder made by
Glaukopis, against every file held in the folder of its type; a file of
Snippets shown in the list still leaving with its last snippet unless it was
made the library's; *Description* for every file or for images; the cutting
of a part of the screen tried first; *folder* and *mappe* for a box, with
*Unsorted* the one that receives):

> 1. Yes, file types as rows. We should not use "kind" for file type or for snippet type, since "kind" stands for three different things already, so we do not need to add to the confusion. Using type for files and snippets will not be confused with document type, since in these cases it is obvious what we are referring to. 2. Yes. 3. Only images. It is for people who cannot see the image. 4. Yes. 5. Yes, unless another snippet folder is chosen to receive.

- **A file and a snippet have a *type*, never a *kind*.** *Kind* is an
  element's, a paragraph's and a run of words'.
- **The description of a file is an image's alone**: it is for those who
  cannot see the image.

The plan is
`docs/plans/snippets-in-the-list-sorting-and-the-file-pane-in-order.md`, five
stages, with the answers written into them. Nothing is built.

Of the one row of tools, as built that day (bold and italic under *Marks*,
and the row over a phone's keyboard moved sideways where it did not fit):

> Is there any reason for bold and italics to need two presses? I would not like the buttons to scroll. Consider whether two rows or a menu is a better solution.

- **Bold and italic are one press in every place a text is written in.**
- **The row never scrolls.** Where it has too little room, what is used
  least stands in a menu, *More*, not in a second row: a second row over a
  phone's keyboard takes room from the text for good.

To the plan of a part of the screen cut, `docs/plans/a-part-of-the-screen-cut.md`,
asked five things (the portal for every Wayland desktop and nothing made for
one; trying it on the owner's computer and on a branch for Windows and macOS;
a key of Glaukopis' own; the program a cut is taken from recorded where the
system says it; a stack of cuts named by the window's title):

> 1. Yes, as long as it works. 2. Yes. 3. How do you suggest to do it? In linux I don't think a ket of its own would work when working in another program, or am I wrong? 4. Record it where possible. 5. Yes.

- **The screen is read by the way each kind of system gives every
  program**, the portal on every Wayland desktop, as long as it works.
- **The program a cut is taken from is recorded where the system says it.**

Told that a key of a program's own works in another program only while the
program runs, and that on Windows a shortcut of the Start menu, on macOS the
system's *Shortcuts* and on Linux the desktop's settings give a command a key
that starts it whether the program runs or not:

> Is it really so difficult to make a shorcut to a program in mac and windows? One point of the stand alone program is that it can open a snippet window without having to open the full program, so I don't see the much of a point of it if the main program must be open for the shortcut to work.

> If shortcut keys can be made for all systestems, we should not need to autostart a process.

- **The keys of the window of a snippet and of the cut are the system's
  own**, which start them whether Glaukopis runs or not: no key held by
  Glaukopis, and no process started with the system.

Asked whether the portal is different for every compositor (the call is the
same; what answers it is each desktop's own), and how hard a cutter of the
screen of Glaukopis' own for every Wayland compositor would be (it cannot be:
a program reads the screen only as the compositor offers, and GNOME offers
the portal alone):

> THere are very few linux users still using X11 (but it must still be supported), so it is important to make this work in a seamless way on wayland. How difficult is it to make our own wayland screen cutter that works for whatever compositor?

> Here is my suggestion: We use the portal for all the programs having that. For the rest, the program needed should be added to optional dependencies, telling what it is needed for. If the program is there, it works, if not, it does not.

- **The screen is read through the portal wherever the desktop has its piece
  for it; elsewhere through an installed program, an optional dependency of
  the packages that says what it is for.** If the program is there, it
  works; if not, it does not, and Glaukopis says what is missing.
- **Wayland matters most on Linux; X11 is still supported.**


## 2026-12-01 — the tabs remembered closed, the columns of files, a file uncluttered, the spelling menu, and bars on one line

> Here are things to fix. When a project has its tabs open, it rembembers it when one comes back, but a project not having it open, will have it open if the project one comes from when going into it had it open. A project should also remember what was not there. In the projects pane, both the snippets and the favourites should also have the option to be closed or open when the program starts. Default is closed for both. The list of files should have resizeable sections that can be customized. Default should be folder, file name, size, reference. Date and file type should be offered too. The order and which to include in the list should be customizable. Make a copy without should be called "Remove metadata". When removing metadata from one pdf, it should be possible to preview each of the things that can be removed, to know what it is. In the text view, in the words kind, what is the difference between the menus Foreign words and Language? If there is one, it must be much clearer. If there is not, Language is the correct name for the menu item. Ok, I understand now, one styles the text with italics, the other does not. Language should not be part of the words kind menu. It does not belong there, although it can be added to streches of text. The spelling icon should open a menu, where you can choose whether spelling is on or off, whether the spell check should be case sensitive, and two menus, one selects the language of the current document, and the other, if text is selected you can set the language of the selected text. Does that sound ok?  The toolbars over the text and diagram views should not wrap. The least used icons should, as on the andoid app, move into menus. Especially print and export are least needed there, since they are also on the typesetting pane. I think also it was wrong to make the look pane be connected to the preview pane. I think we should move the look back into the document pane, and make preview its own thing. How difficult would it be to make the panes and the preview detachable, so they don't take up width for the window they belong to? It would be especially practical when one has more than one monitor.

Asked eight things (how Snippets and Favourites start; the reference as one
column and the folder's column; that the window takes out more than metadata
and makes a copy; whether lists show enough of what is taken out; what case
sensitive is to mean; the order in which buttons leave a bar; which side Look
would follow in the document pane; which panes to detach first):

> 1. They should work as folders. Check if you want it to be open when the program opens. As long as the program is open, it stays as you put it. 2. Yes to the row of headings as you say. Reference should be how the reference style in the settings would print it in the bibliography. If it is too long, cut it, but let the whole show on mouse hover. Show the folder column only in the all files categories (and of course when it is selected). 3. Use "Unclutter file". It is clear in the unclutter-window that a copy is made. 4. I would like to see what I am removing. Why is it so hard? You do not need to show forms as forms. Just the text content of them, in a way that can be read. 5. Some people like to write poems in only lower case, for example. Few people will need it, but if it is not a hard option to include, I want it. 6. Wrapping the much used buttons on the left is much worse, so it sounds good. 7. Let us wait with this. I am not sure what is best. 8. Ok, what if only the typesetting together with its look pane can be detached?  What do you think?

- **A project remembers what was not beside it too**: one left with nothing
  beside it comes back with nothing beside it.
- **Snippets and Favourites fold as folders do**: *Unfolded at start*, off
  for both; while the program is open they stay as they are put.
- **The list of files has columns under a row of headings**, resized,
  ordered and chosen: folder, file name, size, reference from the start;
  date and file type offered. The reference is written as the reference
  style of the settings writes it in a bibliography, cut where it is too
  long, whole under the pointer. The folder's column shows only where files
  of several folders are listed.
- **Make a copy without… is Unclutter file…**, and for one PDF each thing
  that can be taken out is shown, so that it is seen what goes; a form by
  the words in it.
- **Language is no kind of words.** The spelling button opens a menu:
  spelling on or off, case sensitive or not (poems in lower case), the
  language of the document, the language of what is selected.
- **The bars over the text and the diagram never wrap**: what is used least
  moves into a menu, Print and Export first.
- **Look stays where it is for now**; whether the typesetting pane with its
  Look can be a window of its own is being weighed.

## 2026-12-01 — the surface planned anew

> While another session works, let us plan how the surface should actually work. Now it is pure chaos, as I mentioned in another session earlier today. You explained how it was supposed to work, but I did not understand the explanation, and trying to use it helps nothing. Let us forget how it works now, and plan it from what I say here. If you can use anything from how it works now, it is fine, but if not, throw it away. I want to be able to place any snippet on the surface, get an overview of them, arrange them, put some in one basket others in other baskets, still visible on the surface. Basket may be an actual thing or I just arrange things around, but they could also be the actual snippet folders. In addition, I want to be able to put snippets together, so they form ordered wholes, and that is what stacks used to be. If there are any way to make stacks now, it is not possible to find or see. I think the stack idea was good, but it must be visualized in a clever way. It must be easy to see what is in a stack, without it taking way too much space. Perhaps it just scrolls. It should be possible to look at it as a stack, as well as text and diagram modus, I think. Now, this is a beginning of planning, so I am just throwing out ideas. What do you think?

- **The surface is planned again from what it is for**, and what is there is
  kept only where it serves that.
- **Any snippet is placed on the surface, seen with the others and arranged.**
- **Baskets**: some snippets in one, others in others, all still in view;
  they may be the folders of Snippets.
- **Stacks are wanted**: snippets put together into ordered wholes, easy to
  make and to see, easy to look into without taking much room, perhaps
  scrolling; looked at as a stack, as text and as a diagram.

The assistant's answer, as proposed: three things, each with one look, and
nothing that moves by itself. A snippet is a card of a definite size, lying
where it is put. A folder is a frame, all folders on one surface, so that
cards are dragged between them. A stack is one thing of a card's size, a line
for each snippet, scrolling inside. A drag shows what it will do before it is
let go: placed on the ground, put into a stack, or made a stack with the card
it is dropped on; a button *Stack* where several are chosen. What is new
waits in a pile in the corner of its folder. A stack opens as a stack, as
text or as a diagram. Asked about the lines of association, and about a
project's surface: not answered.

> Many snippets are images. It seems nice to be able to resize them on the surface. Is that going away with your plan?

- **Pictures are resized on the surface.** The assistant had taken sizing by
  hand out, and put it back: every card has the usual size or the one it was
  given, a picture by its proportions; what goes is the card that is as high
  as its text.

> Then I think your plan seems nice. But here are some other concerns that we might look at at the same time: There are som strange things with the functions split the pages and edit for image snippets. First, when selecting edit, the edit window comes beside the current project. It should be beside the surface, right? And when I select split pages, I get the split pages page for that image. When I say split, I get another copy of the same image, it seems, unsplit. I expected two new images, one of each side. What do you think?

- **The plan is approved** ("seems nice").
- **A picture of Snippets is edited beside the surface**, not beside a
  project.
- **A picture split gives two pictures, one of each side.** What was seen
  looked like one more copy, unsplit: a fault to be found.

> Let us only have the split pages for stacks and folders? What do you say? No, make a new stack (folder) as now. Make the plan. I will give it to another session.

- ***Split the pages…* is for a stack or a folder alone.**
- **It makes a new stack, or a new folder, as now**: the halves do not take
  the place of what was split, which the assistant had proposed.
- **A plan is to be written**, for another session to build:
  `docs/plans/the-surface-anew-with-stacks-and-folders.md`. Six things in it
  are the assistant's assumptions and are asked there: the lines of
  association, a project's surface by the same rules, a card dropped on a
  card in a project, the wheel over a stack, what the new folder holds, and
  *Split* in the menu of one picture.

Of the six things the plan asked:

> 1. We doe not need lines between cards. 2. yes. 3. In stack view of a project, let cards work as on the snippets page. Or would that cause much trouble? 4. Yes. 5. Disregard my comment about splitting images in folders. That was a misunderstanding. Only stacks of images can be split. 6. We do not offer split in the menu of one picture. We have edit, which is sufficient.

- **No lines between cards on the surface.**
- **A project's surface goes by the same rules** as Snippets', without
  frames.
- **A card dropped on a card makes a stack of the two in a project too**, as
  in Snippets. Told that it causes no trouble: it is what Ctrl+G does there
  already.
- **The wheel scrolls a stack only where the stack is chosen.**
- ***Split the pages…* is for a stack of pictures alone**, not for a folder:
  the word about folders was a misunderstanding.
- **No *Split* in the menu of one picture**: *Edit* is enough.

And, of the first of them, the same day:

> I change my mind. Make the association lines as you suggested. Show the handle when the card is selected.

- **The lines of association stay on the surface**, drawn as they are, and
  **the handle that draws one shows only on the card chosen.** This takes
  the place of "no lines between cards" above.


## 2026-12-02 — the surface without the folders on it

After the surface was built anew, with the folders of Snippets as frames on it:

> The surface does not work now either. The way the folders are laid out is totally chaotic. Even if they were not buggy, as they are, I think, since there does not seem to be any system as to whether snippets inside a folder are shown inside or outside the folder window on the surface. The folders must be represented in a much more intelligible way, perhaps not at all on the surface, but as they are in the side pane. So the surface only contains stacks and snippets. Putting snippets on the surface from a folder or a stack should not move it, until it is put into another stack or folder. If you put a snippet onto a stack it is moved to the stack's folder. If you put it onto another snippet to create a stack, it is also moved into the folder of that snippet. What do you think?

- **The folders are not on the surface.** They stand in the list at the
  left, as they do; the surface holds snippets and stacks only.
- **Putting a snippet on the surface does not move it**: it stays in its
  folder, and in its stack, until it is put into another stack or folder.
- **Put onto a stack, it goes into the stack**, and so into the stack's
  folder.
- **Put onto another snippet, the two become a stack** in the folder of
  that snippet.

The assistant's answer: agreed, and that the fault was in the frames
themselves, where the place of a card had to say both where it lies and which
folder it is in. Three things were asked: whether a snippet dragged out of a
stack leaves the stack; where a folder's loose snippets are taken from; and
how the folder of a card is seen.

> 1. leave the stack only when moved into another stack or a different folder. 2. Yes. 3. Yes, and yes to the folder's name. Make the plan for another session.

- **A snippet dragged out of a stack onto the surface stays in the stack.**
  It leaves it only when it is put into another stack or a different folder.
- **One pile of what is not placed**, which shows what waits in the folder
  chosen at the left, or all that waits where Snippets is chosen.
- **A press on a folder at the left lights what is in it on the surface** and
  makes the rest faint, with nothing moved; and **each card says the name of
  its folder.**
- **A plan is to be written**, for another session to build:
  `docs/plans/the-surface-without-frames.md`.


## 2026-12-02 — the surface filled from the list

In the evening, after the surface without frames was built and tried:

> Ok, the surface was zoomed in, so I did not find New. So, New cannot be on the surface. All the snippets should be reacable from the folders and stacks in the pane, and I should easily be able to place them on the surface whereever I like. Why can't I put anything on the surface from the folders? I want to take  snippets and stacks and put them on the surface, rearrange everything and make new stacks. The stacks should also be viewable as diagram and text. So perhaps a stack must be selected and viewed as a pane to the right of the surface?

- **New is not on the surface.** What has no place is not there; it is in the
  list at the left.
- **Every snippet and stack is reached from the folders and stacks in the
  list at the left**, and dragged from there onto the surface, wherever the
  writer likes.
- **A stack chosen is shown at the right of the surface**, as a stack, as
  text or as a diagram, with the surface still there.

The assistant proposed the above as a plan and asked five things.

> 1. Yes. 2. New Snippet should not be on the surface, but under New Project and New Folder in the the left pane. 3. Yes, dragging and right click "Spread out on the surface".

- **A row in the list says that its snippet or stack lies on the surface.**
- ***New snippet* is in the list's menu**, under *New project* and *New
  folder*, and a new snippet is not put on the surface.
- ***Spread out on the surface*** by the right button on a folder or a stack
  in the list, beside dragging.

> 5. No delete key, but right click "Remove from surface". Dragging it back into any folder or stack in the side pane, moves it to that place, and takes it off the surface. Does that sound right?

- ***Remove from surface*** by the right button, and no key for it.
- **Dragged into any folder or stack in the list, a thing is moved there and
  lies on the surface no more.** This takes the place of the morning's rule
  that a thing dropped on a folder's row kept its place; *Move to…* in the
  menu changes the folder of a thing that stays where it lies.

> Let project's elements be able to be dragged onto the snippet's surface  in this build. One thing more, if it was not mentioned, selecting a stack or a snippet on the surface, displays the stack or the snippet in the right pane, right? If all is clear, make a plan that I will let one opus model build in another session.

- **Elements of a project can be dragged onto Snippets' surface**, where they
  are copied into Snippets, as when they are dropped on its row.
- **A stack or a snippet chosen on the surface is shown at the right.**
- **A plan is to be written**, for another session to build:
  `docs/plans/the-surface-filled-from-the-list.md`.

After the plan was written:

> Let projects be dragged onto the surface, but only copied.

- **A whole project can be dragged onto Snippets' surface, and is only ever
  copied**, never moved. The plan has it as one stack with the project's
  name, holding copies of what the project holds.

## 2026-12-03 — the conversion asked first, several snippets chosen, a folder onto the surface

After 0.3.1 was made and before it was published:

> I have not published the 0.3.1 release. It converts all the projects and then gives a notice. It should give a notice before converting, with the option to cancel and exit the program. There is also an issue with the snippets. It should be possible to select several snippets in the usal manner and put them on the surface. It should also be possible to put all the snippets in a folder on the surface by dragging it on the surface.

- **The conversion of the projects is asked first**, with the choice of
  leaving the program instead, and nothing is converted before the answer.
- **Several snippets are chosen in the usual way** and put on the surface
  together.
- **A folder dragged onto the surface** puts all it holds there.

## 2026-12-08 — a picture's card, the cut's flicker, the folder that receives, and pictures in frames

> Image snippets from glaukopis-cut are shown by default in in a kind of 16:9 ratio whatever the size of the image. It should just contain the image, nothing more. Now, even when I try to resize it, there is a big empty border around the image. When running gaukopis-cut, the screen(s) flicker(s) before it starts. The  menu "snippets from outside come here" menu item, should be called "receive snippets here", and the folder should be clearly marked as the receiving  folder. The folders of the snippets should open and close when clicking the folder name, just as with the project folders. When I have a stack of eight images, and I choose an arrangment of six images on each page, it does show six images on the first page (but I had to change the margins for them to fit. Should they not just be resized to fit the available space?), but on the two last images are shown each on its own page.

- **A card that is a picture holds the picture and nothing more**, from the
  first and after its size is changed.
- **The screens are not to flicker** before a cut begins.
- **Receive snippets here** is the name of the entry in a folder's menu, and
  the folder that receives is clearly marked.
- **A press on the name of a folder of Snippets opens and closes it**, as
  with the folders of projects.
- **Pictures in frames are made to fit the room they have**, and what is
  left when each frame has its thing does not get a page each.

## 2026-12-09 — Glaukopis for Linux on ARM, and Pandoc where there is no package of it

On a new clone, on a MacBook Air with Arch Linux ARM:

> We are working on a new clone of Glaukopis on arch linux on a macbook air m5 13. I need to make Glaukopis available for this platform. We will offer arch, deb and rpm packages, but start with making the arch package on this machinie.

- **Glaukopis is to be offered for Linux on ARM**: packages for Arch, a deb
  and an rpm. The Arch package first, built on that machine.

Told that Arch Linux ARM has no package of Pandoc, which the package depends
on, and that the package for ARM could bring Pandoc along inside it as the
deb and the rpm do:

> Can you not make a pandoc arch package?

> Yes, is it possible to make a pandoc package to be installed alongside the linux Glaukopis packages if there are no official package in the repos?

- **Pandoc is a package of its own where the repositories have none**,
  installed beside the packages of Glaukopis, and not put inside them.

> Why do we not make a pandoc-cli package for ARM that compiles from source?

Answered: it can be done, and gives little. Arch Linux ARM has no Haskell,
neither the compiler nor one of the two hundred libraries the package of
x86_64 is linked against, so the compiler would be fetched as a program
built elsewhere all the same, and every library compiled with Pandoc, long
and heavy on memory, for a program of the same kind as the one Pandoc
publishes for ARM, which is what the deb, the rpm and the installers for
Windows and macOS already carry. Kept: Pandoc's own build, packaged as it is.

> This pandoc is almost 200Mb. It is not extremely much, but just as a curiosity, how much work would it be to use the sources of pandoc to make our own library in our preferred language that do only the conversions we need?

Answered: months for all of it, very unevenly. Writing Markdown, HTML, LaTeX
and EPUB from the tree the core already makes is days each, as the Typst
was (record 0152); the formulas and the citations are a contained piece
each, the citations either by Typst's own processor, which is in the core
and does not give quite what Pandoc's gives, or by a large port; writing
DOCX and ODT is weeks each, and reading the documents brought in the
largest and the least bounded. Proposed instead, should it be wanted:
citations and formulas moved into the core, so that the pages and the PDF
need no Pandoc, and Pandoc optional, for Word, Writer, EPUB and what is
brought in. Nothing decided; a curiosity.

After the packages for aarch64 were built and the owner had installed them:

> Please consider that there are now two places where glaukopis is developed. This computer and my other arch computer. I am quite sure the github repo is up to date now, since the last thing I did on the other one was to create a new release for all platforms. (This release may not be completed yet, though)

> I tried it and it seems to work fine. [...] We will get pandoc into the official arch arm repo, so having our own package is temporary, so the name matters little. Please make a note about how you think the cooperations should happen with the other computer and push it so it can read it. Yes, we should decide how to build the arm rpm and deb packages. Is there debian based arm distributions, by the way?

- **Glaukopis is developed on two computers**, which meet through GitHub.
  How they work together is written in `docs/two-computers.md`, a proposal
  of the session on the second, pushed for the first to read.
- **The package of Pandoc is for a time**: Pandoc is to be got into the
  repositories of Arch Linux ARM. Its name matters little.
- **How the deb and the rpm of ARM are built is to be decided.**

Told what Debian and Fedora there are for ARM, and that the deb and the rpm
of ARM are best made on GitHub, by a row of the workflow *Installers* on a
machine with an ARM processor, as those of x86_64 are:

> Yes, write the workflow change

- **The deb and the rpm of ARM are made on GitHub**, in the workflow
  *Installers*, for the application and for the server.

## 2026-12-09 — The two computers, answered on the first

On the first computer, the same evening:

> A session on a macbook air M5 13 with arch linux has built releases for linux on ARM. It has pushed some things to github, so please look at this, and see how both computers can coordinate the work.

The note of the second was read and answered in its place,
`docs/two-computers.md`. Three things in it were the owner's to decide, and
were asked:

- **Verified work is pushed without asking, on both computers.** The owner
  had said so on the first on 2026-12-01 ("Push whenever you like", "You
  should push when it makes sense"), which was kept only in that session's
  memory, so the second wrote that every push waits. A tag, a release and
  the workflow *Installers* are still asked for.
- **A session is told how its tree stands to GitHub as it begins**, by a
  step kept in the repository, so that both computers have it.
- **Linux on ARM begins with the release after 0.3.3.** 0.3.3 stays as it
  was published.

Of `capped.sh`, which a check of Claude Code's own had refused to let the
session write over, as a file in no git:

> Why can't you overwrite the capped.sh file that you made yourself without my involvement? It is useful, but I never asked you to make it or make any rules about changing it, so it seems strange to me.

- **`capped.sh` is a tool of the sessions**, theirs to change, and is in git
  as one script for both computers.

> It also asked about the briefs which are not committed to the public github repo. What about them?

- **The briefs of single tasks stay out of the repository.** What every
  agent is to read is in it, as `docs/agents.md`.

## 2026-12-09 — non-words suggested, and a fuller list of Norwegian words

> There is a problem with the norwegian tesseract file. I get a lot of non-words as suggestions for some words marked as incorrect. See the two examples.

(Spelling was meant, as the owner said at once. The examples were
*ustabilitet*, offered *ustabilteit*, *ustabilintet* and five more of the
kind, and *ensrettethet*, offered *ensrettekthet*, *ensrettehett*.)

What this settles:

- **What is suggested is the words the dictionary holds.** Words it only
  puts together of two are offered where nothing of its own is near, three
  at most.
- **Spellbook is taken from its repository until a version is released with
  its mend**, asked and answered yes: the released one let *sansynlig* and
  *kildekritikseminar* pass.

Asked whether the dictionaries should accept *-het* on every adjective, so
that words as *ensrettethet* are right:

> Some of these are normal words. Why are they not in the proper list instead of having to be construed?

They were not because the list was that of the dictionaries alone, which
leave out the words that explain themselves; Norsk ordbank, the National
Library's full list, has them. And asked whether a suggestion that splits
a single letter off a word should be left out:

> Does splitting words really make sense for Norwegian? I guess the opposite would be more helpful, since it is common to split words that should not be split. What do you think?

The answer given: a split mends the space that was not typed (*kommerikke*)
and is kept; the split with a hyphen and the one that sets a letter apart
mend nothing in Norwegian; and a word list cannot see two words that should
be one, both being right, so that could only be an offer to join them.

> Make the fuller word list, drop the kinds of split. No offer to join words.

> By the way, should not all of this apply to Nynorsk also?

- **The Norwegian dictionaries are made from the lists of Bokmålsordboka and
  Nynorskordboka and from Norsk ordbank together**, Bokmål and Nynorsk
  alike. Of Norsk ordbank the adverbs, prepositions and conjunctions are
  not taken, nor *tilstede*: it has *idag*, *istedet*, *ihvertfall* and
  their like as one word.
- **In Norwegian a split is suggested with a space only, and never one that
  sets a single letter apart**, but *i* and *å*, which are words.
- **No offer to join two words into one.**

## 2026-12-09 — the nouns in -het of Bokmål

> How hard would it be for you to go through the adjectives in the Bokmål spelling dictionary and see which ones could have -het added in a way that would be correct, and add them if they are not in the list already?

The answer: not hard, an hour or two, most of it reading; and the
question whether the words that are well formed and hardly ever written
should go in, or evidence be had from the National Library's word
frequency lists.

> We leave out the ones that are clearly wrong. See how many new we get with the frequency lists if it is possible.

> Do it. Please feel free to ask me about uncertain cases in the end, as long the list is not too long.

- **A noun in *-het* is added to Bokmål where the frequency lists of
  newspapers and of books find it**, read one by one and what is clearly
  wrong left out, kept as a list in the tree that may be changed by hand.

Of the thirteen asked about:

> take away enshet, uenshet, konstanthet, afrohet and daglighet. Take in the rest.

## 2026-12-09 — no new version told of on Windows

> I have received a bug report that Glaukopis on windows does not notify the user when a new version is out. Could you check that?

The site refuses every address that ends in `.json` with *Forbidden*, the
file that names the newest version and the list of the language packages
alike, so neither was ever read; the application only logged it.

> Do we need to have a .json file there? There is a reason for rejecting it, right?

> Build the renaming.

- **The two files are named so that the site serves them**: `version.txt`
  and `languages.txt`, with the same JSON in them. The site's rule stays.
  Versions up to 0.3.3 still ask for the old names; their users are told
  by hand.

## 2026-12-10 — an archive

- **`docs/archive/` is an archive.** It is not read unless the owner asks
  for it to be looked at.

## 2026-12-10 — a document and nothing on its page, the Inbox, and surfaces

> We will make some more or less fundamental changes to how documents are handled in Glaukopis. First, project will be renamed to document. The name of the document is its title, and it is not a heading. When adding a new document, it will be of the type plain document. It has nothing, except the defualt font etc. that are needed to write plain text. You get a blank page. Nothing should enter the page or document before the user puts it there. We get a heading first when adding a new element. Before that we have plain text. This will work the same if you choose a sub-element as the where to start the typesetting. The menu choice for this changes name to "Typeset from here". When a document type is selected, it may come with a look, its parts and its citation style. But just as any document can change look parameters, any document can add parts that do not belong to its document style. So you can add a front page to a plain document, and an abstract, and a table of contents. It should also be trival to remove parts from a document that belongs to its document style. It should also be allowed to edit details in the citation style, or create a new style from scratch or based on another style. We will also totally revision the snippets concept. Snippets are documents that come from outside. There is nothing else special about them, so we lose the snippets (and stack) name, and just call the folder Inbox. The surface will no longer be a view of a document or element. We will keep it as a separate view where you can spread out any document or element, rearrange them, move them around to get an overview of them. You can move or copy sub-elements into or out of documents or elements into each other. I am not yet sure how it all should be displayed, but I think we should keep the card metaphor. But a text card should be scrollable, so the whole text can be viewed, but not edited. But you can make new elements built from the others. But nothing happens to the projects or elements while they are moved around on the surface. What you can do, is to save an element on the surface as a new document, or copy it into an existing document, at some place in its tree. The snippet reworking needs some planning still, but please tell me what you think. Also assess my whole new vision of how documents should work, and tell me how you think it will work, and suggest how you would have done it differently.

- **A project is a document**, and is called so.
- **The name of a document is its title, and no heading.** A new document
  is a plain document: the font and what else plain text needs, and a
  blank page. **Nothing enters the page or the document before the writer
  puts it there.** The text is plain until the first element is added,
  whose name is the first heading.
- **The same where the typesetting starts at an element under the top**,
  and the menu's entry is ***Typeset from here***.
- **A document type may bring a look, parts and a citation style**, and as
  any document can change its look, **any document can add parts its type
  does not have** (a front page, an abstract, a table of contents in a
  plain document) and **take away those it has, trivially**.
- **A citation style can be changed in its details, and a new one made**,
  from nothing or from another.
- **Snippets are documents that came from outside, and nothing else.** The
  names *snippet* and *stack* go; the folder is the **Inbox**.
- **The surface is no view of a document or an element.** It is a view of
  its own on which any document or element is spread out, rearranged and
  moved about, as cards; a card of text scrolls, so that the whole text is
  read, and is not edited there; new elements are made of the others; an
  element on it is saved as a new document, or copied into a document at a
  place in its tree. **Nothing happens to the documents or their elements
  by what is done on the surface.**

Asked eleven things, and answering them (the page number of a plain page;
the name over the text on the screen; a type of its own for an element the
typesetting can start at; the parts when the type is changed; a change of
a style as the document's own; tags and the filter; a drag out of the
Inbox; one surface or several; a card told when its original changed; what
is built on a surface; the name of the app for a phone):

> In Look, only the parts that are in the document should be shown, right? And I think for adding parts, we do the opposite. Let also the title page be suggested as the other parts. 1. Nothing. 2. Only in the path and the list. 3. Yes. It is a question whether it should keep its type when typesetting is not from there. I lean towards no. 4. They stay. 5. I think we should rethink this. Perhaps we should just make it easy to make one's own styles. They should of course be part of the document when used. 6. No tags. 7. A move by default. Holding ctrl would copy it, as with other dragging I presume? 8. Good idea, a surface is a thing you create and name, and you can have several. One question is whether the elements placed on it are linked to their originals and change or are deleted with them. I think not. 9. I think not. 10. No dividing or joining text, I think. 11. Keep the current name for now.

- **Look shows the parts that are in the document**; the parts are added
  from a list of their own.
- **The title page is suggested as the other parts are**: no type places
  one where no element stands.
- **A plain page has no page number.**
- **The name of a document stands in the path and the list**, not over the
  text.
- **An element can have a document type of its own**, which holds where
  the typesetting starts there, and not where it starts higher up.
- **The parts of a document stay when its type is changed.**
- **A style is a named thing, easy to make one's own**; no document
  changes a style for itself alone.
- **No tags.**
- **Out of the Inbox a thing is moved by a drag, and copied with Ctrl.**
- **A surface is made and named, and there are several.** What lies on one
  is not tied to what it was made of: it neither changes nor goes with it,
  and no card says that its original changed.
- **On a surface no text is joined or divided.**
- **The app for a phone keeps its name for now.**

Asked five more (the Inbox as one document underneath; folders in it; where
the surfaces stand; a drag from the Inbox onto a surface; the names in the
code):

> 1./2. The inbox should be a folder that can have sub-folder. It should still be possible to choose which sub-folder gets incoming things. If this becomes a problem with syncing, I suggest that we look at how syncing works, since some people will have a lot of documents, also outside the inbox. 3. The surfaces are not conneted to specific documents. They should be able to carry elements from any document. I suggest a third category folder in the pane above the inbox. 4. Copy (putting things on the surface never changes anything where the things come from). 5. We will change the names in the code eventually, but it can wait. Some remarks to the document half: There is already a switch in look to not print an element's heading, right? Some parts could be wanted more than one place in a document, so they should not disappear from the list when added once, I think. For example, some books have a bibliography for each chapter. It should show the bibliography pertaining to the element it stands under, of course. What do you think about this? Styles should always be carried in the document. A new version of Glaukopis may change the stock style. Then an older document should not take the new version of the style, should it? And a last note: Glaukopis is still in early testing. Only a few testers have even tried it, and we do not care about preserving the work done until now. But if the new format is incompatible, we try to convert the old into the new with as little loss as possible. Tell me what could be lost.

- **The Inbox is a folder with folders in it**, and the writer chooses
  which of them receives. What is in it are documents as any others.
- **Where many documents are too much for the synchronization, the
  synchronization is looked at**: a writer may have many documents outside
  the Inbox too.
- **The surfaces stand as a third thing in the list at the left, above the
  Inbox**, tied to no document, each holding elements of any.
- **What is put on a surface is copied**: nothing changes where it came
  from.
- **The names in the code are changed later.**
- **A part can stand in several places of a document**, and none leaves
  the list of parts by being added. **What Glaukopis makes is about the
  element it stands under**: a bibliography under a chapter is the
  chapter's.
- **A style is carried in the document that uses it**, and a new version
  of Glaukopis does not change the style of a document written before.
- **Where a new version cannot read what an earlier one wrote, it is
  converted with as little lost as possible, and what could be lost is
  said first.** Nothing else of what was written before needs keeping.

Told what a conversion could lose, and asked six more (when a style is
copied; document types as they were when chosen; the tags; associations on
a surface; *Not looked at* and the starting texts; one rule for every
drag):

> Just skip converting the title. We don't care about looks or styles for old documents now. We don't care about preserving the old surface, or the elements' surfaces. 1. Only styles used come with the document. We should not have chicago as the default style, but a common but smaller one. 2. If it is possible. 3. Dropped. 4. No association, and no conversion of surfaces. 5. They go. 6. One rule.

- **How a document written before looks, and its style, need not be
  kept**: no title page is put into the documents there are.
- **Neither the surface of Snippets nor the surface of any element is
  converted.**
- **Only a style that is used goes with a document.** The style a new
  document has is a common one that is small, not Chicago's.
- **A document keeps its document type as it was when chosen**, where that
  can be done.
- **The tags are dropped** in the conversion.
- **No associations on a surface.**
- ***Not looked at* and the starting texts go.**
- **One rule for every drag**: it moves, and Ctrl copies; onto a surface
  and off it, it copies.

The plans were written: `docs/plans/a-document-and-nothing-on-its-page.md`
and `docs/plans/the-inbox-and-surfaces.md`, the second ending in four
questions (how an element with elements under it is drawn on a surface; a
whole document dragged into another; the list of snippets in the document
pane; what the window of a snippet and the plugin call the thing):

> 1. Let us make vertically expandable cards, so an element with elements becomes a bit wider and quite a bit higher (and scrollable), and its sub-elements are shown as cards inside under its own content. This goes for their sub-elements as well. 2. Not for shared documents. Give the user a message about why it cannot be done. Also for non-shared documents, the user should get a warning when doing this, I think. 3. I don't understand what you mean by this. 4. For the window, what about Quick document? And Glaukopis image grab? For the plugin, Send selection to Glaukopis and Capture image to Glaukopis?

- **Cards expand vertically.** An element with elements under it is a card
  a little wider and a good deal higher, which scrolls, with the elements
  under it as cards inside it, under its own text; and those under them
  the same.
- **A whole document is moved into another after a warning**, and **a
  shared one not at all**: a message says why.
- **The window is *Quick document*, the cut of the screen *Glaukopis image
  grab*.** The plugin says ***Send selection to Glaukopis*** and
  ***Capture image to Glaukopis***.

The third question asked again: whether the tab *Snippets* of the document
pane, the list of snippets beside a text that is being written, goes or
stays as a list of the Inbox.

> The snippet tab goes.

- **The tab *Snippets* of the document pane goes.**

Told that the plan kept, of what the tab did, a document dragged into a
text becoming text there, and *Put in as a quotation*:

> No put in as quotation.

- ***Put in as a quotation* goes.**

> Remove the document drag as well.

- **A document dragged into a text does not become text there.**

## 2026-12-11 — the Inbox on the phone

> The phone app should be able to choose the inbox folder where things go. It should also be able to create folders in the inbox and move snippets around between folders, with multiple select. It should also be able to edit snippets that are still in the inbox. That is, edit the text of text snippets, and delete and add new images to an image snippet.

Told how the app stands (it holds no documents; the folders, where each
document is and their names are in the home; a picture must be entered in
the library, which only a computer holds), offered a plan in three parts
with its cost and a smaller way, and asked six things (whether *the inbox*
is the Inbox of the computers; the folder that receives the phone's own or
shared; moving out of the Inbox; the Inbox as the app's first place; a
second picture added to a document of one; deleting and renaming):

> Instead of showing the files not received yet on the top, let them have a different colour. One colour for received by the server and another for fetched by another device. The phone should be synced with the server, so it should be ok to edit the file on the phone, right? Do the two agent way, as you suggest. Answers: 1. Yes, except what I hav ementioned above. 2. It should be shared with the computers. 3. Only within the inbox. 4. Yes, but no list of things waiting at the top, as mentioned. 5. Yes, but is not a single picture a part of its own, so it is the same no matter how many pictures, or have I misunderstood? 6. Include them all.

Asked which states are coloured, whether a single picture is always a part
of its own, and whether the setting *Keep on the phone* goes, the owner
answered: not sent in one colour and on the server in another, a thing
taken in by a computer an ordinary document; a single picture as today
(asked again, with what a part is shown); and:

> The setting goes. What is in the inbox is always synchronized on all devices, also the phone.

> By the way, you should make a plan that I can give to another session.

- **The Inbox is synchronized on every device, the phone too**: its
  folders, its documents and their pictures.
- **The phone chooses the folder that receives, one choice shared with the
  computers.**
- **On the phone folders are made, renamed and deleted, and documents
  moved between the Inbox's folders, several at once, renamed and deleted.**
  Moving is only within the Inbox.
- **A document is edited on the phone**: a text's words, a document's
  pictures deleted and added.
- **A single picture stays the document's own content**; with a second,
  each is a part of its own.
- **The Inbox is the app's first place**, and *Collected* goes. No list of
  what waits.
- **The setting *Keep on the phone* goes.**
- **Built by two agents, the main thread designing, reviewing and running
  the application**, from a plan given to another session:
  `docs/plans/the-inbox-on-the-phone.md`.

Told that the plan so far had a computer make the documents of what the
phone collected, sent back to the phone in the place of the phone's own
copy, and a picture added on the phone entered in the library by a
computer:

> It is unclear to me how a computer that has not synced with the phone knows that an image is not yet fetched. If it is synced, it will also be fetched, right? Do you just mean that it will me marked as still downloading? Am I understanding you right that the phone does not make documents, so a snippet is something else until it reaches a computer, where it is converted, and then it must be sent back to the phone, where the snippet file is deleted and replaced by the document made by the computer? It sounds shaky to me. Why cannot the phone just make documents that it sends? Does that have to do with what you say about the library? Could the phone not just have its own library and the sync work just as between two computers?

Told that it can, and that what another app shares is kept with no page of
the app running, so that either it is made a document when the app is next
opened, or the core learns to make it; and asked whether the colours are to
show that a computer has fetched a thing:

> Let us do (b). I think we can leave out marking that a computer has fetched the file. It is enough to know that it is on the server.

- **The phone makes its documents itself**, and they are synchronized as
  between two computers. **It has a library of its own**, synchronized as a
  computer's is, for what the Inbox's documents show.
- **What another app shares is a document at once**, made by the core with
  the app closed, and sent as before.
- **A document not yet on the server is coloured**; whether a computer has
  fetched it is not shown.

> While working on the phone app, could we also fix the camera part? Now, when turning the phone to landscape mode, the display makes the picture view really small. I guess it comes from uneconomical use of the screen space. The take picture button should be on the left or right side. Let us say it is always at the bottom of the phone (what is the bottom when held upright, I mean), no matter which way it is turned. There is also a small bug. When closing the phone while in take picture mode, the camera does not work when coming back. I have to go out of take picture mode and back in for it to work again. It should either just come back and work, or leave take picture mode when closing the phone.

- **The camera screen uses the screen in landscape**: the shutter is always
  at the edge that is the phone's bottom when held upright, whichever way
  it is turned.
- **After the phone was locked on the camera screen, the camera works
  again**, or else the screen is left.

## 2026-12-11 — parts, the title block, and the look of a part

> There are some things that should be fixed. It is misleading to have a part called Title page which is not on its own page by default. Perhaps Title page should change name to Title matter or what you think it should be called. There is a bug in how parts on their own pages are handled now. If the Title page element, for example, does not have any text, the next element follows on the same page. If it has text, the text of the element comes on the next page. I think it is best if there is text in the element part that is on its own page, it should follow the content of the part itself the same page. Also, it is too hard to find out how to add parts. First, they are called kinds, which may be correct, but it is confusing when it comes to things document types ask for. What do you think about distinguishing kinds that belong to document types as parts from other kinds, and adding a submenu of parts in the insert menu, where the parts of the document type come first, clearly marked, and the other parts come after that? If all element kinds are actually parts, we should perhaps just call them parts, not kinds. Kinds are enough things already. It is also too hard to find where the look of a part is edited. What about offering a "Edit look" button when hovering over the name of the part over the element title? This would open the typesetting with the look pane and the selected part at the top, as happens now when clicking the thing on the preview window.

Offered *Title block* for the name; the page break after the element's own text; every kind of an element called a part; a submenu *Part* in Insert; *Edit look* on the part's name and in the element's menu; and asked four things (the name; where a part from Insert is placed; *Edit look* in the element's menu too; a mark on a part the document has already):

> 1. Yes, Title block. 2. Place every part after the element being written in. But of course, if the cursor is at the top of the document, it will be de first element in the document, right? 3. Yes. 4. No. Could you make a plan for another session?

- **The part *Title page* is called *Title block*.** *On a page of its own* stays a choice of its look.
- **A part on a page of its own holds what it makes and then the element's own text on that page**, and the next element begins on the next page, whether the element has text or not.
- **Every kind of an element is a part**, in every word the writer sees; *kind* is left to paragraphs and words.
- **Insert has a submenu *Part***: the parts the document type suggests first, marked as the type's, then the others. A part is placed after the element being written in; written in the document's own text, at the top, it is the first element of the document. No mark on a part the document has already.
- **The part's name over an element's title offers *Edit look* where the pointer is over it**, and the element's menu has *Edit look* too: the typesetting pane opens with Look at that part, as a click on the preview does.
- Built from `docs/plans/parts-and-the-title-block.md`, by another session.

Told that only some types of books put the title on a page of its own:

> Yes, all books should have the title on its own page.

- **Every type of a book has the title block on a page of its own.**

## 2026-12-11 — Anonymize is of the document, Document properties easy to find, and a part's own page from the pages

Told that with the changes of Look holding for one element only, *On a page of its own* does nothing and *Anonymize the title block* leaves the names in what the file says of itself:

> We should not have an anonymize the title block option. The anonymize option should be a setting for the whole document. The document settings seem impossible to find now, since the top element does not have a title, and I can only find it in the element menu. It should be easy to find. Why should "on a page of its own" do nothing when changed from the line on the pages?

Offered **Anonymize** in Document properties among the details, taking the names out of everything; the types that ask for anonymity still turning it on; a button *Document properties* beside Typesetting in the row over the text, and an entry in the menu of a document in the list; and that *On a page of its own* is made to work for one element:

> Don't turn anonymize on automatically. It should not be part of the style system. When it is checked in the document properties, there should be a warning if any of the names of the contributors appear as text in the document. I will let another session build it, så just make a plan of it.

- **Anonymize is a setting of the document**, in Document properties, and no part of Look or of a document type. Nothing turns it on but the writer.
- **Checked, it warns where a contributor's name stands as text in the document.**
- **Document properties is easy to find.**
- ***On a page of its own* works set for one element.**
- To be built from `docs/plans/anonymize-and-document-properties.md`, by another session.

Asked whether the warning is to cover the contributors' own works where they are cited and listed, and whether it is also to be in the checklist or said at an export:

> 1. No. 2. Only in the checklist.

- **The warning does not cover the contributors' own works**, cited or in the bibliography.
- **It is in the checklist too**, and not said when a document is exported.

## 2026-12-12 — A title block in a plain document, and an element deleted without its text

> When I try to add a title block to a plain document, nothing happens. There is a problem with removing an element. It should be possible to remove an element without removing the text under it. Then it just belongs to the end of whatever is either before the deleted element on the same level or above it. When I tried now, nothing was before or above, except the document top itself.

- **A title block added to a plain document is seen**, and stands before the text.
- **An element can be deleted and its text kept**: the text goes to the end of what is before the element at its level, or else of what is above it, the document itself too.

## 2026-12-12 — The window without its tools

> I hit the bug I have encountered before where the document is placed in a way that I cannot reach any tools or menus, so I am stuck at the present document. The previous time it was corrected when I restarted, but now it is stuck like this.

- **The page never moves out of its window**, whatever is brought into view in it.
