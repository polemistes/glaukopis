//! The long book: how fast, and what becomes of adjusted pages when the text is changed.
use crate::{book::*, engine::*, flow::*, out::*, read};
use std::collections::{HashMap, HashSet};
use std::sync::{Arc, atomic::Ordering};
use std::time::{Duration, Instant};

const D: Design = Design { w: 442.0, h: 663.0, inner: 56.0, outer: 64.0, top: 64.0, bottom: 62.0 };
fn make() -> Book {
    let body = Style { indent: 13.0, ..Style::text("Libertinus Serif", 10.5, 13.5, "en") };
    let number = Style { justify: false, align: "center", before: 54.0, after: 6.75, keep: true, new_page: true, indent: 0.0, ..body.clone() };
    let title = Style { justify: false, align: "center", after: 33.75, keep: true, indent: 0.0, size: 15.0, lead: 20.25, ..body.clone() };
    let (paras, notes) = read("text/gibbon.txt", [0, 1, 2], 1);
    Book { text: Stream { paras, styles: vec![body, number, title], tracking: HashMap::new() }, notes: Stream { paras: notes, styles: vec![Style::text("Libertinus Serif", 8.4, 10.2, "en")], tracking: HashMap::new() }, wishes: vec![] }
}
/// Numbers that are the same each time.
struct Dice(u64);
impl Dice { fn next(&mut self, n: usize) -> usize { self.0 ^= self.0 << 13; self.0 ^= self.0 >> 7; self.0 ^= self.0 << 17; (self.0 % n as u64) as usize } }

fn sheets(set: &Setter, b: &Book, pages: &[Arc<Page>]) -> Vec<Sheet> {
    let st = &b.notes.styles[0]; let head = Style { justify: false, ..Style::text("Libertinus Serif", 9.0, 11.0, "en") }; let mut chapter = String::new();
    pages.iter().enumerate().map(|(i, p)| {
        let left = i % 2 == 1; let x = if left { D.outer } else { D.inner }; let mut items: Vec<_> = p.put.iter().map(|q| (q.x, q.y, q.frame.clone())).collect();
        items.extend(p.notes.iter().map(|(y, f)| (x, *y, f.clone()))); let _ = st;
        if let Some(y) = p.rule { items.push((x, y, boxed("#line(length: 50pt, stroke: 0.4pt)", 50.0, 1.0))) }
        for (id, y, h) in &p.pictures { items.push((x, *y, boxed(&format!("#rect(width: 100%, height: 100%, fill: cmyk(25%, 8%, 10%, 5%), stroke: none)[#set align(center + horizon); #set text(size: 9pt); Picture mentioned in paragraph {id}]"), D.width(), *h))) }
        let opens = p.put.first().is_some_and(|q| b.text.paras[q.para].style == 1); if opens { chapter = b.text.paras[p.put[0].para + 1].plain.clone() }
        let no = |a: &'static str| set.made(&format!("{}", i + 1), &Style { align: a, ..head.clone() }, D.width())[0].clone();
        if !opens { items.push((x, D.top - 22.0, no(if left { "left" } else { "right" }))); items.push((x, D.top - 22.0, set.made(&format!("#emph[{}]", quoted(if left { "Decline and Fall" } else { &chapter })), &Style { align: "center", ..head.clone() }, D.width())[0].clone())) }
        Sheet { w: D.w, h: D.h, bleed: 0.0, items }
    }).collect()
}
/// Every letter stands on a page once, and every note.
fn whole(b: &Book, pages: &[Arc<Page>]) {
    let mut at = At { para: 0, off: 0 };
    for p in pages { for q in &p.put { if at.para < b.text.paras.len() && at.off == b.text.paras[at.para].plain.len() { at = At { para: at.para + 1, off: 0 } } assert_eq!((q.para, q.start), (at.para, at.off)); at.off = q.end; } }
    assert!(at.para == b.text.paras.len() - 1 && at.off == b.text.paras[at.para].plain.len());
}
fn index(b: &Book, pages: &[Arc<Page>]) -> HashMap<((u32, usize), Option<(usize, usize)>, Vec<u32>), usize> { pages.iter().enumerate().map(|(i, p)| (b.key(&p.start), i)).collect() }
fn count(set: &Setter, b: &Book, i: usize) -> usize { let p = &b.text.paras[i]; set.lines(p, &b.text.styles[p.style], 0, D.width(), b.text.tracking.get(&p.id).copied().unwrap_or(0.0)).len() }

/// Pages again after a change at paragraph `k`: those before it and those after the change has stopped are the old ones.
fn again(set: &Setter, b: &Book, old: &[Arc<Page>], idx: &HashMap<((u32, usize), Option<(usize, usize)>, Vec<u32>), usize>, k: usize, till: usize) -> (usize, Vec<Arc<Page>>, Option<usize>) {
    let i = old.iter().rposition(|p| p.start.at.para < k || (p.start.at.para == k && p.start.at.off == 0)).unwrap_or(0).saturating_sub(1);
    let (new, met) = b.pages(set, &D, old[i].start.clone(), i, Some(idx), At { para: till, off: 0 });
    (i, new, met)
}
pub fn run() {
    let set = Setter::default(); let mut b = make(); let t = Instant::now(); set.lines(&b.text.paras[0], &b.text.styles[1], 0, 50.0, 0.0); println!("the fonts found: {:?}", t.elapsed());
    let t = Instant::now(); b.ahead(&set, &D); let a = t.elapsed(); let t = Instant::now(); let pages = b.all(&set, &D); whole(&b, &pages);
    println!("book: {} pages, {} lines, {} notes; every paragraph set {a:?}, pages made {:?}", pages.len(), pages.iter().map(|p| p.put.len()).sum::<usize>(), b.notes.paras.len(), t.elapsed());
    println!("notes that go on to the next page: {}", pages.iter().filter(|p| p.end.carry.is_some()).count());
    let t = Instant::now(); let p2 = b.all(&set, &D); println!("pages made once more, nothing changed: {:?}", t.elapsed()); assert_eq!(p2.len(), pages.len());

    // Adjusted by hand, as the book were finished: pictures at the top of the page that mentions them,
    // paragraphs set closer, pages held a line shorter, one paragraph that begins a page.
    let mut d = Dice(88172645463325252); let n = b.text.paras.len(); let long = |b: &Book, i: usize| b.text.paras[i].style == 0 && b.text.paras[i].plain.len() > 900;
    for _ in 0..60 { let i = d.next(n); if long(&b, i) && !b.wishes.iter().any(|w| w.id == b.text.paras[i].id) { let mut off = b.text.paras[i].plain.len() / 2; while !b.text.paras[i].plain.is_char_boundary(off) { off += 1 } b.wishes.push(Wished { id: b.text.paras[i].id, off, wish: Wish::Picture(8 + d.next(9)) }) } }
    let pics = b.wishes.len(); let mut close = 0;
    for i in 0..n { if close < 60 && long(&b, i) && d.next(5) == 0 { let was = count(&set, &b, i); let id = b.text.paras[i].id; for tr in [-0.004, -0.008, -0.012] { b.text.tracking.insert(id, tr); if count(&set, &b, i) < was { break } } if count(&set, &b, i) < was { b.wishes.push(Wished { id, off: 0, wish: Wish::Spacing(b.text.tracking[&id]) }); close += 1 } else { b.text.tracking.remove(&id); } } }
    let pages = b.all(&set, &D); let mut short = 0;
    for p in pages.iter().skip(20).step_by(23) { if let Some(q) = p.put.iter().find(|q| q.start == 0 && b.text.paras[q.para].style == 0) { b.wishes.push(Wished { id: q.id, off: 0, wish: Wish::Shorter(1) }); short += 1 } }
    let t = Instant::now(); let pages = b.all(&set, &D); whole(&b, &pages); let idx = index(&b, &pages);
    println!("adjusted: {pics} pictures, {close} paragraphs closer, {short} pages a line shorter: {} pages, made in {:?}", pages.len(), t.elapsed());
    let t = Instant::now(); let doc = document(sheets(&set, &b, &pages)); let t1 = t.elapsed(); let t = Instant::now(); let size = pdf(&doc, "out/book.pdf"); println!("put together {t1:?}, the PDF {:?}, {} kB", t.elapsed(), size / 1024); drop(doc);

    // Changes, one at a time, each to the finished book.
    for (name, kind) in [("a word changed", 0), ("a sentence put in", 1), ("a sentence taken out", 2), ("a paragraph of 80 words put in", 3)] {
        let (mut plain, mut held) = (Tally::default(), Tally::default()); let mut d = Dice(99); let mut spread: Vec<usize> = vec![]; let mut spread2: Vec<usize> = vec![];
        for _ in 0..200 {
            let mut k = d.next(n); while !long(&b, k) { k = d.next(n) }
            let before = b.text.paras[k].clone(); let mut inserted = false; let lines_before = count(&set, &b, k);
            { let p = &mut b.text.paras[k]; let dots: Vec<usize> = p.plain.match_indices(". ").map(|m| m.0 + 2).filter(|i| !p.runs.iter().any(|r| r.0.end + 2 >= *i && r.0.start < *i)).collect(); let at = dots.get(d.next(dots.len().max(1))).copied().unwrap_or(0);
              let mut put = |p: &mut Para, at: usize, s: &str, del: usize| { p.plain.replace_range(at..at + del, s); let m = |o: &mut usize| if *o >= at + del { *o = *o + s.len() - del }; for (r, _) in &mut p.runs { m(&mut r.start); m(&mut r.end) } for (o, _) in &mut p.notes { m(o) } };
              match kind { 0 => { let e = p.plain[at..].find(' ').unwrap(); put(p, at, "Nevertheless", e) } 1 => put(p, at, "It is not easy to say how far the opinion of the soldiers, or the fear of the senate, moved the emperor to this measure. ", 0),
                2 => { let e = dots.iter().find(|x| **x > at).copied().unwrap_or(at); if p.runs.iter().any(|r| r.0.start >= at && r.0.start < e) || e == at { let e = p.plain[at..].find(' ').unwrap() + 1; put(p, at, "", e) } else { put(p, at, "", e - at) } } _ => {} } p.rekey(); }
            if kind == 3 { let mut q = Para { id: 5_000_000, style: 0, plain: "The historians of a later age have passed over these events in silence, and the reader must content himself with the few lines in which a writer of the court has preserved them. ".repeat(3).trim().to_owned(), runs: vec![], notes: vec![], marks: vec![], key: 0 }; q.rekey(); b.text.paras[k] = before.clone(); b.text.paras.insert(k + 1, q); inserted = true; }
            let k1 = if inserted { k + 1 } else { k };
            // As it is, and then with the change taken up by the paragraphs after it.
            let fix = |p: &Arc<Page>| p.clone(); let _ = fix;
            let t = Instant::now(); let (i, new, met) = again(&set, &b, &pages, &idx, k, k1 + 1); let took = t.elapsed();
            let r = judge(&b, &pages, i, &new, met); spread.push(r.0); plain.add(r, took, new.len());
            if d.next(10) == 0 { let all = b.all(&set, &D); let end = met.unwrap_or(pages.len()); assert_eq!(all.len(), i + new.len() + pages.len() - end, "the same as all made again"); for (j, p) in new.iter().enumerate() { assert!(p.seen() == all[i + j].seen()) } }
            let t = Instant::now(); let mut delta = if inserted { count(&set, &b, k1) as i64 } else { count(&set, &b, k) as i64 - lines_before as i64 }; let mut given = vec![];
            let mut j = k; while delta != 0 && j < b.text.paras.len() && j < k + 14 && !(j > k && b.text.paras[j].style == 1) {
                let id = b.text.paras[j].id; if b.text.paras[j].style == 0 && !b.text.tracking.contains_key(&id) { let was = count(&set, &b, j) as i64; for s in [0.003, 0.006, 0.009, 0.012] { b.text.tracking.insert(id, if delta > 0 { -s } else { s }); let now = count(&set, &b, j) as i64; if now - was == -delta.signum() { break } } if count(&set, &b, j) as i64 - was == -delta.signum() { delta += count(&set, &b, j) as i64 - was; given.push(id) } else { b.text.tracking.remove(&id); } } j += 1; }
            let (i, new, met) = again(&set, &b, &pages, &idx, k, j.max(k1 + 1)); let took = t.elapsed(); let r2 = judge(&b, &pages, i, &new, met); spread2.push(r2.0); held.add(r2, took, new.len()); held.given += given.len();
            for id in given { b.text.tracking.remove(&id); }
            if inserted { b.text.paras.remove(k + 1); } b.text.paras[k] = before;
        }
        spread.sort(); println!("\n{name}, 200 times:\n  as it is:      {plain}\n  taken up:      {held}"); println!("  pages that came out otherwise, as it is: half of the times at most {}, nine of ten {}, most {}; taken up: {}, {}, {}", spread[100], spread[180], spread[199], { spread2.sort(); spread2[100] }, spread2[180], spread2[199]);
    }
    println!("\nparagraphs asked for {}, set by Typst {}", set.asked.load(Ordering::Relaxed), set.set.load(Ordering::Relaxed));
}
/// How many pages came out otherwise, and how many wishes do not hold: a picture not on the page of its mention.
fn judge(b: &Book, old: &[Arc<Page>], i: usize, new: &[Arc<Page>], met: Option<usize>) -> (usize, usize) {
    let end = met.unwrap_or(old.len()); let was: HashSet<Seen> = old[i..end].iter().map(|p| p.seen()).collect();
    let other = new.iter().filter(|p| !was.contains(&p.seen())).count();
    let lost = new.iter().flat_map(|p| p.pictures.iter().map(move |q| (p, q.0))).filter(|(p, id)| { let w = b.wishes.iter().find(|w| w.id == *id && matches!(w.wish, Wish::Picture(_))).unwrap(); !p.put.iter().any(|q| q.id == *id && q.start <= w.off && w.off < q.end) }).count();
    (other, lost)
}
#[derive(Default)]
struct Tally { n: usize, other: usize, lost: usize, took: Duration, longest: Duration, made: usize, given: usize }
impl Tally { fn add(&mut self, r: (usize, usize), t: Duration, made: usize) { self.n += 1; self.other += r.0; self.lost += r.1; self.took += t; self.longest = self.longest.max(t); self.made += made } }
impl std::fmt::Display for Tally { fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result { let n = self.n as f64; write!(f, "{:.1} pages otherwise, {:.1} made again in {:?} (longest {:?}); pictures on the page after their mention {:.2}; paragraphs spaced {:.2}", self.other as f64 / n, self.made as f64 / n, self.took / self.n as u32, self.longest, self.lost as f64 / n, self.given as f64 / n) } }

/// The same book set by Typst alone, as Glaukopis does now.
pub fn typst() {
    use typst::{syntax::Source, World, diag::Warned}; use typst_layout::PagedDocument;
    let b = make(); let write = |word: &str| { let mut m = String::from("#set page(width: 442pt, height: 663pt, margin: (inside: 56pt, outside: 64pt, top: 64pt, bottom: 62pt), numbering: \"1\")\n#set text(font: \"Libertinus Serif\", size: 10.5pt, lang: \"en\", hyphenate: true)\n#set par(justify: true, leading: 0.65em, spacing: 0.65em, first-line-indent: 13pt)\n");
        for (i, p) in b.text.paras.iter().enumerate() { if p.style == 1 { m += "#pagebreak(weak: true)\n" } if p.style > 0 { m += &format!("#align(center)[{}]\n\n", quoted(&p.plain)); continue } let mut at = 0; let mut notes = p.notes.iter(); for (r, _) in &p.runs { m += &quoted(&p.plain[at..r.start]); if let Some((_, n)) = notes.next() { m += &format!("#footnote[{}]", quoted(&b.notes.paras[*n].plain)) } at = r.end } m += &quoted(&p.plain[at..]); if i == 300 { m += word } m += "\n\n" } m };
    let mut w = TheWorld { source: None }; let _ = w.font(0); let mut go = |name: &str, word: &str| { w.source = Some(Source::new(main_id(), write(word))); let t = Instant::now(); let Warned { output, .. } = ::typst::compile::<PagedDocument>(&w); println!("Typst alone, {name}: {} pages in {:?}", output.unwrap().pages().len(), t.elapsed()) };
    go("the first time", ""); go("a sentence put in", " It is not easy to say how far this went."); go("another", " It is not easy to say how far this went, or why.");
}
