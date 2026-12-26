//! A colour of an image made transparent. From the edges of the image inwards all that is of that colour, or near to it,
//! is seen through; what is of it but shut in by other colours stays. A dot at the border of what is left is of both
//! colours: it is seen through by as much as it has of the one that goes, and has the other alone, so that nothing of
//! the ground is left about a thing that is put on another.
//!
//! The copy is as large as the image, and is made once (`picture.rs`). A photograph is kept as its dots (`RasterFormat::Pixel`),
//! by which the PDF knows it for one: its colours are written there as a JPEG, and how much of each is seen apart from them.

use std::collections::HashMap;

use image::{DynamicImage, RgbaImage};
use typst::foundations::{Bytes, Smart};
use typst::visualize::{ExchangeFormat, ImageKind, PixelEncoding, PixelFormat, RasterFormat, RasterImage};

use super::colour;
use super::standing::Standing;
use super::toned::png;

/// The colour of what is left is given to what is seen through about it, so many dots out and at least such a part of
/// the longer side: a JPEG and a smaller copy mix what is side by side.
const ROUND_ABOUT: usize = 8;
const PART_ABOUT: usize = 200;
/// So many dots in from what is seen through a dot may be of both colours: such a part of the longer side, since the edge
/// of a thing is the wider in a photograph the more dots that has, but no fewer and no more than these.
const PART_DEEP: usize = 250;
const DEEP: (usize, usize) = (2, 12);
/// The colour of the thing itself is where it goes no further from the other than so much from one dot to the next, where
/// black is 441 from white; and in what is no wider than its edges it is the furthest from it, so near by.
const LEVEL: f64 = 8.0;
const SOUGHT: usize = 2;
/// A dot is of both where it is no further from being a mixture of them than this, of 255.
const MIXED: f64 = 24.0;
/// What shows less than this of itself is seen through already.
const SEEN: u8 = 8;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct Cleared {
    colour: [u8; 3],
    /// How near to it another colour may be, in hundredths of how far black is from white.
    near: u8,
}

type Dot = [u8; 4];

impl Cleared {
    /// As it is said of an image; nothing where no colour is.
    pub fn of(stands: &Standing) -> Option<Cleared> {
        let colour = colour::read(stands.transparent.as_deref()?)?.to_rgb();
        let near = if stands.tolerance.is_finite() { stands.tolerance.clamp(0.0, 1.0) } else { 0.0 };
        let colour = [colour.red, colour.green, colour.blue].map(|of| (of * 255.0).round() as u8);
        Some(Cleared { colour, near: (near * 100.0).round() as u8 })
    }

    /// The image made so; as it was where it is a drawing, which has no dots.
    pub fn made(self, own: &ImageKind) -> ImageKind {
        let ImageKind::Raster(image) = own else { return own.clone() };
        let mut dots = image.dynamic().to_rgba8();
        self.clear(&mut dots);
        let made: DynamicImage = dots.into();
        let made = if image.dynamic().color().has_color() { made } else { made.to_luma_alpha8().into() };
        as_it_was(made, image).map_or_else(
            |e| {
                tracing::warn!("a colour of an image could not be made transparent: {e}");
                own.clone()
            },
            ImageKind::Raster,
        )
    }

    /// How far a colour is from it, by its square.
    fn far(self, dot: Dot) -> u32 {
        (0..3).map(|n| u32::from(dot[n].abs_diff(self.colour[n])).pow(2)).sum()
    }

    fn clear(self, dots: &mut RgbaImage) {
        let (wide, high) = (dots.width() as usize, dots.height() as usize);
        if wide == 0 || high == 0 {
            return;
        }
        let limit = (f64::from(self.near) / 100.0 * 255.0).powi(2) * 3.0;
        let all: &mut [Dot] = dots.as_chunks_mut::<4>().0;
        let goes = |dot: Dot| dot[3] < SEEN || f64::from(self.far(dot)) <= limit;
        // How many dots in from what is seen through each is, which is nought itself; the rest are further in.
        let mut deep = vec![u8::MAX; all.len()];
        let edges = (0..wide).flat_map(|x| [x, (high - 1) * wide + x]);
        let edges = edges.chain((0..high).flat_map(|y| [y * wide, y * wide + wide - 1]));
        let mut open: Vec<usize> = Vec::new();
        for at in edges {
            if deep[at] != 0 && goes(all[at]) {
                deep[at] = 0;
                open.push(at);
            }
        }
        let mut edge: Vec<usize> = Vec::new();
        while let Some(at) = open.pop() {
            for next in beside(at, wide, high) {
                if deep[next] == 0 {
                    continue;
                }
                if goes(all[next]) {
                    deep[next] = 0;
                    open.push(next);
                } else if deep[next] == u8::MAX {
                    deep[next] = 1;
                    edge.push(next);
                }
            }
        }
        edge.retain(|at| deep[*at] == 1);
        // From the edge inwards, one dot after another.
        let mut layers = vec![edge];
        for n in 2..=(wide.max(high) / PART_DEEP).clamp(DEEP.0, DEEP.1) as u8 {
            let mut inner = Vec::new();
            for &at in &layers[layers.len() - 1] {
                for next in beside(at, wide, high) {
                    if deep[next] == u8::MAX {
                        deep[next] = n;
                        inner.push(next);
                    }
                }
            }
            layers.push(inner);
        }
        // And from there outwards again: what each is a mixture of, by what the one within it is.
        let mut own: HashMap<usize, Dot> = HashMap::new();
        for (n, layer) in layers.iter().enumerate().rev() {
            let within = if n + 1 == layers.len() { u8::MAX } else { n as u8 + 2 };
            for &at in layer {
                let inner = beside(at, wide, high).filter(|next| deep[*next] == within);
                let inner = inner.max_by_key(|next| self.far(all[*next]));
                let is_level = |next: usize| self.off(all[next]) <= self.off(all[at]) + LEVEL;
                let of = match inner {
                    Some(next) if is_level(next) => all[at],
                    Some(next) => own.get(&next).copied().unwrap_or(all[next]),
                    None => self.furthest(all, &deep, at, (wide, high)),
                };
                own.insert(at, of);
            }
        }
        for (&at, &of) in &own {
            all[at] = self.apart(all[at], of);
        }
        for (dot, _) in all.iter_mut().zip(&deep).filter(|(_, deep)| **deep == 0) {
            let [r, g, b] = self.colour;
            *dot = [r, g, b, 0];
        }
        // The colour of the border goes on a little way out, where nothing of it is seen.
        let mut last = layers.swap_remove(0);
        for _ in 0..ROUND_ABOUT.max(wide.max(high) / PART_ABOUT) {
            let mut outer = Vec::new();
            for at in last {
                let [r, g, b, _] = all[at];
                for next in beside(at, wide, high) {
                    if deep[next] == 0 {
                        deep[next] = 1;
                        all[next] = [r, g, b, 0];
                        outer.push(next);
                    }
                }
            }
            last = outer;
        }
    }

    /// How far a colour is from it.
    fn off(self, dot: Dot) -> f64 {
        f64::from(self.far(dot)).sqrt()
    }

    /// The colour near by that is the furthest from it.
    fn furthest(self, all: &[Dot], deep: &[u8], at: usize, (wide, high): (usize, usize)) -> Dot {
        let (x, y) = (at % wide, at / wide);
        let about = (y.saturating_sub(SOUGHT)..(y + SOUGHT + 1).min(high))
            .flat_map(|y| (x.saturating_sub(SOUGHT)..(x + SOUGHT + 1).min(wide)).map(move |x| y * wide + x));
        let there = about.filter(|at| deep[*at] != 0).map(|at| all[at]);
        there.max_by_key(|dot| self.far(*dot)).unwrap_or(all[at])
    }

    /// A dot at the border as it is without the colour that goes, where it is a mixture of that and another: how much there
    /// is of the other, and that alone.
    fn apart(self, dot: Dot, other: Dot) -> Dot {
        let from = |of: Dot| [0, 1, 2].map(|n| f64::from(of[n]) - f64::from(self.colour[n]));
        let (whole, part) = (from(other), from(dot));
        let long: f64 = whole.iter().map(|n| n * n).sum();
        if long <= 0.0 {
            return dot;
        }
        let much = whole.iter().zip(part).map(|(a, b)| a * b).sum::<f64>() / long;
        let off: f64 = whole.iter().zip(part).map(|(a, b)| (b - a * much).powi(2)).sum();
        if much >= 1.0 || off.sqrt() > MIXED {
            return dot;
        }
        let much = much.max(0.0);
        let of = |n: usize| {
            let alone = if much > 0.0 { f64::from(self.colour[n]) + part[n] / much } else { f64::from(other[n]) };
            alone.round().clamp(0.0, 255.0) as u8
        };
        [of(0), of(1), of(2), (f64::from(dot[3]) * much).round() as u8]
    }
}

/// The dots at the four sides of one, as far as there are any.
fn beside(at: usize, wide: usize, high: usize) -> impl Iterator<Item = usize> {
    let (x, y) = (at % wide, at / wide);
    let there = [(x > 0).then(|| at - 1), (x + 1 < wide).then(|| at + 1), (y > 0).then(|| at - wide)];
    there.into_iter().chain([(y + 1 < high).then(|| at + wide)]).flatten()
}

/// Whether an image is a photograph that was made otherwise, which is kept as its dots.
pub fn is_photograph(image: &RasterImage) -> bool {
    matches!(image.format(), RasterFormat::Pixel(_))
}

/// An image made of another, as that is kept: a photograph as its dots.
pub(super) fn as_it_was(made: DynamicImage, own: &RasterImage) -> Result<RasterImage, String> {
    let icc = own.icc().cloned().map_or(Smart::Auto, Smart::Custom);
    let is_jpeg = own.format() == RasterFormat::Exchange(ExchangeFormat::Jpg);
    let made = if is_jpeg || is_photograph(own) {
        let (width, height) = (made.width(), made.height());
        let (encoding, dots) = match made {
            DynamicImage::ImageLumaA8(dots) => (PixelEncoding::Lumaa8, dots.into_raw()),
            made => (PixelEncoding::Rgba8, made.into_rgba8().into_raw()),
        };
        RasterImage::new(Bytes::new(dots), PixelFormat { encoding, width, height }, icc)
    } else {
        RasterImage::new(Bytes::new(png(&made)?), ExchangeFormat::Png, icc)
    };
    made.map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    const WHITE: Cleared = Cleared { colour: [255; 3], near: 10 };

    /// A dark ring on white, soft at its edges, with white in it; and a grey that is near to white in a corner.
    fn ring() -> RgbaImage {
        RgbaImage::from_fn(80, 60, |x, y| {
            let far = (f64::from(x) - 40.0).hypot(f64::from(y) - 30.0);
            let much = (1.0 - (far - 16.0).abs() + 5.0).clamp(0.0, 1.0);
            let of = |ink: f64| (255.0 + (ink - 255.0) * much).round() as u8;
            if x < 6 && y < 6 {
                image::Rgba([240, 240, 240, 255])
            } else {
                image::Rgba([of(150.0), of(20.0), of(40.0), 255])
            }
        })
    }

    #[test]
    fn what_is_of_the_colour_goes_from_the_edges_inwards_and_stays_where_it_is_shut_in() {
        let mut dots = ring();
        WHITE.clear(&mut dots);
        let shows = |x: u32, y: u32| dots.get_pixel(x, y).0[3];
        assert_eq!([shows(0, 0), shows(79, 59), shows(40, 5)], [0; 3]);
        assert_eq!([shows(40, 30), shows(56, 30), shows(40, 14)], [255; 3]);
        // Nothing of the white is left in what is seen of its outer edge: all of it is of the one colour.
        let mut soft = 0;
        for (x, y, dot) in dots.enumerate_pixels() {
            let [r, g, b, a] = dot.0;
            if (f64::from(x) - 40.0).hypot(f64::from(y) - 30.0) < 16.0 || a == 0 {
                continue;
            }
            soft += usize::from(a < 255);
            assert!(r.abs_diff(150) < 6 && g.abs_diff(20) < 12 && b.abs_diff(40) < 12, "{x} {y}: {dot:?}");
        }
        assert!(soft > 20, "{soft}");
        // With no room for others the grey stays, and with more it goes.
        let mut strict = ring();
        Cleared { near: 1, ..WHITE }.clear(&mut strict);
        assert_eq!((strict.get_pixel(0, 0).0[3], strict.get_pixel(79, 0).0[3]), (255, 0));
    }

    #[test]
    fn a_photograph_stays_known_for_one_and_a_grey_one_grey() {
        let of = |image: DynamicImage, format: image::ImageFormat| {
            let mut bytes = std::io::Cursor::new(Vec::new());
            image.write_to(&mut bytes, format).unwrap();
            let bytes = Bytes::new(bytes.into_inner());
            let format = ExchangeFormat::detect(&bytes).unwrap();
            ImageKind::Raster(RasterImage::plain(bytes, format).unwrap())
        };
        let made = |own: ImageKind| match WHITE.made(&own) {
            ImageKind::Raster(image) => image,
            _ => panic!(),
        };
        let colour = DynamicImage::from(ring()).to_rgb8();
        let photograph = made(of(colour.clone().into(), image::ImageFormat::Jpeg));
        assert!(is_photograph(&photograph) && photograph.dynamic().color().has_alpha());
        assert!(!is_photograph(&made(of(colour.into(), image::ImageFormat::Png))));
        let grey = made(of(DynamicImage::from(ring()).to_luma8().into(), image::ImageFormat::Jpeg));
        assert!(is_photograph(&grey) && !grey.dynamic().color().has_color() && grey.dynamic().color().has_alpha());
    }
}
