//! A PDF for a printing press, read in the file: every colour that anything
//! in it is drawn in, and whether that is an ink. Inks are the four of the
//! press, by its profile or as they are, and special inks, whose look where
//! they are not printed so is in inks too. What a soft mask is drawn in says
//! only how much of something shows, and is of no account.

use std::collections::BTreeSet;
use std::sync::Arc;

use lopdf::content::Content;
use lopdf::{Dictionary, Document as File, Object, ObjectId};
use serde_json::json;

use super::super::book::Book;
use super::super::design::Design;
use super::super::flow_tests::small;
use super::super::page_tests::figure;
use super::super::reading_tests::{of as of_blocks, read_with_pictures};
use super::press::{FOLDER, Press, Pressed, Profile};
use super::{About, for_press, written};
use crate::document::fixtures::{kind, para, text};
use crate::document::{Block, Document};

/// What is found in a file.
#[derive(Debug, Default)]
pub(crate) struct Found {
    /// What is not an ink, and where it is.
    pub screen: Vec<String>,
    /// The inks: `cmyk` by a profile, `device cmyk` as they are, and
    /// `special <name>` of each special ink.
    pub inks: BTreeSet<String>,
    /// How often what is drawn is set to be printed over what is under it.
    pub over: usize,
    pub pictures: usize,
    pub shadings: usize,
}

/// Every colour of a file, read where it is drawn.
pub(crate) fn found(pdf: &[u8]) -> Found {
    let file = File::load_mem(pdf).unwrap();
    let mut reading = Reading { file: &file, found: Found::default(), walked: BTreeSet::new() };
    for (number, page) in file.get_pages() {
        let page = file.get_dictionary(page).unwrap();
        let at = format!("page {number}");
        if let Some(space) =
            page.get(b"Group").ok().and_then(|of| reading.dictionary(of)).and_then(|of| of.get(b"CS").ok())
        {
            reading.space(space, &format!("{at}, how it is blended"), false);
        }
        let resources = page.get(b"Resources").ok().and_then(|of| reading.dictionary(of));
        let content = file.get_page_content(file.get_pages()[&number]).unwrap();
        reading.content(&content, resources, &at, false);
    }
    reading.found
}

struct Reading<'a> {
    file: &'a File,
    found: Found,
    /// What has been read already, of all that may be named more than once.
    walked: BTreeSet<ObjectId>,
}

impl<'a> Reading<'a> {
    fn object(&self, of: &'a Object) -> &'a Object {
        match of {
            Object::Reference(id) => self.file.get_object(*id).map(|of| self.object(of)).unwrap_or(of),
            _ => of,
        }
    }

    fn dictionary(&self, of: &'a Object) -> Option<&'a Dictionary> {
        match self.object(of) {
            Object::Dictionary(of) => Some(of),
            Object::Stream(of) => Some(&of.dict),
            _ => None,
        }
    }

    fn named(&self, resources: Option<&'a Dictionary>, kind: &[u8], name: &[u8]) -> Option<&'a Object> {
        let all = self.dictionary(resources?.get(kind).ok()?)?;
        all.get(name).ok()
    }

    /// Once of each thing that is in the file once.
    fn first(&mut self, of: &Object) -> bool {
        match of {
            Object::Reference(id) => self.walked.insert(*id),
            _ => true,
        }
    }

    fn screen(&mut self, what: String, masked: bool) {
        if !masked {
            self.found.screen.push(what);
        }
    }

    /// A space said by its name alone.
    fn device(&mut self, name: &[u8], at: &str, masked: bool) {
        match name {
            b"DeviceCMYK" => _ = self.found.inks.insert("device cmyk".into()),
            b"Pattern" => {}
            other => self.screen(format!("{at}: {}", String::from_utf8_lossy(other)), masked),
        }
    }

    fn space(&mut self, space: &'a Object, at: &str, masked: bool) {
        match self.object(space) {
            Object::Name(name) => self.device(name, at, masked),
            Object::Array(of) => {
                let kind = of.first().and_then(|kind| self.object(kind).as_name().ok()).unwrap_or_default();
                match kind {
                    b"ICCBased" => {
                        let inks = of.get(1).and_then(|of| self.dictionary(of)).and_then(|of| of.get(b"N").ok());
                        match inks.and_then(|n| n.as_i64().ok()) {
                            Some(4) => _ = self.found.inks.insert("cmyk".into()),
                            n => self.screen(format!("{at}: a profile of {n:?}"), masked),
                        }
                    }
                    b"Separation" | b"DeviceN" => {
                        let names = match of.get(1).map(|of| self.object(of)) {
                            Some(Object::Name(name)) => vec![name.clone()],
                            Some(Object::Array(names)) => names
                                .iter()
                                .filter_map(|of| self.object(of).as_name().ok().map(<[u8]>::to_vec))
                                .collect(),
                            _ => Vec::new(),
                        };
                        for name in names.iter().filter(|name| !matches!(name.as_slice(), b"All" | b"None")) {
                            self.found.inks.insert(format!("special {}", String::from_utf8_lossy(name)));
                        }
                        if let Some(alternate) = of.get(2) {
                            self.space(alternate, &format!("{at}, how a special ink looks"), masked);
                        }
                    }
                    b"Indexed" | b"Pattern" => {
                        if let Some(base) = of.get(1) {
                            self.space(base, at, masked);
                        }
                    }
                    other => self.screen(format!("{at}: {}", String::from_utf8_lossy(other)), masked),
                }
            }
            other => self.screen(format!("{at}: {other:?}"), masked),
        }
    }

    fn content(&mut self, bytes: &[u8], resources: Option<&'a Dictionary>, at: &str, masked: bool) {
        self.resources(resources, at, masked);
        let Ok(content) = Content::decode(bytes) else { return self.screen(format!("{at}: unread"), masked) };
        for operation in content.operations {
            let name = || operation.operands.first().and_then(|of| of.as_name().ok()).unwrap_or_default();
            match operation.operator.as_str() {
                "rg" | "RG" | "g" | "G" => self.screen(format!("{at}: {}", operation.operator), masked),
                "k" | "K" => _ = self.found.inks.insert("device cmyk".into()),
                "cs" | "CS" => match name() {
                    named @ (b"DeviceRGB" | b"DeviceGray" | b"DeviceCMYK" | b"Pattern") => {
                        self.device(named, at, masked)
                    }
                    named => match self.named(resources, b"ColorSpace", named) {
                        Some(space) => self.space(space, at, masked),
                        None => self.screen(format!("{at}: no space {}", String::from_utf8_lossy(named)), masked),
                    },
                },
                "sh" => {
                    if let Some(shading) = self.named(resources, b"Shading", name()) {
                        self.shading(shading, at, masked);
                    }
                }
                "Do" => {
                    if let Some(drawn) = self.named(resources, b"XObject", name()) {
                        self.drawn(drawn, resources, at, masked);
                    }
                }
                "gs" => {
                    if let Some(state) = self.named(resources, b"ExtGState", name()).and_then(|of| self.dictionary(of))
                    {
                        self.state(state, at);
                    }
                }
                _ => {}
            }
        }
    }

    /// What is named by the resources whether it is drawn by name or not: patterns, and the letters of Type 3 fonts.
    fn resources(&mut self, resources: Option<&'a Dictionary>, at: &str, masked: bool) {
        let Some(resources) = resources else { return };
        if let Some(patterns) = resources.get(b"Pattern").ok().and_then(|of| self.dictionary(of)) {
            for (_, pattern) in patterns.iter() {
                if !self.first(pattern) {
                    continue;
                }
                let Some(dict) = self.dictionary(pattern) else { continue };
                match dict.get(b"PatternType").ok().and_then(|of| of.as_i64().ok()) {
                    Some(2) => {
                        if let Ok(shading) = dict.get(b"Shading") {
                            self.shading(shading, &format!("{at}, a pattern"), masked);
                        }
                    }
                    _ => {
                        if let Object::Stream(stream) = self.object(pattern) {
                            let inner = dict.get(b"Resources").ok().and_then(|of| self.dictionary(of));
                            let bytes = stream.decompressed_content().unwrap_or_else(|_| stream.content.clone());
                            self.content(&bytes, inner, &format!("{at}, a tiling"), masked);
                        }
                    }
                }
            }
        }
        if let Some(fonts) = resources.get(b"Font").ok().and_then(|of| self.dictionary(of)) {
            for (_, font) in fonts.iter() {
                if !self.first(font) {
                    continue;
                }
                let Some(font) = self.dictionary(font) else { continue };
                let Some(letters) = font.get(b"CharProcs").ok().and_then(|of| self.dictionary(of)) else { continue };
                let inner = font.get(b"Resources").ok().and_then(|of| self.dictionary(of)).or(Some(resources));
                for (_, letter) in letters.iter() {
                    if let Object::Stream(stream) = self.object(letter) {
                        let bytes = stream.decompressed_content().unwrap_or_else(|_| stream.content.clone());
                        self.content(&bytes, inner, &format!("{at}, a letter"), masked);
                    }
                }
            }
        }
    }

    fn shading(&mut self, shading: &'a Object, at: &str, masked: bool) {
        let Some(dict) = self.dictionary(shading) else { return };
        if !masked {
            self.found.shadings += 1;
        }
        match dict.get(b"ColorSpace") {
            Ok(space) => self.space(space, &format!("{at}, a shading"), masked),
            Err(_) => self.screen(format!("{at}: a shading in no space"), masked),
        }
    }

    fn drawn(&mut self, drawn: &'a Object, outer: Option<&'a Dictionary>, at: &str, masked: bool) {
        let Object::Stream(stream) = self.object(drawn) else { return };
        let dict = &stream.dict;
        match dict.get(b"Subtype").ok().and_then(|of| of.as_name().ok()) {
            Some(b"Image") => {
                if !masked {
                    self.found.pictures += 1;
                }
                if dict.get(b"ImageMask").ok().and_then(|of| of.as_bool().ok()) == Some(true) {
                    return;
                }
                match dict.get(b"ColorSpace") {
                    Ok(space) => self.space(space, &format!("{at}, a picture"), masked),
                    // A JPEG 2000 says it in itself.
                    Err(_) => self.screen(format!("{at}: a picture in no space"), masked),
                }
            }
            Some(b"Form") => {
                if !self.first(drawn) {
                    return;
                }
                let inner = dict.get(b"Resources").ok().and_then(|of| self.dictionary(of)).or(outer);
                if let Some(space) =
                    dict.get(b"Group").ok().and_then(|of| self.dictionary(of)).and_then(|of| of.get(b"CS").ok())
                {
                    self.space(space, &format!("{at}, how a group is blended"), masked);
                }
                let bytes = stream.decompressed_content().unwrap_or_else(|_| stream.content.clone());
                self.content(&bytes, inner, &format!("{at}, a group"), masked);
            }
            _ => {}
        }
    }

    fn state(&mut self, state: &'a Dictionary, at: &str) {
        for over in [b"OP".as_slice(), b"op"] {
            if state.get(over).ok().and_then(|of| of.as_bool().ok()) == Some(true) {
                self.found.over += 1;
            }
        }
        let Some(mask) = state.get(b"SMask").ok().and_then(|of| self.dictionary(of)) else { return };
        if let Ok(group) = mask.get(b"G") {
            self.drawn(group, None, &format!("{at}, a mask"), true);
        }
    }
}

// ---------------------------------------------------------------------------
// A page with all that has colour
// ---------------------------------------------------------------------------

/// The special ink of the page.
pub(super) const SPECIAL: &str = "ink(PANTONE 185 C, cmyk(0, 91, 76, 0))";

/// A page with pictures of every kind, shadings, a special ink, black and
/// grey, and colours of a screen; with the folder its pictures are in. Among
/// the pictures are one whose colours are said by a profile of its own (Adobe
/// RGB), and a JPEG in inks (`tests/fixtures/images/inks.jpg`, made by Little
/// CMS's `jpgicc` for FOGRA39).
pub(super) fn colourful() -> (tempfile::TempDir, Book) {
    use sha2::Digest;
    let folder = tempfile::tempdir().unwrap();
    let keep = |bytes: Vec<u8>, extension: &'static str| {
        let hash: String = sha2::Sha256::digest(&bytes).iter().map(|b| format!("{b:02x}")).collect();
        let stored = crate::library::attachments::path_for(&hash, &format!("picture.{extension}"));
        let file = crate::library::attachments::absolute(folder.path(), &stored).unwrap();
        std::fs::create_dir_all(file.parent().unwrap()).unwrap();
        std::fs::write(file, bytes).unwrap();
        (hash, extension)
    };
    let sky = image::RgbImage::from_fn(300, 200, |x, y| image::Rgb([(x % 256) as u8, (y + 40) as u8, 200]));
    let encoded = |picture: image::DynamicImage, format: image::ImageFormat| {
        let mut bytes = std::io::Cursor::new(Vec::new());
        picture.write_to(&mut bytes, format).unwrap();
        bytes.into_inner()
    };
    let grey = image::GrayImage::from_fn(200, 200, |x, y| image::Luma([((x + y) / 2) as u8]));
    let seen = image::RgbaImage::from_fn(120, 120, |x, y| image::Rgba([40, 160, 90, ((x * 2 + y) % 256) as u8]));
    let wide = image::RgbImage::from_fn(160, 100, |x, y| image::Rgb([(x * 3 / 2) as u8, 230, (y * 2) as u8]));
    let mut own = std::io::Cursor::new(Vec::new());
    let mut encoder = image::codecs::png::PngEncoder::new(&mut own);
    image::ImageEncoder::set_icc_profile(&mut encoder, adobe_rgb()).unwrap();
    image::ImageEncoder::write_image(encoder, wide.as_raw(), 160, 100, image::ExtendedColorType::Rgb8).unwrap();
    let drawing = r##"<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><defs><linearGradient id="g"><stop offset="0" stop-color="#0a6"/><stop offset="1" stop-color="#fc0"/></linearGradient></defs><rect width="300" height="200" fill="url(#g)"/><circle cx="150" cy="100" r="70" fill="#c2543a" stroke="#000" stroke-width="4"/><text x="20" y="190" fill="#336">Owls</text></svg>"##;
    let pictures = [
        keep(encoded(sky.clone().into(), image::ImageFormat::Png), "png"),
        keep(encoded(sky.into(), image::ImageFormat::Jpeg), "jpg"),
        keep(encoded(grey.into(), image::ImageFormat::Png), "png"),
        keep(encoded(seen.into(), image::ImageFormat::Png), "png"),
        keep(drawing.into(), "svg"),
        keep(own.into_inner(), "png"),
        keep(IN_INKS.to_vec(), "jpg"),
    ];
    let styles = json!({
        "text": {"colour": "#203040", "size": 10, "lineSpacing": 13},
        "heading-1": {"colour": "#555555", "ground": "linear(90, #aa0000, #ffffff)", "size": 16, "lineSpacing": 20},
        "heading-2": {"colour": "ink(PANTONE 185 C, cmyk(0, 91, 76, 0), 60%)", "ground": "round(#ffffff, #224488)"},
        "quote": {"colour": "#ffffff", "ground": SPECIAL, "border": "#000000", "borderWidth": 1},
        "heading-3": {"ground": "linear(0, ink(PANTONE 185 C, cmyk(0, 91, 76, 0)), #ffffff)", "size": 12},
    });
    let mut blocks: Vec<Block> = vec![
        kind("heading-1", vec![text("Colours of every kind")]),
        para(vec![text("Black and blue and every other colour, set on a press in its inks.")]),
        kind("quote", vec![text("White on a special ink, which is printed as an ink of its own.")]),
        kind("heading-2", vec![text("A special ink laid thinly")]),
        kind("heading-3", vec![text("A special ink shaded to nothing")]),
    ];
    blocks.extend(pictures.iter().map(|picture| figure(picture, "")));
    let design: Design = small(500.0, 1400.0, styles);
    let doc: Document = of_blocks(blocks);
    let book = Book::new(read_with_pictures(&doc, &design, "chicago-author-date", Some(folder.path().into())), design);
    (folder, book)
}

/// A JPEG in inks, a hundred and twenty dots wide and eighty high.
pub(super) const IN_INKS: &[u8] = include_bytes!("../../../tests/fixtures/images/inks.jpg");

/// The profile of Adobe RGB, which says its colours otherwise than the web does.
pub(super) fn adobe_rgb() -> Vec<u8> {
    moxcms::ColorProfile::new_adobe_rgb().encode().unwrap()
}

pub(super) fn coated() -> Arc<Press> {
    let pressed = Pressed { profile: Profile::Included("FOGRA39L_coated".into()), black_over: true };
    Arc::new(Press::asked(&pressed).unwrap())
}

#[test]
fn every_profile_that_comes_with_glaukopis_is_of_a_press() {
    let included = Press::included();
    assert_eq!(included.len(), 13, "{included:?}");
    for name in included {
        let press = Press::asked(&Pressed { profile: Profile::Included(name.clone()), black_over: true }).unwrap();
        assert_eq!(press.name, name);
    }
    let gone = Pressed { profile: Profile::Included("../fonts/README".into()), black_over: true };
    assert!(Press::asked(&gone).is_err());
    let screen = super::super::fonts::resources().join(FOLDER).join("README.md");
    assert!(Press::of("README", std::fs::read(screen).unwrap()).is_err());
}

#[test]
fn what_is_made_for_a_screen_is_found_to_be_of_a_screen() {
    let (_folder, book) = colourful();
    let found = found(&written(&book, &About::default()).unwrap());
    assert!(!found.screen.is_empty());
    assert!(found.pictures >= 4 && found.shadings >= 3, "{found:?}");
}

/// What step 25 is done by: a page with pictures, shadings and a special ink
/// has nothing in it but inks, read in the file.
#[test]
fn a_page_for_a_press_has_nothing_but_inks() {
    let (_folder, book) = colourful();
    let pdf = for_press(&book, &About::default(), &coated()).unwrap();
    if let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) {
        std::fs::write(std::path::Path::new(&to).join("inks.pdf"), &pdf).unwrap();
    }
    let found = found(&pdf);
    assert!(found.screen.is_empty(), "{:#?}", found.screen);
    assert!(found.inks.contains("special PANTONE 185 C"), "{:?}", found.inks);
    assert!(found.pictures >= 4 && found.shadings >= 3, "{found:?}");
    assert!(found.over > 0, "black is printed over");
}
