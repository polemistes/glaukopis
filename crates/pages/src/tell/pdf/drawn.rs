//! What is drawn on a page, put into a PDF: letters, shapes and pictures,
//! and what is pressed there.
//!
//! Everything has a place and an angle of its own, which comes of all the
//! groups that it is in, and nothing is taken for granted of how a run of
//! letters stands: one that is turned, and a letter that is alone in a group
//! turned its own way, is written by this as any other.

use std::collections::HashMap;
use std::collections::hash_map::Entry;
use std::ops::Range;
use std::sync::Arc;

use krilla::action::{Action, LinkAction};
use krilla::annotation::{Annotation, LinkAnnotation, Target};
use krilla::geom::{self, Path, PathBuilder, Quadrilateral, Rect};
use krilla::num::NormalizedF32;
use krilla::paint::FillRule;
use krilla::surface::{Location, Surface};
use krilla::text::{self, GlyphId, Tag};
use typst::layout::{Frame, FrameItem, GroupItem, Point, Size, Transform};
use typst::model::Destination;
use typst::text::{FontInstance, Glyph, TextItem};
use typst::visualize::{Curve, CurveItem, FillRule as Rule, Geometry, Paint, Shape};

use super::paints::{self, Over, Specials};
use super::press::Press;
use super::{failed, pictures};
use crate::read::picture::shows;
use glaukopis_base::error::Result;

/// What is there once in a file, however often it is drawn.
pub(super) struct Drawing {
    fonts: HashMap<FontInstance, text::Font>,
    /// By what each shows: the same picture may have other words said of it.
    pub(super) pictures: HashMap<u128, pictures::Made>,
    /// No picture may say anything of itself.
    pub(super) anonymous: bool,
    /// The press that it is drawn for, in its inks; none for a screen.
    pub(super) press: Option<Arc<Press>>,
    /// The special inks that it has, each with its one look.
    specials: Specials,
    /// How much further in on its sheet each page is drawn than what is printed past its edge: where it has marks; less
    /// far where the sheet ends where the page is cut.
    pub(super) further: Vec<f64>,
}

/// Where something stands on its page.
#[derive(Clone, Copy)]
struct At {
    by: Transform,
    /// Where the nearest thing that it is in stands and how large that is: what shades the letters goes over that.
    within: (Transform, Size),
}

impl At {
    fn then(self, by: Transform) -> At {
        At { by: self.by.pre_concat(by), ..self }
    }
}

impl Drawing {
    pub fn new(anonymous: bool, press: Option<Arc<Press>>) -> Drawing {
        Drawing {
            fonts: HashMap::new(),
            pictures: HashMap::new(),
            anonymous,
            press,
            specials: Specials::default(),
            further: Vec::new(),
        }
    }

    /// Draws a page as far in on its sheet as is said, and gives back what can be pressed on it.
    pub fn page(&mut self, page: &Frame, by: Transform, on: &mut Surface) -> Result<Vec<Annotation>> {
        let mut pressed = Vec::new();
        self.frame(page, At { by, within: (by, page.size()) }, on, &mut pressed)?;
        Ok(pressed)
    }

    fn frame(&mut self, frame: &Frame, mut at: At, on: &mut Surface, pressed: &mut Vec<Annotation>) -> Result<()> {
        if frame.kind().is_hard() {
            at.within = (at.by, frame.size());
        }
        for (place, item) in frame.items() {
            let at = at.then(Transform::translate(place.x, place.y));
            match item {
                FrameItem::Group(group) => self.group(group, at, on, pressed)?,
                FrameItem::Text(text) => self.letters(text, at, on)?,
                FrameItem::Shape(of, _) => shape(of, at, self.press.as_deref(), &self.specials, on),
                FrameItem::Image(image, size, _) => {
                    on.push_transform(&matrix(&at.by));
                    let drawn = self.picture(image, *size, on);
                    on.pop();
                    drawn?;
                }
                FrameItem::Link(to, size) => pressed.extend(press(to, *size, at, &self.further)),
                FrameItem::Tag(_) => {}
            }
        }
        Ok(())
    }

    fn group(&mut self, group: &GroupItem, at: At, on: &mut Surface, pressed: &mut Vec<Annotation>) -> Result<()> {
        let at = at.then(group.transform);
        // All that is in it shows as one, so much of it.
        if let Some(shows) = shows(group).and_then(NormalizedF32::new) {
            on.push_opacity(shows);
            let drawn = self.within(group, at, on, pressed);
            on.pop();
            return drawn;
        }
        self.within(group, at, on, pressed)
    }

    fn within(&mut self, group: &GroupItem, at: At, on: &mut Surface, pressed: &mut Vec<Annotation>) -> Result<()> {
        let Some(clip) = &group.clip else { return self.frame(&group.frame, at, on, pressed) };
        // Of what is cut to nothing, nothing is seen.
        let Some(clip) = path(clip).and_then(|clip| clip.transform(matrix(&at.by))) else { return Ok(()) };
        on.push_clip_path(&clip, &FillRule::NonZero);
        let drawn = self.frame(&group.frame, at, on, pressed);
        on.pop();
        drawn
    }

    /// Letters, each with those of the text that it stands for, so that words are found and copied.
    fn letters(&mut self, text: &TextItem, at: At, on: &mut Surface) -> Result<()> {
        let font = self.font(&text.font)?;
        let Some(back) = at.by.invert() else { return Ok(()) };
        let (by, size) = at.within;
        let (press, specials) = (self.press.as_deref(), &self.specials);
        let over = Over { by: back.pre_concat(by), from: Point::zero(), size, press, specials };
        let fill = paints::fill(&text.fill, Rule::NonZero, &over);
        let stroke = text.stroke.as_ref().and_then(|stroke| paints::stroke(stroke, &over));
        if fill.is_none() && stroke.is_none() {
            return Ok(());
        }
        let glyphs: Vec<Letter> = text.glyphs.iter().map(Letter).collect();
        on.push_transform(&matrix(&at.by));
        if let Some(press) = &self.press {
            let over = |paint: &Paint| paints::printed_over(paint, press);
            on.set_overprint(over(&text.fill), text.stroke.as_ref().is_some_and(|stroke| over(&stroke.paint)));
        }
        on.set_fill(fill);
        on.set_stroke(stroke);
        on.draw_glyphs(geom::Point::from_xy(0.0, 0.0), &glyphs, font, &text.text, text.size.to_pt() as f32, false);
        on.pop();
        Ok(())
    }

    fn font(&mut self, of: &FontInstance) -> Result<text::Font> {
        match self.fonts.entry(of.clone()) {
            Entry::Occupied(known) => Ok(known.get().clone()),
            Entry::Vacant(new) => {
                let data: Arc<dyn AsRef<[u8]> + Send + Sync> = Arc::new(of.data().clone());
                // One that is made as bold or as wide as is asked says how much of each.
                let asked = of.variations().0.iter();
                let asked: Vec<(Tag, f32)> = asked.map(|(tag, value)| (Tag::new(&tag.to_bytes()), value.0)).collect();
                let font = text::Font::new_variable(data.into(), of.index(), &asked);
                let font = font.ok_or_else(|| failed(format!("the font {}", of.info().family)))?;
                Ok(new.insert(font).clone())
            }
        }
    }
}

/// A glyph of Typst's. Its measures are in parts of the size of the letters.
struct Letter<'a>(&'a Glyph);

impl text::Glyph for Letter<'_> {
    fn glyph_id(&self) -> GlyphId {
        GlyphId::new(self.0.id.into())
    }

    fn text_range(&self) -> Range<usize> {
        self.0.range.start.into()..self.0.range.end.into()
    }

    fn x_advance(&self, size: f32) -> f32 {
        self.0.x_advance.get() as f32 * size
    }

    fn x_offset(&self, size: f32) -> f32 {
        self.0.x_offset.get() as f32 * size
    }

    fn y_offset(&self, size: f32) -> f32 {
        self.0.y_offset.get() as f32 * size
    }

    fn y_advance(&self, size: f32) -> f32 {
        self.0.y_advance.get() as f32 * size
    }

    fn location(&self) -> Option<Location> {
        None
    }
}

fn shape(shape: &Shape, at: At, press: Option<&Press>, specials: &Specials, on: &mut Surface) {
    let Some(path) = outline(&shape.geometry) else { return };
    // A shading goes over the shape alone, and that of its line over the line too.
    let over = |line: bool| {
        let room = shape.bbox(line);
        Over { by: Transform::identity(), from: room.min, size: room.size(), press, specials }
    };
    let fill = shape.fill.as_ref().and_then(|paint| paints::fill(paint, shape.fill_rule, &over(false)));
    let stroke = shape.stroke.as_ref().and_then(|stroke| paints::stroke(stroke, &over(true)));
    // With neither it would be drawn black.
    if fill.is_none() && stroke.is_none() {
        return;
    }
    on.push_transform(&matrix(&at.by));
    if let Some(press) = press {
        let over = |paint: Option<&Paint>| paint.is_some_and(|paint| paints::printed_over(paint, press));
        on.set_overprint(over(shape.fill.as_ref()), over(shape.stroke.as_ref().map(|stroke| &stroke.paint)));
    }
    on.set_fill(fill);
    on.set_stroke(stroke);
    on.draw_path(&path);
    on.pop();
}

fn outline(of: &Geometry) -> Option<Path> {
    let mut path = PathBuilder::new();
    match of {
        Geometry::Line(to) => {
            let to = point(*to);
            path.move_to(0.0, 0.0);
            path.line_to(to.x, to.y);
        }
        Geometry::Rect(size) => {
            path.push_rect(Rect::from_xywh(0.0, 0.0, size.x.to_pt() as f32, size.y.to_pt() as f32)?)
        }
        Geometry::Curve(curve) => return self::path(curve),
    }
    path.finish()
}

fn path(of: &Curve) -> Option<Path> {
    let mut path = PathBuilder::new();
    for item in &of.0 {
        match item {
            CurveItem::Move(to) => path.move_to(point(*to).x, point(*to).y),
            CurveItem::Line(to) => path.line_to(point(*to).x, point(*to).y),
            CurveItem::Cubic(a, b, to) => {
                let (a, b, to) = (point(*a), point(*b), point(*to));
                path.cubic_to(a.x, a.y, b.x, b.y, to.x, to.y);
            }
            CurveItem::Close => path.close(),
        }
    }
    path.finish()
}

/// What something that is pressed leads to, and where it is pressed: where it
/// stands turned, within its own four corners, and not in all that lies about it.
fn press(to: &Destination, size: Size, at: At, further: &[f64]) -> Option<Annotation> {
    let target = match to {
        Destination::Url(address) => Target::Action(Action::Link(LinkAction::new(address.to_string()))),
        to => Target::Destination(super::place(to, further)?.into()),
    };
    let zero = Point::zero();
    let corners = [zero + Point::with_y(size.y), size.to_point(), Point::with_x(size.x), zero];
    let corners = corners.map(|corner| point(corner.transform(at.by)));
    let least = |of: fn(&geom::Point) -> f32| corners.iter().map(of).fold(f32::INFINITY, f32::min);
    let most = |of: fn(&geom::Point) -> f32| corners.iter().map(of).fold(f32::NEG_INFINITY, f32::max);
    let by = &at.by;
    let stands = |one: f64, other: f64| one.abs() < 1e-6 && other.abs() < 1e-6;
    let is_upright = stands(by.kx.get(), by.ky.get()) || stands(by.sx.get(), by.sy.get());
    let pressed = if is_upright {
        LinkAnnotation::new(Rect::from_ltrb(least(|p| p.x), least(|p| p.y), most(|p| p.x), most(|p| p.y))?, target)
    } else {
        LinkAnnotation::new_with_quad_points(vec![Quadrilateral(corners)], target)
    };
    Some(Annotation::new_link(pressed, None))
}

fn point(of: Point) -> geom::Point {
    geom::Point::from_xy(of.x.to_pt() as f32, of.y.to_pt() as f32)
}

pub(super) fn matrix(of: &Transform) -> geom::Transform {
    let of = [of.sx.get(), of.ky.get(), of.kx.get(), of.sy.get(), of.tx.to_pt(), of.ty.to_pt()].map(|n| n as f32);
    geom::Transform::from_row(of[0], of[1], of[2], of[3], of[4], of[5])
}
