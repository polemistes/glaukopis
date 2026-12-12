#let k = float(sys.inputs.at("k", default: "0"))
#set page(width: 297mm, height: 420mm, margin: 0mm, fill: rgb("#12444a"))
#set text(font: "Libertinus Sans", fill: rgb("#f3ecdc"))
#for i in range(22) { place(top + left, dy: 226mm + i * 9mm - i * i * 0.1mm, rect(width: 297mm, height: 0.4mm + i * 0.28mm, fill: rgb("#2c7377"))) }
#place(top + left, dx: 22mm, dy: 22mm, text(24pt, tracking: 0.04em)[Harbour Choir])
#place(top + right, dx: -22mm, dy: 22mm, text(24pt)[Sunday 21 June])
#place(top + left, dx: 20mm, dy: 62mm, text(font: "Libertinus Serif Display", 212pt, top-edge: "cap-height", bottom-edge: "baseline", kerning: false)[W#h(k * 1em)AVES])
#place(top + left, dx: 22mm, dy: 142mm, block(width: 190mm, text(font: "Libertinus Serif", style: "italic", size: 50pt)[#set par(leading: 0.45em); An evening of songs from the sea]))
#place(bottom + left, dx: 22mm, dy: -24mm, block(width: 130mm, fill: rgb("#12444a"), inset: 8mm, text(22pt)[#set par(leading: 0.55em); The Old Boathouse\ Doors open at seven\ Free for children]))
