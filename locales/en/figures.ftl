# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Image
figures-width = Width
figures-width-third = A third
figures-width-half = Half
figures-width-three-quarters = Three quarters
figures-width-whole = Whole
figures-width-of-row = Of the width of the text; the others beside it give way.
figures-width-of-text = Of the width of the text, in the document.
figures-shows = Shows
figures-shows-placeholder = In words, for those who cannot see it
figures-another-picture = Another image…
figures-remove = Remove the image
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = An image
# What the files that can be chosen there are called.
figures-picture-files = Images

## The images of the library, as the text reads them.

figures-picture-not-taken = The image could not be added
figures-picture-not-kept = What was said of the image could not be kept

## Where a figure, a table or an equation stands.

figures-stands = Stands
figures-stands-in-row = beside others, in a row
figures-stands-alone = By itself again
# Said of the choices of where it stands; the kind is figure (an image), table or equation.
figures-stands-where = Where the { $kind ->
        [figure] image
        [table] table
       *[equation] equation
    } stands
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
figures-flows-where = Whether the text flows around the { $kind ->
        [figure] image
        [table] table
       *[equation] equation
    }
figures-flow-format = As the document type
figures-flow-around = Flows around it
figures-flow-apart = Stands apart
figures-flow-at-side = The text flows around what stands at a side.
figures-beside = Put it beside the one before it

## A formula in the line, and an equation on a line of its own.

figures-formula = Formula
figures-equation = Equation
figures-formula-field = The formula, in the notation of TeX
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

figures-sign-raised = Raised
figures-sign-lowered = Lowered
figures-sign-fraction = Fraction
figures-sign-root = Root
figures-sign-sum = Sum
figures-sign-integral = Integral
figures-sign-brackets = Brackets that grow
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
figures-sign-infinity = Without end
figures-sign-words = Words within a formula
figures-may-break = May break here
figures-may-break-not-here = A formula cannot break within a fraction, braces or brackets that grow.

## Cross-references to a figure, a table, an equation or a part.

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
figures-go-to = Go to what it refers to
figures-pointed-gone = What this refers to is no longer in the document
figures-point-elsewhere = Refer to something else…

## Choosing what a cross-reference refers to.

figures-targets = Choose what to refer to
figures-targets-placeholder = Refer to an image, a table, an equation, a part
figures-targets-search = Search what can be referred to
figures-targets-results = What can be referred to
figures-targets-figures = Images
figures-targets-tables = Tables
figures-targets-equations = Equations
figures-targets-parts = Parts of the document
figures-targets-figure-unsaid = An image of which nothing is said
figures-targets-table-unsaid = A table of which nothing is said
figures-targets-no-match = Nothing in the document answers to these words.
figures-targets-none = There is nothing to refer to yet: no image, no table, no numbered equation, no part with a name.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = By its page number
figures-targets-hint = A cross-reference follows what it refers to: its number, and what the document type calls it.

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = The image is not on this device
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = The image could not be read: { $reason }
figures-caption-placeholder = What is said of the image

# One place for files (ADR 0070): the kind of an image that is a drawing.
figures-kind-svg = SVG, a drawing

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Versions
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }

## The label of an image or a table, which is printed before what is said of it with its number: “Figure 1”, “Map 2”.

figures-label = Label
figures-label-none = No label
figures-label-figure = Figure
figures-label-table = Table
# A label of one's own is written, and is then among the labels of the document.
figures-label-new = New label…
figures-label-new-placeholder = A label of your own, as “Map”
# The first choice, where all of a kind are said to have a label: $kind is figure (images), table or equation (formulas); $label is that label.
figures-label-as-for-all = As for all { $kind ->
        [figure] images
        [table] tables
       *[equation] formulas
    }: { $label }
# The number of an equation, which is its label.
figures-number = Number
figures-number-it = Numbered
figures-number-none = Not numbered
