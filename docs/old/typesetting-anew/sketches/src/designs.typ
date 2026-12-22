#let moved = sys.inputs.at("moved", default: "")
#set page(width: 185mm, height: 235mm, margin: 0mm)
#set text(font: "Libertinus Serif", size: 10.4pt, lang: "en", region: "gb")
#set par(justify: true, leading: 0.62em, spacing: 0.62em, first-line-indent: 1.2em)
#let blue = rgb("#1f5673")
#let W = 108mm
#let at(x, y, w, b) = place(top + left, dx: x, dy: y, block(width: w, b))
#let hd(t) = block(above: 1.5em, below: 0.7em, text(font: "Libertinus Sans", weight: "bold", size: 12pt, fill: blue, t))
#let first(b) = par(first-line-indent: 0pt, b)
#let pic(w, hh, t) = block(width: w, height: hh, fill: rgb("#b9cdd3"), align(center + horizon, text(font: "Libertinus Sans", size: 9pt, fill: rgb("#3d5963"), t)))
#let cap(t) = text(font: "Libertinus Sans", size: 8.2pt, t)
#let key(a, b) = block(below: 0.7em, par(first-line-indent: 0pt, justify: false, text(font: "Libertinus Sans", size: 8.4pt)[#strong(text(fill: blue, a))\ #b]))
#let foot(n, r: false) = none
#let opening(dy) = { at(0mm, 0mm, 185mm, pic(185mm, 104mm, [])); at(60mm, 72mm, W, text(font: "Libertinus Sans", size: 34pt, weight: "bold", fill: white)[The tides]); at(0mm, 48mm, 185mm, align(center, text(font: "Libertinus Sans", size: 9pt, fill: rgb("#3d5963"))[Photograph])) }
#let T1 = [
  #first[Twice a day, along most of the world's coasts, the sea rises and falls. Fishermen and sailors have always known that the Moon has something to do with it, long before anyone could say what. High water comes about fifty minutes later each day, and so does the Moon.]

  The explanation was given by Newton in 1687. The Moon pulls at the Earth and at everything on it, but it pulls hardest at what is nearest. The water on the side that faces the Moon is drawn a little more than the Earth under it, and the Earth a little more than the water on the far side. So the sea is stretched into two bulges, one towards the Moon and one away from it.
  #hd[Why there are two high waters]
  #first[As the Earth turns, each place on the coast is carried through both bulges, and has high water twice in a little more than a day. Between them it passes through the low parts, and the water is low.]

]
#let T2 = [
  #first[The greatest tides in the world are in the Bay of Fundy in Canada, where the difference between high and low water can be sixteen metres. The bay is shaped so that the water in it swings to and fro in about the same time as the tide itself, like a child on a swing who is pushed at the right moment.]

  In the Mediterranean there is almost no tide at all. The sea is nearly closed, and too little water can come and go through the Strait of Gibraltar before the tide has turned.

  Most coasts lie between the two. In the north of Norway the range is two to three metres, and in the far south of the country only some twenty centimetres, since the waves of the tide meet there and nearly put each other out.

  Where the water is forced through a narrow sound, the tide is felt as a current. At Saltstraumen, outside Bodø, four hundred million tonnes of water pass through a channel that is a hundred and fifty metres wide, four times a day. Boats wait for the quarter of an hour when it stands still.
]
// 1: the page as it would be. 2 to 6: the designs, small.
#opening(0mm)
#at(60mm, 116mm, W)[#T1
  If the Earth were covered by one deep ocean, this would be nearly all there is to say. But the continents stand in the way. The water is held back, led through straits and piled up in bays, and the time and the height of the tide differ from one harbour to the next.

  There are even places with only one high water a day, and a few where the sea hardly moves at all. To know the tides of a harbour one must therefore measure them, and that has been done in the great ports for more than two hundred years. A float in a well beside the quay is joined to a pen, and the pen draws the rise and fall of the sea on a roll of paper, day and night.
]
#at(17mm, 150mm, 36mm)[
  #block(below: 0.8em, text(font: "Libertinus Sans", size: 9pt, weight: "bold")[Key terms])
  #key[High water][The moment when the sea stands highest.]
  #key[Range][The difference in height between high and low water.]
]
#pagebreak()
#at(60mm, 26mm, W, { T1; T2 }); #at(17mm, 26mm, 34mm, pic(34mm, 40mm, []))
#pagebreak()
#at(60mm, 26mm, W, { text(font: "Libertinus Sans", size: 25pt, weight: "bold", fill: blue)[The tides]; v(8mm); T1 }); #at(17mm, 104mm, 34mm, key[High water][The moment when the sea stands highest.])
#pagebreak()
#opening(0mm)
#at(60mm, 116mm, W, T1)
#pagebreak()
#at(0mm, 0mm, 185mm, pic(185mm, 235mm, []))
#pagebreak()
#at(17mm, 26mm, 151mm, columns(2, gutter: 7mm, { T1; T2; T1 }))
