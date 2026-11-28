//! The sizes at which the images of a PDF are drawn.
//!
//! An image of 5000 pixels across that is drawn a hand's breadth wide has
//! many more pixels than any screen or printer can use. What a page says of
//! the drawing is in its content, in the operators that set the transformation
//! matrix (`cm`), that save and restore it (`q`, `Q`) and that draw an image
//! or a form (`Do`). The content of each page is walked, and the forms it
//! draws are walked too, once each however many pages use them; the matrix in
//! force when an image is drawn takes the unit square, which is where an image
//! is, to the size it has on the page. The largest size at which an image is
//! drawn anywhere is what it must have pixels enough for.
//!
//! An image that is never found drawn (one drawn by a pattern or by a glyph of
//! a font made of drawings, or on a page whose content could not be read) is
//! taken to be as large as the largest page.
//!
//! The same walk tells, of one page, which images it draws and where, and
//! whether it draws anything else that is seen ([`Contents`]): what decides
//! whether a page is one image and no more, as a scan is.

use std::collections::{HashMap, HashSet};

use lopdf::content::Content;
use lopdf::{Dictionary, Document, Object, ObjectId};

use crate::ocr::layer::{LARGEST_UNPACKED, unpacked_within};
use crate::ocr::searchable::{decoded_contents, inherited, rectangle, take_inline_images, unseen};

/// A transformation matrix, as the six numbers of `cm`: `a b c d e f`.
pub type Matrix = [f32; 6];

const IDENTITY: Matrix = [1.0, 0.0, 0.0, 1.0, 0.0, 0.0];

/// How deep forms may stand in forms: more is a loop, or a file made to lose a reader.
const MOST_DEPTH: usize = 12;

/// How many images a walk may find in all before it gives up reading further:
/// a file that draws one image a million times needs no more to be known.
const MOST_USES: usize = 200_000;

/// The matrix that first does `first`, then `second`.
fn then(first: Matrix, second: Matrix) -> Matrix {
    let [a, b, c, d, e, f] = first;
    let [g, h, i, j, k, l] = second;
    [a * g + b * i, a * h + b * j, c * g + d * i, c * h + d * j, e * g + f * i + k, e * h + f * j + l]
}

/// The size in points at which a matrix draws the unit square: along its
/// first side, and along its second.
fn size_of(matrix: Matrix) -> (f32, f32) {
    (matrix[0].hypot(matrix[1]), matrix[2].hypot(matrix[3]))
}

/// What is known of how large the images of a file are drawn.
#[derive(Debug, Default)]
pub struct Drawn {
    /// For each image, the widest and the highest it is drawn, in points.
    sizes: HashMap<ObjectId, (f32, f32)>,
    /// The largest page, in points: what an image never found drawn is taken to fill.
    pub page: (f32, f32),
}

impl Drawn {
    /// Walks every page of the document.
    pub fn of(doc: &Document) -> Drawn {
        let mut walker = Walker::new(doc);
        let mut sizes: HashMap<ObjectId, (f32, f32)> = HashMap::new();
        let mut page = (0.0f32, 0.0f32);
        for id in doc.page_iter() {
            let Ok(dict) = doc.get_dictionary(id) else { continue };
            if let Some([left, bottom, right, top]) = inherited(doc, dict, b"MediaBox").and_then(|o| rectangle(doc, o))
            {
                let (width, height) = (right - left, top - bottom);
                if width.is_finite() && height.is_finite() && width * height > page.0 * page.1 {
                    page = (width, height);
                }
            }
            let Some(content) = decoded_contents(doc, dict) else { continue };
            let resources = inherited(doc, dict, b"Resources").and_then(|r| r.as_dict().ok());
            for (image, matrix) in walker.uses(&content, resources, 0) {
                let (width, height) = size_of(matrix);
                if !width.is_finite() || !height.is_finite() {
                    continue;
                }
                let seen = sizes.entry(image).or_insert((0.0, 0.0));
                seen.0 = seen.0.max(width);
                seen.1 = seen.1.max(height);
            }
        }
        Drawn { sizes, page }
    }

    /// The widest and the highest the image is drawn, in points; nothing
    /// where it was never found drawn.
    pub fn of_image(&self, id: ObjectId) -> Option<(f32, f32)> {
        self.sizes.get(&id).copied().filter(|(w, h)| *w > 0.0 && *h > 0.0)
    }
}

struct Walker<'a> {
    doc: &'a Document,
    /// The images each form draws, by the form, in its own space, once known,
    /// and whether the form draws anything else that is seen.
    forms: HashMap<ObjectId, (Vec<(ObjectId, Matrix)>, bool)>,
    /// The forms being walked, so that one that draws itself is not walked for ever.
    building: HashSet<ObjectId>,
    /// How many images were found in all.
    found: usize,
    /// Whether what has been walked since this was last cleared drew anything
    /// seen besides images: text that is not unseen, a path filled or
    /// stroked, a shading, a picture within the content.
    other: bool,
}

/// The operators that show text.
const SHOWING: [&str; 4] = ["Tj", "TJ", "'", "\""];

/// The operators that fill or stroke a path.
const PAINTING: [&str; 9] = ["S", "s", "f", "F", "f*", "B", "B*", "b", "b*"];

impl<'a> Walker<'a> {
    fn new(doc: &'a Document) -> Walker<'a> {
        Walker { doc, forms: HashMap::new(), building: HashSet::new(), found: 0, other: false }
    }
}

impl Walker<'_> {
    /// The images a content draws, each with the matrix that takes its unit
    /// square to where it is drawn in the space of the content.
    fn uses(&mut self, content: &[u8], resources: Option<&Dictionary>, depth: usize) -> Vec<(ObjectId, Matrix)> {
        let mut out = Vec::new();
        // Pictures within the content are taken out first, as they are where the content is read to lay text over it.
        let Some((plain, inline)) = take_inline_images(content) else { return out };
        let Ok(content) = Content::decode(&plain) else { return out };
        self.other |= !inline.is_empty();
        let mut matrix = IDENTITY;
        // How text is drawn (`Tr`), which stands in the graphics state as the matrix does.
        let mut mode = 0i64;
        let mut saved: Vec<(Matrix, i64)> = Vec::new();
        for operation in content.operations {
            let operator = operation.operator.as_str();
            if PAINTING.contains(&operator) || operator == "sh" || (SHOWING.contains(&operator) && !unseen(mode)) {
                self.other = true;
            }
            match operator {
                "q" => {
                    if saved.len() < 256 {
                        saved.push((matrix, mode));
                    }
                }
                "Q" => (matrix, mode) = saved.pop().unwrap_or((matrix, mode)),
                "Tr" => mode = operation.operands.first().and_then(|o| o.as_i64().ok()).unwrap_or(0),
                "cm" => {
                    let numbers: Vec<f32> = operation.operands.iter().filter_map(|o| o.as_float().ok()).collect();
                    if let Ok(numbers) = <[f32; 6]>::try_from(numbers) {
                        matrix = then(numbers, matrix);
                    }
                }
                "Do" => {
                    let Some(Object::Name(name)) = operation.operands.first() else { continue };
                    let Some(id) = self.xobject(resources, name) else { continue };
                    let Ok(stream) = self.doc.get_object(id).and_then(Object::as_stream) else { continue };
                    match stream.dict.get(b"Subtype").and_then(Object::as_name) {
                        Ok(b"Image") => {
                            self.found += 1;
                            out.push((id, matrix));
                        }
                        Ok(b"Form") => {
                            let (inside_form, other) = self.form(id, resources, depth + 1);
                            self.other |= other;
                            for (image, inside) in inside_form {
                                out.push((image, then(inside, matrix)));
                            }
                        }
                        _ => {}
                    }
                }
                _ => {}
            }
            if self.found > MOST_USES {
                break;
            }
        }
        out
    }

    /// The object an XObject of the resources is, by its name.
    fn xobject(&self, resources: Option<&Dictionary>, name: &[u8]) -> Option<ObjectId> {
        let xobjects = resources?.get(b"XObject").ok()?;
        let (_, xobjects) = self.doc.dereference(xobjects).ok()?;
        xobjects.as_dict().ok()?.get(name).ok()?.as_reference().ok()
    }

    /// The images a form draws, in the form's own space, which is where its
    /// matrix puts them. A form that does not say what it draws with draws
    /// with what the one that draws it has.
    fn form(&mut self, id: ObjectId, outer: Option<&Dictionary>, depth: usize) -> (Vec<(ObjectId, Matrix)>, bool) {
        if let Some(known) = self.forms.get(&id) {
            return known.clone();
        }
        if depth > MOST_DEPTH || !self.building.insert(id) {
            return (Vec::new(), false);
        }
        let doc = self.doc;
        let found = (|| {
            let stream = doc.get_object(id).and_then(Object::as_stream).ok()?;
            let content = unpacked_within(stream, LARGEST_UNPACKED)?;
            let own = stream
                .dict
                .get(b"Resources")
                .ok()
                .and_then(|r| doc.dereference(r).ok())
                .and_then(|(_, r)| r.as_dict().ok());
            let matrix = stream
                .dict
                .get(b"Matrix")
                .ok()
                .and_then(|m| doc.dereference(m).ok())
                .and_then(|(_, m)| m.as_array().ok())
                .map(|numbers| numbers.iter().filter_map(|n| n.as_float().ok()).collect::<Vec<f32>>())
                .and_then(|numbers| <[f32; 6]>::try_from(numbers).ok())
                .unwrap_or(IDENTITY);
            Some((content, own, matrix))
        })();
        let before = std::mem::take(&mut self.other);
        let uses = match found {
            Some((content, own, matrix)) => {
                let inside = self.uses(&content, own.or(outer), depth);
                inside.into_iter().map(|(image, m)| (image, then(m, matrix))).collect()
            }
            None => Vec::new(),
        };
        // What the form draws is its own: the one that draws it has it only by drawing it.
        let other = std::mem::replace(&mut self.other, before);
        self.building.remove(&id);
        self.forms.insert(id, (uses.clone(), other));
        (uses, other)
    }
}

/// What one page draws.
#[derive(Debug, Default, Clone)]
pub struct PageContent {
    /// The images it draws, each time one is drawn, with the matrix that takes
    /// its unit square to where it stands on the page.
    pub images: Vec<(ObjectId, Matrix)>,
    /// Whether it draws anything else that is seen: text that is not unseen,
    /// a path filled or stroked, a shading, a picture within the content.
    pub other: bool,
}

/// The contents of the pages of a document, a form that many pages draw
/// walked once.
pub struct Contents<'a> {
    doc: &'a Document,
    walker: Walker<'a>,
}

impl<'a> Contents<'a> {
    pub fn new(doc: &'a Document) -> Contents<'a> {
        Contents { doc, walker: Walker::new(doc) }
    }

    /// What the page draws; nothing where its content cannot be read.
    pub fn of_page(&mut self, page: ObjectId) -> Option<PageContent> {
        let dict = self.doc.get_dictionary(page).ok()?;
        let content = decoded_contents(self.doc, dict)?;
        let resources = inherited(self.doc, dict, b"Resources").and_then(|r| r.as_dict().ok());
        self.walker.other = false;
        self.walker.found = 0;
        let images = self.walker.uses(&content, resources, 0);
        Some(PageContent { images, other: std::mem::take(&mut self.walker.other) })
    }
}
