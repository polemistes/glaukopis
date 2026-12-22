//! A Greek text with its apparatus at the left, the translation at the right, held together by the sections.
use crate::{engine::*, flow::*, out::*, read};
use std::time::Instant;
use typst::layout::Frame;
/// Places of a stream as one number, and the sections between marks.
struct Run1 { before: Vec<usize>, marks: Vec<(String, usize)>, total: usize }
impl Run1 {
    fn of(s: &Stream) -> Self { let (mut before, mut marks, mut n) = (vec![], vec![], 0); for p in &s.paras { before.push(n); for (o, m) in &p.marks { marks.push((m.clone(), n + o)) } n += p.plain.len(); } Run1 { before, marks, total: n } }
    fn n(&self, a: At) -> usize { self.before.get(a.para).map_or(self.total, |b| b + a.off) }
    fn at(&self, n: usize) -> At { if n >= self.total { return At { para: self.before.len(), off: 0 } } let p = self.before.partition_point(|b| *b <= n) - 1; At { para: p, off: n - self.before[p] } }
}
/// Where in one stream what stands at a place in the other is: the same share of the same section.
fn across(a: &Run1, b: &Run1, n: usize) -> usize {
    let i = a.marks.partition_point(|m| m.1 <= n).max(1) - 1; let end = |r: &Run1, i: usize| r.marks.get(i + 1).map_or(r.total, |m| m.1);
    let j = b.marks.iter().position(|m| m.0 == a.marks[i].0).unwrap(); let share = (n - a.marks[i].1) as f64 / (end(a, i) - a.marks[i].1).max(1) as f64;
    b.marks[j].1 + (share * (end(b, j) - b.marks[j].1) as f64) as usize
}
pub fn run() {
    let set = Setter::default(); let began = Instant::now();
    let gs = Style { indent: 12.0, ..Style::text("Libertinus Serif", 11.0, 14.0, "el") }; let es = Style { indent: 11.0, ..Style::text("Libertinus Serif", 9.8, 12.0, "en") };
    let ap = Style { justify: true, ..Style::text("Libertinus Serif", 8.0, 9.8, "el") }; let small = Style { justify: false, ..Style::text("Libertinus Serif", 7.5, 9.0, "en") };
    let greek = Stream { paras: read("text/greek.txt", [0; 3], 0).0, styles: vec![gs.clone()], tracking: Default::default() };
    let eng = Stream { paras: read("text/english.txt", [0; 3], 0).0, styles: vec![es.clone()], tracking: Default::default() };
    let (gr, er) = (Run1::of(&greek), Run1::of(&eng));
    // Readings made up by rule for the trial: every thirtieth long word changes places with the next, or is left out.
    let mut app: Vec<(usize, String)> = vec![]; let mut k = 0;
    for (i, p) in greek.paras.iter().enumerate() { let mut o = 0; let ws: Vec<(usize, &str)> = p.plain.split(' ').map(|w| { let a = o; o += w.len() + 1; (a, w.trim_matches(|c: char| !c.is_alphabetic() && c != '’')) }).collect();
        for j in 0..ws.len().saturating_sub(1) { if ws[j].1.chars().count() < 4 { continue } k += 1; if k % 17 != 0 { continue }
            let (a, b) = (ws[j].1, ws[j + 1].1); let s = match k / 17 % 3 { 0 => format!("{} #smallcaps[a] : {} #smallcaps[bc]", quoted(&format!("{a} {b}")), quoted(&format!("{b} {a}"))), 1 => format!("{} #text(lang: \"en\")[#emph[om.]] #smallcaps[c]", quoted(a)), _ => format!("{} #text(lang: \"en\")[#emph[post]] {} #text(lang: \"en\")[#emph[transp.]] #smallcaps[b]", quoted(a), quoted(b)) };
            app.push((gr.before[i] + ws[j].0, s)); } }
    let (w, h, inner, outer, top, bottom) = (442.0, 663.0, 52.0, 74.0, 62.0, 58.0); let width = w - inner - outer; let full = h - top - bottom;
    let apparatus = |put: &[Put]| -> std::sync::Arc<Vec<Frame>> {
        let mut m = String::new();
        for (l, q) in put.iter().enumerate() { let (a, b) = (gr.before[q.para] + q.start, gr.before[q.para] + q.end); for (n, (_, s)) in app[app.partition_point(|e| e.0 < a)..app.partition_point(|e| e.0 < b)].iter().enumerate() { if !m.is_empty() { m += if n == 0 { "#h(0.5em)#sym.bar.v.double#h(0.5em)" } else { " #sym.bar.v " } } if n == 0 { m += &format!("#strong[{}]~", l + 1) } m += s; } }
        if m.is_empty() { Default::default() } else { set.made(&m, &ap, width) }
    };
    let (mut a, mut b) = (At { para: 0, off: 0 }, At { para: 0, off: 0 }); let mut sheets: Vec<Sheet> = vec![]; let mut tries = 0; let mut worst: Vec<f64> = vec![];
    while a.para < greek.paras.len() || b.para < eng.paras.len() {
        let mut less = 0.0;
        let (gp, ga, ep, eb) = loop {
            tries += 1;
            let gslot = Slot::new(outer, top, width, full - less); let app_bottom = less;
            let (gp, ga) = fill(&set, &greek, a, &gslot, None, &mut |put| { let n = apparatus(put).len(); let h = if n == 0 { 0.0 } else { n as f64 * ap.lead + 14.0 }; (h - app_bottom).max(0.0) });
            let goal = er.at(across(&gr, &er, gr.n(ga)));
            let (ep, eb) = fill(&set, &eng, b, &Slot::new(inner, top, width, full), Some(goal), &mut |_| 0.0);
            if eb >= goal || less > full * 0.6 { worst.push((er.n(eb) as f64 - er.n(goal) as f64) / 62.0); break (gp, ga, ep, eb) }
            less += gs.lead;
        };
        let range = |r: &Run1, s: &Stream, from: At, to: At| -> String { let _ = s; let m: Vec<&str> = r.marks.iter().filter(|m| m.1 < r.n(to) && m.1 + 1 > r.n(from)).map(|m| m.0.as_str()).collect(); match (m.first(), m.last()) { (Some(x), Some(y)) if x != y => format!("{x}–{y}"), (Some(x), _) => x.to_string(), _ => String::new() } };
        for (left, put, run, st, name) in [(true, &gp, &gr, &gs, "ΠΛΑΤΩΝΟΣ"), (false, &ep, &er, &es, "PLATO")] {
            let mut items = vec![]; let x = if left { outer } else { inner }; let no = sheets.len() + 2;
            let one = |m: String, s: &Style, w: f64| set.made(&m, s, w)[0].clone();
            for (l, q) in put.iter().enumerate() {
                items.push((q.x, q.y, q.frame.clone()));
                if left && (l + 1) % 5 == 0 { items.push((x + width + 8.0, q.y, one(format!("{}", l + 1), &small, 20.0))) }
                for (o, m) in &if left { &greek } else { &eng }.paras[q.para].marks { if *o >= q.start && *o < q.end { let s = Style { align: if left { "right" } else { "left" }, ..small.clone() }; let m = if m.ends_with('a') { format!("#strong[{m}]") } else { m[2..].to_string() }; items.push((if left { x - 38.0 } else { x + width + 10.0 }, q.y, one(m, &s, 28.0))) } }
            }
            let head = Style { align: "center", justify: false, ..Style::text("Libertinus Serif", 9.0, 11.0, if left { "el" } else { "en" }) }; let (f, t) = if left { (a, ga) } else { (b, eb) };
            items.push((x, top - 22.0, one(format!("#text(tracking: 0.08em)[{name}]"), &head, width)));
            items.push((x, top - 22.0, one(format!("{no}"), &Style { align: if left { "left" } else { "right" }, ..head.clone() }, width)));
            items.push((x, top - 22.0, one(range(run, if left { &greek } else { &eng }, f, t), &Style { align: if left { "right" } else { "left" }, ..head.clone() }, width)));
            if left { let ls = apparatus(put); let y = top + full - ls.len() as f64 * ap.lead; if !ls.is_empty() { items.push((x, y - 7.0, boxed("#line(length: 60pt, stroke: 0.4pt)", 60.0, 1.0))) } for (n, f) in ls.iter().enumerate() { items.push((x, y + n as f64 * ap.lead + ap.size * 0.74, f.clone())) } }
            let _ = st; sheets.push(Sheet { w, h, bleed: 0.0, items });
        }
        (a, b) = (ga, eb);
    }
    let t = began.elapsed(); let n = sheets.len();
    let over = worst.iter().cloned().fold(0.0, f64::max); let size = pdf(&document(sheets), "out/edition.pdf");
    println!("edition: {n} pages in {t:?}, {tries} tries for {} spreads; the translation runs at most {over:.1} lines past the Greek; pdf {} kB, {:?} in all", n / 2, size / 1024, began.elapsed());
}
