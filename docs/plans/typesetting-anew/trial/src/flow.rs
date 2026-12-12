//! Filling frames with a stream: what Glaukopis would do itself.
use crate::engine::*;
use std::sync::Arc;
use typst::layout::Frame;

pub struct Stream { pub paras: Vec<Para>, pub styles: Vec<Style>, /// letter spacing set for a paragraph, in em, by its id
    pub tracking: std::collections::HashMap<u32, f64> }

/// A place in a stream.
#[derive(Clone, Copy, PartialEq, Eq, Debug, PartialOrd, Ord)]
pub struct At { pub para: usize, pub off: usize }

#[derive(Clone)]
pub enum Shape { Rect(f64, f64, f64, f64), Circle(f64, f64, f64) }
impl Shape {
    /// What it takes of a band from `a` to `b` down.
    fn takes(&self, a: f64, b: f64) -> Option<(f64, f64)> {
        match *self {
            Shape::Rect(x, y, w, h) => (b > y && a < y + h).then_some((x, x + w)),
            Shape::Circle(x, y, r) => { let dy = if y < a { a - y } else if y > b { y - b } else { 0.0 }; (dy < r).then(|| { let d = (r * r - dy * dy).sqrt(); (x - d, x + d) }) }
        }
    }
}

/// A frame of a page: where it is, and what stands in its way.
#[derive(Clone)]
pub struct Slot { pub x: f64, pub y: f64, pub w: f64, pub h: f64, pub away: Vec<Shape> }
impl Slot {
    pub fn new(x: f64, y: f64, w: f64, h: f64) -> Self { Slot { x, y, w, h, away: vec![] } }
    /// The widest room for a line whose letters stand between `a` and `b`.
    fn room(&self, a: f64, b: f64) -> Option<(f64, f64)> {
        let mut free = vec![(self.x, self.x + self.w)];
        for s in &self.away { if let Some((l, r)) = s.takes(a, b) { free = free.into_iter().flat_map(|(p, q)| [(p, q.min(l)), (p.max(r), q)]).filter(|(p, q)| q - p > 0.01).collect(); } }
        free.into_iter().max_by(|p, q| (p.1 - p.0).total_cmp(&(q.1 - q.0))).filter(|(p, q)| q - p > 50.0)
    }
}

/// A line where it stands.
#[derive(Clone)]
pub struct Put { pub x: f64, pub y: f64, pub frame: Frame, pub para: usize, pub id: u32, pub start: usize, pub end: usize, pub last: bool, pub first_of: usize }

/// Fills a frame from a place in a stream. `foot` is told the lines there
/// are and answers how much they need at the foot of the frame; `until` is
/// a place not to go beyond.
pub fn fill(set: &Setter, s: &Stream, from: At, slot: &Slot, until: Option<At>, foot: &mut dyn FnMut(&[Put]) -> f64) -> (Vec<Put>, At) {
    let mut put: Vec<Put> = vec![]; let mut at = from; let mut y = slot.y; let bottom = slot.y + slot.h; let mut full = false;
    'paras: while at.para < s.paras.len() {
        let p = &s.paras[at.para]; let st = &s.styles[p.style]; let tr = s.tracking.get(&p.id).copied().unwrap_or(0.0);
        if st.new_page && at.off == 0 && !put.is_empty() { break }
        if at.off == 0 && (!put.is_empty() || st.new_page) { y += st.before }
        let mut laid: Option<(f64, usize, Arc<Vec<Line>>, usize)> = None; // the width, from where, its lines, the next
        let mut n = put.iter().rev().take_while(|q| q.para == at.para).count();
        loop {
            if at.off >= p.plain.len() { break }
            if until.is_some_and(|u| at >= u) { break 'paras }
            let base = y + st.size * 0.74; // the first baseline of a line that begins at y
            if base + st.size * 0.24 > bottom + 0.01 { full = true; break 'paras }
            let Some((l, r)) = slot.room(base - st.size * 0.72, base + st.size * 0.22) else { y += st.lead; continue };
            let width = r - l;
            if laid.as_ref().is_none_or(|(w, ..)| (w - width).abs() > 0.01) { laid = Some((width, at.off, set.lines(p, st, at.off, width, tr), 0)) }
            let (_, _, lines, next) = laid.as_mut().unwrap(); let line = &lines[*next]; *next += 1;
            let last = *next == lines.len();
            put.push(Put { x: l, y: base, frame: line.frame.clone(), para: at.para, id: p.id, start: at.off, end: line.end, last, first_of: n });
            let need = foot(&put);
            if base + st.size * 0.24 + need > bottom + 0.01 && put.len() > 1 { put.pop(); foot(&put); full = true; break 'paras }
            n += 1; at.off = line.end; y += st.lead;
        }
        at = At { para: at.para + 1, off: 0 }; y += st.after;
    }
    if full {
        // No single line of a paragraph alone at the foot or at the head, and no heading at the foot.
        loop {
            let Some(q) = put.last() else { break }; let p = &s.paras[q.para]; let st = &s.styles[p.style];
            let here = put.iter().rev().take_while(|r| r.para == q.para).count();
            if here == put.len() { break }
            if st.keep && q.last { put.pop(); continue }
            if q.last { break }
            let tr = s.tracking.get(&p.id).copied().unwrap_or(0.0);
            let alone = q.first_of == 0;
            let left = { let w = q.frame.width().to_pt(); set.lines(p, st, q.end, w, tr).len() };
            if alone { put.pop(); continue }
            if left == 1 { put.pop(); if q_first(&put) == 0 { put.pop(); } break }
            break
        }
        foot(&put);
        at = match put.last() { Some(q) if q.last => At { para: q.para + 1, off: 0 }, Some(q) => At { para: q.para, off: q.end }, None => from };
    }
    (put, at)
}
fn q_first(put: &[Put]) -> usize { put.last().map_or(1, |q| if q.last { 1 } else { q.first_of }) }
