// The pages of the sketches from 29 on: a book in parts, with its contents, and a poster with empty boxes.
#let what = sys.inputs.at("what", default: "spread")
#let num = sys.inputs.at("num", default: "Chapter 2")
#let blue = rgb("#1f5673")
#let W = 156mm
#let H = 234mm
#let sans(s, b, ..m) = text(font: "Libertinus Sans", size: s, ..m, b)
#set page(width: W, height: H, margin: 0mm)
#set text(font: "Libertinus Serif", size: 10.6pt, lang: "en", region: "gb")
#set par(justify: true, leading: 0.63em, spacing: 0.63em, first-line-indent: 1.2em)
#let at(x, y, w, b) = place(top + left, dx: x, dy: y, block(width: w, b))
#let first(b) = par(first-line-indent: 0pt, b)
#let hd(t) = block(above: 1.7em, below: 0.8em, text(weight: "bold", size: 12pt, t))
#let head(l, r) = at(22mm, 13mm, 112mm, sans(8.6pt)[#l #h(1fr) #r])
#let tides = [
  #first[#smallcaps[Twice a day, along] most of the world’s coasts, the sea rises and falls. Fishermen and sailors have always known that the Moon has something to do with it, long before anyone could say what. High water comes about fifty minutes later each day, and so does the Moon.]

  The explanation was given by Newton in 1687. The Moon pulls at the Earth and at everything on it, but it pulls hardest at what is nearest. The water on the side that faces the Moon is drawn a little more than the Earth under it, and the Earth a little more than the water on the far side. So the sea is stretched into two bulges, one towards the Moon and one away from it.
]
#if what == "spread" [
  #head[6][The Sea]
  #at(22mm, 24mm, 112mm)[
    #first[The winds come from the same quarter for weeks on end, and the people of the coast have names for each of them. The one that comes in from the open sea in autumn is the most feared, since it piles the water up in the bays and will not let it out again.]

    Nobody goes out then who does not have to. The boats are drawn far up, and stones are laid in them. Those who live nearest to the shore carry what they own to the house of a neighbour higher up, and sit there together until the water has turned.
    #hd[1.2 #h(2mm) What the cold does]
    #first[In winter the sea is warmer than the land. The air over it rises, and colder air comes down through the valleys to take its place, so that the wind blows out from the land for most of the season.]

    It smokes where the cold air meets the water. The smoke lies low and white, and a boat can be lost in it within sight of its own harbour. In such weather a bell is rung from the quay, or a horn is blown, a long and two short, until all have come in.

    When it clears, it clears at once. Then the islands stand up out of the sea as if they had been lifted, and seem so near that one could count the windows of the houses.
  ]
  #pagebreak()
  #at(22mm, 44mm, 112mm)[
    #set par(first-line-indent: 0pt)
    #if num == "" [#text(size: 21pt, weight: "bold")[The tides]#v(9mm)] else if num.starts-with("Chapter") [#sans(11pt, fill: luma(90), tracking: 0.04em)[#num]#v(1mm)#text(size: 21pt, weight: "bold")[The tides]#v(9mm)] else [#text(size: 21pt, weight: "bold")[#num #h(3mm) The tides]#v(9mm)]
    #set par(first-line-indent: 1.2em)
    #tides
    #hd[2.1 #h(2mm) Why there are two high waters]
    #first[As the Earth turns, each place on the coast is carried through both bulges, and has high water twice in a little more than a day. Between them it passes through the low parts, and the water is low.]

    If the Earth were covered by one deep ocean, this would be nearly all there is to say. But the continents stand in the way. The water is held back, led through straits and piled up in bays, and the time and the height of the tide differ from one harbour to the next.
  ]
  #at(22mm, 216mm, 112mm, align(center, sans(8.6pt)[7]))
]
#if what == "contents" [
  #let e(n, t, p, ..m) = block(above: 0.95em, below: 0.95em, par(first-line-indent: 0pt, [#box(width: 8mm, n)#t#h(1fr)#p]))
  #let pt(t) = block(above: 2em, below: 1em, align(center, sans(10.5pt, tracking: 0.05em, weight: "bold", t)))
  #at(26mm, 34mm, 104mm)[
    #align(center, text(size: 19pt, weight: "bold")[Contents])
    #v(9mm)
    #e[][Preface][v]
    #v(2mm)
    #e[1][Introduction][1]
    #pt[Part I. Northern waters]
    #e[2][The tides][15]
    #e[3][The winds][41]
    #e[4][The sea in winter][66]
    #pt[Part II. Southern waters]
    #e[5][The currents][93]
    #e[6][The shores][118]
    #v(2mm)
    #e[7][The river mouths][140]
    #e[A][Winds by name][163]
    #e[][Bibliography][171]
  ]
  #at(22mm, 216mm, 112mm, align(center, sans(8.6pt)[iii]))
]
#if what == "fit" [
  #let small = sys.inputs.at("small", default: "1")
  #head[8][The tides]
  #at(22mm, 24mm, 68mm)[
    #first[How hard the Moon pulls can be reckoned. What matters is not the pull itself but how much it differs from one side of the Earth to the other, and that falls off with the third power of the distance.]
    #v(2mm)
    #let f = $ Delta g = (2 G M r) / d^3 = (2 dot 6.674 dot 10^(-11) dot 7.35 dot 10^22 dot 6.37 dot 10^6) / (3.84 dot 10^8)^3 $
    #block(width: 68mm, align(center, if small == "1" { scale(72%, reflow: true, f) } else { f }))
    #v(2mm)
    #first[It comes to about a ten-millionth of the weight of a thing. A ship of ten thousand tonnes is lighter by one kilogram when the Moon stands over it, and nobody on board can tell.]

    But the sea is large, and it is the whole of it that is drawn, a little from each place. The water gathers from thousands of kilometres, and what is nothing in a glass is half a metre in the open ocean, and many times that where the land closes in on it.

    The Sun does the same. It is far heavier, but also far away, and since the distance counts three times over, its part is less than half of the Moon’s.
    #hd[2.2 #h(2mm) Spring and neap]
    #first[When Sun and Moon pull along the same line, at new and full moon, the two are added, and the tides are great. These are called spring tides. A week later the two pull across each other, and the water hardly moves.]
  ]
  #let box-text = [#text(weight: "bold")[A tide table]\
    A tide table gives the times of high and low water at one harbour for each day of the year. For other harbours nearby there is a list of how many minutes to add or take away.
    #v(1.2mm)
    The wind and the weight of the air are not in the table: a storm from the sea can raise the water by a metre, and a high pressure that lies for long can hold it down by a hand’s breadth.
    #v(1.2mm)
    The heights are told from the lowest water there can be. So a chart that says two metres at a rock has two metres there on the worst day of the year, and more on all the others.]
  #place(top + left, dx: 97mm, dy: 24mm, block(width: 41mm, height: 88mm, fill: rgb("#e8efec"), inset: 3.2mm, { set par(justify: false, first-line-indent: 0pt, leading: 0.55em); sans(if small == "1" { 8.3pt } else { 8.3pt }, box-text) }))
]
