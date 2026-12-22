//! What is asked of Typst: a paragraph at a width, line by line.
use std::collections::HashMap;
use std::ops::Range;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, OnceLock, RwLock};

use comemo::Track;
use typst::diag::{FileError, FileResult};
use typst::engine::{Engine, Route, Sink, Traced};
use typst::foundations::{Bytes, Content, Context, Datetime, Duration, Scope, StyleChain, Target, TargetElem, Value};
use typst::introspection::{EmptyIntrospector, Introspector, Locator};
use typst::layout::{Abs, Axes, Frame, FrameItem, Region, Regions, Size};
use typst::routines::SpanMode;
use typst::syntax::{FileId, RootedPath, Source, Span, SyntaxMode, VirtualPath, VirtualRoot};
use typst::text::{Font, FontBook};
use typst::utils::{LazyHash, Protected};
use typst::{Library, LibraryExt, World};
use typst_kit::fonts::FontStore;

pub struct TheWorld { pub source: Option<Source> }

fn fonts() -> &'static FontStore {
    static F: OnceLock<FontStore> = OnceLock::new();
    F.get_or_init(|| { let mut s = FontStore::new(); s.extend(typst_kit::fonts::system()); s })
}
fn lib() -> &'static LazyHash<Library> {
    static L: OnceLock<LazyHash<Library>> = OnceLock::new();
    L.get_or_init(|| LazyHash::new(Library::builder().build()))
}
pub fn main_id() -> FileId { RootedPath::new(VirtualRoot::Project, VirtualPath::new("main.typ").unwrap()).intern() }

impl World for TheWorld {
    fn library(&self) -> &LazyHash<Library> { lib() }
    fn book(&self) -> &LazyHash<FontBook> { fonts().book() }
    fn main(&self) -> FileId { main_id() }
    fn source(&self, _: FileId) -> FileResult<Source> { self.source.clone().ok_or(FileError::AccessDenied) }
    fn file(&self, _: FileId) -> FileResult<Bytes> { Err(FileError::AccessDenied) }
    fn font(&self, i: usize) -> Option<Font> { fonts().font(i) }
    fn today(&self, _: Option<Duration>) -> Option<Datetime> { None }
}

fn lay(markup: &str, regions: Regions) -> Vec<Frame> {
    let world = TheWorld { source: None };
    let w: &dyn World = &world;
    let intro = EmptyIntrospector;
    let i: &dyn Introspector = &intro;
    let traced = Traced::default();
    let mut sink = Sink::new();
    let ctx = Context::none();
    let v = typst_eval::eval_string(w.track(), lib(), sink.track_mut(), i.track(), ctx.track(), markup,
        SpanMode::Uniform(Span::detached()), SyntaxMode::Markup, Scope::new())
        .unwrap_or_else(|e| panic!("{e:?}\n{markup}"));
    let Value::Content(content): Value = v else { panic!() };
    let content: Content = content;
    let mut engine = Engine { world: w.track(), library: lib(), introspector: Protected::new(i.track()), traced: traced.track(), sink: sink.track_mut(), route: Route::default() };
    let base = StyleChain::new(&lib().styles);
    let target = TargetElem::target.set(Target::Paged).wrap();
    typst_layout::layout_fragment(&mut engine, &content, Locator::root(), base.chain(&target), regions)
        .unwrap_or_else(|e| panic!("{e:?}\n{markup}")).into_frames()
}

/// Content in a box of a width and a height.
pub fn boxed(markup: &str, w: f64, h: f64) -> Frame {
    lay(markup, Region::new(Size::new(Abs::pt(w), Abs::pt(h)), Axes::splat(true)).into()).remove(0)
}

/// The lines of a markup, each a frame whose baseline is at its top: the
/// regions are lower than any line, so each line takes one of its own.
fn raw_lines(markup: &str, width: f64) -> Vec<Frame> {
    let size = Size::new(Abs::pt(width), Abs::pt(1.0));
    lay(markup, Regions { size, expand: Axes::new(true, false), full: Abs::pt(1.0), backlog: &[], last: Some(Abs::pt(1.0)) })
}

#[derive(Clone, PartialEq)]
pub struct Style {
    pub font: &'static str, pub size: f64, pub lead: f64, pub lang: &'static str, pub justify: bool, pub indent: f64,
    pub before: f64, pub after: f64, pub keep: bool, pub new_page: bool, pub extra: &'static str, pub align: &'static str,
}
impl Style {
    pub fn text(font: &'static str, size: f64, lead: f64, lang: &'static str) -> Self {
        Style { font, size, lead, lang, justify: true, indent: 0.0, before: 0.0, after: 0.0, keep: false, new_page: false, extra: "", align: "start" }
    }
    fn set(&self, tracking: f64) -> String {
        format!("#set text(font: \"{}\", size: {}pt, lang: \"{}\", hyphenate: {}, top-edge: \"baseline\", bottom-edge: \"baseline\", costs: (widow: 0%, orphan: 0%), tracking: {}em, overhang: true{})\n#set par(leading: 30pt, spacing: 30pt, justify: {}, linebreaks: \"optimized\")\n#set align({})\n",
            self.font, self.size, self.lang, self.justify, tracking, self.extra, self.justify, self.align)
    }
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Kind { Plain, Italic, Super, Caps }

/// A paragraph: its words, what is said of stretches of them, and what stands at places in them.
#[derive(Clone)]
pub struct Para {
    pub id: u32, pub style: usize, pub plain: String, pub runs: Vec<(Range<usize>, Kind)>,
    /// Places: a note by its number in the list of notes, or a mark in the margin.
    pub notes: Vec<(usize, usize)>, pub marks: Vec<(usize, String)>,
    pub key: u64,
}
impl Para {
    pub fn rekey(&mut self) { use std::hash::{Hash, Hasher}; let mut h = std::collections::hash_map::DefaultHasher::new(); self.plain.hash(&mut h); self.style.hash(&mut h); for (r, k) in &self.runs { r.hash(&mut h); (*k as u8).hash(&mut h); } self.key = h.finish(); }
}

#[derive(Clone)]
pub struct Line { pub frame: Frame, pub end: usize }

pub fn quoted(s: &str) -> String { format!("#\"{}\"", s.replace('\\', "\\\\").replace('"', "\\\"")) }

fn texts(f: &Frame, out: &mut String) {
    for (_, i) in f.items() { match i { FrameItem::Text(t) => out.push_str(&t.text), FrameItem::Group(g) => texts(&g.frame, out), _ => {} } }
}

type Key = (u64, usize, u64, i64);
#[derive(Default)]
pub struct Setter { cache: RwLock<HashMap<Key, Arc<Vec<Line>>>>, pub asked: AtomicUsize, pub set: AtomicUsize, marks: RwLock<HashMap<(String, u64), Arc<Vec<Frame>>>> }

impl Setter {
    /// The lines of a paragraph from a place in it on, at a width.
    pub fn lines(&self, p: &Para, style: &Style, start: usize, width: f64, tracking: f64) -> Arc<Vec<Line>> {
        self.asked.fetch_add(1, Ordering::Relaxed);
        let key = (p.key, start, width.to_bits(), (tracking * 1e5) as i64);
        if let Some(l) = self.cache.read().unwrap().get(&key) { return l.clone(); }
        self.set.fetch_add(1, Ordering::Relaxed);
        let mut m = style.set(tracking);
        if start == 0 && style.indent > 0.0 { m += &format!("#par(first-line-indent: (amount: {}pt, all: true))[", style.indent) } else { m += "#par[" }
        let mut at = start;
        let piece = |m: &mut String, r: Range<usize>, k: Kind| if !r.is_empty() { let t = quoted(&p.plain[r]); match k { Kind::Plain => *m += &t, Kind::Italic => *m += &format!("#emph[{t}]"), Kind::Super => *m += &format!("#super[{t}]"), Kind::Caps => *m += &format!("#smallcaps[{t}]") } };
        for (r, k) in &p.runs { if r.end <= at { continue } let s = r.start.max(at); piece(&mut m, at..s, Kind::Plain); piece(&mut m, s..r.end, *k); at = r.end; }
        piece(&mut m, at..p.plain.len(), Kind::Plain);
        m += "]";
        let frames = raw_lines(&m, width);
        // Where each line ends in the paragraph, read from the letters on it.
        let mut out = Vec::with_capacity(frames.len()); let mut at = start;
        let total = frames.len();
        for (n, frame) in frames.into_iter().enumerate() {
            let mut t = String::new(); texts(&frame, &mut t);
            for c in t.chars() {
                if c.is_whitespace() { continue }
                loop { match p.plain[at..].chars().next() { Some(d) if d.is_whitespace() => at += d.len_utf8(), _ => break } }
                match p.plain[at..].chars().next() { Some(d) if d == c => at += d.len_utf8(), _ if matches!(c, '-' | '\u{2010}' | '\u{ad}') => {}, d => panic!("{c:?} on the line where {d:?} in {:?}", &p.plain[at..].chars().take(30).collect::<String>()) }
            }
            while let Some(d) = p.plain[at..].chars().next() { if d.is_whitespace() { at += d.len_utf8() } else { break } }
            if n + 1 == total { at = p.plain.len() }
            out.push(Line { frame, end: at });
        }
        let out = Arc::new(out);
        self.cache.write().unwrap().insert(key, out.clone());
        out
    }
    /// The lines of a text made on the way: an apparatus, a number in a margin.
    pub fn made(&self, markup: &str, style: &Style, width: f64) -> Arc<Vec<Frame>> {
        let m = format!("{}{markup}", style.set(0.0));
        let key = (m, width.to_bits());
        if let Some(l) = self.marks.read().unwrap().get(&key) { return l.clone(); }
        let l = Arc::new(raw_lines(&key.0, width));
        self.marks.write().unwrap().insert(key, l.clone()); l
    }
}
