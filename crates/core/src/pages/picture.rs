//! Pictures as they are put on a page: read from their files once, and cut
//! to the box that shows them.

use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, OnceLock};

use typst::foundations::{Bytes, Smart};
use typst::layout::{Abs, Frame, FrameItem, Point, Size};
use typst::syntax::Span;
use typst::visualize::{Curve, ExchangeFormat, Image, ImageKind, RasterImage, SvgImage};

use super::sheet::{Fit, Rect};

/// The most pictures remembered.
const REMEMBERED: usize = 400;

/// A picture that was read.
#[derive(Debug, Clone)]
pub struct Shown {
    pub image: Image,
    /// Its height in parts of its width.
    pub tall: f64,
}

impl PartialEq for Shown {
    fn eq(&self, other: &Self) -> bool {
        self.image == other.image
    }
}

/// Reads a picture from the folder it is kept in; nothing where there is no
/// such file, or none that can be shown. A file is what its name says, and
/// so it is read once.
pub fn load(folder: &Path, hash: &str, extension: &str, alt: &str) -> Option<Shown> {
    static READ: OnceLock<Mutex<HashMap<PathBuf, Option<ImageKind>>>> = OnceLock::new();
    let file = crate::library::figures::file_of(folder, hash)?;
    let known = READ.get_or_init(Default::default);
    let there = known.lock().unwrap_or_else(|e| e.into_inner()).get(&file).cloned();
    let kind = there.unwrap_or_else(|| {
        let read = std::fs::read(&file).map_err(|e| e.to_string()).and_then(|bytes| kind_of(bytes, extension));
        let kind = read.inspect_err(|e| tracing::warn!("a picture could not be read: {e}")).ok();
        let mut known = known.lock().unwrap_or_else(|e| e.into_inner());
        if known.len() >= REMEMBERED {
            known.clear();
        }
        known.insert(file, kind.clone());
        kind
    })?;
    let alt = Some(alt.trim()).filter(|a| !a.is_empty()).map(Into::into);
    let image = Image::new(kind, alt, Smart::Auto);
    let (width, height) = (image.width(), image.height());
    (width > 0.0 && height > 0.0).then(|| Shown { image, tall: height / width })
}

fn kind_of(bytes: Vec<u8>, extension: &str) -> Result<ImageKind, String> {
    let bytes = Bytes::new(bytes);
    match ExchangeFormat::detect(&bytes) {
        Some(format) => Ok(RasterImage::plain(bytes, format).map_err(|e| e.to_string())?.into()),
        None if extension == "svg" => Ok(SvgImage::new(bytes).map_err(|e| format!("{e:?}"))?.into()),
        None => Err(format!("no picture of a kind that can be shown: {extension}")),
    }
}

impl Shown {
    /// Puts the picture into a room of a page.
    pub fn onto(&self, frame: &mut Frame, room: &Rect, fit: Fit) {
        let Rect { x, y, width, height } = *room;
        if width <= 0.0 || height <= 0.0 {
            return;
        }
        let by_width = (width * self.tall > height) == (fit == Fit::Fill);
        let (w, h) = if by_width { (width, width * self.tall) } else { (height / self.tall, height) };
        let size = |w: f64, h: f64| Size::new(Abs::pt(w), Abs::pt(h));
        let point = |x: f64, y: f64| Point::new(Abs::pt(x), Abs::pt(y));
        let mut within = Frame::hard(size(width, height));
        let item = FrameItem::Image(self.image.clone(), size(w, h), Span::detached());
        within.push(point((width - w) / 2.0, (height - h) / 2.0), item);
        if fit == Fit::Fill {
            within.clip(Curve::rect(size(width, height)));
        }
        frame.push_frame(point(x, y), within);
    }
}
