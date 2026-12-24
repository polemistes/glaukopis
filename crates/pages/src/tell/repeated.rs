//! The images that boxes show by themselves on every page they are on, as a mark at the head of a letter, for the files
//! of other programs that can have an image there and no pages of ours: what is seen of each where it stands. On our
//! own pages it stands in its box as any image does (`figure.rs`).

use std::path::Path;
use std::sync::Arc;

use resvg::tiny_skia;
use typst::foundations::Smart;
use typst::layout::{Abs, Frame, Sides, Size};

use crate::read::adjusting::Nearer;
use crate::read::asked::Answers;
use crate::read::design::Design;
use crate::read::letters;
use crate::read::picture::{Framed, Shown};
use crate::read::reading::{Cargo, Carried, Lane, Picture, What, read};
use crate::read::settings::{Pad, Said};
use crate::read::shapes::turned_size;
use crate::read::sheet::{BoxDesign, PageDesign, Rect};
use glaukopis_document::Document;

/// So many dots there are to an inch of one that is drawn anew for that.
const DOTS: f64 = 300.0;

/// Those of a document.
#[derive(Debug, Clone, Default)]
pub struct Repeated(Vec<Image>);

/// An image that is all there is in an element that only boxes show, and is the same on every page.
#[derive(Debug, Clone)]
struct Image {
    element: String,
    /// What the box it was read for says of what is in it.
    style: Said,
    picture: Picture,
    seen: Shown,
}

/// An image as a file of another program can have it: what is seen of it where
/// it stands on its page, from the left and the top, in points.
#[derive(Debug, Clone, PartialEq)]
pub struct Flat {
    pub room: Rect,
    pub bytes: Arc<[u8]>,
    /// `png` or `jpeg`.
    pub extension: &'static str,
    pub alt: String,
}

impl Flat {
    /// What its file is called among others: the same for the same image.
    pub fn name(&self) -> String {
        format!("mark-{:016x}.{}", typst::utils::hash128(&self.bytes) as u64, self.extension)
    }
}

impl Repeated {
    /// Those whose files are in a folder.
    pub fn read(doc: &Document, design: &Design, nearer: &Nearer, folder: &Path) -> Repeated {
        if doc.boxed.is_empty() {
            return Repeated::default();
        }
        let read = read(doc, design, nearer, Answers::default(), Some(folder));
        let one = |(n, carried): (usize, &Carried)| {
            let Carried { cargo: Cargo::Element(id), apart: true, same: true, style, .. } = carried else {
                return None;
            };
            let mut items = read.items.iter().filter(|item| item.lane == Lane::Box(n));
            let (Some(item), None) = (items.next(), items.next()) else { return None };
            let What::Picture(picture) = &item.what else { return None };
            let (element, style, seen) = (id.clone(), style.clone(), picture.seen.clone()?);
            Some(Image { element, style, picture: picture.clone(), seen })
        };
        Repeated(read.carried.iter().enumerate().filter_map(one).collect())
    }

    /// What a box shows, as it says of what is in it.
    fn of(&self, there: &BoxDesign) -> Option<&Image> {
        let id = there.repeats()?;
        let style = there.of_text();
        let all = || self.0.iter().filter(|image| image.element == id);
        all().find(|image| image.style == style).or_else(|| all().next())
    }

    /// The room of a box that shows one on a page, as high as the image is where nobody says it.
    pub fn room(&self, there: &BoxDesign, page: &PageDesign, left: bool) -> Option<Rect> {
        let image = self.of(there)?;
        let Pad { top, foot, start, end } = there.pad();
        let wide = there.place(page, left, None).width;
        let high = (wide - start - end).max(0.0) * image.seen.tall + top + foot;
        Some(there.place(page, left, Some(high)))
    }

    /// The image in a box of a page, which may be turned: as it is in its file where that shows it, and else drawn, cut
    /// and coloured and turned as it is.
    pub fn flat(&self, there: &BoxDesign, page: &PageDesign, left: bool) -> Option<Flat> {
        let Image { picture, seen, .. } = self.of(there)?;
        let room = self.room(there, page, left)?.less(&there.pad());
        if room.width <= 0.0 || room.height <= 0.0 {
            return None;
        }
        let (alt, turn, stands) = (picture.alt.trim().to_owned(), there.turn, &picture.stands);
        let framed = Framed {
            fit: there.fit,
            shape: there.shape.clone(),
            corners: there.corners,
            turn,
            show: (stands.show_x, stands.show_y),
            enlarged: stands.enlarged,
        };
        if let Some((bytes, extension)) = seen.file().filter(|_| framed.is_whole(seen, &room)) {
            return Some(Flat { room, bytes: bytes.into(), extension, alt });
        }
        let (width, height) = turned_size(room.width, room.height, turn);
        let mut frame = Frame::hard(Size::new(Abs::pt(width), Abs::pt(height)));
        let at = Rect { x: (width - room.width) / 2.0, y: (height - room.height) / 2.0, ..room };
        seen.onto(&mut frame, &at, &framed, false);
        let page = typst_layout::Page {
            frame,
            bleed: Sides::splat(Abs::zero()),
            // What is behind it on its page is seen through it.
            fill: Smart::Custom(None),
            numbering: None,
            supplement: Default::default(),
            number: 1,
        };
        let drawn = typst_svg::svg(&page, &typst_svg::SvgOptions::default());
        let drawn = letters::drawing(drawn.into_bytes()).ok()?;
        let dots = |points: f64| ((points * DOTS / 72.0).round() as u32).max(1);
        let mut all = tiny_skia::Pixmap::new(dots(width), dots(height))?;
        // A drawing has its size in units of its own.
        let own = drawn.tree().size();
        let by = |dots: u32, own: f32| dots as f32 / own;
        let by = tiny_skia::Transform::from_scale(by(all.width(), own.width()), by(all.height(), own.height()));
        resvg::render(drawn.tree(), by, &mut all.as_mut());
        let bytes = all.encode_png().ok()?.into();
        let room =
            Rect { x: room.x - (width - room.width) / 2.0, y: room.y - (height - room.height) / 2.0, width, height };
        Some(Flat { room, bytes, extension: "png", alt })
    }
}
