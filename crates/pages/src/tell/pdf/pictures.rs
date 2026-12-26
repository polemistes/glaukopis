//! Pictures as a PDF has them: a JPEG as it is in its file, byte for byte,
//! all others as their dots, and a drawing as the lines and the words that it
//! is made of, with the fonts it asks for.
//!
//! For a press (`Drawing::press`) every picture is dots of its inks, made
//! here, by the profile that it has or else as the web means its colours
//! (sRGB), and a grey one is black ink alone; only a JPEG that is in inks
//! already is put in as it is. A JPEG is written as one again in its inks, so
//! finely (`FINELY`) that nothing of it is seen to be lost: a photograph has
//! grain that dots cannot be packed by, and took many times the room. All
//! others, as drawings and letters on a screen, are kept dot for dot.
//!
//! A photograph that a colour was taken from is no JPEG any more, since that
//! says nothing of what is seen through. On a screen its colours are one again,
//! and how much is seen of each stands beside them.
//!
//! Dots are in the file once, and shown wherever they stand. A drawing is
//! drawn where it first stands as all else on the page is, and from the second
//! time on it is kept as one thing, which is in the file once. Of an anonymous
//! document none may say anything of itself: the bytes of a JPEG would else
//! carry what the camera wrote, and the name of who had it.

use std::hash::{Hash, Hasher};
use std::sync::{Arc, OnceLock};

use image::{DynamicImage, GenericImageView};
use jpeg_encoder::{ColorType, SamplingFactor};
use krilla::geom::{Size as Sized, Transform};
use krilla::graphic::Graphic;
use krilla::image::{BitsPerComponent, CustomImage, Image as Dots, ImageColorspace};
use krilla::surface::Surface;
use krilla_svg::{SurfaceExt, SvgSettings};
use typst::layout::Size;
use typst::visualize::{ExchangeFormat, Image, ImageKind, RasterFormat, RasterImage, SvgImage};

use super::drawn::Drawing;
use super::failed;
use super::press::Press;
use crate::read::cleared::is_photograph;
use crate::read::letters;
use glaukopis_base::error::Result;
use glaukopis_base::pictures::without_details;

/// A picture as it is in the file.
#[derive(Clone)]
pub(super) enum Made {
    /// Its dots, and how those stand in the square that shows them.
    Dots(Dots, Transform),
    /// A drawing that was drawn once, and one that is kept, with how wide and high that is.
    Once(SvgImage),
    Kept(Graphic, Sized),
}

impl Drawing {
    /// Draws a picture so large, where the surface now stands.
    pub(super) fn picture(&mut self, image: &Image, size: Size, on: &mut Surface) -> Result<()> {
        let (wide, high) = (size.x.to_pt() as f32, size.y.to_pt() as f32);
        let Some(one) = Sized::from_wh(1.0, 1.0).filter(|_| wide > 0.0 && high > 0.0) else { return Ok(()) };
        let shows = typst::utils::hash128(image.kind());
        let made = match self.pictures.get(&shows) {
            Some(Made::Once(drawing)) => {
                let Some(kept) = kept(drawing, on) else { return Ok(()) };
                self.pictures.insert(shows, kept.clone());
                kept
            }
            Some(made) => made.clone(),
            None => {
                let Some(made) = made(image.kind(), self.anonymous, self.press.as_ref())? else { return Ok(()) };
                self.pictures.insert(shows, made.clone());
                made
            }
        };
        match made {
            Made::Dots(dots, turned) => {
                on.push_transform(&Transform::from_scale(wide, high));
                on.push_transform(&turned);
                on.draw_image(dots, one);
                on.pop();
                on.pop();
            }
            Made::Once(drawing) => {
                let Some(size) = Sized::from_wh(wide, high) else { return Ok(()) };
                on.draw_svg(drawing.tree(), size, SvgSettings::default());
            }
            Made::Kept(drawing, own) => {
                on.push_transform(&Transform::from_scale(wide / own.width(), high / own.height()));
                on.draw_graphic(drawing);
                on.pop();
            }
        }
        Ok(())
    }
}

fn made(kind: &ImageKind, anonymous: bool, press: Option<&Arc<Press>>) -> Result<Option<Made>> {
    Ok(match kind {
        ImageKind::Raster(picture) => Some(match as_it_is(picture, anonymous, press.is_some()) {
            Some(dots) => Made::Dots(dots, stands(picture.exif_rotation())),
            // Its dots are read as they are to be shown.
            None => {
                let read = Read::of(picture, press);
                let photograph = photograph_in_inks(&read).and_then(|jpeg| Dots::from_jpeg(jpeg.into(), false).ok());
                let dots = match photograph {
                    Some(dots) => dots,
                    None => Dots::from_custom(read, false).map_err(failed)?,
                };
                Made::Dots(dots, stands(None))
            }
        }),
        ImageKind::Svg(drawing) if anonymous => {
            let without = without_details(drawing.data())?;
            Some(Made::Once(letters::drawing(without).map_err(failed)?))
        }
        ImageKind::Svg(drawing) => Some(Made::Once(drawing.clone())),
        ImageKind::Pdf(_) => None,
    })
}

fn kept(drawing: &SvgImage, on: &mut Surface) -> Option<Made> {
    let tree = drawing.tree();
    let own = Sized::from_wh(tree.size().width(), tree.size().height())?;
    let mut apart = on.stream_builder();
    let mut surface = apart.surface();
    surface.draw_svg(tree, own, SvgSettings::default());
    surface.finish();
    Some(Made::Kept(Graphic::new(apart.finish(), false), own))
}

/// The bytes of a JPEG as they are; none of another kind, none of one that a
/// PDF cannot have so, and for a press none that is not in inks.
fn as_it_is(picture: &RasterImage, anonymous: bool, for_press: bool) -> Option<Dots> {
    if picture.format() != RasterFormat::Exchange(ExchangeFormat::Jpg) {
        return None;
    }
    if for_press && !jpeg_in_inks(picture.data()) {
        return None;
    }
    let bytes = if anonymous { without_details(picture.data()).ok()? } else { picture.data().to_vec() };
    Dots::from_jpeg(bytes.into(), false).ok()
}

/// How finely a photograph is written again in inks, of 100: as a camera has it at its best.
const FINELY: u8 = 95;
/// The same of one that is to be seen on a screen, where a colour was taken from it.
const AS_GOOD: u8 = 90;

/// A JPEG that is made the inks of a press, as a JPEG; none of what is no JPEG, or is larger than one can be.
pub(super) fn photograph_in_inks(read: &Read) -> Option<Vec<u8>> {
    let is_photograph = read.0.picture.format() == RasterFormat::Exchange(ExchangeFormat::Jpg);
    if !is_photograph || read.0.press.is_none() || read.0.seen.is_some() {
        return None;
    }
    let (wide, high) = read.size();
    let mut out = Vec::new();
    let mut encoder = jpeg_encoder::Encoder::new(&mut out, FINELY);
    encoder.set_sampling_factor(SamplingFactor::F_1_1);
    encoder.set_optimized_huffman_tables(true);
    // Of a grey one each ink is by itself, so that nothing of black comes into the others.
    let inks = if read.dots().color().has_color() { ColorType::CmykAsYcck } else { ColorType::Cmyk };
    encoder.encode(read.color_channel(), wide.try_into().ok()?, high.try_into().ok()?, inks).ok()?;
    Some(out)
}

/// Whether a JPEG is in four inks, as its frame says (the marks SOF0 to
/// SOF15, but for those that are no frame), by the parts that each dot has.
fn jpeg_in_inks(jpeg: &[u8]) -> bool {
    let mut at = 2;
    while at + 4 <= jpeg.len() && jpeg[at] == 0xFF {
        let mark = jpeg[at + 1];
        if mark == 0xFF {
            at += 1;
            continue;
        }
        let long = usize::from(u16::from_be_bytes([jpeg[at + 2], jpeg[at + 3]]));
        if (0xC0..=0xCF).contains(&mark) && !matches!(mark, 0xC4 | 0xC8 | 0xCC) {
            return jpeg.get(at + 9) == Some(&4);
        }
        at += 2 + long;
    }
    false
}

/// How a picture that says how it is to be turned stands in the square that
/// shows it, as the standard of those words (Exif) numbers them.
fn stands(turned: Option<u32>) -> Transform {
    // Where its own width goes, where its height does, and where its first corner is.
    let [across, down, from] = match turned {
        Some(2) => [(-1.0, 0.0), (0.0, 1.0), (1.0, 0.0)],
        Some(3) => [(-1.0, 0.0), (0.0, -1.0), (1.0, 1.0)],
        Some(4) => [(1.0, 0.0), (0.0, -1.0), (0.0, 1.0)],
        Some(5) => [(0.0, 1.0), (1.0, 0.0), (0.0, 0.0)],
        Some(6) => [(0.0, 1.0), (-1.0, 0.0), (1.0, 0.0)],
        Some(7) => [(0.0, -1.0), (-1.0, 0.0), (1.0, 1.0)],
        Some(8) => [(0.0, -1.0), (1.0, 0.0), (0.0, 1.0)],
        _ => [(1.0, 0.0), (0.0, 1.0), (0.0, 0.0)],
    };
    Transform::from_row(across.0, across.1, down.0, down.1, from.0, from.1)
}

/// The dots of a picture that was read: in grey, or in red, green and blue,
/// or for a press in its inks; and how much is seen of each where not all of
/// all is.
#[derive(Clone)]
pub(super) struct Read(Arc<Dotted>);

struct Dotted {
    picture: RasterImage,
    /// The press whose inks it is made, where it is made for one.
    press: Option<Arc<Press>>,
    /// As the file has them, made when they are asked for.
    colours: OnceLock<Vec<u8>>,
    seen: Option<Vec<u8>>,
}

impl Read {
    pub(super) fn of(picture: &RasterImage, press: Option<&Arc<Press>>) -> Read {
        let dots = picture.dynamic();
        let seen = dots.color().has_alpha().then(|| dots.pixels().map(|(_, _, dot)| dot.0[3]).collect::<Vec<_>>());
        let seen = seen.filter(|seen| seen.iter().any(|seen| *seen < u8::MAX));
        let press = press.cloned();
        Read(Arc::new(Dotted { picture: picture.clone(), press, colours: OnceLock::new(), seen }))
    }

    fn dots(&self) -> &DynamicImage {
        self.0.picture.dynamic()
    }

    /// Its dots as they were read, in grey or in red, green and blue.
    fn as_read(&self) -> Vec<u8> {
        match self.dots() {
            DynamicImage::ImageLuma8(dots) => dots.as_raw().clone(),
            DynamicImage::ImageRgb8(dots) => dots.as_raw().clone(),
            dots if dots.color().has_color() => dots.to_rgb8().into_raw(),
            dots => dots.to_luma8().into_raw(),
        }
    }

    /// The profile that says what its colours mean, where its dots are as
    /// they were read.
    fn own_profile(&self) -> Option<&[u8]> {
        use DynamicImage::{ImageLuma8, ImageLumaA8, ImageRgb8, ImageRgba8};
        let as_read = matches!(self.dots(), ImageLuma8(_) | ImageLumaA8(_) | ImageRgb8(_) | ImageRgba8(_));
        self.0.picture.icc().filter(|_| as_read).map(|profile| profile.as_slice())
    }
}

impl Hash for Read {
    fn hash<H: Hasher>(&self, state: &mut H) {
        self.0.picture.hash(state);
        self.0.press.is_some().hash(state);
    }
}

impl CustomImage for Read {
    fn color_channel(&self) -> &[u8] {
        self.0.colours.get_or_init(|| {
            let dots = self.as_read();
            let Some(press) = &self.0.press else { return dots };
            use krilla::inks::Inks;
            if self.dots().color().has_color() {
                press.dots(&dots, self.own_profile())
            } else {
                press.grey_dots(&dots, self.own_profile())
            }
        })
    }

    fn alpha_channel(&self) -> Option<&[u8]> {
        self.0.seen.as_deref()
    }

    fn bits_per_component(&self) -> BitsPerComponent {
        BitsPerComponent::Eight
    }

    fn size(&self) -> (u32, u32) {
        self.dots().dimensions()
    }

    /// The colours of a photograph that has places where it is seen through; none for a press, which has them in its inks.
    fn jpeg(&self) -> Option<Vec<u8>> {
        let is_one = is_photograph(&self.0.picture) && self.0.press.is_none();
        let (wide, high) = self.size();
        let (wide, high) = (wide.try_into().ok().filter(|_| is_one)?, high.try_into().ok()?);
        let mut out = Vec::new();
        let mut encoder = jpeg_encoder::Encoder::new(&mut out, AS_GOOD);
        encoder.set_sampling_factor(SamplingFactor::F_2_2);
        encoder.set_optimized_huffman_tables(true);
        let colours = if self.dots().color().has_color() { ColorType::Rgb } else { ColorType::Luma };
        encoder.encode(&self.as_read(), wide, high, colours).ok()?;
        Some(out)
    }

    /// What its colours mean, where its dots are as they were read; for a
    /// press, its inks are those of the file.
    fn icc_profile(&self) -> Option<&[u8]> {
        self.0.press.is_none().then(|| self.own_profile()).flatten()
    }

    fn color_space(&self) -> ImageColorspace {
        match &self.0.press {
            Some(_) => ImageColorspace::Cmyk,
            None if self.dots().color().has_color() => ImageColorspace::Rgb,
            None => ImageColorspace::Luma,
        }
    }
}
