//! A long book with footnotes: pages one after another, and again from where something changed.
use crate::engine::*;
use crate::flow::*;
use rayon::prelude::*;
use std::collections::{HashMap, HashSet};
use std::sync::Arc;
use typst::layout::Frame;

#[derive(Clone, PartialEq, Debug)]
pub enum Wish { /// A picture at the top of the page where it is mentioned, so many lines high
    Picture(usize), /// A paragraph set closer or wider
    Spacing(f64), /// A page that begins with this paragraph
    NewPage, /// The page where this paragraph begins holds so many lines fewer
    Shorter(usize) }
#[derive(Clone)]
pub struct Wished { pub id: u32, pub off: usize, pub wish: Wish }

pub struct Book { pub text: Stream, pub notes: Stream, pub wishes: Vec<Wished> }
pub struct Design { pub w: f64, pub h: f64, pub inner: f64, pub outer: f64, pub top: f64, pub bottom: f64 }
impl Design { pub fn width(&self) -> f64 { self.w - self.inner - self.outer } }

#[derive(Clone, PartialEq, Debug)]
pub struct State { pub at: At, pub carry: Option<(usize, usize)>, pub owed: Vec<u32> }
pub struct Page { pub start: State, pub end: State, pub put: Vec<Put>, pub notes: Vec<(f64, Frame)>, pub rule: Option<f64>, pub pictures: Vec<(u32, f64, f64)> }
/// What a page holds, whatever its number: to see whether it came out otherwise.
pub type Seen = Vec<(u32, usize, usize)>;
impl Page { pub fn seen(&self) -> Seen { self.put.iter().map(|p| (p.id, p.start, p.end)).chain(self.pictures.iter().map(|p| (p.0, usize::MAX, 0))).collect() } }

impl Book {
    fn id_at(&self, a: At) -> (u32, usize) { (self.text.paras.get(a.para).map_or(u32::MAX, |p| p.id), a.off) }
    pub fn key(&self, s: &State) -> ((u32, usize), Option<(usize, usize)>, Vec<u32>) { (self.id_at(s.at), s.carry, s.owed.clone()) }
    /// Every paragraph and note set at the width of the pages, on all processors.
    pub fn ahead(&self, set: &Setter, d: &Design) {
        self.text.paras.par_iter().for_each(|p| { set.lines(p, &self.text.styles[p.style], 0, d.width(), self.text.tracking.get(&p.id).copied().unwrap_or(0.0)); });
        self.notes.paras.par_iter().for_each(|p| { set.lines(p, &self.notes.styles[p.style], 0, d.width(), 0.0); });
    }
    fn page(&self, set: &Setter, d: &Design, start: &State, left: bool, pics: &HashMap<u32, (usize, usize)>, short: &HashMap<u32, usize>) -> Page {
        let x = if left { d.outer } else { d.inner };
        let lead = self.text.styles[0].lead; let nst = &self.notes.styles[0];
        let mut tops: Vec<u32> = start.owed.clone(); let mut refused: Vec<u32> = vec![]; let mut fewer = 0;
        loop {
            let mut slot = Slot::new(x, d.top, d.width(), d.h - d.top - d.bottom - fewer as f64 * lead);
            let mut pictures = vec![];
            for id in &tops { let h = pics[id].1 as f64 * lead; pictures.push((*id, slot.y, h - lead)); slot.y += h; slot.h -= h; }
            let bottom = slot.y + slot.h;
            // The notes of the lines there are: each whole where it fits, or at least two lines of it.
            let claims = |put: &[Put]| -> (f64, Vec<(usize, usize, usize)>) {
                let mut got: Vec<(usize, usize, usize)> = vec![]; let mut high = 0.0; let mut broken = false;
                let mut take = |n: usize, off: usize, y: f64| {
                    if broken { high = f64::INFINITY; return }
                    let all = set.lines(&self.notes.paras[n], nst, off, d.width(), 0.0).len();
                    if got.is_empty() { high += 12.0 }
                    let room = ((bottom - y - high) / nst.lead).floor().max(0.0) as usize;
                    let k = if room >= all { all } else { broken = true; room.max(2.min(all)) };
                    high += k as f64 * nst.lead; got.push((n, off, k));
                };
                if let Some((n, off)) = start.carry { take(n, off, slot.y + 2.0 * lead) }
                for q in put { for (o, n) in &self.text.paras[q.para].notes { if *o >= q.start && *o < q.end { take(*n, 0, q.y + 3.0) } } }
                (high, got)
            };
            let (put, at) = fill(set, &self.text, start.at, &slot, None, &mut |put| claims(put).0);
            // A page to hold fewer lines, where a paragraph that says so begins on it.
            let want = put.iter().filter(|q| q.start == 0).filter_map(|q| short.get(&q.id)).max().copied().unwrap_or(0);
            if want > fewer { fewer = want; continue }
            // A picture mentioned on the page goes to its top, if the mention is then still here.
            let here: HashSet<u32> = put.iter().filter(|q| pics.get(&q.id).is_some_and(|(o, _)| *o >= q.start && *o < q.end)).map(|q| q.id).collect();
            if let Some(gone) = tops.iter().find(|t| !start.owed.contains(t) && !here.contains(t)).copied() { tops.retain(|t| *t != gone); refused.push(gone); continue }
            if let Some(new) = put.iter().map(|q| q.id).find(|id| here.contains(id) && !tops.contains(id) && !refused.contains(id)) { if tops.len() < 2 { tops.push(new); continue } else { refused.push(new) } }
            let owed: Vec<u32> = refused.into_iter().filter(|r| here.contains(r)).collect();
            let (high, got) = claims(&put);
            let mut notes = vec![]; let mut carry = None; let mut rule = None;
            if !got.is_empty() {
                let mut y = bottom - high + 12.0; rule = Some(y - 7.0);
                for (n, off, k) in got { let lines = set.lines(&self.notes.paras[n], nst, off, d.width(), 0.0); for l in &lines[..k] { notes.push((y + nst.size * 0.74, l.frame.clone())); y += nst.lead } if k < lines.len() { carry = Some((n, lines[k - 1].end)) } }
            }
            return Page { start: start.clone(), end: State { at, carry, owed }, put, notes, rule, pictures };
        }
    }
    fn wished(&self) -> (HashMap<u32, (usize, usize)>, HashMap<u32, usize>) {
        (self.wishes.iter().filter_map(|w| if let Wish::Picture(n) = w.wish { Some((w.id, (w.off, n))) } else { None }).collect(),
         self.wishes.iter().filter_map(|w| if let Wish::Shorter(n) = w.wish { Some((w.id, n)) } else { None }).collect())
    }
    /// The pages from a state on; where `old` is given, only until a page begins as one of those did.
    pub fn pages(&self, set: &Setter, d: &Design, from: State, first: usize, old: Option<&HashMap<((u32, usize), Option<(usize, usize)>, Vec<u32>), usize>>, not_before: At) -> (Vec<Arc<Page>>, Option<usize>) {
        let (pics, short) = self.wished(); let mut out = vec![]; let mut st = from; let mut n = first;
        while st.at.para < self.text.paras.len() || st.carry.is_some() || !st.owed.is_empty() {
            if !out.is_empty() && st.at >= not_before && let Some(o) = old && let Some(i) = o.get(&self.key(&st)) { return (out, Some(*i)) }
            let p = self.page(set, d, &st, n % 2 == 1, &pics, &short);
            assert!(p.end != st, "a page that holds nothing at {:?}", st);
            st = p.end.clone(); out.push(Arc::new(p)); n += 1;
        }
        (out, None)
    }
    pub fn all(&self, set: &Setter, d: &Design) -> Vec<Arc<Page>> { self.pages(set, d, State { at: At { para: 0, off: 0 }, carry: None, owed: vec![] }, 0, None, At { para: 0, off: 0 }).0 }
}
