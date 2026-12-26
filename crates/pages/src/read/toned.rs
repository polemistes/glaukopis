//! Pictures made grey, or of one ink.
//!
//! A picture of one ink is that ink where it is dark, and the paper where it
//! is light. So of a photograph nothing is left but the ink and how much of it
//! there is at each place, and what is behind it, the paper or a ground of the
//! page, is seen through its light parts, as where it is printed so. A drawing
//! stays one, with every colour in it made another: there the light parts are
//! white, or what they cover would be seen through them.

use std::io::Cursor;

use base64::Engine;
use base64::engine::general_purpose::STANDARD;
use image::DynamicImage;
use image::codecs::jpeg::JpegEncoder;
use image::codecs::png::{CompressionType, FilterType, PngEncoder};
use resvg::usvg::WriteOptions;
use typst::foundations::Bytes;
use typst::visualize::{Color, ExchangeFormat, ImageKind, RasterFormat, RasterImage};

use super::cleared::{as_it_was, is_photograph};
use super::colour;
use super::letters;
use super::standing::{Standing, Tone};

/// How little is lost of a photograph that is written again, of a hundred.
const AS_GOOD: u8 = 92;

/// What a picture is made, where it is not to have its own colours.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Toned {
    Grey,
    /// The ink, red, green and blue, and how much of it shows.
    Ink([u8; 4]),
}

impl Toned {
    /// As it is said of a picture, whose ink was looked up where it is said by a name.
    pub fn of(stands: &Standing) -> Option<Toned> {
        Toned::said(stands.tone, &stands.ink)
    }

    /// The same of what is said by itself.
    pub(super) fn said(tone: Tone, ink: &str) -> Option<Toned> {
        match tone {
            Tone::Own => None,
            Tone::Grey => Some(Toned::Grey),
            Tone::Ink => {
                let ink = colour::read(ink).unwrap_or(Color::BLACK).to_rgb();
                Some(Toned::Ink([ink.red, ink.green, ink.blue, ink.alpha].map(|of| (of * 255.0).round() as u8)))
            }
        }
    }

    /// The same of some colour that covers what is under it.
    fn colour(self, [r, g, b]: [u8; 3]) -> [u8; 3] {
        // How light a colour is seen to be, as the grey of a photograph is worked out.
        let light = (2126 * u32::from(r) + 7152 * u32::from(g) + 722 * u32::from(b)) / 10_000;
        match self {
            Toned::Grey => [light as u8; 3],
            Toned::Ink([r, g, b, shows]) => {
                let much = (255 - light) * u32::from(shows) / 255;
                [r, g, b].map(|ink| ((u32::from(ink) * much + 255 * (255 - much)) / 255) as u8)
            }
        }
    }

    /// The picture made so; as it was where it cannot be.
    pub fn made(self, own: &ImageKind) -> ImageKind {
        let made = match own {
            ImageKind::Raster(image) => self.photograph(image).map(ImageKind::Raster),
            ImageKind::Svg(image) => {
                let written = image.tree().to_string(&WriteOptions::default());
                letters::drawing(self.drawing(&written).into_bytes()).map(ImageKind::Svg)
            }
            ImageKind::Pdf(_) => return own.clone(),
        };
        made.unwrap_or_else(|e| {
            tracing::warn!("a picture could not be made of another colour: {e}");
            own.clone()
        })
    }

    fn photograph(self, own: &RasterImage) -> Result<RasterImage, String> {
        let image = own.dynamic();
        let lossy = own.format() == RasterFormat::Exchange(ExchangeFormat::Jpg);
        let (bytes, format) = match self {
            Toned::Grey if !image.color().has_color() => return Ok(own.clone()),
            // One that a colour was taken from is known for a photograph still.
            Toned::Grey if is_photograph(own) => return as_it_was(image.to_luma_alpha8().into(), own),
            Toned::Grey if image.color().has_alpha() => (png(&image.to_luma_alpha8().into())?, ExchangeFormat::Png),
            Toned::Grey => written(&image.to_luma8().into(), lossy)?,
            Toned::Ink([r, g, b, shows]) => {
                let light = image.to_luma_alpha8();
                let much = |of: &image::LumaA<u8>| {
                    ((255 - u32::from(of.0[0])) * u32::from(of.0[1]) * u32::from(shows) / (255 * 255)) as u8
                };
                let (width, height) = light.dimensions();
                // An ink that is grey, as black is, stays of that alone in print, and is no mixture of three.
                let made: DynamicImage = if r == g && g == b {
                    let of = |x, y| image::LumaA([r, much(light.get_pixel(x, y))]);
                    image::GrayAlphaImage::from_fn(width, height, of).into()
                } else {
                    let of = |x, y| image::Rgba([r, g, b, much(light.get_pixel(x, y))]);
                    image::RgbaImage::from_fn(width, height, of).into()
                };
                (png(&made)?, ExchangeFormat::Png)
            }
        };
        RasterImage::plain(Bytes::new(bytes), format).map_err(|e| e.to_string())
    }

    /// A drawing as it is written, with the colours in it and the pictures within it made so.
    fn drawing(self, written: &str) -> String {
        let mut out = String::with_capacity(written.len());
        let mut rest = written;
        // What is said of each thing in it, by its name: a colour and a picture are to be others.
        while let Some(at) = rest.find("=\"") {
            let (before, here) = rest.split_at(at + 2);
            out.push_str(before);
            let Some(end) = here.find('"') else {
                rest = here;
                break;
            };
            let (value, after) = here.split_at(end);
            let is_colour = || [" fill=\"", " stroke=\"", "-color=\""].iter().any(|name| before.ends_with(name));
            let made = match value.strip_prefix('#') {
                Some(hex) if is_colour() => self.hex(hex),
                None if value.starts_with("data:image/") => self.within(value),
                _ => None,
            };
            out.push_str(made.as_deref().unwrap_or(value));
            rest = after;
        }
        out.push_str(rest);
        out
    }

    fn hex(self, hex: &str) -> Option<String> {
        let part = |n: usize| u8::from_str_radix(hex.get(n..n + 2)?, 16).ok();
        let [r, g, b] = self.colour([part(0)?, part(2)?, part(4)?]);
        Some(format!("#{r:02x}{g:02x}{b:02x}"))
    }

    /// A picture within a drawing, as it stands in what that is written as.
    fn within(self, value: &str) -> Option<String> {
        let (kind, data) = value.split_once(";base64,")?;
        let bytes = STANDARD.decode(data.trim()).ok()?;
        let (kind, made) = if kind.ends_with("svg+xml") {
            ("svg+xml", self.drawing(std::str::from_utf8(&bytes).ok()?).into_bytes())
        } else {
            let image = image::load_from_memory(&bytes).ok()?;
            let mut of = image.to_rgba8();
            of.pixels_mut().for_each(|p| {
                let [r, g, b, shows] = p.0;
                let [r, g, b] = self.colour([r, g, b]);
                p.0 = [r, g, b, shows];
            });
            ("png", png(&of.into()).ok()?)
        };
        Some(format!("data:image/{kind};base64,{}", STANDARD.encode(made)))
    }
}

pub(super) fn png(image: &DynamicImage) -> Result<Vec<u8>, String> {
    let mut out = Cursor::new(Vec::new());
    let encoder = PngEncoder::new_with_quality(&mut out, CompressionType::Fast, FilterType::Adaptive);
    image.write_with_encoder(encoder).map_err(|e| e.to_string())?;
    Ok(out.into_inner())
}

/// As a photograph is written, where it was one.
fn written(image: &DynamicImage, lossy: bool) -> Result<(Vec<u8>, ExchangeFormat), String> {
    if !lossy {
        return Ok((png(image)?, ExchangeFormat::Png));
    }
    let mut out = Vec::new();
    image.write_with_encoder(JpegEncoder::new_with_quality(&mut out, AS_GOOD)).map_err(|e| e.to_string())?;
    Ok((out, ExchangeFormat::Jpg))
}

#[cfg(test)]
mod tests {
    use super::*;

    const BLUE: Toned = Toned::Ink([0, 60, 140, 255]);

    #[test]
    fn a_colour_is_made_grey_or_of_one_ink() {
        assert_eq!(Toned::Grey.colour([255, 255, 255]), [255; 3]);
        assert_eq!(Toned::Grey.colour([0, 0, 0]), [0; 3]);
        let [r, g, b] = Toned::Grey.colour([200, 40, 20]);
        assert!(r == g && g == b && r > 40 && r < 90, "{r}");
        // The darkest is the ink, and the lightest the paper.
        assert_eq!(BLUE.colour([0, 0, 0]), [0, 60, 140]);
        assert_eq!(BLUE.colour([255, 255, 255]), [255; 3]);
        // Half of the ink shows.
        assert_eq!(Toned::Ink([0, 0, 0, 128]).colour([0, 0, 0]), [127; 3]);
    }

    #[test]
    fn the_colours_of_a_drawing_are_made_so_and_nothing_else_in_it() {
        let written = r##"<svg><a fill="#ffffff" stroke="#000000"/><b clip-path="url(#a1)" xlink:href="#aabbcc"/><stop stop-color="#000000"/></svg>"##;
        let made = BLUE.drawing(written);
        assert_eq!(
            made,
            r##"<svg><a fill="#ffffff" stroke="#003c8c"/><b clip-path="url(#a1)" xlink:href="#aabbcc"/><stop stop-color="#003c8c"/></svg>"##
        );
    }

    fn photograph(format: image::ImageFormat) -> ImageKind {
        let image = image::RgbImage::from_fn(40, 20, |x, y| image::Rgb([x as u8 * 6, 90, y as u8 * 12]));
        let mut bytes = Cursor::new(Vec::new());
        image.write_to(&mut bytes, format).unwrap();
        let bytes = Bytes::new(bytes.into_inner());
        let format = ExchangeFormat::detect(&bytes).unwrap();
        ImageKind::Raster(RasterImage::plain(bytes, format).unwrap())
    }

    fn raster(kind: &ImageKind) -> &RasterImage {
        let ImageKind::Raster(image) = kind else { panic!("no photograph") };
        image
    }

    #[test]
    fn a_photograph_is_one_of_greys_and_stays_of_the_kind_it_was() {
        for (format, stays) in
            [(image::ImageFormat::Jpeg, ExchangeFormat::Jpg), (image::ImageFormat::Png, ExchangeFormat::Png)]
        {
            let made = Toned::Grey.made(&photograph(format));
            let made = raster(&made);
            assert_eq!(made.format(), RasterFormat::Exchange(stays));
            assert!(!made.dynamic().color().has_color());
            assert_eq!((made.width(), made.height()), (40, 20));
        }
    }

    #[test]
    fn of_a_photograph_of_one_ink_nothing_is_left_but_the_ink_and_how_much_of_it() {
        let own = photograph(image::ImageFormat::Png);
        let made = BLUE.made(&own);
        let (before, after) = (raster(&own).dynamic().to_luma8(), raster(&made).dynamic().to_rgba8());
        for (a, b) in before.pixels().zip(after.pixels()) {
            assert_eq!(b.0, [0, 60, 140, 255 - a.0[0]]);
        }
        // Black is black alone.
        let black = Toned::Ink([0, 0, 0, 255]).made(&own);
        assert!(!raster(&black).dynamic().color().has_color());
    }

    #[test]
    fn a_drawing_stays_a_drawing_with_its_words() {
        let svg = r##"<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60"><style>.a{fill:tomato}</style><rect class="a" width="50" height="50"/><text x="60" y="30" font-family="serif" font-size="20">Owl</text></svg>"##;
        let own = ImageKind::Svg(letters::drawing(svg.as_bytes().to_vec()).unwrap());
        let made = Toned::Grey.made(&own);
        let ImageKind::Svg(image) = &made else { panic!("no drawing") };
        assert_eq!((image.width(), image.height()), (120.0, 60.0));
        let written = image.tree().to_string(&WriteOptions::default());
        assert!(!written.contains("ff6347") && written.contains("<path"), "{written}");
        // The square, and the letters as they are drawn.
        assert!(written.matches("<path").count() > 1, "{written}");
    }
}
