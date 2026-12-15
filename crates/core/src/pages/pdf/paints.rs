//! Colours and shadings as a PDF has them, the same that the window shows
//! (`colour.rs`): those of the screen by their red, green and blue, black as
//! black alone, and inks as inks. In a file for a press (`Over::press`) all
//! are inks; how each is printed, over what is under it or cut out of it,
//! is told by [`printed_over`].

use krilla::color::{Color as Said, cmyk, luma, rgb};
use krilla::num::NormalizedF32;
use krilla::paint::{
    Fill, FillRule, LineCap, LineJoin, LinearGradient, RadialGradient, SpreadMethod, Stop, Stroke, StrokeDash,
};
use typst::layout::{Abs, Point, Ratio, Size, Transform};
use typst::visualize::{self as drawn, Color, FixedStroke, Gradient, Paint, ProcessColor, ProcessColorSpace};

use super::super::colour::{self, Printed};
use super::drawn::matrix;
use super::press::Press;

/// What a shading goes over, from where that begins; and the press it is
/// painted for, where it is for one.
#[derive(Debug, Clone, Copy)]
pub(super) struct Over<'a> {
    /// Where it stands, as seen from what is painted.
    pub by: Transform,
    pub from: Point,
    pub size: Size,
    #[expect(dead_code, reason = "the shadings and the special inks of a press are made in step 25")]
    pub press: Option<&'a Press>,
}

/// How what is painted with this is printed, as it was said; as usual where it
/// is a shading.
pub(super) fn printed(paint: &Paint) -> Printed {
    match paint {
        Paint::Solid(colour) => colour::printed_as(colour).1,
        _ => Printed::AsUsual,
    }
}

/// Whether what is painted with this is printed over what is under it, on
/// this press: as was said, and where nothing was, when it is black ink
/// alone, all of it, and the press prints black over. All else is cut out.
pub(super) fn printed_over(paint: &Paint, press: &Press) -> bool {
    match printed(paint) {
        Printed::Over => true,
        Printed::Out => false,
        Printed::AsUsual => press.black_over && matches!(paint, Paint::Solid(colour) if black_alone(colour, press)),
    }
}

/// Whether a colour is printed as black ink alone, all of it, and nothing
/// shows through it: as the press makes it, whatever it was said in.
fn black_alone(colour: &Color, press: &Press) -> bool {
    use krilla::inks::Inks;
    const BLACK_ALONE: [u8; 4] = [0, 0, 0, 255];
    let Color::Process(colour) = colour::printed_as(colour).0 else { return false };
    match colour {
        // Inks are as they are said, and always all there.
        ProcessColor::Cmyk(_) => colour.to_vec4_u8() == BLACK_ALONE,
        ProcessColor::Luma(_) => {
            let [grey, _, _, shows] = colour.to_vec4_u8();
            shows == u8::MAX && press.grey(grey) == BLACK_ALONE
        }
        _ => {
            let [r, g, b, shows] = colour.to_space(ProcessColorSpace::Srgb).to_vec4_u8();
            shows == u8::MAX && press.colour([r, g, b]) == BLACK_ALONE
        }
    }
}

pub(super) fn fill(paint: &Paint, rule: drawn::FillRule, over: &Over) -> Option<Fill> {
    let (paint, opacity) = painted(paint, over)?;
    let rule = match rule {
        drawn::FillRule::NonZero => FillRule::NonZero,
        drawn::FillRule::EvenOdd => FillRule::EvenOdd,
    };
    Some(Fill { paint, opacity, rule })
}

/// A line along the edge of something; none where it has no width.
pub(super) fn stroke(stroke: &FixedStroke, over: &Over) -> Option<Stroke> {
    let width = stroke.thickness.to_pt() as f32;
    let (paint, opacity) = painted(&stroke.paint, over).filter(|_| width > 0.0)?;
    let line_cap = match stroke.cap {
        drawn::LineCap::Butt => LineCap::Butt,
        drawn::LineCap::Round => LineCap::Round,
        drawn::LineCap::Square => LineCap::Square,
    };
    let line_join = match stroke.join {
        drawn::LineJoin::Miter => LineJoin::Miter,
        drawn::LineJoin::Round => LineJoin::Round,
        drawn::LineJoin::Bevel => LineJoin::Bevel,
    };
    let dash = stroke.dash.as_ref().map(|dash| StrokeDash {
        array: dash.array.iter().map(|of| of.to_pt() as f32).collect(),
        offset: dash.phase.to_pt() as f32,
    });
    Some(Stroke { paint, width, miter_limit: stroke.miter_limit.get() as f32, line_cap, line_join, opacity, dash })
}

/// What is painted with, and how much of it shows; none of what no page of ours is painted with.
fn painted(paint: &Paint, over: &Over) -> Option<(krilla::paint::Paint, NormalizedF32)> {
    match paint {
        Paint::Solid(colour) => {
            let (colour, opacity) = said(colour);
            Some((colour.into(), opacity))
        }
        Paint::Gradient(shading) => Some((shaded(shading, over)?, NormalizedF32::ONE)),
        Paint::Tiling(_) => None,
    }
}

/// A colour, and how much of it shows.
fn said(colour: &Color) -> (Said, NormalizedF32) {
    let (colour, _) = colour::printed_as(colour);
    let colour = match &colour {
        Color::Process(colour) => *colour,
        Color::Spot(spot) => spot.fallback(),
    };
    match colour {
        ProcessColor::Cmyk(_) => {
            let [c, m, y, k] = colour.to_vec4_u8();
            (cmyk::Color::new(c, m, y, k).into(), NormalizedF32::ONE)
        }
        ProcessColor::Luma(_) => {
            let [grey, _, _, shows] = colour.to_vec4_u8();
            (luma::Color::new(grey).into(), part(f64::from(shows) / 255.0))
        }
        _ => {
            let [r, g, b, shows] = colour.to_space(ProcessColorSpace::Srgb).to_vec4_u8();
            (rgb::Color::new(r, g, b).into(), part(f64::from(shows) / 255.0))
        }
    }
}

fn part(of: f64) -> NormalizedF32 {
    NormalizedF32::new(of as f32).unwrap_or(NormalizedF32::ONE)
}

/// A shading is said of a square one wide and one high, which is then made
/// as wide and as high as what it goes over.
fn shaded(shading: &Gradient, over: &Over) -> Option<krilla::paint::Paint> {
    let one_at_least = |of: Abs| Ratio::new(if of == Abs::zero() { 1.0 } else { of.to_pt() });
    let (wide, high) = (one_at_least(over.size.x), one_at_least(over.size.y));
    let to = over.by.pre_concat(Transform::translate(over.from.x, over.from.y));
    let transform = matrix(&to.pre_concat(Transform::scale(wide, high)));
    let of = |of: Ratio| of.get() as f32;
    let spread_method = SpreadMethod::Pad;
    Some(match shading {
        Gradient::Linear(along) => {
            // From the corner that it comes from first to where it has come when it has passed them all.
            let angle = Gradient::correct_aspect_ratio(along.angle, Ratio::new(wide.get() / high.get()));
            let (down, across) = (angle.sin(), angle.cos());
            let far = down.abs() + across.abs();
            let begins = |way: f64| if way < -1e-9 { 1.0 } else { 0.0 };
            let (x1, y1) = (begins(across), begins(down));
            let (x2, y2) = ((x1 + across * far) as f32, (y1 + down * far) as f32);
            let (stops, anti_alias) = (stops(&along.stops), along.anti_alias);
            let (x1, y1) = (x1 as f32, y1 as f32);
            LinearGradient { x1, y1, x2, y2, transform, spread_method, stops, anti_alias }.into()
        }
        Gradient::Radial(out) => RadialGradient {
            fx: of(out.focal_center.x),
            fy: of(out.focal_center.y),
            fr: of(out.focal_radius),
            cx: of(out.center.x),
            cy: of(out.center.y),
            cr: of(out.radius),
            transform,
            spread_method,
            stops: stops(&out.stops),
            anti_alias: out.anti_alias,
        }
        .into(),
        // No ground is said so.
        Gradient::Conic(_) => return None,
    })
}

/// The colours of a shading with their places. They are all said in the red,
/// green and blue of the screen or all in inks, and a reader mixes what is
/// between two of them in the same.
fn stops(stops: &[(Color, Ratio)]) -> Vec<Stop> {
    let stop = |(colour, at): &(Color, Ratio)| {
        let (color, opacity) = said(colour);
        Stop { offset: part(at.get()), color, opacity }
    };
    stops.iter().map(stop).collect()
}
