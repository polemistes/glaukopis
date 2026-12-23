//! A picture turned by a small angle about its middle (the plan of the pages
//! of a scan, stage 7): a scan that lies a little askew, made straight.
//!
//! The angle is in tenths of a degree, from −10° to 10°, clockwise where it
//! is positive, as a turn of the picture on the screen. The picture keeps its
//! size: nothing grows to hold the corners and nothing is cut in from the
//! sides, so that a crop or a line given in the frame of the picture means
//! the same before and after. What the turn leaves uncovered in the corners
//! is filled with the colour of the picture's border, the median of its
//! outermost pixels (the paper, on a scan), alpha with the rest, so that a
//! picture that is see-through at its border is see-through in its corners.
//! The picture is sampled bilinearly, and its own edge is softened by half a
//! pixel against the fill, so that it does not stand out as stairs.
//!
//! Done by hand, row by row, on the buffers of the `image` crate: where the
//! source of a row begins and how it moves along it are worked out once for
//! the row, and nothing is allocated for a pixel.

use image::{DynamicImage, ImageBuffer, Pixel};

/// The most a picture is turned by, in tenths of a degree, either way.
pub const MOST: i16 = 100;

/// An angle in tenths of a degree kept within what a picture may be turned by.
pub fn clamped(tenths: i16) -> i16 {
    tenths.clamp(-MOST, MOST)
}

/// The picture turned about its middle by `tenths` of a degree, clockwise,
/// of the same size. As it is where the angle is 0. A picture with a
/// channel of alpha keeps that, any other is made of three channels, or of
/// one where it was grey, of eight bits each.
pub fn rotated(picture: DynamicImage, tenths: i16) -> DynamicImage {
    let tenths = clamped(tenths);
    if tenths == 0 || picture.width() == 0 || picture.height() == 0 {
        return picture;
    }
    let degrees = f64::from(tenths) / 10.0;
    match picture {
        DynamicImage::ImageLuma8(p) => DynamicImage::ImageLuma8(turn(&p, degrees)),
        DynamicImage::ImageLumaA8(p) => DynamicImage::ImageLumaA8(turn(&p, degrees)),
        DynamicImage::ImageRgb8(p) => DynamicImage::ImageRgb8(turn(&p, degrees)),
        DynamicImage::ImageRgba8(p) => DynamicImage::ImageRgba8(turn(&p, degrees)),
        other if other.color().has_alpha() => DynamicImage::ImageRgba8(turn(&other.to_rgba8(), degrees)),
        other => DynamicImage::ImageRgb8(turn(&other.to_rgb8(), degrees)),
    }
}

/// The median of each channel over the outermost pixels of the picture.
fn border<P>(source: &ImageBuffer<P, Vec<u8>>) -> Vec<u8>
where
    P: Pixel<Subpixel = u8>,
{
    let (width, height) = source.dimensions();
    let mut counts = vec![[0u32; 256]; usize::from(P::CHANNEL_COUNT)];
    let mut add = |x: u32, y: u32| {
        for (channel, value) in source.get_pixel(x, y).channels().iter().enumerate() {
            counts[channel][usize::from(*value)] += 1;
        }
    };
    for x in 0..width {
        add(x, 0);
        if height > 1 {
            add(x, height - 1);
        }
    }
    for y in 1..height.saturating_sub(1) {
        add(0, y);
        if width > 1 {
            add(width - 1, y);
        }
    }
    counts
        .iter()
        .map(|histogram| {
            let total: u32 = histogram.iter().sum();
            let half = total.div_ceil(2);
            let mut seen = 0;
            histogram
                .iter()
                .position(|&n| {
                    seen += n;
                    seen >= half
                })
                .map_or(0, |v| v as u8)
        })
        .collect()
}

/// The picture turned clockwise by `degrees` about its middle, as large as it was.
fn turn<P>(source: &ImageBuffer<P, Vec<u8>>, degrees: f64) -> ImageBuffer<P, Vec<u8>>
where
    P: Pixel<Subpixel = u8>,
{
    let (width, height) = source.dimensions();
    let (w, h) = (width as usize, height as usize);
    let channels = usize::from(P::CHANNEL_COUNT);
    let fill = border(source);
    let (sin, cos) = degrees.to_radians().sin_cos();
    let (cx, cy) = ((f64::from(width) - 1.0) / 2.0, (f64::from(height) - 1.0) / 2.0);
    let (last_x, last_y) = (f64::from(width) - 1.0, f64::from(height) - 1.0);
    let raw = source.as_raw();
    let stride = w * channels;
    let mut out = vec![0u8; stride * h];
    for (y, row) in out.chunks_exact_mut(stride).enumerate() {
        let dy = y as f64 - cy;
        // Where the first pixel of the row comes from, by the turn the other way, and how that moves along the row.
        let mut sx = cx - cx * cos + dy * sin;
        let mut sy = cy + cx * sin + dy * cos;
        for pixel in row.chunks_exact_mut(channels) {
            // How far inside the picture's edge the source lies, in pixels: half a pixel in is the edge itself.
            let inside = (sx + 0.5).min(f64::from(width) - 0.5 - sx).min(sy + 0.5).min(f64::from(height) - 0.5 - sy);
            let covered = (inside + 0.5).clamp(0.0, 1.0);
            if covered <= 0.0 {
                pixel.copy_from_slice(&fill);
            } else {
                let (px, py) = (sx.clamp(0.0, last_x), sy.clamp(0.0, last_y));
                let (x0, y0) = (px as usize, py as usize);
                let (x1, y1) = ((x0 + 1).min(w - 1), (y0 + 1).min(h - 1));
                let (fx, fy) = (px - x0 as f64, py - y0 as f64);
                for (channel, out) in pixel.iter_mut().enumerate() {
                    let at = |x: usize, y: usize| f64::from(raw[y * stride + x * channels + channel]);
                    let top = at(x0, y0) + (at(x1, y0) - at(x0, y0)) * fx;
                    let bottom = at(x0, y1) + (at(x1, y1) - at(x0, y1)) * fx;
                    let value = top + (bottom - top) * fy;
                    let paper = f64::from(fill[channel]);
                    *out = (paper + (value - paper) * covered).round() as u8;
                }
            }
            sx += cos;
            sy -= sin;
        }
    }
    ImageBuffer::from_raw(width, height, out).expect("a buffer of the size of the picture")
}

#[cfg(test)]
mod tests;
