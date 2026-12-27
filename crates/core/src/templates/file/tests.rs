use std::io::Write;
use std::sync::Mutex;

use serde_json::json;

use super::*;
use crate::files::FileKind;
use crate::library::Library;
use crate::testing::{OWN, renamed};
use glaukopis_pages::resources;

/// A picture of four points by three, in one colour.
const PNG: [u8; 73] = [
    137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 4, 0, 0, 0, 3, 8, 2, 0, 0, 0, 59, 150, 57,
    145, 0, 0, 0, 16, 73, 68, 65, 84, 120, 218, 99, 56, 17, 160, 1, 71, 12, 56, 57, 0, 44, 54, 15, 1, 74, 169, 232,
    210, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130,
];

/// A computer of a writer: its library, its own types and its own styles,
/// beside the types and styles that come with Glaukopis.
struct Computer {
    _tmp: tempfile::TempDir,
    library: Mutex<Library>,
    templates: Templates,
    styles: Styles,
}

impl Computer {
    fn new() -> Computer {
        let tmp = tempfile::tempdir().unwrap();
        let library = Mutex::new(Library::open_at(&tmp.path().join("library")).unwrap());
        let templates = Templates::new(&resources()).with_own(&tmp.path().join("types"));
        let styles = Styles::new(&resources(), &tmp.path().join("styles"));
        Computer { _tmp: tmp, library, templates, styles }
    }

    fn own_types(&self) -> Vec<TemplateSummary> {
        self.templates.list().into_iter().filter(|t| t.group == Group::Own).collect()
    }

    fn own_styles(&self) -> Vec<String> {
        self.styles.list().into_iter().filter(|s| s.own).map(|s| s.id).collect()
    }

    /// Gives a file of this computer's to another, by its bytes.
    fn give(&self, id: &str) -> Vec<u8> {
        self.templates.file_bytes(id, &self.styles, &self.library, "test").unwrap()
    }

    fn take(&self, bytes: &[u8]) -> Result<TemplateSummary> {
        self.templates.take_in_from(Cursor::new(bytes), &self.styles, &self.library)
    }
}

/// A style of the writer's own, made of a shape.
fn style_of_own(shape: &str) -> String {
    let shape = std::fs::read_to_string(resources().join(format!("csl/shapes/{shape}.csl"))).unwrap();
    crate::styles::rename(&shape, "my-journal", "My Journal")
}

/// The writer's own type of the novel, set in a font of their own, with their
/// publisher's mark at the foot of each page and a style of their own.
fn memoir(on: &Computer) -> (String, String, String) {
    let font = renamed(&resources().join("fonts/courier-prime/CourierPrime-Regular.ttf"));
    let font_hash = hash_bytes(&font);
    assert!(on.library.lock().unwrap().keep_font(&font_hash, "Own.ttf", &font).unwrap());
    let mark = on.library.lock().unwrap().add_image("mark.png", &PNG, None, None).unwrap().0.hash;
    let style = on.styles.save("", "My Journal", &style_of_own("author-date")).unwrap().id;
    let mut mine = on.templates.get("novel").unwrap();
    mine.name = "My memoir".into();
    mine.based_on = Some("novel".into());
    mine.style = Some(style.clone());
    mine.fonts = vec![font_hash.clone()];
    mine.design = Some(json!({
        "styles": {"text": {"font": OWN, "size": 12}},
        "pages": {"text": {"boxes": {"mark": {"carries": {"element": "mark"}}}}},
    }));
    let image = json!({"kind": "figure", "id": "f", "file": mark, "extension": "png", "alt": "Mark"});
    mine.elements.push(serde_json::from_value(json!({"id": "mark", "name": "Mark", "blocks": [image]})).unwrap());
    let saved = on.templates.save_own(mine).unwrap();
    (saved.id, font_hash, mark)
}

#[test]
fn a_type_given_as_a_file_comes_back_whole_with_its_fonts_pictures_and_style_on_another_computer() {
    let (a, b) = (Computer::new(), Computer::new());
    let (id, font, mark) = memoir(&a);
    let bytes = a.give(&id);

    let taken = b.take(&bytes).unwrap();
    assert_eq!((taken.id.as_str(), taken.name.as_str(), taken.group), (id.as_str(), "My memoir", Group::Own));
    assert_eq!(b.own_types().len(), 1, "it is listed at once");
    assert_eq!(b.templates.design_of(&id), a.templates.design_of(&id), "its pages are the same");
    assert_eq!(b.templates.get(&id).unwrap().elements, a.templates.get(&id).unwrap().elements);
    // The files are the library's, by their hashes, and the font is a font.
    let library = b.library.lock().unwrap();
    assert_eq!(library.file_view(&font).unwrap().kind, FileKind::Font);
    assert_eq!(std::fs::read(library.image(&mark).unwrap().1).unwrap(), PNG);
    drop(library);
    // The style is among the writer's own, and the type names it.
    assert_eq!(b.own_styles(), a.own_styles());
    assert_eq!(b.templates.get(&id).unwrap().style, a.templates.get(&id).unwrap().style);
    assert_eq!(b.styles.read(&a.own_styles()[0]).unwrap(), a.styles.read(&a.own_styles()[0]).unwrap());

    // Taken in again, it is the one that is there, and nothing is added.
    assert_eq!(b.take(&bytes).unwrap().id, id);
    assert_eq!((b.own_types().len(), b.own_styles().len()), (1, 1));
    assert_eq!(b.library.lock().unwrap().files.files().len(), 2);
}

#[test]
fn a_type_or_style_of_the_same_id_that_is_another_is_kept_and_the_one_taken_in_has_a_new_id() {
    let (a, b) = (Computer::new(), Computer::new());
    let (id, ..) = memoir(&a);
    // The other writer has a memoir of their own, and a style of the same id.
    let mut theirs = b.templates.get("novel").unwrap();
    theirs.name = "My memoir".into();
    assert_eq!(b.templates.save_own(theirs).unwrap().id, id);
    b.styles.save("", "My Journal", &style_of_own("numeric")).unwrap();

    let taken = b.take(&a.give(&id)).unwrap();
    assert_eq!(taken.id, format!("{id}-2"));
    assert_eq!(b.own_types().len(), 2);
    let style = b.templates.get(&taken.id).unwrap().style.unwrap();
    assert_eq!(style, format!("{}-2", a.own_styles()[0]));
    assert_eq!(b.styles.read(&style).unwrap(), a.styles.read(&a.own_styles()[0]).unwrap());
    // The second time the style is the one it was kept as.
    b.take(&a.give(&id)).unwrap();
    assert_eq!(b.own_styles().len(), 2);
}

#[test]
fn a_type_based_on_another_of_ones_own_is_given_with_all_it_has_of_that() {
    let (a, b) = (Computer::new(), Computer::new());
    let (memoir, font, _) = memoir(&a);
    let mut second = a.templates.get(&memoir).unwrap();
    second.id = String::new();
    second.name = "Second memoir".into();
    second.based_on = Some(memoir.clone());
    second.fonts = Vec::new();
    second.design = Some(json!({"styles": {"text": {"size": 11}}}));
    let second = a.templates.save_own(second).unwrap().id;

    let taken = b.take(&a.give(&second)).unwrap();
    assert_eq!(b.own_types().len(), 1, "the type it is based on does not come with it");
    assert_eq!(b.templates.design_of(&taken.id), a.templates.design_of(&second));
    let given = b.templates.get(&taken.id).unwrap();
    assert_eq!((given.based_on.as_deref(), given.fonts.as_slice()), (Some("novel"), &[font][..]));
}

#[test]
fn only_a_type_of_ones_own_is_given_as_a_file() {
    let a = Computer::new();
    assert!(a.templates.file_bytes("novel", &a.styles, &a.library, "test").is_err());
    assert!(a.templates.file_bytes("own-none", &a.styles, &a.library, "test").is_err());
    assert!(a.templates.file_bytes("../types/x", &a.styles, &a.library, "test").is_err());
}

/// A file of a type with a part changed or added, written anew.
fn changed(bytes: &[u8], change: impl Fn(&str, Vec<u8>) -> Option<Vec<u8>>, add: &[(&str, &[u8])]) -> Vec<u8> {
    let mut archive = zip::ZipArchive::new(Cursor::new(bytes)).unwrap();
    let mut zip = zip::ZipWriter::new(Cursor::new(Vec::new()));
    let options = zip::write::SimpleFileOptions::default();
    for n in 0..archive.len() {
        let mut part = archive.by_index(n).unwrap();
        let name = part.name().to_owned();
        let mut read = Vec::new();
        part.read_to_end(&mut read).unwrap();
        if let Some(bytes) = change(&name, read) {
            zip.start_file(name, options).unwrap();
            zip.write_all(&bytes).unwrap();
        }
    }
    for (name, bytes) in add {
        zip.start_file(*name, options).unwrap();
        zip.write_all(bytes).unwrap();
    }
    zip.finish().unwrap().into_inner()
}

#[test]
fn a_file_that_does_not_read_or_reaches_outside_is_refused_and_nothing_of_it_is_kept() {
    let (a, b) = (Computer::new(), Computer::new());
    let (id, font, _) = memoir(&a);
    let bytes = a.give(&id);
    let nothing_kept = |b: &Computer| {
        assert!(b.own_types().is_empty() && b.own_styles().is_empty());
        assert!(b.library.lock().unwrap().files.files().is_empty());
    };

    // A font that is not what its name says.
    let font_part = |name: &str| name.starts_with("fonts/");
    let other = changed(&bytes, |name, read| Some(if font_part(name) { b"not a font".to_vec() } else { read }), &[]);
    assert!(b.take(&other).is_err());
    nothing_kept(&b);
    // A part that names a place outside.
    let outside = changed(&bytes, |_, read| Some(read), &[("../escaped.json", b"{}")]);
    assert!(b.take(&outside).is_err());
    nothing_kept(&b);
    // A type that does not read, a file of a later form, and what is no file of a type.
    let unreadable = changed(&bytes, |name, read| Some(if name == TYPE { b"{".to_vec() } else { read }), &[]);
    assert!(b.take(&unreadable).is_err());
    let later =
        changed(&bytes, |name, read| Some(if name == MANIFEST { br#"{"format": 9}"#.to_vec() } else { read }), &[]);
    assert!(b.take(&later).unwrap_err().to_string().contains('9'));
    let without = changed(&bytes, |name, read| (name != TYPE).then_some(read), &[]);
    assert!(b.take(&without).is_err());
    assert!(b.take(b"not a zip").is_err());
    // A style that is no style.
    let no_style = changed(&bytes, |name, read| Some(if name == STYLE { b"<style/>".to_vec() } else { read }), &[]);
    assert!(b.take(&no_style).is_err());
    nothing_kept(&b);

    // A file that lacks a font it names still gives the type, which says it is not there as any other.
    let without_font = changed(&bytes, |name, read| (!font_part(name)).then_some(read), &[]);
    assert!(b.take(&without_font).is_ok());
    assert!(b.library.lock().unwrap().file_view(&font).is_none());
}

#[test]
fn the_pictures_in_the_elements_of_a_type_are_found_wherever_they_stand() {
    let h = |c: char| c.to_string().repeat(64);
    let image = |file: String| json!({"kind": "figure", "file": file});
    let elements = json!([
        {"id": "mark", "blocks": [image(h('a')), {"kind": "row", "items": [image(h('b')), image(h('a'))]}]},
        {"id": "text", "under": [{"blocks": [image(h('c')), image("../x".into())]}]},
    ]);
    let with = |file: char| {
        let ground = format!("image({}.jpg A%20sea.jpg, 40%)", h(file));
        json!({"pages": {"text": {"ground": ground, "boxes": {"a": {"ground": "#ffffff"}}}}})
    };
    // Behind the page also in an option of a choice, which the design has not now.
    let choices =
        json!([{"id": "ground", "options": [{"id": "sea", "design": with('d')}, {"id": "land", "design": with('e')}]}]);
    let template = Template {
        elements: serde_json::from_value(elements).unwrap(),
        design: Some(with('d')),
        choices: serde_json::from_value(choices).unwrap(),
        ..Default::default()
    };
    assert_eq!(pictures_in(&template).unwrap(), ['a', 'b', 'c', 'd', 'e'].map(h));
}
