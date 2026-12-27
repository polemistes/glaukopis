# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Name of the element
text-grip = Move or change this element
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Under “{ $name }”
text-drop-after = After “{ $name }”
text-drop-before = Before “{ $name }”
text-make-paragraph-element = Make the paragraph an element
text-make-selection-element = Make the selection an element
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Show on the page
text-paragraph-holds = The paragraph holds { $things } and was not made an element
text-selection-holds = What is selected holds { $things } and was not made an element
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = a citation
text-holds-footnote = a note
text-holds-math = a formula
text-holds-refmark = an inline number
text-holds-crossref = a cross-reference
text-holds-field = a field
text-holds-linemark = a number or words in the margin
text-holds-other = something a name cannot hold
text-join = Join to the element above
text-open-as-map = Enter

## Associations, in the margin

text-associations = Associations
text-outline = Outline
text-outline-between = Between the outline and the text
text-go-to = Go to “{ $name }”
text-add-label = Add a label…
text-change-label = Change the label…
text-remove-association = Remove the association
text-hint-linking = Click the name of the element to associate with · { $esc } to leave it

## Under the text

text-notes = { $count ->
    [one] { $count } note
   *[other] { $count } notes
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } new element · { $alt }+{ $shift }+{ $enter } one under it · { $at } cite
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } make the paragraph an element · { $alt }+{ $shift }+{ $enter } one under it · { $at } cite
text-keys-selection = { $alt }+{ $enter } make the selection an element · { $alt }+{ $shift }+{ $enter } one under it · { $at } cite

## Fewer words, stage 2 (agent "chrome")

# A clone in the text: the original's name is shown in bold where the variable stands.
text-clone = Clone of { $name }
text-clone-go = Go to the original
text-unfold = Unfold this element
text-fold-this = Fold this element
text-unfold-all-under = Unfold all sub-elements
text-fold-all-sub = Fold all sub-elements
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Unfold · with Shift, all sub-elements as well
text-fold-this-shift = Fold this element · with Shift, unfold all sub-elements
# The buttons of the outline.
text-outline-unfold = Unfold sub-elements
text-outline-fold-sub = Fold sub-elements
