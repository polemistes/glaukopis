//! A spread: one text through frames of different widths, round a round picture, from a drop capital on.
use crate::{engine::*, flow::*, out::*, read};
use std::time::Instant;
pub fn run() {
    let set = Setter::default(); let began = Instant::now();
    let body = Style { indent: 10.0, ..Style::text("Libertinus Serif", 9.4, 12.0, "en") }; let lead_in = Style { justify: false, extra: ", weight: \"regular\", fill: cmyk(100%, 70%, 20%, 30%)", ..Style::text("Libertinus Sans", 14.0, 19.0, "en") };
    let mut paras = read("text/story.txt", [0; 3], 0).0;
    let t = paras[0].plain.clone(); let cut = t.find("Nothing more").unwrap(); // the day's entry from here on
    paras[0].plain = t[cut..].to_owned(); let first = paras[0].plain.remove(0); paras[0].runs = vec![(0.."othing more wonderfully".len(), Kind::Caps)]; paras[0].rekey();
    let flat = Style { indent: 0.0, ..body.clone() }; paras[0].style = 1; paras[0].rekey();
    let story = Stream { paras, styles: vec![body.clone(), flat], tracking: Default::default() };
    let (w, h) = (595.0, 794.0); let b = 8.5; let mut left: Vec<(f64, f64, typst::layout::Frame)> = vec![]; let mut right = vec![];
    let one = |m: &str, s: &Style, w: f64| set.made(m, s, w);
    // The left page: a picture to the edges, the title on it, a lead-in, two columns of different width.
    let night = "#box(width: 100%, height: 100%, clip: true, fill: gradient.linear(cmyk(100%,85%,35%,45%), cmyk(85%,35%,45%,10%), cmyk(20%,10%,40%,0%), angle: 90deg))[#for i in range(9) { place(dx: i * 70pt - 30pt, dy: 20pt + calc.rem(i * 37, 60) * 1pt, rotate(8deg + i * 2deg, rect(width: 26pt, height: 250pt, fill: gradient.linear(cmyk(60%,0%,60%,0%).transparentize(100%), cmyk(50%,0%,55%,0%), cmyk(60%,0%,60%,0%), angle: 90deg)))) }]".replace(".transparentize(100%)", "");
    left.push((-b, -b, boxed(&night, w + 2.0 * b, 372.0)));
    left.push((48.0, 236.0, boxed("#set text(font: \"Libertinus Serif Display\", size: 58pt, fill: white)\n#set par(leading: 0.28em)\nThe Arctic\\ Night", 420.0, 130.0)));
    for (i, l) in one("#quoted".replace("#quoted", &quoted("Frozen into the ice in September 1893, Fridtjof Nansen writes of the sky over the Fram.")).as_str(), &lead_in, 230.0).iter().enumerate() { left.push((48.0, 410.0 + i as f64 * 19.0, l.clone())) }
    left.push((48.0, 486.0, boxed("#line(length: 40pt, stroke: 2pt + cmyk(0%, 60%, 90%, 0%))", 60.0, 4.0)));
    let mut drop = Slot::new(48.0, 506.0, 230.0, 240.0); drop.away.push(Shape::Rect(0.0, 500.0, 48.0 + 37.0, 3.0 * 12.0 + 3.0));
    left.push((46.0, 506.0 + 0.74 * 9.4 + 24.0, one(&quoted(&first.to_string()), &Style { justify: false, extra: ", fill: cmyk(0%, 60%, 90%, 0%)", ..Style::text("Libertinus Serif Display", 45.0, 40.0, "en") }, 60.0)[0].clone()));
    let narrow = Slot::new(300.0, 398.0, 247.0, 348.0);
    // The right page: three columns, a round picture between the first two, a box across the last two at the foot.
    let (cx, cy, r) = (48.0 + 156.0 + 7.5, 250.0, 88.0); let cw = 156.0; let gap = 15.5;
    let mut cols: Vec<Slot> = (0..3).map(|i| Slot::new(48.0 + i as f64 * (cw + gap), 62.0, cw, if i == 0 { 684.0 } else { 516.0 })).collect();
    for c in &mut cols[..2] { c.away.push(Shape::Circle(cx, cy, r + 11.0)) }
    cols[2].away.push(Shape::Rect(0.0, 330.0, w, 98.0)); // the words drawn out
    right.push((cx - r, cy - r, boxed("#circle(width: 100%, fill: gradient.radial(cmyk(0%,8%,45%,0%), cmyk(0%,45%,85%,0%), cmyk(60%,70%,40%,30%)))", 2.0 * r, 2.0 * r)));
    let pull = Style { justify: false, extra: ", style: \"italic\", fill: cmyk(0%, 60%, 90%, 0%)", ..Style::text("Libertinus Serif", 17.0, 21.0, "en") };
    for (i, l) in one(&quoted("“This is the coming earth—here are beauty and death.”"), &pull, cw).iter().enumerate() { right.push((cols[2].x, 354.0 + i as f64 * 21.0, l.clone())) }
    let bx = cols[1].x; right.push((bx, 600.0, boxed("#rect(width: 100%, height: 100%, fill: cmyk(12%, 4%, 4%, 0%))", w - bx + b, 146.0)));
    let side = Style { justify: false, ..Style::text("Libertinus Sans", 8.6, 11.6, "en") };
    for (i, l) in one("#text(size: 11pt, weight: \"bold\")[Another text in a frame of its own]", &side, 300.0).iter().enumerate() { right.push((bx + 12.0, 622.0 + i as f64 * 12.0, l.clone())) }
    for (i, l) in one(&quoted("This box carries its own stream. The story passes it by: its two last columns end above it, and the first goes on to the foot of the page. The colours are CMYK, and the picture on the other page goes three millimetres past the edge, to be cut."), &side, 300.0).iter().enumerate() { right.push((bx + 12.0, 642.0 + i as f64 * 11.6, l.clone())) }
    let mut at = At { para: 0, off: 0 }; let mut lines = 0;
    for (i, s) in [drop, narrow].iter().chain(&cols).enumerate() { let (put, next) = fill(&set, &story, at, s, None, &mut |_| 0.0); at = next; lines += put.len(); for q in put { if i < 2 { &mut left } else { &mut right }.push((q.x, q.y, q.frame)) } }
    let foot = Style { justify: false, ..Style::text("Libertinus Sans", 8.0, 10.0, "en") };
    left.push((48.0, 768.0, one("#strong[54]", &foot, 100.0)[0].clone())); right.push((w - 148.0, 768.0, one("#strong[55]", &Style { align: "right", ..foot }, 100.0)[0].clone()));
    let t = began.elapsed(); let used = set.set.load(std::sync::atomic::Ordering::Relaxed);
    let size = pdf(&document(vec![Sheet { w, h, bleed: b, items: left }, Sheet { w, h, bleed: b, items: right }]), "out/magazine.pdf");
    println!("magazine: {lines} lines in five frames in {t:?} ({used} settings of a paragraph); pdf {} kB", size / 1024);
}
