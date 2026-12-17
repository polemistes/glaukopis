# What the types wanted that the window cannot say

Step 29, the third wave: the types that come with Glaukopis are made of what a writer can say through the window, over
the plain type. What a type wanted and the window cannot say is not in its file, but here: each thing, which type wanted
it, and what it would take. The session decides of each whether a writer should be able to say it.

## The single sheets, the magazine, the picture book, the presentation, the screenplay, the play, the poems (H)

1. **The text of an other part in a style of its own** (`parts/<id>/text`). The letter's signature (its room before it,
   42 points), the play's list of characters (each name hanging) and its setting, the screenplay's title page (the
   writer's address at the foot: now the room before the first paragraph after the title block, which the window can
   say), and the book cover's blurb and what is said of the author (now said by the box they are dragged into). Would
   take: a line *Text* among the lines of an other part in the Levels panel, a style of its paragraphs, as *First
   paragraph* is of the first.
2. **A paragraph after one of a kind** (`<style>-after-<kind>`), where the plain design says nothing of it, and more of
   one than what the plain design says of it. The magazine's large first letter after a standfirst
   (`text-after-standfirst`) and after the title block of the cover (`text-after-title-page`, of which only the room
   before can be said), and the attribution under a pull quote (`attribution-after-pull-quote`). Would take: the core
   to tell the path of every setting of a paragraph that stands after another, and the panel to offer *after …* as a
   place where it is said, beside *for all like this*.
3. **The entry of a level or an other part in a contents by its id** (`contents-<id>`). The poems wanted the parts
   centred by their number alone and the poems under them; the magazine its articles. An entry is said by how deep it
   stands (`contents-1`, `contents-2`), so an other part at the top, as the acknowledgements, has the entry of a part.
   Would take: a fourth look in the Levels panel, *Entry*, as *Number*, *Name* and *First paragraph* are.
4. **Lines in the words of a box.** The letter's sender, three lines: name, place and address. Made three boxes, one
   under the other, so that a place left empty leaves its line. Would take: a new line in the field of words.
5. **A frame that waits for an image, or for an element, drawn in the window.** The poster, the leaflet, the book cover,
   the letter, the magazine and the picture book have them from their type; *Add* draws a box that carries nothing,
   and a picture asks for one. Would take: *Frame for an image* and *Frame for an element* under *Add*.
6. **Where a name begins in a document without levels**: *where it comes* cannot be said of `level-1`, which the plain
   design begins on a page (the window offers a new page, a right-hand page and a left-hand page). So every type has
   at least one level, and the single sheets have *Section*. Would take: *where it comes* among the choices of
   *Begins* in the panel of an element.
7. **What every name has, said once** (`heading`). The magazine's names in its sans, the play's centred and not bold:
   said of each level and other part by itself. Would take: *All levels* in the Levels panel, saying what each says
   where it says nothing of its own.

## The books and what is handed in (G)

The academic book, non-fiction, the novel, the collection of stories, the textbook, the thesis, the report, the article,
the paper, the manuscript, the manuscript of a novel, the short story, the blog post and the news article.

1. **A style based on another** (`styles/<name>/based`). Every type had its other parts based on a style of its own
   that was based on the chapter's (`heading-front`, `heading-plain`), the entries of a contents based on one another,
   and the non-fiction's title of the notes at the end on that of all names. Now said by *Like* where it is a level's
   look, and else each style said whole by itself. Would take: a line *Based on* among everything about a style, which
   the core has (`based`).
2. **A size that follows the text's** (`scale`, `lineScale`). Every type said the sizes of its names, notes, captions
   and quotations as a part of the size of its text, so that they followed it where the text was made larger. The
   window says sizes in points, and the types now say them so: a writer who makes the text larger makes the names
   larger by hand. Would take: a size said as a part of the text's in the field of a size (*120 %*), which the core
   reads already.
3. **The entry of a level in a contents** (as H's 3). The academic book, non-fiction, the novel, the textbook and the
   thesis had their parts centred in small capitals and their chapters with the number at a tab (`contents-part`,
   `contents-chapter`, `contents-section`); now `contents-1` to `contents-3`, by how deep an entry stands, so that a
   chapter at the top of a book without parts has the entry of a part.
4. **What every name has, said once** (as H's 7). The novel's names all centred in small capitals and the report's all
   in a sans and its colour, each said of each level by itself; the report's choice of a font says the font of each.
5. **A paragraph after one of a kind** (as H's 2). The academic book's authors of a title block under a chapter
   (`title-page-authors-after-heading-chapter`), which stood at the left in italics; now as those of any title block.

Found on the way, no wish of a type: `heading-appendix` in the plain design (`pages/plain.json`) is based on `heading-1`,
and a style that says what it is based on is based on that and not on the level an other part is *like*: so an appendix
like a chapter does not look like one. Its `based` should go from the plain design.
