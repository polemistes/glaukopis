// A poster as its type gives it: the name of the document, and boxes that wait.
#let full = sys.inputs.at("full", default: "")
#set page(width: 297mm, height: 420mm, margin: 0mm, fill: rgb("#f6f2e8"))
#set text(font: "Libertinus Sans", fill: rgb("#12444a"))
#if full != "" {
  place(top + left, rect(width: 297mm, height: 214mm, fill: rgb("#12444a")))
  for i in range(19) { place(top + left, dy: 74mm + i * 8mm - i * i * 0.08mm, rect(width: 297mm, height: 0.5mm + i * 0.26mm, fill: rgb("#2c7377"))) }
  place(top + left, dx: 206mm, dy: 26mm, circle(radius: 21mm, fill: rgb("#f3ecdc")))
}
#place(top + left, dx: 20mm, dy: 236mm, text(font: "Libertinus Serif Display", 150pt, top-edge: "cap-height", bottom-edge: "baseline")[Waves])
