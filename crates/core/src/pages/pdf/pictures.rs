//! Pictures as a PDF has them: a JPEG as it is in its file, byte for byte,
//! all others as their dots, and a drawing as the lines and the words that it
//! is made of, with the fonts it asks for.
//!
//! Dots are in the file once, and shown wherever they stand. A drawing is
//! drawn where it first stands as all else on the page is, and from the second
//! time on it is kept as one thing, which is in the file once. Of an anonymous
//! document none may say anything of itself: the bytes of a JPEG would else
//! carry what the camera wrote, and the name of who had it.

use std::hash::{Hash, Hasher};
use std::sync::{Arc, OnceLock};

use image::{DynamicImage, GenericImageView};
use krilla::geom::{Size as Sized, Transform};
use krilla::graphic::Graphic;
use krilla::image::{BitsPerComponent, CustomImage, Image as Dots, ImageColorspace};
use krilla::surface::Surface;
use krilla_svg::{SurfaceExt, SvgSettings};
use typst::layout::Size;
use typst::visualize::{ExchangeFormat, Image, ImageKind, RasterFormat, RasterImage, SvgImage};

use super::super::letters;
use super::drawn::Drawing;
use super::failed;
use crate::error::Result;
use crate::library::figures::without_details;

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
                let Some(made) = made(image.kind(), self.anonymous)? else { return Ok(()) };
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

fn made(kind: &ImageKind, anonymous: bool) -> Result<Option<Made>> {
    Ok(match kind {
        ImageKind::Raster(picture) => Some(match as_it_is(picture, anonymous) {
            Some(dots) => Made::Dots(dots, stands(picture.exif_rotation())),
            // Its dots are read as they are to be shown.
            None => Made::Dots(Dots::from_custom(Read::of(picture), false).map_err(failed)?, stands(None)),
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

/// The bytes of a JPEG as they are; none of another kind, and none of one
/// that a PDF cannot have so.
fn as_it_is(picture: &RasterImage, anonymous: bool) -> Option<Dots> {
    if picture.format() != RasterFormat::Exchange(ExchangeFormat::Jpg) {
        return None;
    }
    let bytes = if anonymous { without_details(picture.data()).ok()? } else { picture.data().to_vec() };
    Dots::from_jpeg(bytes.into(), false).ok()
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
/// and how much is seen of each where not all of all is.
#[derive(Clone)]
struct Read(Arc<Dotted>);

struct Dotted {
    picture: RasterImage,
    /// As the file has them, made when they are asked for.
    colours: OnceLock<Vec<u8>>,
    seen: Option<Vec<u8>>,
}

impl Read {
    fn of(picture: &RasterImage) -> Read {
        let dots = picture.dynamic();
        let seen = dots.color().has_alpha().then(|| dots.pixels().map(|(_, _, dot)| dot.0[3]).collect::<Vec<_>>());
        let seen = seen.filter(|seen| seen.iter().any(|seen| *seen < u8::MAX));
        Read(Arc::new(Dotted { picture: picture.clone(), colours: OnceLock::new(), seen }))
    }

    fn dots(&self) -> &DynamicImage {
        self.0.picture.dynamic()
    }
}

impl Hash for Read {
    fn hash<H: Hasher>(&self, state: &mut H) {
        self.0.picture.hash(state);
    }
}

impl CustomImage for Read {
    fn color_channel(&self) -> &[u8] {
        self.0.colours.get_or_init(|| match self.dots() {
            DynamicImage::ImageLuma8(dots) => dots.as_raw().clone(),
            DynamicImage::ImageRgb8(dots) => dots.as_raw().clone(),
            dots if dots.color().has_color() => dots.to_rgb8().into_raw(),
            dots => dots.to_luma8().into_raw(),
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

    /// What its colours mean, where its dots are as they were read.
    fn icc_profile(&self) -> Option<&[u8]> {
        use DynamicImage::{ImageLuma8, ImageLumaA8, ImageRgb8, ImageRgba8};
        let as_read = matches!(self.dots(), ImageLuma8(_) | ImageLumaA8(_) | ImageRgb8(_) | ImageRgba8(_));
        self.0.picture.icc().filter(|_| as_read).map(|profile| profile.as_slice())
    }

    fn color_space(&self) -> ImageColorspace {
        if self.dots().color().has_color() { ImageColorspace::Rgb } else { ImageColorspace::Luma }
    }
}
