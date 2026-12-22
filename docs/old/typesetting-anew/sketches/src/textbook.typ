#let out = sys.inputs.at("out", default: "")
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
// The left page: the margin at the left.
#at(17mm, 15mm, 60mm, text(font: "Libertinus Sans", size: 8.4pt)[*62*])
#at(17mm, 15mm, 60mm, text(font: "Libertinus Sans", size: 8.4pt)[#hide[*62*]#box(width: 4mm)The Sea])
#at(60mm, 26mm, W)[
  #text(font: "Libertinus Sans", size: 25pt, weight: "bold", fill: blue)[The tides]
  #v(5mm)
  #first[Twice a day, along most of the world's coasts, the sea rises and falls. Fishermen and sailors have always known that the Moon has something to do with it, long before anyone could say what. High water comes about fifty minutes later each day, and so does the Moon.]

  The explanation was given by Newton in 1687. The Moon pulls at the Earth and at everything on it, but it pulls hardest at what is nearest. The water on the side that faces the Moon is drawn a little more than the Earth under it, and the Earth a little more than the water on the far side. So the sea is stretched into two bulges, one towards the Moon and one away from it.
  #hd[Why there are two high waters]
  #first[As the Earth turns, each place on the coast is carried through both bulges, and has high water twice in a little more than a day. Between them it passes through the low parts, and the water is low.]

  If the Earth were covered by one deep ocean, this would be nearly all there is to say. But the continents stand in the way. The water is held back, led through straits and piled up in bays, and the time and the height of the tide differ from one harbour to the next.

  There are even places with only one high water a day, and a few where the sea hardly moves at all. To know the tides of a harbour one must therefore measure them, and that has been done in the great ports for more than two hundred years. A float in a well beside the quay is joined to a pen, and the pen draws the rise and fall of the sea on a roll of paper, day and night.
  #v(3.5mm)
  #block(width: W, height: 48mm, fill: rgb("#eef4f5"), inset: 0mm, {
    place(left + horizon, dx: 8mm, line(length: 92mm, stroke: 0.4pt + gray))
    for d in range(4) { place(top + left, dx: 8mm + d * 23mm, dy: 5mm, line(angle: 90deg, length: 38mm, stroke: 0.3pt + luma(180))) }
    let pts = range(0, 185).map(i => (8mm + i * 0.5mm, 24mm - (13mm + 2mm * calc.sin(i * 1deg)) * calc.sin(i * 7.6deg)))
    place(top + left, curve(stroke: 1.6pt + blue, curve.move(pts.at(0)), ..pts.slice(1).map(p => curve.line(p))))
  })
  #v(1mm)
  #cap[*Figure 4.1.* The height of the water through two days: four high waters, each a little later than the one before.]
]
#at(17mm, 104mm, 36mm)[
  #block(below: 0.8em, text(font: "Libertinus Sans", size: 9pt, weight: "bold")[Key terms])
  #key[High water][The moment when the sea stands highest.]
  #key[Range][The difference in height between high and low water.]
  #key[Bulge][The part of the sea that is raised by the pull of the Moon.]
]
#pagebreak()
#at(108mm, 15mm, 60mm, align(right, text(font: "Libertinus Sans", size: 8.4pt)[The tides#box(width: 4mm)*63*]))
#at(17mm, 26mm, W)[
  #first[The greatest tides in the world are in the Bay of Fundy in Canada, where the difference between high and low water can be sixteen metres. The bay is shaped so that the water in it swings to and fro in about the same time as the tide itself, like a child on a swing who is pushed at the right moment.]

  In the Mediterranean there is almost no tide at all. The sea is nearly closed, and too little water can come and go through the Strait of Gibraltar before the tide has turned.

  Most coasts lie between the two. In the north of Norway the range is two to three metres, and in the far south of the country only some twenty centimetres, since the waves of the tide meet there and nearly put each other out.

  Where the water is forced through a narrow sound, the tide is felt as a current. At Saltstraumen, outside Bodø, four hundred million tonnes of water pass through a channel that is a hundred and fifty metres wide, four times a day. Boats wait for the quarter of an hour when it stands still.
  #if out == "" { hd[Reading a tide table] }
  #if out == "" [#first[A tide table gives the times of high and low water at one harbour for each day of the year. For other harbours nearby there is a list of how many minutes to add or take away. The wind and the weight of the air are not in the table: a storm from the sea can raise the water by a metre.]]
  #hd[Spring and neap]
  #if moved == "" [
  #first[The Sun raises tides too, less than half as high as those of the Moon. When Sun and Moon pull along the same line, at new and full moon, the two are added, and the tides are great. These are called spring tides.]

  When the Moon is in its quarters, the Sun pulls across it and takes something away. The range is then small, and the tides are called neap tides. Between the one and the other there is about a week.

  Twice a year, when day and night are equally long, the Sun stands over the equator and the spring tides are greater than at other times. If a storm comes on such a day, the water goes into the streets of towns that have stood dry for years.]
]
#if moved == "" { at(132mm, 27mm, 36mm, { pic(36mm, 46mm, "Photograph"); v(1mm); cap[*Figure 4.2.* The Bay of Fundy at low water.] }) } else { at(17mm, 163mm, 151mm, { pic(151mm, 52mm, "Photograph"); v(1mm); cap[*Figure 4.2.* The Bay of Fundy at low water.] }) }
#if sys.inputs.at("try", default: "") != "" { at(135mm, 146mm, 30mm)[
  #block(below: 0.8em, text(font: "Libertinus Sans", size: 9pt, weight: "bold", fill: rgb("#9a6a1c"))[Try it yourself])
  #par(first-line-indent: 0pt, justify: false, text(font: "Libertinus Sans", size: 8.4pt)[Find the tide table of the harbour nearest to you.\ \ When is high water today? How much later is it tomorrow?\ \ Was the Moon full, new, or between the two last week?])
] }
#if out != "" { at(132mm, 103mm, 36mm)[
  #block(below: 0.7em, text(font: "Libertinus Sans", size: 10pt, weight: "bold", fill: blue)[Reading a tide table])
  #par(first-line-indent: 0pt, justify: false, text(font: "Libertinus Sans", size: 8.4pt)[A tide table gives the times of high and low water at one harbour for each day of the year. For other harbours nearby there is a list of how many minutes to add or take away. The wind and the weight of the air are not in the table: a storm from the sea can raise the water by a metre.])
] }
