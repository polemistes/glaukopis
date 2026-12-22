//! Pages put together and written as a PDF.
use typst::foundations::{Content, Smart};
use typst::layout::{Abs, Frame, Point, Sides, Size};
use typst_layout::{Page, PagedDocument};
pub struct Sheet { pub w: f64, pub h: f64, pub bleed: f64, pub items: Vec<(f64, f64, Frame)> }
pub fn document(sheets: Vec<Sheet>) -> PagedDocument {
    let pages = sheets.into_iter().enumerate().map(|(i, s)| {
        let mut f = Frame::hard(Size::new(Abs::pt(s.w), Abs::pt(s.h)));
        for (x, y, g) in s.items { f.push_frame(Point::new(Abs::pt(x), Abs::pt(y)), g) }
        Page { frame: f, bleed: Sides::splat(Abs::pt(s.bleed)), fill: Smart::Auto, numbering: None, supplement: Content::empty(), number: i as u64 + 1 }
    }).collect();
    PagedDocument::new(pages, Default::default())
}
pub fn pdf(doc: &PagedDocument, path: &str) -> usize {
    let b = typst_pdf::pdf(doc, &typst_pdf::PdfOptions { tagged: false, ..Default::default() }).unwrap_or_else(|e| panic!("{e:?}"));
    std::fs::write(path, &b).unwrap(); b.len()
}
