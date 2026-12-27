# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = A file to bring in
documents-filter = Text files
documents-filter-all = All files
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Import into “{ $name }”
documents-title-element = Import into this element
documents-title-project = Import a document
documents-reading = Reading { $file }…
documents-no-pandoc = Files of this kind are read by Pandoc, which is not installed or could not be found. Where it is can be said in the settings.
documents-unread = The file could not be read.
documents-title = Title
# What a document made of a file is called when the file has no title.
documents-untitled = Untitled

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Document type
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Heading { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Leave out the numbers ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = no name

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Part
   *[other] Parts
}
documents-words = { $count ->
    [one] Word
   *[other] Words
}
documents-notes = { $count ->
    [one] Note
   *[other] Notes
}
documents-figures = { $count ->
    [one] Image
   *[other] Images
}
documents-tables = { $count ->
    [one] Table
   *[other] Tables
}
documents-equations = { $count ->
    [one] Equation
   *[other] Equations
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Works among your references are cited { $cited ->
        [1] once
        [2] twice
       *[other] { $cited } times
    }.
documents-cited-not-in-library = Works that are not among your references are cited { $missing ->
        [1] once
        [2] twice
       *[other] { $missing } times
    }.
documents-cited-both = Works among your references are cited { $cited ->
        [1] once
        [2] twice
       *[other] { $cited } times
    }, works that are not among them { $missing ->
        [1] once
        [2] twice
       *[other] { $missing } times
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] One citation was found.
   *[other] { $count } citations were found.
}
documents-found-made = { $count ->
    [one] One citation was found, made by a reference manager.
   *[other] { $count } citations were found, all made by a reference manager.
}
documents-found-some-made = { $count } citations were found, { $made } of them made by a reference manager.
documents-at-once = Convert Zotero citations of works among your references
documents-go-through-element = Go through the citations when the file is brought in
documents-go-through-project = Go through the citations when the document is made

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Notes
documents-making = Bringing the file in…
documents-make-element = Import
documents-make-project = Make the document
documents-failed = The file could not be brought in.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = From { $name }
