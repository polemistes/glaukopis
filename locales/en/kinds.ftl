# The parts of the writer's own: what an element is in the document (a chapter, a scene, a character…), each with a name and a colour. The messages are named kinds, as the code names them; to the writer an element has a part, and kinds are those of paragraphs and of words.

kinds-kind = Part
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: no part
kinds-title = Parts of elements
kinds-subtitle = What the elements of this document can be: as many parts of your own as the work needs, each with a colour.
kinds-new = New part
kinds-new-ellipsis = New part…
kinds-change = Change the part
kinds-manage = Parts of this document…
kinds-none-of-them = None
kinds-none = No parts of your own yet. A part is what an element is in the document: a chapter, a scene, an abstract, an appendix, or one of your own with a name and a colour.
kinds-name = Name
kinds-name-placeholder = Chapter, scene, character…
kinds-name-taken = There is a part of that name already.
kinds-colour = Colour
kinds-colour-teal = Teal
kinds-colour-amber = Amber
kinds-colour-violet = Violet
kinds-colour-rose = Rose
kinds-colour-green = Green
kinds-colour-blue = Blue
kinds-colour-rust = Rust
kinds-colour-olive = Olive
kinds-colour-slate = Slate
kinds-colour-plum = Plum
kinds-template = Text to begin with
kinds-template-placeholder = Appearance
    Wants
    Fears
kinds-template-hint = An element without text that is made this part begins with these lines, one paragraph each.
kinds-begins = An element that is this part writes in
kinds-begins-hint = The text begins in this kind of paragraph, where the element has none yet
kinds-create = Create
kinds-elements = { $count ->
    [one] { $count } element
   *[other] { $count } elements
}
kinds-delete-title = Delete the part “{ $name }”?
kinds-delete-message = { $count ->
    [0] No element is this part.
    [one] The one element that is this part will have no part.
   *[other] The { $count } elements that are this part will have no part.
}
kinds-based-on = In the document
kinds-based-on-none = Nothing in particular
kinds-based-on-hint = What an element that is this part is when printed: an abstract, an appendix, a page of its own. One that is nothing in particular is printed as an ordinary section.
