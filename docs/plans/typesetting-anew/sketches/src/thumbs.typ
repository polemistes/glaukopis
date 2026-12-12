#let body = [It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.

However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered as the rightful property of some one or other of their daughters.

“My dear Mr. Bennet,” said his lady to him one day, “have you heard that Netherfield Park is let at last?”

Mr. Bennet replied that he had not.

“But it is,” returned she; “for Mrs. Long has just been here, and she told me all about it.”

Mr. Bennet made no answer.

“Do not you want to know who has taken it?” cried his wife, impatiently.

“You want to tell me, and I have no objection to hearing it.”

“Why, my dear, you must know, Mrs. Long says that Netherfield is taken by a young man of large fortune from the north of England; that he came down on Monday in a chaise and four to see the place, and was so much delighted with it that he agreed with Mr. Morris immediately; that he is to take possession before Michaelmas, and some of his servants are to be in the house by the end of next week.”]
#set text(lang: "en", region: "gb", font: "Libertinus Serif")
#let P(w, h, m, b, ..a) = page(width: w, height: h, margin: m, ..a, b)
#let T = [Pride and Prejudice]
// Novel
#P(125mm, 195mm, (x: 18mm, top: 19mm, bottom: 22mm), { set text(10.3pt); set par(justify: true, first-line-indent: 1.2em, leading: .56em, spacing: .56em); v(28mm); align(center, text(15pt, tracking: .12em, smallcaps[chapter one])); v(12mm); body })
// Manuscript
#P(210mm, 297mm, 25mm, { set text(12pt, font: "Liberation Serif"); set par(first-line-indent: 12mm, leading: 1.5em, spacing: 1.5em); align(center)[Chapter One]; v(8mm); body })
// Article
#P(210mm, 297mm, (x: 18mm, y: 22mm), { set text(10pt); align(center, { text(19pt, T); v(1mm); text(11pt)[Jane Austen]; v(5mm) }); set par(justify: true, first-line-indent: 1em, leading: .55em, spacing: .55em); columns(2, gutter: 8mm, { text(weight: "bold")[1#h(2mm)Chapter one]; v(1mm); body; body }) })
// Report
#P(210mm, 297mm, (left: 48mm, right: 24mm, y: 26mm), { set text(11pt, font: "Libertinus Sans"); text(26pt, weight: "bold", fill: rgb("#1f5673"), T); v(6mm); line(length: 100%, stroke: 1.2pt + rgb("#1f5673")); v(5mm); text(15pt, weight: "bold")[1#h(4mm)Chapter one]; v(2mm); set par(spacing: 1em, leading: .65em); body })
// Textbook
#P(185mm, 235mm, (left: 58mm, right: 18mm, y: 24mm), { set text(10.4pt); place(dx: -43mm, dy: 42mm, block(width: 34mm, text(font: "Libertinus Sans", 9pt)[*Netherfield Park*\ A house three miles from Longbourn.\ \ *A chaise and four*\ A carriage drawn by four horses.])); text(24pt, font: "Libertinus Sans", weight: "bold", fill: rgb("#1f5673"))[Chapter one]; v(6mm); set par(justify: true, first-line-indent: 1.2em, leading: .6em, spacing: .6em); body })
// Presentation
#P(254mm, 143mm, 18mm, { set text(font: "Libertinus Sans", fill: white); text(36pt, weight: "bold")[Chapter one]; v(5mm); set par(leading: .6em); text(25pt)[It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.] }, fill: rgb("#2e595c"))
// Poster
#P(297mm, 420mm, 24mm, { set text(fill: rgb("#f3ecdc")); set par(leading: .25em); text(112pt, font: "Libertinus Serif Display")[Pride and Prejudice]; v(12mm); text(40pt, style: "italic")[Jane Austen] }, fill: rgb("#7a3340"))
// Leaflet
#P(297mm, 210mm, 0mm, { set text(11pt); for i in range(3) { place(dx: i * 99mm, block(width: 99mm, height: 210mm, inset: 11mm, fill: if i == 2 { rgb("#e8dfc9") }, { if i == 2 { v(45mm); text(30pt, T) } else { set par(leading: .6em, justify: true); body } })) } })
