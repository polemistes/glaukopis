//! Typst asked for letters: the glyphs of a stretch of text in its fonts,
//! how wide each is, and which letters of the text it stands for.
//!
//! The text is set on one line without end, in short stretches: Typst tries
//! a line at every place it might end, so that a long one takes far longer
//! than its parts. Where the lines of a paragraph end, and what becomes of
//! the spaces, is decided in `lines.rs`; Typst is asked again only for a
//! word that is divided within a glyph, and for a line of a text that runs
//! both ways. After a change it is asked for the stretches that are new.

use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::num::NonZeroU64;
use std::ops::Range;
use std::str::FromStr;
use std::sync::{Arc, Mutex, OnceLock};

use comemo::Track;
use typst::diag::{FileError, FileResult};
use typst::engine::{Engine, Route, Sink, Traced};
use typst::foundations::{
    Bytes, Content, Context, Datetime, Duration, NativeElement, Scope, Smart, StyleChain, Target, TargetElem, Value,
};
use typst::introspection::{EmptyIntrospector, Introspector, Locator};
use typst::layout::{Abs, Axes, Em, Frame, FrameItem, Point, Ratio, Region, Size};
use typst::routines::SpanMode;
use typst::syntax::{FileId, RootedPath, Source, Span, SyntaxMode, VirtualPath, VirtualRoot};
use typst::text::{
    Font, FontBook, FontFeatures, FontInstance, FontList, FontStretch, FontStyle, FontVariant, FontWeight, Glyph, Lang,
    NumberType, NumberWidth, Smallcaps, TextElem, TextSize,
};
use typst::utils::{LazyHash, Protected};
use typst::visualize::SvgImage;
use typst::{Library, LibraryExt, World};

use super::borrowed::{Part, parts};
use super::fonts::fonts;
use super::ready::{Ready, THING};
use super::settings::{Caps, Figures, Look};

/// What Typst itself knows: its functions and how it sets letters where nothing is said.
pub fn library() -> &'static LazyHash<Library> {
    static LIBRARY: OnceLock<LazyHash<Library>> = OnceLock::new();
    LIBRARY.get_or_init(|| LazyHash::new(Library::builder().build()))
}

/// What Typst sees: its fonts, and no files.
struct Alone;

impl World for Alone {
    fn library(&self) -> &LazyHash<Library> {
        library()
    }
    fn book(&self) -> &LazyHash<FontBook> {
        fonts().book()
    }
    fn main(&self) -> FileId {
        id()
    }
    fn source(&self, _: FileId) -> FileResult<Source> {
        Err(FileError::AccessDenied)
    }
    fn file(&self, _: FileId) -> FileResult<Bytes> {
        Err(FileError::AccessDenied)
    }
    fn font(&self, index: usize) -> Option<Font> {
        fonts().font(index)
    }
    fn today(&self, _: Option<Duration>) -> Option<Datetime> {
        None
    }
}

/// The file the letters are said to come from, for the numbers they are told apart by.
fn id() -> FileId {
    static ID: OnceLock<FileId> = OnceLock::new();
    *ID.get_or_init(|| {
        let path = VirtualPath::new("pages").expect("a name is a path");
        RootedPath::new(VirtualRoot::Project, path).intern()
    })
}

/// The mark of the part `n` of a text, which Typst hands back with every glyph of it.
fn mark(n: usize) -> Span {
    let file = u64::from(id().into_raw().get()) << 48;
    Span::from_raw(NonZeroU64::new(file | (n as u64 + 2)).expect("not nought"))
}

fn marked(span: Span) -> Option<usize> {
    ((span.into_raw().get() & ((1 << 48) - 1)) as usize).checked_sub(2)
}

/// Has Typst lay content in a region: its first frame.
pub fn lay(content: &Content, width: f64, height: f64, fill: bool) -> Result<Frame, String> {
    let of = |v: f64| if v.is_finite() { Abs::pt(v) } else { Abs::inf() };
    let region = Region::new(Size::new(of(width), of(height)), Axes::new(fill, false));
    Ok(lay_in(content, region.into())?.into_iter().next().unwrap_or_default())
}

/// Has Typst lay content in regions.
pub fn lay_in(content: &Content, regions: typst::layout::Regions) -> Result<Vec<Frame>, String> {
    let world: &dyn World = &Alone;
    let introspector: &dyn Introspector = &EmptyIntrospector;
    let traced = Traced::default();
    let mut sink = Sink::new();
    let mut engine = Engine {
        world: world.track(),
        library: library(),
        introspector: Protected::new(introspector.track()),
        traced: traced.track(),
        sink: sink.track_mut(),
        route: Route::default(),
    };
    let base = StyleChain::new(&library().styles);
    let target = TargetElem::target.set(Target::Paged).wrap();
    typst_layout::layout_fragment(&mut engine, content, Locator::root(), base.chain(&target), regions)
        .map(|f| f.into_frames())
        .map_err(|e| e.iter().map(|d| d.message.to_string()).collect::<Vec<_>>().join("\n"))
}

/// Reads a piece of Typst, as a formula is.
pub fn content_of(markup: &str) -> Result<Content, String> {
    let world: &dyn World = &Alone;
    let introspector: &dyn Introspector = &EmptyIntrospector;
    let mut sink = Sink::new();
    (library().routines.eval_string)(
        world.track(),
        library(),
        sink.track_mut(),
        introspector.track(),
        Context::none().track(),
        markup,
        SpanMode::Uniform(Span::detached()),
        SyntaxMode::Markup,
        Scope::new(),
    )
    .map(Value::display)
    .map_err(|e| e.iter().map(|d| d.message.to_string()).collect::<Vec<_>>().join("\n"))
}

/// Reads a drawing, with the words in it in the fonts that there are.
pub fn drawing(written: Vec<u8>) -> Result<SvgImage, String> {
    /// What words are set in that name no font that is there.
    const USUAL: [&str; 1] = ["Libertinus Serif"];
    let world: &dyn World = &Alone;
    let written = Bytes::new(written);
    // One that points to what is in other files is read without it.
    let read = SvgImage::with_fonts_images(written.clone(), world.track(), &USUAL, None);
    read.or_else(|_| SvgImage::new(written)).map_err(|e| format!("{e:?}"))
}

impl Look {
    /// What of its family it asks for.
    pub fn variant(&self) -> FontVariant {
        let style = if self.italic { FontStyle::Italic } else { FontStyle::Normal };
        let width = FontStretch::from_ratio(Ratio::new(self.width.clamp(0.5, 2.0)));
        FontVariant::new(style, FontWeight::from_number(self.weight), width)
    }
}

/// A text in a look, for Typst, set in some families, with its mark: on the text itself, not on what dresses it.
fn dressed(text: &str, look: &Look, families: FontList, mark: Span) -> Content {
    let of = look.variant();
    let mut c = TextElem::packed(text)
        .spanned(mark)
        .set(TextElem::font, families)
        .set(TextElem::size, TextSize(Abs::pt(look.size.clamp(0.5, 2000.0)).into()))
        .set(TextElem::weight, of.weight)
        .set(TextElem::style, of.style)
        .set(TextElem::kerning, look.kerning)
        // Letters that are spread are not joined.
        .set(TextElem::ligatures, look.ligatures && look.tracking.abs() < 0.02)
        .set(TextElem::discretionary_ligatures, look.rare_ligatures)
        .set(TextElem::historical_ligatures, look.old_ligatures)
        .set(TextElem::hyphenate, Smart::Custom(false))
        .set(TextElem::overhang, false);
    if look.width != 1.0 {
        c = c.set(TextElem::stretch, of.stretch);
    }
    if look.caps == Caps::Small {
        c = c.set(TextElem::smallcaps, Some(Smallcaps::Minuscules));
    }
    match look.figures {
        Figures::Font => {}
        Figures::Lining => c = c.set(TextElem::number_type, Smart::Custom(NumberType::Lining)),
        Figures::Oldstyle => c = c.set(TextElem::number_type, Smart::Custom(NumberType::OldStyle)),
    }
    if look.tabular {
        c = c.set(TextElem::number_width, Smart::Custom(NumberWidth::Tabular));
    }
    let forms: Vec<_> = look.forms.iter().filter_map(|f| Some((ttf_tag(f)?, 1))).collect();
    if !forms.is_empty() {
        c = c.set(TextElem::features, FontFeatures(forms.into_iter().collect()));
    }
    if let Some(l) = look.language.as_deref() {
        let mut parts = l.split(['-', '_']);
        if let Some(Ok(lang)) = parts.next().map(Lang::from_str) {
            c = c.set(TextElem::lang, lang);
        }
        if let Some(Ok(region)) = parts.next().map(typst::text::Region::from_str) {
            c = c.set(TextElem::region, Some(region));
        }
    }
    c
}

fn ttf_tag(name: &str) -> Option<typst::text::Tag> {
    let bytes: [u8; 4] = name.as_bytes().try_into().ok()?;
    Some(typst::text::Tag::from_bytes(&bytes))
}

/// What a cluster of glyphs is to a line.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Kind {
    Letter,
    /// A space that may be wider or narrower.
    Space,
    /// A space of one width.
    Fixed,
    Tab,
    /// A formula or a picture.
    Thing,
    /// The end of a line, as the writer said.
    End,
    /// A place where the word may be divided, which shows nothing.
    Soft,
}

/// The least that is not divided: a letter, the letters of a ligature, a space, a thing.
#[derive(Debug, Clone)]
pub struct Cluster {
    /// Where in the text it begins and ends.
    pub start: usize,
    pub end: usize,
    pub kind: Kind,
    /// Its width as it is, with the room between letters that its look asks for.
    pub width: f64,
    /// The font and the size, in [`Shaped::faces`].
    pub face: u16,
    /// Its piece of the paragraph.
    pub piece: u16,
    glyphs: Range<u32>,
}

/// A font in a size.
#[derive(Debug, Clone)]
pub struct Face {
    pub font: FontInstance,
    pub size: f64,
    pub lang: Lang,
    /// The family that was asked for, by the look or for the script, where the letters are of another: it is
    /// not there, or has them not.
    pub asked: Option<Arc<str>>,
}

/// A glyph as it is kept: what drawing it needs, in a third of the room that Typst's takes. Of a book of
/// six hundred pages, glyphs would else be the most of what its pages hold.
#[derive(Debug, Clone, Copy)]
pub struct KeptGlyph {
    id: u16,
    /// In parts of the size, as Typst has them.
    x_advance: f32,
    x_offset: f32,
    y_advance: f32,
    y_offset: f32,
    /// How far it is lifted from the line, in points.
    lift: f32,
}

impl KeptGlyph {
    fn of(glyph: &Glyph, lift: f64) -> KeptGlyph {
        KeptGlyph {
            id: glyph.id,
            x_advance: glyph.x_advance.get() as f32,
            x_offset: glyph.x_offset.get() as f32,
            y_advance: glyph.y_advance.get() as f32,
            y_offset: glyph.y_offset.get() as f32,
            lift: lift as f32,
        }
    }

    /// How wide it is, in parts of the size.
    pub fn advance(&self) -> f64 {
        f64::from(self.x_advance)
    }

    /// As Typst draws it, made so much wider, in points, in a text item that is itself lifted so much: it stands for
    /// the letters `range` of that.
    pub fn glyph(&self, wider: f64, lifted: f64, size: f64, range: Range<u16>) -> Glyph {
        Glyph {
            id: self.id,
            x_advance: Em::new(f64::from(self.x_advance) + wider / size),
            x_offset: Em::new(f64::from(self.x_offset)),
            y_advance: Em::new(f64::from(self.y_advance)),
            y_offset: Em::new(f64::from(self.y_offset) + (f64::from(self.lift) - lifted) / size),
            range,
            span: (Span::detached(), 0),
        }
    }
}

/// A stretch of a text that was set by itself.
#[derive(Debug, Clone)]
struct Stretch {
    /// Tells it from every other whose letters would be others.
    key: u64,
    /// Where it begins in the text, and the first of its pieces.
    at: usize,
    piece: usize,
    clusters: Range<usize>,
}

/// Stretches that were set before, by their keys.
#[derive(Debug, Default)]
pub struct Stretches<'a>(HashMap<u64, (&'a Shaped, &'a Stretch)>);

impl<'a> Stretches<'a> {
    /// Those of some texts.
    pub fn of(texts: impl Iterator<Item = &'a Shaped>) -> Stretches<'a> {
        Stretches(texts.flat_map(|text| text.stretches.iter().map(move |s| (s.key, (text, s)))).collect())
    }
}

/// A text with its letters set, on one line without end.
#[derive(Debug, Clone, Default)]
pub struct Shaped {
    /// From left to right.
    pub clusters: Vec<Cluster>,
    glyphs: Vec<KeptGlyph>,
    pub faces: Vec<Face>,
    /// Whether some of it runs from right to left.
    pub mixed: bool,
    stretches: Vec<Stretch>,
}

/// How long a stretch is, in bytes, before it is ended at the next space; and
/// where some of the text runs from right to left, and is not to be parted,
/// for as long as Typst can count in it.
const STRETCH: usize = 160;
const LONGEST: usize = 30_000;

impl Shaped {
    /// The glyphs of a cluster.
    pub fn glyphs(&self, cluster: &Cluster) -> &[KeptGlyph] {
        &self.glyphs[cluster.glyphs.start as usize..cluster.glyphs.end as usize]
    }

    /// How far a cluster is lifted from the line: its widest glyph, since what is over that or under it, as an accent, is
    /// lifted from that.
    pub fn lift(&self, cluster: &Cluster) -> f64 {
        let widest = self.glyphs(cluster).iter().reduce(|a, b| if b.x_advance > a.x_advance { b } else { a });
        widest.map_or(0.0, |glyph| f64::from(glyph.lift))
    }

    /// Has it hold no more room than it takes, once it is made.
    pub fn fit(&mut self) {
        self.clusters.shrink_to_fit();
        self.glyphs.shrink_to_fit();
        self.faces.shrink_to_fit();
        self.stretches.shrink_to_fit();
    }

    /// Sets the letters of a part of a paragraph.
    pub fn of(ready: &Ready, range: Range<usize>) -> Shaped {
        Shaped::with(ready, range, &Stretches::default())
    }

    /// The same, where some of it may have been set before.
    pub fn with(ready: &Ready, range: Range<usize>, kept: &Stretches) -> Shaped {
        let mut out = Shaped::default();
        let text = &ready.text;
        let backwards = text[range.clone()].chars().any(runs_backwards);
        let longest = if backwards { LONGEST } else { STRETCH };
        // The sign of a note stands by itself, so that what is about it is as before where it has another number.
        let mut signs = ready.notes.iter().filter(|n| !backwards && range.contains(&n.1)).flat_map(|n| {
            let piece = ready.pieces.partition_point(|p| p.range.end <= n.1);
            [n.1, ready.pieces.get(piece).map_or(n.1, |p| p.range.end)]
        });
        let mut sign = signs.next();
        let mut begin = range.start;
        for (i, c) in text[range.clone()].char_indices() {
            let at = range.start + i;
            while sign.is_some_and(|sign| sign <= at) {
                if sign == Some(at) {
                    out.stretch(ready, begin..at, kept);
                    begin = at;
                }
                sign = signs.next();
            }
            let kind = match c {
                THING => Kind::Thing,
                '\n' => Kind::End,
                '\t' => Kind::Tab,
                '\u{ad}' => Kind::Soft,
                _ => {
                    if at - begin > longest && c == ' ' {
                        out.stretch(ready, begin..at, kept);
                        begin = at;
                    }
                    continue;
                }
            };
            out.stretch(ready, begin..at, kept);
            begin = at + c.len_utf8();
            let width = match kind {
                Kind::Thing => ready.things.get(&at).map_or(0.0, |t| t.frame.width().to_pt()),
                _ => 0.0,
            };
            let piece = ready.pieces.partition_point(|p| p.range.end <= at) as u16;
            let none = out.glyphs.len() as u32;
            out.clusters.push(Cluster { start: at, end: begin, kind, width, face: 0, piece, glyphs: none..none });
        }
        out.stretch(ready, begin..range.end, kept);
        out
    }

    /// Sets a stretch, or takes it from where it was set before.
    fn stretch(&mut self, ready: &Ready, range: Range<usize>, kept: &Stretches) {
        if range.is_empty() {
            return;
        }
        let first = ready.pieces.partition_point(|p| p.range.end <= range.start);
        let mut h = DefaultHasher::new();
        ready.text[range.clone()].hash(&mut h);
        for p in ready.pieces[first..].iter().take_while(|p| p.range.start < range.end) {
            (p.key, p.range.end.min(range.end) - range.start).hash(&mut h);
        }
        for (kind, places) in [&ready.places.gaps, &ready.places.wider].into_iter().enumerate() {
            for (at, gap) in places.range(range.clone()) {
                (kind, at - range.start, gap.to_bits()).hash(&mut h);
            }
        }
        let parts = parts(ready, &range);
        // What stands beside the stretch may have a word at its end be of another font, or a sign there.
        for part in parts.iter().filter(|part| !part.is_plain()) {
            (part.range.start - range.start, part.range.end - range.start, &part.asked, &part.script).hash(&mut h);
        }
        let key = h.finish();
        let begin = self.clusters.len();
        match kept.0.get(&key) {
            Some((text, stretch)) => self.take(text, stretch, range.start, first),
            None => self.text(ready, &parts),
        }
        self.stretches.push(Stretch { key, at: range.start, piece: first, clusters: begin..self.clusters.len() });
    }

    /// Takes a stretch from another text, to stand at a place in this one.
    fn take(&mut self, text: &Shaped, stretch: &Stretch, at: usize, piece: usize) {
        for c in &text.clusters[stretch.clusters.clone()] {
            let face = &text.faces[c.face as usize];
            let face = self.face(&face.font, face.size, face.lang, face.asked.as_ref());
            let from = self.glyphs.len() as u32;
            self.glyphs.extend_from_slice(text.glyphs(c));
            self.put(Cluster {
                start: c.start - stretch.at + at,
                end: c.end - stretch.at + at,
                face,
                piece: (c.piece as usize - stretch.piece + piece) as u16,
                glyphs: from..self.glyphs.len() as u32,
                ..*c
            });
        }
    }

    fn put(&mut self, cluster: Cluster) {
        self.mixed |= self.clusters.last().is_some_and(|last| last.start > cluster.start);
        self.clusters.push(cluster);
    }

    /// Has Typst set the parts of a stretch, each found again by its mark.
    fn text(&mut self, ready: &Ready, parts: &[Part]) {
        let contents = parts.iter().enumerate().map(|(n, part)| {
            dressed(&ready.text[part.range.clone()], &ready.pieces[part.piece].look, part.families(), mark(n))
        });
        let content = typst::model::ParElem::new(Content::sequence(contents)).pack();
        let frame = match lay(&content, f64::INFINITY, f64::INFINITY, false) {
            Ok(frame) => frame,
            Err(e) => {
                tracing::warn!("Typst could not set a text: {e}");
                return;
            }
        };
        let base = frame.baseline();
        let mut items: Vec<(Point, &typst::text::TextItem)> = Vec::new();
        collect(&frame, Point::zero(), &mut items);
        items.sort_by_key(|i| i.0.x);
        for (at, item) in items {
            let size = item.size.to_pt();
            // The text of an item is all of one look.
            let of = item.glyphs.first().and_then(|glyph| marked(glyph.span.0)).and_then(|n| parts.get(n));
            let asked =
                of.map(|part| part.script.as_deref().unwrap_or(ready.pieces[part.piece].look.font.family.trim()));
            let is = |family: &str| item.font.info().family.eq_ignore_ascii_case(family);
            let asked = asked.filter(|family| !is(family)).map(Arc::from);
            let face = self.face(&item.font, size, item.lang, asked.as_ref());
            let lift = (base - at.y).to_pt();
            let mut i = 0;
            while i < item.glyphs.len() {
                let of = item.glyphs[i].range.clone();
                let span = item.glyphs[i].span;
                let mut j = i + 1;
                while j < item.glyphs.len() && item.glyphs[j].range == of {
                    j += 1;
                }
                let Some((piece, begin)) =
                    marked(span.0).and_then(|n| parts.get(n)).map(|of| (of.piece, of.range.start))
                else {
                    i = j;
                    continue;
                };
                let start = begin + usize::from(span.1);
                let end = start + usize::from(of.end - of.start);
                let look = &ready.pieces[piece].look;
                let natural: f64 = item.glyphs[i..j].iter().map(|g| g.x_advance.get()).sum::<f64>() * size;
                let is_same = |last: &&mut Cluster| {
                    (last.start, last.end, last.piece, last.face) == (start, end, piece as u16, face)
                };
                if let Some(last) = self.clusters.last_mut().filter(is_same) {
                    // Signs of one letter that are lifted otherwise, as an accent over another, come from Typst apart.
                    self.glyphs.extend(item.glyphs[i..j].iter().map(|g| KeptGlyph::of(g, lift)));
                    last.glyphs.end = self.glyphs.len() as u32;
                    last.width += natural;
                    i = j;
                    continue;
                }
                let letters = ready.text.get(start..end).unwrap_or("");
                let space = letters == " " || letters == "\u{a0}";
                let (kind, width) = match ready.places.gaps.get(&start) {
                    Some(gap) if space => (Kind::Fixed, *gap),
                    _ if space => {
                        let best = natural * look.space_best + look.tracking * size;
                        let wider = ready.places.wider.get(&start).unwrap_or(&0.0);
                        (Kind::Space, (best + wider).max(best * NARROWEST))
                    }
                    _ if is_fixed_space(letters) => (Kind::Fixed, natural),
                    _ => (Kind::Letter, natural + look.tracking * size * letters.chars().count().max(1) as f64),
                };
                let from = self.glyphs.len() as u32;
                // The mark has said what it was to say, and is not kept.
                self.glyphs.extend(item.glyphs[i..j].iter().map(|g| KeptGlyph::of(g, lift)));
                let glyphs = from..self.glyphs.len() as u32;
                self.put(Cluster { start, end, kind, width, face, piece: piece as u16, glyphs });
                i = j;
            }
        }
    }

    fn face(&mut self, font: &FontInstance, size: f64, lang: Lang, asked: Option<&Arc<str>>) -> u16 {
        // The last is the likeliest.
        let same = |f: &Face| f.size == size && f.font == *font && f.lang == lang && f.asked.as_ref() == asked;
        if let Some(n) = self.faces.iter().rposition(same) {
            return n as u16;
        }
        self.faces.push(Face { font: font.clone(), size, lang, asked: asked.cloned() });
        (self.faces.len() - 1) as u16
    }
}

/// How much is left of a space that was asked to be as close as it can be.
const NARROWEST: f64 = 0.2;

/// Whether a letter runs from right to left, or a sign says that what follows does.
pub(crate) fn runs_backwards(c: char) -> bool {
    matches!(c, '\u{590}'..='\u{8ff}' | '\u{200f}' | '\u{202b}' | '\u{202e}' | '\u{2067}' | '\u{fb1d}'..='\u{fdff}'
        | '\u{fe70}'..='\u{fefc}' | '\u{10800}'..='\u{10fff}' | '\u{1e800}'..='\u{1efff}')
}

/// Lets go of what Typst remembers of what it was asked for: it is remembered here.
pub fn let_go() {
    comemo::evict(0);
}

fn is_fixed_space(text: &str) -> bool {
    matches!(text, "\u{2002}" | "\u{2003}" | "\u{2009}" | "\u{200a}" | "\u{202f}")
}

/// The text items of a frame and of those within it.
fn collect<'a>(frame: &'a Frame, at: Point, out: &mut Vec<(Point, &'a typst::text::TextItem)>) {
    for (pos, item) in frame.items() {
        match item {
            FrameItem::Text(t) => out.push((at + *pos, t)),
            FrameItem::Group(g) => collect(&g.frame, at + *pos, out),
            _ => {}
        }
    }
}

/// The same in another family than the look names, where that has them.
pub fn sign_of(family: &str, text: &str, look: &Arc<Look>, key: u64) -> Arc<(Ready, Shaped, f64)> {
    let mut h = DefaultHasher::new();
    (family, key).hash(&mut h);
    let own = || Arc::new(Look { font: family.into(), ..(**look).clone() });
    let is_there = |own: &Look| !text.chars().any(|letter| fonts().lacks(family, own.variant(), letter));
    sign_in(text, h.finish(), || Some(own()).filter(|own| is_there(own)).unwrap_or_else(|| look.clone()))
}

/// A few letters in a look, as the hyphen at the end of a line: their
/// glyphs, and how wide they are. Remembered, as they are few.
pub fn sign(text: &str, look: &Arc<Look>, key: u64) -> Arc<(Ready, Shaped, f64)> {
    sign_in(text, key, || look.clone())
}

fn sign_in(text: &str, key: u64, look: impl FnOnce() -> Arc<Look>) -> Arc<(Ready, Shaped, f64)> {
    type Signs = Mutex<HashMap<(u64, String), Arc<(Ready, Shaped, f64)>>>;
    static SIGNS: OnceLock<Signs> = OnceLock::new();
    let signs = SIGNS.get_or_init(Default::default);
    let name = (key, text.to_owned());
    if let Some(s) = signs.lock().unwrap_or_else(|p| p.into_inner()).get(&name) {
        return s.clone();
    }
    let look = look();
    let mut ready = Ready::new(look.clone());
    ready.made(text, &look, 0);
    let ready = ready.done();
    let shaped = Shaped::of(&ready, 0..ready.text.len());
    let width = shaped.clusters.iter().map(|c| c.width).sum();
    let made = Arc::new((ready, shaped, width));
    let mut signs = signs.lock().unwrap_or_else(|p| p.into_inner());
    if signs.len() > 5_000 {
        signs.clear();
    }
    signs.insert(name, made.clone());
    made
}

/// What the letters of a font are like, in parts of their size.
#[derive(Debug, Clone, Copy)]
struct Metrics {
    up: f64,
    down: f64,
    capital: f64,
}

fn metrics(look: &Look) -> Metrics {
    type Known = Mutex<HashMap<(String, u16, bool), Metrics>>;
    static KNOWN: OnceLock<Known> = OnceLock::new();
    let known = KNOWN.get_or_init(Default::default);
    let name = (look.font.family.clone(), look.weight, look.italic);
    let mut known = known.lock().unwrap_or_else(|p| p.into_inner());
    *known.entry(name).or_insert_with(|| {
        let variant = FontVariant { stretch: FontStretch::NORMAL, ..look.variant() };
        let family = fonts().set_in(&look.font.family).first.to_lowercase();
        let font = fonts().book().select(&family, variant).and_then(|i| fonts().font(i));
        let Some(font) = font else { return Metrics { up: 0.75, down: 0.25, capital: 0.66 } };
        let font = font.instantiate(variant, Abs::pt(10.0), &Default::default());
        let m = font.metrics();
        // Fonts say very differently what they reach; the letters themselves are alike.
        Metrics {
            up: m.ascender.get().clamp(0.65, 0.95),
            down: (-m.descender.get()).clamp(0.18, 0.32),
            capital: m.cap_height.get().clamp(0.5, 0.9),
        }
    })
}

/// How high the letters of a look reach over the line, and how deep under it.
pub fn reach(look: &Look) -> (f64, f64) {
    let m = metrics(look);
    (m.up * look.size, m.down * look.size)
}

/// The same of a font that is so large, bold or not and slanted or not, for a file that has no more of a look than that.
pub fn reach_of(font: &str, size: f64, bold: bool, italic: bool) -> (f64, f64) {
    reach(&Look { font: font.into(), size, weight: if bold { 700 } else { 400 }, italic, ..Look::default() })
}

/// How high the capitals of a look are.
pub fn capital(look: &Look) -> f64 {
    metrics(look).capital * look.size
}

#[cfg(test)]
impl Shaped {
    /// The bytes it holds, as `memory_tests.rs` counts them: its glyphs, its clusters, and the rest.
    pub(crate) fn held(&self) -> [usize; 3] {
        use std::mem::size_of;
        let faces = self.faces.capacity() * size_of::<Face>();
        let stretches = self.stretches.capacity() * size_of::<Stretch>();
        [
            self.glyphs.capacity() * size_of::<KeptGlyph>(),
            self.clusters.capacity() * size_of::<Cluster>(),
            faces + stretches,
        ]
    }
}
