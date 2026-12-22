// Pages laid by boxes, for the sketches from 18 on: a text runs through the boxes it is given, line by line, round
// what is in its way. What stands where is read from a file that `more.py` writes, so that the window drawn
// round the pages knows the same places. Lengths in mm, sizes in pt.
#let L = json(sys.inputs.at("spec"))
#let (W, H) = L.page
#set page(width: W * 1mm, height: H * 1mm, margin: 0mm)
#let ink = rgb("#23282b")
#set text(font: "Libertinus Serif", lang: "en", region: "gb", fill: ink, hyphenate: false)
#let mm(l) = l / 1mm
#let show-word(w, of) = if w.starts-with("{") { text(size: .68em, weight: "bold", fill: rgb("#7a6a4a"), w.slice(1, -1)) } else { w }
#let free(r, y, h, around) = {
  // What is left of a line across the box r, beside the pictures at that height: the widest piece.
  let pieces = ((r.x, r.x + r.w),)
  for o in around.filter(o => o.p == r.p) {
    let gap = o.at("gap", default: 4)
    if y + h <= o.y - gap or y >= o.y + o.h + gap { continue }
    let (a, b) = (o.x - gap, o.x + o.w + gap)
    if o.at("round", default: false) {
      let (cx, cy, R) = (o.x + o.w / 2, o.y + o.h / 2, o.w / 2 + gap)
      let d = calc.min(calc.abs(y - cy), calc.abs(y + h - cy), if y < cy and y + h > cy { 0 } else { 1e6 })
      let half = calc.sqrt(calc.max(0, R * R - d * d))
      (a, b) = (cx - half, cx + half)
    }
    pieces = pieces.map(((u, v)) => ((u, calc.min(v, a)), (calc.max(u, b), v))).flatten().chunks(2).filter(((u, v)) => v - u > 18)
  }
  if pieces.len() == 0 { none } else { pieces.sorted(key: ((u, v)) => u - v).first() }
}
// Lays a text: gives (page, x, y, what) for every line, and how many lines were left over.
#let lay(it, around) = {
  let size = it.size * 1pt
  let lh = it.lh
  let sty(b) = text(font: it.at("font", default: "Libertinus Serif"), size: size, fill: rgb(it.at("fill", default: "#23282b")), style: it.at("style", default: "normal"), weight: it.at("weight", default: "regular"), b)
  let space = mm(measure(sty[a b]).width - measure(sty[ab]).width)
  let wide(w) = mm(measure(sty(show-word(w, it))).width)
  let words = ()
  for (n, p) in it.paras.enumerate() { for (i, w) in p.split(" ").filter(w => w != "").enumerate() { words.push((w, i == 0 and n > 0)) } }
  let out = ()
  let at = 0
  for r in it.rects {
    let cols = r.at("cols", default: 1)
    let gut = r.at("gut", default: 6)
    let ins = r.at("inset", default: 0)
    let cw = (r.w - 2 * ins - (cols - 1) * gut) / cols
    let top = r.y + ins
    if it.at("head", default: none) != none and r == it.rects.first() {
      out.push((r.p, r.x + ins, top, r.w - 2 * ins, block(width: (r.w - 2 * ins) * 1mm, text(font: "Libertinus Sans", size: it.head.size * 1pt, weight: "bold", fill: rgb(it.head.at("fill", default: "#1f5673")), par(leading: .35em, justify: false, it.head.t)))))
      top += it.head.h
    }
    for c in range(cols) {
      let col = (p: r.p, x: r.x + ins + c * (cw + gut), w: cw)
      let y = top
      while y + lh <= r.y + r.h - ins + .01 and at < words.len() {
        let f = free(col, y, lh, around)
        if f == none { y += lh; continue }
        let (a, b) = f
        let indent = if words.at(at).at(1) and it.at("indent", default: true) { 4 } else { 0 }
        let used = indent
        let line = ()
        while at < words.len() {
          let (w, first) = words.at(at)
          if first and line.len() > 0 { break }
          let need = wide(w) + if line.len() > 0 { space } else { 0 }
          if used + need > b - a and line.len() > 0 { break }
          used += need; line.push(w); at += 1
        }
        let last = at >= words.len() or words.at(at).at(1)
        let spread = it.at("justify", default: false) and not last and (b - a - used) < (line.len() - 1) * space * 1.6
        let inner = line.map(w => show-word(w, it)).join(if spread { h(1fr) } else { h(space * 1mm) })
        out.push((r.p, a, y, b - a, box(width: (b - a) * 1mm, height: lh * 1mm, align(left + horizon, sty[#h(indent * 1mm)#inner]))))
        y += lh
      }
    }
  }
  (out, words.len() - at)
}
#context {
  let pics = L.items.filter(i => i.k == "pic")
  let around = pics.filter(p => p.at("around", default: true))
  let laid = L.items.filter(i => i.k == "text").map(i => lay(i, around))
  for n in range(1, L.pages + 1) {
    if n > 1 { pagebreak() }
    let put(x, y, b) = place(top + left, dx: x * 1mm, dy: y * 1mm, b)
    // Grounds first, then pictures that lie behind, then texts, then pictures.
    for i in L.items.filter(i => i.k == "text") { for r in i.rects.filter(r => r.p == n and "fill" in r) { put(r.x, r.y, rect(width: r.w * 1mm, height: r.h * 1mm, fill: rgb(r.fill), stroke: none)) } }
    let photo(o) = put(o.x, o.y, block(width: o.w * 1mm, height: o.h * 1mm, clip: true, radius: if o.at("round", default: false) { 50% } else { 0pt }, fill: gradient.linear(rgb("#a9c2cb"), rgb("#c9d8dc"), rgb("#9db5bd"), angle: 75deg), align(center + horizon, text(font: "Libertinus Sans", size: 9pt, fill: rgb("#3d5963"), o.at("label", default: "Photograph")))))
    for o in pics.filter(o => o.p == n and not o.at("around", default: true)) { photo(o) }
    for (out, _) in laid { for (p, x, y, _, b) in out.filter(l => l.at(0) == n) { put(x, y, b) } }
    for o in pics.filter(o => o.p == n and o.at("around", default: true)) { photo(o) }
    for l in L.items.filter(i => i.k == "line" and i.p == n) { put(l.x, l.y, line(length: l.w * 1mm, stroke: .5pt + rgb("#8a8577"))) }
    for f in L.items.filter(i => i.k == "words" and i.p == n) { put(f.x, f.y, box(width: f.w * 1mm, align(if f.at("right", default: false) { right } else { left }, text(font: "Libertinus Sans", size: f.size * 1pt, fill: rgb(f.at("fill", default: "#23282b")), weight: f.at("weight", default: "regular"), f.t)))) }
  }
  [#metadata(laid.map(((_, left)) => left)) <left>]
}
