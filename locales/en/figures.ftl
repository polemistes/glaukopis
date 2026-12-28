# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Image
figures-width = Width
figures-width-third = A third
figures-width-half = Half
figures-width-three-quarters = Three quarters
figures-width-whole = Whole
figures-shows = Description
figures-shows-placeholder = Describe the image
figures-another-picture = Another image…
figures-remove = Remove the image
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Caption
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Short caption
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Choose an image
# What the files that can be chosen there are called.
figures-picture-files = Images

## The images of the library, as the text reads them.

figures-picture-not-taken = The image could not be added
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = An image cannot stand here
figures-picture-not-kept = The caption could not be kept

## Where a figure, a table or an equation stands.

figures-stands = Stands
figures-stands-in-row = beside others, in a row
figures-stands-alone = By itself again
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Position
    }
figures-side-format = As the document type
figures-side-left = Left
figures-side-middle = Middle
figures-side-right = Right
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = The document type has { $kind ->
        [figure] images
        [table] tables
       *[equation] equations
    } { $side ->
        [left] to the left
        [right] to the right
       *[center] in the middle
    }{ $flow ->
        [around] , with the text flowing around them
        [apart] , apart from the text
       *[none] {""}
    }.
figures-text = Text
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Text wrap
    }
figures-flow-format = As the document type
figures-flow-around = Flows around it
figures-flow-apart = Stands apart
figures-beside = Put it beside the one before it

## A formula in the line, and an equation on a line of its own.

figures-formula = Formula
figures-equation = Equation
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = An equation cannot stand here
figures-formula-field = Formula (TeX)
figures-formula-empty = What is written is shown here as it will stand.
figures-formula-hint = Written as in TeX. Enter when done, Escape to leave it as it was.
figures-equation-hint = Written as in TeX. Enter when done, Shift+Enter for a new line, Escape to leave it as it was.
figures-formula-unread = The formula could not be read.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Formulas cannot be shown: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = formula
figures-equation-blank = An equation

## What can be put into a formula by pressing.

figures-sign-raised = Superscript
figures-sign-lowered = Subscript
figures-sign-fraction = Fraction
figures-sign-root = Root
figures-sign-sum = Sum
figures-sign-integral = Integral
figures-sign-brackets = Large brackets
figures-sign-alpha = alpha
figures-sign-beta = beta
figures-sign-gamma = gamma
figures-sign-lambda = lambda
figures-sign-pi = pi
figures-sign-sigma = sigma
figures-sign-less-or-equal = Less than or equal
figures-sign-greater-or-equal = Greater than or equal
figures-sign-not-equal = Not equal
figures-sign-nearly-equal = Nearly equal
figures-sign-times = Times
figures-sign-plus-or-minus = Plus or minus
figures-sign-arrow = Arrow
figures-sign-infinity = Infinity
figures-sign-words = Text
figures-may-break = May break here
figures-may-break-not-here = A formula cannot break within a fraction, braces or brackets that grow.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Shown as
figures-form-full = The word and the number
figures-form-number = The number alone
figures-form-equation = The number as it stands by the equation
figures-form-its-number = Its number
figures-form-its-name = Its name
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Its page number
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = page of { $what }
# The same of words in a text that are made a target.
figures-page-of-words = page of “{ $words }”
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } at “{ $words }”
figures-go-to = Go to what it refers to
figures-pointed-gone = What this refers to is no longer in the document
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = What this refers to has no number
figures-point-elsewhere = Refer to something else…

## Choosing what a cross-reference refers to.

figures-targets = Choose what to refer to
figures-targets-placeholder = Image, table, equation, part or place in the text
figures-targets-search = Search what can be referred to
figures-targets-results = Results
figures-targets-figures = Images
figures-targets-tables = Tables
figures-targets-equations = Equations
figures-targets-parts = Parts of the document
figures-targets-words = Places in the text
figures-targets-figure-unsaid = An image without a caption
figures-targets-table-unsaid = A table without a caption
figures-targets-no-match = No matches
figures-targets-none = There is nothing to refer to yet: no image, no table, no numbered equation, no part with a name, no words made a target.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = By its page number

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Page number
figures-field-pages = Number of pages
figures-field-title = Title
figures-field-subtitle = Subtitle
figures-field-author = Author
figures-field-date = Date
figures-field-place = Place
figures-field-affiliation = Affiliation
figures-field-email = E-mail
figures-field-publisher = Publisher
figures-field-edition = Edition
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Page of the next box
figures-field-previous = Page of the previous box
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Pages of the notes
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Count
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level } name
figures-field-level-number = { $level } number
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Level { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Name
figures-field-number = Number
# Over how a count can be written: 1, i, a.
figures-field-written = Written as
# Which field it is, in the menu of a field in the text.
figures-field-shows = Shows
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Before and after…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Before and after { $field }
figures-field-before = Before
figures-field-after = After

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = The image is not on this device
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = The image could not be read: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Versions
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
