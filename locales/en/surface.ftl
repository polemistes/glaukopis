## The surface of an element (record 0143): what stands under it as cards and columns, moved about.

surface-of = The surface of “{ $name }”
surface-empty = Nothing stands under this element yet.
surface-show-all = Show it all
# Under the name of a column: how many it holds, at every depth.
surface-column-count = { $count ->
    [one] 1
   *[other] { $count }
}
# Ctrl+Shift+G on an element with text of its own, which taking it apart would lose.
surface-has-text = It has text of its own, and is not taken apart.
