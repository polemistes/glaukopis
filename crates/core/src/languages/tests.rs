use std::io::Write;

use super::*;
use crate::spelling::{Place, Source, found};

const AFF: &[u8] = b"SET UTF-8\n";
const DIC: &[u8] = b"2\nord\nbok\n";

/// A zip of files, by name.
fn zip(files: &[(&str, &[u8])]) -> Vec<u8> {
    let mut out = Cursor::new(Vec::new());
    {
        let mut writer = zip::ZipWriter::new(&mut out);
        for (name, bytes) in files {
            writer.start_file(*name, zip::write::SimpleFileOptions::default()).unwrap();
            writer.write_all(bytes).unwrap();
        }
        writer.finish().unwrap();
    }
    out.into_inner()
}

fn manifest(json: &str) -> Vec<u8> {
    json.as_bytes().to_vec()
}

/// A package as a server offers it, with what must be said of one.
fn offered(kind: Kind, name: &str, language: &str) -> Offered {
    Offered {
        kind,
        name: name.into(),
        language: language.into(),
        title: String::new(),
        version: String::new(),
        file: format!("{name}.zip"),
        size: 0,
        sha256: String::new(),
        licence: String::new(),
        source: String::new(),
    }
}

#[test]
fn names_give_languages() {
    assert_eq!(tag_of_name("en_US").as_deref(), Some("en-US"));
    assert_eq!(tag_of_name("nb_NO").as_deref(), Some("nb-NO"));
    assert_eq!(tag_of_name("en_GB-ise").as_deref(), Some("en-GB"));
    assert_eq!(tag_of_name("de_DE_frami").as_deref(), Some("de-DE"));
    assert_eq!(tag_of_name("sr-Latn").as_deref(), Some("sr-Latn"));
    assert_eq!(tag_of_name("es_419").as_deref(), Some("es-419"));
    assert_eq!(tag_of_name("la").as_deref(), Some("la"));
    assert_eq!(tag_of_name("hyph_en_US"), None);
    assert_eq!(tag_of_name("médical"), None);
    // What follows the country is the dictionary's own, never a script.
    assert_eq!(tag_of_name("en_US_wiki").as_deref(), Some("en-US"));
    // Norwegian without more is Bokmål, in a dictionary's name as anywhere.
    assert_eq!(tag_of_name("no_NO").as_deref(), Some("nb-NO"));
}

#[test]
fn a_package_of_spelling_is_imported_under_the_name_of_its_language() {
    let tmp = tempfile::tempdir().unwrap();
    let languages = Languages::new(tmp.path().join("languages"));
    let package = zip(&[
        (
            MANIFEST,
            &manifest(
                r#"{"format":1,"kind":"spelling","language":"nb-NO","title":"Norsk bokmål","version":"2026.10.06","licence":"CC-BY-4.0"}"#,
            ),
        ),
        ("dictionaries/whatever.aff", AFF),
        ("dictionaries/whatever.dic", DIC),
        // Words for hyphenation, which are no dictionary of spelling.
        ("hyph_whatever.dic", b"UTF-8\n"),
        ("LICENSE.txt", b"CC BY 4.0"),
        ("description.xml", b"<x/>"),
    ]);
    let installed = languages.install(&offered(Kind::Spelling, "nb_NO", "nb-NO"), &package).unwrap();
    assert_eq!((installed.name.as_str(), installed.language.as_str()), ("nb_NO", "nb-NO"));
    assert_eq!(installed.title, "Norsk bokmål", "what the server does not say, the package does");
    let dir = languages.dir(Kind::Spelling);
    assert_eq!(fs::read(dir.join("nb_NO.dic")).unwrap(), DIC);
    assert!(tmp.path().join("languages/licences/spelling-nb_NO/LICENSE.txt").is_file());
    assert!(!tmp.path().join("languages/licences/spelling-nb_NO/description.xml").exists());
    assert_eq!(languages.installed(), [installed]);

    // Spelling finds it where it looks for what is imported.
    let found = found::find(&[Place::new(&dir, Source::Imported)]);
    assert_eq!(found.len(), 1);
    assert_eq!((found[0].tag.as_str(), found[0].source), ("nb-NO", Source::Imported));
}

#[test]
fn what_is_not_a_language_is_refused() {
    let tmp = tempfile::tempdir().unwrap();
    let languages = Languages::new(tmp.path().join("languages"));
    let dictionary = zip(&[("a.aff", AFF), ("a.dic", DIC)]);
    let spelling = |name: &str| offered(Kind::Spelling, name, "nb");
    assert!(languages.install(&spelling("nb"), &zip(&[("README.txt", b"hello")])).is_err());
    assert!(languages.install(&spelling("../x"), &dictionary).is_err(), "a name that would reach outside the folder");
    assert!(languages.install(&spelling("médical"), &dictionary).is_err(), "a name that begins with no language");
    // A package that says it is of spelling and holds no dictionary.
    assert!(languages.install(&spelling("nb"), &zip(&[("nor.traineddata", b"data")])).is_err());
    assert!(languages.installed().is_empty());
}

#[cfg(unix)]
#[test]
fn tesseract_is_given_its_own_data_and_the_languages_imported_before_it() {
    let tmp = tempfile::tempdir().unwrap();
    let base = tmp.path().join("system-tessdata");
    fs::create_dir_all(base.join("configs")).unwrap();
    fs::write(base.join("configs/pdf"), "tessedit_create_pdf 1").unwrap();
    fs::write(base.join("eng.traineddata"), "eng").unwrap();
    fs::write(base.join("nor.traineddata"), "old nor").unwrap();
    fs::write(base.join("pdf.ttf"), "font").unwrap();

    let languages = Languages::new(tmp.path().join("languages"));
    languages.install(&offered(Kind::Ocr, "nor", "nb"), &zip(&[("nor.traineddata", b"new nor")])).unwrap();
    assert!(languages.has_ocr());

    let merged = languages.tessdata();
    let imported = languages.dir(Kind::Ocr);
    merge_tessdata(Some(&base), &imported, &merged).unwrap();
    assert_eq!(fs::read_to_string(merged.join("nor.traineddata")).unwrap(), "new nor");
    assert_eq!(fs::read_to_string(merged.join("eng.traineddata")).unwrap(), "eng");
    assert_eq!(fs::read_to_string(merged.join("configs/pdf")).unwrap(), "tessedit_create_pdf 1");
    assert!(merged.join("pdf.ttf").exists());
    // The manifests of what is imported are not Tesseract's.
    assert!(!merged.join("nor.json").exists());
    // Made again, it stays as it is.
    merge_tessdata(Some(&base), &imported, &merged).unwrap();
    assert_eq!(fs::read_to_string(merged.join("nor.traineddata")).unwrap(), "new nor");

    // Taken away, Tesseract has its own again.
    languages.remove(Kind::Ocr, "nor").unwrap();
    assert!(!languages.has_ocr());
    merge_tessdata(Some(&base), &imported, &merged).unwrap();
    assert_eq!(fs::read_to_string(merged.join("nor.traineddata")).unwrap(), "old nor");
    // The files themselves are untouched.
    assert_eq!(fs::read_to_string(base.join("nor.traineddata")).unwrap(), "old nor");
    assert!(languages.remove(Kind::Ocr, "nor").is_err());
}

#[test]
fn a_server_may_be_a_folder_and_what_is_fetched_must_be_what_it_says() {
    let tmp = tempfile::tempdir().unwrap();
    let server = tmp.path().join("server");
    fs::create_dir_all(&server).unwrap();
    let package = zip(&[
        (MANIFEST, &manifest(r#"{"kind":"ocr","language":"nb","name":"nor"}"#)),
        ("nor.traineddata", b"data"),
        ("LICENSE", b"Apache-2.0"),
    ]);
    fs::write(server.join("nor.zip"), &package).unwrap();
    let offered = Offered {
        title: "Norsk".into(),
        version: "4.1.0".into(),
        size: package.len() as u64,
        sha256: hex(&Sha256::digest(&package)),
        ..offered(Kind::Ocr, "nor", "nb")
    };
    let index = Index { format: 1, packages: vec![offered.clone()] };
    fs::write(server.join(INDEX), serde_json::to_vec(&index).unwrap()).unwrap();

    let named = server.to_string_lossy().into_owned();
    assert_eq!(super::index(&named).unwrap(), index);
    assert_eq!(super::index(&format!("file://{named}")).unwrap(), index);
    let bytes = fetch(&named, &offered).unwrap();
    let languages = Languages::new(tmp.path().join("languages"));
    let installed = languages.install(&offered, &bytes).unwrap();
    assert_eq!((installed.version.as_str(), installed.language.as_str()), ("4.1.0", "nb"));

    let wrong = Offered { sha256: "0".repeat(64), ..offered.clone() };
    assert!(fetch(&named, &wrong).is_err());
    let outside = Offered { file: "../secret".into(), ..offered };
    assert!(fetch(&named, &outside).is_err());
}

#[test]
fn the_server_is_the_projects_unless_another_is_said() {
    assert_eq!(server(None), DEFAULT_SERVER);
    assert_eq!(server(Some("  ")), DEFAULT_SERVER);
    assert_eq!(server(Some("https://example.org/languages")), "https://example.org/languages");
    assert_eq!(address("https://example.org/l/", "languages.txt"), "https://example.org/l/languages.txt");
    assert_eq!(address("https://example.org/l", "languages.txt"), "https://example.org/l/languages.txt");
}

#[test]
fn what_a_language_says_of_itself_is_set_aside_when_it_cannot_be_read() {
    let tmp = tempfile::tempdir().unwrap();
    let languages = Languages::new(tmp.path().join("languages"));
    let package = zip(&[
        (MANIFEST, &manifest(r#"{"format":1,"kind":"spelling","language":"nb-NO","title":"Norsk bokmål"}"#)),
        ("dictionaries/nb.aff", AFF),
        ("dictionaries/nb.dic", DIC),
    ]);
    languages.install(&offered(Kind::Spelling, "nb_NO", "nb-NO"), &package).unwrap();
    let dir = languages.dir(Kind::Spelling);
    fs::write(dir.join("nb_NO.json"), "{ \"title\": ").unwrap();

    // Still there, by its name, with what it said kept aside as it was.
    let installed = languages.installed();
    assert_eq!(installed[0].name, "nb_NO");
    assert_eq!(installed[0].title, "");
    let aside: Vec<String> = fs::read_dir(&dir)
        .unwrap()
        .flatten()
        .map(|e| e.file_name().to_string_lossy().into_owned())
        .filter(|n| n.starts_with("nb_NO.json.broken-"))
        .collect();
    assert_eq!(aside.len(), 1);
    assert_eq!(languages.installed().len(), 1);
}

/// A zip whose entries say they hold less than they do: what they hold is
/// what counts against the limit.
#[test]
fn a_zip_that_says_it_holds_less_than_it_does() {
    let big = vec![b'a'; 600 * 1024];
    let mut bytes = zip(&[("one.dic", &big), ("two.dic", &big)]);
    // Each entry says it holds ten bytes, in its own header and in the
    // directory at the end.
    for (signature, offset) in [(&b"PK\x03\x04"[..], 22), (&b"PK\x01\x02"[..], 24)] {
        let starts: Vec<usize> =
            bytes.windows(4).enumerate().filter(|(_, w)| *w == signature).map(|(i, _)| i).collect();
        assert_eq!(starts.len(), 2);
        for start in starts {
            bytes[start + offset..start + offset + 4].copy_from_slice(&10u32.to_le_bytes());
        }
    }
    let read = Bundle::from_zip_within(&bytes, "lying.zip", 1024 * 1024);
    let error = read.err().map(|e| e.to_string()).unwrap_or_default();
    assert_eq!(error, tr!("core-packages-too-large", file = "lying.zip"));
    // What it holds, within the limit, is read.
    let honest = zip(&[("one.dic", &big)]);
    assert_eq!(Bundle::from_zip_within(&honest, "honest.zip", 1024 * 1024).unwrap().files[0].1.len(), big.len());
}
