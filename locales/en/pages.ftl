# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = Pages
# A page, as it is told to those who cannot see it.
pages-page = Page { $number }
# After the field with the number of the page in view: "12 of 340".
pages-of = of { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = Go to a page
pages-not-made = The pages could not be made

## How the pages are shown.

pages-zoom = Zoom
# The size of the pages against their size on paper.
pages-percent = { $percent } %
pages-larger = Larger pages
pages-smaller = Smaller pages
pages-fit-width = Fit the width
# As large as a page can be with all of it seen.
pages-whole = Whole page
# One page under another, against two beside each other as in an open book.
pages-one = One page
pages-two = Two pages

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
    [one] { $count } remark
   *[other] { $count } remarks
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = Page { $page }: the image “{ $name }” is not there
# The same, of a picture that has no name.
pages-picture-gone-nameless = Page { $page }: the file of an image is not there
# A box on a page has more text than it has room for. The box is called by its name in the design of the page.
pages-too-much = Page { $page }: more than there is room for in “{ $box }”
pages-works-gone = { $count ->
    [one] { $count } work cited was not found, neither in the library nor in the document.
   *[other] { $count } works cited were not found, neither in the library nor in the document.
}

## What is taken of a page by clicking it. Over it stands a small bar with the
## path to it from outside in, "Page 3 > Text > Paragraph > Line", and under
## that what it is like: "Size 10.5 pt". One word each, or two.

# The bar itself, told to those who cannot see it.
pages-taken = What is chosen on the page
# The empty edges of a page. The inner one is at the spine, where two pages face each other.
pages-margin-inner = Inner margin
pages-margin-outer = Outer margin
pages-margin-left = Left margin
pages-margin-right = Right margin
pages-margin-top = Top margin
pages-margin-foot = Bottom margin
# The part of a page that the running text stands in.
pages-box-text = Text
# Another part of a page with something in it: the number of the page, the notes, a picture.
pages-box = Box
pages-thing-paragraph = Paragraph
pages-thing-heading = Heading
pages-thing-note = Note
# The text at an image that says what it is.
pages-thing-caption = Caption
pages-thing-picture = Image
pages-thing-formula = Formula
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = Words in the margin
# A line of a paragraph.
pages-line = Line
pages-word = Word
# The space between two words.
pages-space = Space

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = Font
# How large the letters, a page, a box or an image is.
pages-size = Size
pages-line-spacing = Line spacing
# Of a margin, and of the space between two words.
pages-width = Width
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = Spaces
pages-tight = Tight
pages-normal = Normal
pages-open = Open
# Before what a box has in it: "Contains Notes". A part of the writer's own stands there by its name.
pages-carries = Contains
pages-carries-text = Text
pages-carries-notes = Notes
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = Name
pages-carries-picture = Image
pages-carries-number = Page number
# Words that stand alike on many pages, as the title of the book at their top.
pages-carries-words = Words of its own
pages-carries-nothing = Nothing
# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm
