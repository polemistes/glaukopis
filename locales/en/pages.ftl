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
