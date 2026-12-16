# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Writing
editor-italic = Italic
editor-bold = Bold
editor-small-capitals = Small capitals
editor-superscript = Superscript
editor-subscript = Subscript
editor-struck = Struck through
editor-quotation = Quotation
editor-block-quotation = Block quotation
editor-list = List
editor-text = Text
editor-text-hint = A paragraph
editor-quotation-hint = Words of another, set apart from the text
editor-list-hint = A point of a list; an indent makes a list within the list
editor-numbered-list = Numbered list
editor-numbered-list-hint = A point of a list that is counted; an indent makes a list within the list
editor-todo = To do
editor-todo-hint = A point to tick when it is done; an indent makes a list within the list
editor-verse = Verse
editor-verse-hint = A line of poetry, drama or a transcript, kept as a line
editor-speaker = Speaker
editor-speaker-hint = Who speaks: on a line of its own, or as words within a line
editor-direction = Stage direction
editor-direction-hint = What is done on the stage: on a line of its own, or as words within a line
editor-line-numbers-from = Number from
editor-line-numbers-every = Show a number every
editor-line-numbers-number = A whole number is wanted.
editor-line-number = Its number or label
editor-line-number-placeholder = Counted as the others are
editor-line-number-held = Counted, and not printed. Press to give it a number of its own.
# How the lines of a stretch are numbered: see ADR 0041.
editor-numbering = Numbering
editor-numbering-none = Not numbered
editor-numbering-counted = Counted from the first number given
editor-numbering-given = Only the numbers given
editor-line-numbers-every-layout = As the document type: every { $every }
editor-line-numbers-side = Numbers on the
editor-side-layout = As the document type ({ $side })
editor-side-left = Left
editor-side-right = Right
# Over a number in the margin of the text, which opens a field for it when pressed.
editor-line-number-press = The number of this line: press to change it

## The bracket at the left of paragraphs of one kind standing together (a
## run), named by the kind; its menu says what is said of them.
# After the name of the kind, where the lines of the run are numbered: "Verse · numbered".
editor-bracket-numbered = numbered
editor-run-label-hint = { $kind } · press for what is said of these paragraphs
editor-run-select = Select these paragraphs
editor-run-to-text = Make it text
editor-run-begin = Begin a new run here
editor-run-join = Join with the run before
editor-kinds-text = Text
editor-kinds-quotation = Quotation
editor-kinds-verse = Verse
editor-kinds-script = Script
editor-kinds-list = List
editor-kinds-more = More
editor-kinds-words = Words
editor-attribution = Attribution
editor-attribution-hint = Whose words a quotation is
editor-epigraph = Epigraph
editor-epigraph-hint = A quotation at the head of a part
editor-headword = Headword
editor-headword-hint = The word a glossary explains
editor-gloss = Gloss
editor-gloss-hint = What the headword means
editor-code = Code
editor-code-hint = A line of code or of anything kept letter for letter
editor-break = Break
editor-break-hint = A pause between parts, with the sign the document type gives it
editor-draft = Draft note
editor-draft-hint = For your eyes: it is not printed
editor-foreign = Foreign words
editor-foreign-hint = Words in another language, which spelling follows
editor-title-of-work = Title of a work
editor-title-of-work-hint = The title of a book, a play, a painting
editor-term = Term
editor-term-hint = A term where it is first used
editor-mention = Mention
editor-mention-hint = A word spoken of as a word, in quotation marks
editor-highlight = Highlight
editor-highlight-hint = For the eye on the screen: it is not printed
editor-underline = Underlined
editor-code-words = Code in the line
editor-scene = Scene heading
editor-scene-hint = Where and when a scene is: INT. HOUSE – NIGHT
editor-action = Action
editor-action-hint = What is seen and done
editor-character = Character
editor-character-hint = Who speaks the dialogue that follows
editor-dialogue = Dialogue
editor-dialogue-hint = What is said
editor-parenthetical = Parenthetical
editor-parenthetical-hint = How a line is said
editor-transition = Transition
editor-transition-hint = How one scene gives way to the next: CUT TO:
editor-comment = Comment
editor-parallel = Two texts side by side
editor-page-break = Page break
editor-column-break = Column break
editor-paragraph-kind = Paragraph kind
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Paragraph kind: { $kind }

## The kind menu: the kinds written with those where the cursor is, the kinds at hand,
## the whole catalogue under "More…", and the layout that sets them at its foot.
## The words menu, with the kinds of words. And a kind of the writer's own, in its dialog.

editor-kinds-menu-more = More…
editor-kinds-mixed = Mixed
editor-kinds-own = Your own
editor-kinds-make = Make a kind…
editor-kinds-change-own = Change a kind of your own…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = Look
editor-kinds-change-look = How “{ $kind }” looks…
editor-words-make = Make a kind of words…
# Beside the language of the map, first among the languages foreign words may be in.
editor-foreign-of-text = The language of the text
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Plain words
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = Language
editor-language-of-text = The text's own language
editor-language-other = Other language…
editor-language-other-title = The language of the passage
editor-language-tag = Language tag
editor-language-no-tag = That is not a language tag: a tag is such as “grc”, “la” or “de-CH”.
editor-language-unnamed = A language the system has no name for: the tag is kept as it is written.
editor-language-suggested = Languages often quoted
editor-language-other-hint = The passage is checked by the dictionary of its language, where one is imported, and left alone where none is; a document that is made tells the language to Word, OpenDocument, Typst and LaTeX.
editor-own-kind-new = A kind of your own
editor-own-kind-change = Change the kind
editor-own-kind-name = Name
editor-own-kind-name-placeholder = Letter, telegram, prayer…
editor-own-kind-words-placeholder = Ship’s name, Latin, a key word…
editor-own-kind-name-taken = There is a kind of that name already.
editor-own-kind-based-on = Based on
editor-own-kind-based-on-hint = Where the design says nothing of it, it is as this kind
editor-own-kind-look = Look
editor-own-kind-create = Create
editor-own-kind-delete-title = Delete the kind “{ $name }”?
editor-own-kind-delete-message = { $count ->
    [0] No text is of it.
    [one] What is of it in one element stays as it is, and is set as text in documents.
   *[other] What is of it in { $count } elements stays as it is, and is set as text in documents.
}

## Citing, notes, and what is put into the text.

editor-cite-here = Cite a work here
editor-note = Note
editor-note-selection = Make the selection a note
editor-insert = Insert
editor-insert-part = Part
editor-spelling-checked = Spelling · checked as you write
editor-spelling-unchecked = Spelling · not checked
editor-equation = Equation
editor-table = Table…
editor-table-file = Table from a file…
editor-formula = Formula
editor-pointer = Cross-reference…
editor-refmark-title = Inline number
editor-refmark-label = Label
editor-refmark-placeholder = 3:16, 327a, 1094a1
editor-refmark-dialog-hint = The mark is no part of the words: spelling, search and the count of words pass over it. The document type says whether it is raised in the line or set in the margin.
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = image

## Choosing a work to cite.

editor-picker = Choose a reference
editor-picker-placeholder = Cite: author, title, year
editor-picker-search = Search references
editor-picker-results = References
editor-picker-in-project = In this document
editor-picker-recent = Recently added
editor-picker-empty = Your library is empty.
editor-picker-no-match = Nothing in your library holds these words.
editor-picker-type = Type to search your library.
editor-picker-new = New reference…
editor-picker-import = Import…

## A citation, and each work in it.

editor-citation = Citation
editor-citation-add = Add a work
editor-citation-add-purpose = Add a work to the citation
editor-citation-in-text = Author in the text: Nagy (1979)
editor-citation-remove = Remove the citation
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = Copy the citation
editor-citation-split = Part the words from the citation
editor-citation-split-hint = The words before and after become text of the line, and each work a citation of its own, with its page and nothing else
editor-citation-not-in-library = This reference is not in your library.
editor-citation-edit-reference = Edit the reference
editor-citation-before = Before
editor-citation-before-placeholder = see, cf.
editor-citation-after = After
editor-citation-after-placeholder = and passim
editor-citation-locator-kind = Kind of place
editor-citation-suppress-author = The author is named in my sentence: give the year only
editor-citation-remove-work = Remove this work
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = A citation cannot stand there
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = The reference could not be kept with the document
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = [reference not found]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (citation)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Page
editor-locator-chapter = Chapter
editor-locator-section = Section
editor-locator-paragraph = Paragraph
editor-locator-line = Line
editor-locator-verse = Verse
editor-locator-book = Book
editor-locator-volume = Volume
editor-locator-part = Part
editor-locator-column = Column
editor-locator-folio = Folio
editor-locator-figure = Figure
editor-locator-note = Note
editor-locator-number = Number
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Note { $number }
editor-note-place = Where the note stands
editor-note-place-format = Where the document type puts the notes
editor-note-place-foot = At the foot of the page
editor-note-place-end = At the end of the text
editor-note-placeholder = The text of the note

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = Words kind
editor-words-kind-now = Words kind: { $kind }
editor-marks = Marks
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = More
editor-marks-shown = Marks of whitespace
editor-breaks = Breaks and whitespace
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Enter key
editor-enter-paragraph = Paragraph break
editor-enter-line = Line break
editor-image = Image
editor-inline-number = Inline number…

## The numbering of lines, in two windows, and the side of the annotations (stage 2 of the contributors and the lines)
# The title of the window, and the item of the text's right-click menu that opens it.
editor-numbering-from-here = Line numbering from here
editor-numbering-from-here-item = Line numbering from here…
editor-numbering-of-line = Numbering of this line
editor-numbering-of-line-item = Numbering of this line…
# In the menu of a run's bracket.
editor-run-numbering = Line numbering…
# Count the lines of: every kind, or one kind of paragraph.
editor-numbering-only = Count the lines of
editor-numbering-every-kind = Every kind
editor-line-counted = Counted
editor-line-shown = Its number is shown
editor-line-shown-others = As the others are
editor-line-shown-always = Always
editor-line-shown-never = Never
# Named by the margin the annotation goes to.
editor-line-annotation-right = Annotation in the right margin
editor-line-annotation-left = Annotation in the left margin
editor-line-annotation-placeholder = A metre, another edition's number

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = Begins where the line before ended

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = None
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = Yellow
editor-highlight-green = Green
editor-highlight-blue = Blue
editor-highlight-pink = Pink
editor-highlight-orange = Orange
editor-highlight-purple = Purple
editor-highlight-grey = Grey
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = Another…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = Highlight colour

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = The language of the document

