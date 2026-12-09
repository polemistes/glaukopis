//! Tests of spelling, with the dictionaries that come with the application
//! and with small ones made for the test.

use std::path::{Path, PathBuf};
use std::sync::OnceLock;

use super::*;

fn resources() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../packaging/languages")
}

fn application(words: &Path) -> Spelling {
    Spelling::new(vec![Place::new(resources().join("dictionaries"), Source::Application)], words)
}

/// The dictionaries of the application, read once for all the tests that
/// only check: the Norwegian ones take a while. Nothing is added to the
/// writer's words through it, so their folder is never made.
fn shared() -> &'static Spelling {
    static SHARED: OnceLock<Spelling> = OnceLock::new();
    SHARED.get_or_init(|| application(&std::env::temp_dir().join(format!("glaukopis-words-{}", std::process::id()))))
}

fn right(spelling: &Spelling, language: Option<&str>, words: &[&str]) -> Vec<bool> {
    let words: Vec<String> = words.iter().map(|w| w.to_string()).collect();
    spelling.check(language, &words, Case::Kept).unwrap()
}

#[test]
fn the_dictionaries_of_the_application_are_found() {
    let found = shared().languages();
    let tags: Vec<&str> = found.iter().map(|f| f.tag.as_str()).collect();
    assert_eq!(tags, ["en-GB", "en-US", "nb-NO", "nn-NO"]);
    assert!(found.iter().all(|f| f.source == Source::Application));
}

#[test]
fn english_without_a_country_takes_the_words_of_both() {
    let spelling = shared();
    assert_eq!(right(spelling, Some("en-US"), &["color", "colour"]), [true, false]);
    assert_eq!(right(spelling, Some("en-GB"), &["color", "colour"]), [false, true]);
    assert_eq!(right(spelling, Some("en"), &["color", "colour", "colr"]), [true, true, false]);
    // A map that says nothing of its language is in English.
    assert_eq!(right(spelling, None, &["organize", "organise"]), [true, true]);
    // The apostrophe of the keyboard and the typographic one.
    assert_eq!(right(spelling, Some("en"), &["don't", "don’t", "manuscript’s"]), [true, true, true]);
}

#[test]
fn norwegian_compounds_and_genitives_are_right() {
    let spelling = shared();
    // Neither list has these as they stand: they are made by putting words
    // together, and by the genitive.
    assert_eq!(
        right(
            spelling,
            Some("nb"),
            &["kaffemaskinreparatør", "sykkelverkstedeier", "språkrådsdirektør", "verdens", "kildekritikkens"]
        ),
        [true, true, true, true, true]
    );
    // Words of the revision of Bokmålsordboka, which only the newer list has.
    assert_eq!(right(spelling, Some("nb"), &["koronapandemi", "klimaflyktning"]), [true, true]);
    assert_eq!(right(spelling, Some("nb"), &["forsjell", "kaffemaskinreperatør"]), [false, false]);
    // Three of a letter where two words meet are written as two
    // (busstopp, of buss and stopp); two are never written as one, which
    // Spellbook 0.4.2 let pass.
    assert_eq!(right(spelling, Some("nb"), &["busstoppskilt", "trafikkorkmelding"]), [true, true]);
    assert_eq!(
        right(spelling, Some("nb"), &["sansynlig", "kildekritikseminar", "sykelverkstedeier", "ustabileitet"]),
        [false, false, false, false]
    );
    // Words that explain themselves, which the dictionaries leave out and
    // Norsk ordbank has.
    assert_eq!(
        right(spelling, Some("nb"), &["ustabilitet", "ensrettethet", "uoversiktlighet", "målrettethet"]),
        [true, true, true, true]
    );
    assert_eq!(right(spelling, Some("nn"), &["armeringsduk", "åtfinningane"]), [true, true]);
    // Nouns in -het that neither list has, taken from a list read by hand,
    // in their forms and as a part of a compound.
    assert_eq!(
        right(spelling, Some("nb"), &["rolighet", "fornærmetheten", "søkbarheter", "ergerlighetsfølelse"]),
        [true, true, true, true]
    );
    // What the norm writes as two words is wrong as one, though Norsk
    // ordbank has it so.
    assert_eq!(
        right(spelling, Some("nb"), &["idag", "istedet", "ihvertfall", "forøvrig", "tilstede", "ombord"]),
        [false, false, false, false, false, false]
    );
    assert_eq!(right(spelling, Some("nn"), &["idag", "ikveld", "ifjor"]), [false, false, false]);
    // Norwegian without more is Bokmål.
    assert_eq!(right(spelling, Some("no"), &["ikke", "ikkje"]), [true, false]);
    assert_eq!(right(spelling, Some("nn"), &["ikke", "ikkje", "kjeldekritikk"]), [false, true, true]);
}

#[test]
fn what_is_not_checked_is_right() {
    let spelling = shared();
    assert_eq!(
        right(spelling, Some("en"), &["1990s", "λόγος", "example.org", "post@example.org", "e.g.", "Xqzv"]),
        [true, true, true, true, true, false]
    );
}

#[test]
fn how_a_language_is_checked() {
    let spelling = shared();
    let english = spelling.prepare(Some("en")).unwrap().unwrap();
    let tags: Vec<&str> = english.dictionaries.iter().map(|d| d.tag.as_str()).collect();
    assert_eq!(tags, ["en-US", "en-GB"]);
    assert_eq!(english.script.as_deref(), Some("Latn"));
    assert_eq!(english.words, "en");

    let british = spelling.prepare(Some("en-GB")).unwrap().unwrap();
    assert_eq!(british.dictionaries.len(), 1);
    assert_eq!(british.words, "en");

    assert!(spelling.prepare(Some("la")).unwrap().is_none());
    let error = spelling.check(Some("la"), &["verbum".to_owned()], Case::Kept).unwrap_err();
    assert_eq!(error.kind(), "not-found");
}

#[test]
fn what_a_misspelt_word_may_be() {
    let spelling = shared();
    assert!(spelling.suggest(Some("en"), "recieve").unwrap().contains(&"receive".to_owned()));
    assert_eq!(spelling.suggest(Some("nb"), "forsjell").unwrap().first().map(String::as_str), Some("forskjell"));
    let many = spelling.suggest(Some("en"), "teh").unwrap();
    assert!(!many.is_empty() && many.len() <= SUGGESTIONS);
}

#[test]
fn the_writers_own_words_are_taken_in() {
    let tmp = tempfile::tempdir().unwrap();
    let words = tmp.path().join("words");
    let spelling = application(&words);
    assert_eq!(right(&spelling, Some("en-GB"), &["Glaukopis"]), [false]);

    // Added in a British text, the word holds in English of every kind: in
    // the dictionary that was read, at once, and in the one that was not,
    // when it is read.
    spelling.add_word(Some("en-GB"), "Glaukopis").unwrap();
    assert_eq!(right(&spelling, Some("en-GB"), &["Glaukopis", "GLAUKOPIS"]), [true, true]);
    assert_eq!(right(&spelling, Some("en-US"), &["Glaukopis"]), [true]);
    assert_eq!(spelling.own_words().get("en").map(Vec::as_slice), Some(["Glaukopis".to_owned()].as_slice()));

    // And after the application has been started again.
    let again = application(&words);
    assert_eq!(right(&again, Some("en"), &["Glaukopis"]), [true]);

    again.remove_word("en", "Glaukopis").unwrap();
    assert_eq!(right(&again, Some("en"), &["Glaukopis"]), [false]);
    assert!(again.own_words().is_empty());

    assert!(again.add_word(Some("en"), "two words").is_err());
}

/// A dictionary made for a test: its affix file and its words, written in
/// the encoding given.
fn small_dictionary(dir: &Path, name: &str, aff: &str, dic: &str, encoding: &'static Encoding) {
    fs::create_dir_all(dir).unwrap();
    fs::write(dir.join(format!("{name}.aff")), encoding.encode(aff).0).unwrap();
    fs::write(dir.join(format!("{name}.dic")), encoding.encode(dic).0).unwrap();
}

#[test]
fn dictionaries_in_other_encodings_are_read() {
    let tmp = tempfile::tempdir().unwrap();
    let dir = tmp.path().join("dictionaries");
    small_dictionary(&dir, "nb_NO", "SET ISO8859-1\nTRY eæøå\n", "2\nblåbær\nsmørbrød\n", encoding_rs::WINDOWS_1252);
    // Hunspell takes a dictionary that names no encoding to be in ISO 8859-1.
    small_dictionary(&dir, "da_DK", "TRY eæøå\n", "1\nrødgrød\n", encoding_rs::WINDOWS_1252);
    small_dictionary(&dir, "sv_SE", "\u{FEFF}SET UTF-8\n", "\u{FEFF}1\nsmörgås\n", encoding_rs::UTF_8);
    let spelling = Spelling::new(vec![Place::new(&dir, Source::Own)], tmp.path().join("words"));
    assert_eq!(right(&spelling, Some("nb"), &["blåbær", "blabær", "smørbrød"]), [true, false, true]);
    assert_eq!(right(&spelling, Some("da"), &["rødgrød"]), [true]);
    assert_eq!(right(&spelling, Some("sv"), &["smörgås"]), [true]);
}

#[test]
fn an_extra_list_is_read_with_its_dictionary() {
    let tmp = tempfile::tempdir().unwrap();
    let dir = tmp.path().join("dictionaries");
    small_dictionary(&dir, "nb_NO", "SET UTF-8\nSFX A Y 1\nSFX A 0 s .\n", "1\nhus\n", encoding_rs::UTF_8);
    small_dictionary(&dir.join("extra"), "nb_NO", "", "1\nbok/A\n", encoding_rs::UTF_8);
    let spelling = Spelling::new(vec![Place::new(&dir, Source::Own)], tmp.path().join("words"));
    assert_eq!(right(&spelling, Some("nb"), &["hus", "bok", "boks", "huss"]), [true, true, true, false]);
}

#[test]
fn a_dictionary_of_another_script_leaves_the_words_of_others_alone() {
    let tmp = tempfile::tempdir().unwrap();
    let dir = tmp.path().join("dictionaries");
    small_dictionary(&dir, "el_GR", "SET UTF-8\nTRY αεινοσ\n", "1\nλόγος\n", encoding_rs::UTF_8);
    let spelling = Spelling::new(vec![Place::new(&dir, Source::Own)], tmp.path().join("words"));
    assert_eq!(spelling.prepare(Some("el")).unwrap().unwrap().script.as_deref(), Some("Grek"));
    assert_eq!(right(&spelling, Some("el"), &["λόγος", "λόγοι", "logos"]), [true, false, true]);
}

#[test]
fn a_word_is_right_in_any_case_where_case_is_not_kept() {
    let tmp = tempfile::tempdir().unwrap();
    let dir = tmp.path().join("dictionaries");
    small_dictionary(&dir, "nb_NO", "SET UTF-8\nTRY eao\n", "4\nOslo\nNATO\ndikt\nhav\n", encoding_rs::UTF_8);
    let spelling = Spelling::new(vec![Place::new(&dir, Source::Own)], tmp.path().join("words"));
    let words: Vec<String> =
        ["oslo", "nato", "Nato", "dIKT", "Hav", "hva", "osl"].iter().map(|w| w.to_string()).collect();
    // As the dictionary has them: a name in small letters is wrong, and so
    // is one written otherwise than in capitals; a word with a first
    // capital is right, as Hunspell has it.
    assert_eq!(
        spelling.check(Some("nb"), &words, Case::Kept).unwrap(),
        [false, false, false, false, true, false, false]
    );
    // In any case: in small letters where the dictionary has a first
    // capital or capitals, and a word written in a case of its own where it
    // has small letters. A word it does not have is wrong still.
    assert_eq!(spelling.check(Some("nb"), &words, Case::Any).unwrap(), [true, true, true, true, true, false, false]);
}

#[test]
fn what_is_suggested_is_words_the_dictionary_holds() {
    let spelling = shared();
    // Near a word the list does not have there are many that the rules put
    // together of two words: none of them is given where words the list
    // holds are near.
    assert_eq!(spelling.suggest(Some("nb"), "kulerundhet").unwrap(), ["kule rundhet", "kulerund het"]);
    assert_eq!(spelling.suggest(Some("nb"), "hvitgulhet").unwrap(), ["hvit gulhet", "hvitgul het"]);
    assert_eq!(spelling.suggest(Some("nb"), "arbeidsplasen").unwrap(), ["arbeidsplassen", "arbeidsplanen"]);
    // Where the quick ways find only words put together, the slow way looks
    // among the words the list holds, and those come first.
    let near = spelling.suggest(Some("nb"), "intresant").unwrap();
    assert_eq!(near.first().map(String::as_str), Some("interessant"));
    assert!(near.len() <= SUGGESTIONS);
    // A word put together, with a letter wrong: it is given, with at most
    // two more of its kind.
    let near = spelling.suggest(Some("nb"), "språkrådsdirektr").unwrap();
    assert!(near.contains(&"språkrådsdirektør".to_owned()), "{near:?}");
    assert!(near.iter().filter(|s| s.starts_with("språkråds")).count() <= PUT_TOGETHER);
}

#[test]
fn words_put_together_are_suggested_last_and_few() {
    let tmp = tempfile::tempdir().unwrap();
    let dir = tmp.path().join("dictionaries");
    let aff = "SET UTF-8\nTRY aeikrstbdlmnoøu\nCOMPOUNDFLAG z\nCOMPOUNDMIN 3\n";
    let dic = "9\nbrev/z\nbord/z\nbark/z\nbork/z\nborg/z\nbort/z\nborr/z\nskrive/z\nskrivebok\n";
    small_dictionary(&dir, "nb_NO", aff, dic, encoding_rs::UTF_8);
    let spelling = Spelling::new(vec![Place::new(&dir, Source::Own)], tmp.path().join("words"));
    assert_eq!(right(&spelling, Some("nb"), &["skrivebord", "brevbok", "skrivebok"]), [true, false, true]);
    // A word the list holds is near: nothing that is only put together.
    assert_eq!(spelling.suggest(Some("nb"), "skrivebook").unwrap(), ["skrivebok"]);
    // None is: what the slow way finds among the words the list holds, and
    // after it three of the words put together, of the five there are.
    assert_eq!(spelling.suggest(Some("nb"), "brevborx").unwrap(), ["brev", "brevbork", "brevborr", "brevbort"]);
    // One of the writer's own words is a word that is held.
    spelling.add_word(Some("nb"), "brevbors").unwrap();
    assert_eq!(spelling.suggest(Some("nb"), "brevborx").unwrap(), ["brevbors"]);
}

#[test]
fn a_dictionary_that_puts_no_words_together_suggests_as_it_did() {
    assert!(without_putting_together("SET UTF-8\nCOMPOUNDRULE 1\nCOMPOUNDRULE n*1t\nCOMPOUNDMIN 1\n").is_none());
    assert_eq!(
        without_putting_together("SET UTF-8\nCOMPOUNDFLAG z\n\nCOMPOUNDMIN 4\nCOMPOUNDBEGIN x\nTRY e").as_deref(),
        Some("SET UTF-8\n\nCOMPOUNDMIN 4\nTRY e\n")
    );
}

#[test]
fn splits_that_mend_nothing_are_left_out_in_norwegian() {
    let spelling = shared();
    // The space that was not typed, also after a word of one letter.
    assert!(spelling.suggest(Some("nb"), "ihuset").unwrap().contains(&"i huset".to_owned()));
    assert!(spelling.suggest(Some("nn"), "ågjera").unwrap().contains(&"å gjera".to_owned()));
    // No letter set apart, and no hyphen where there is a space.
    assert_eq!(
        spelling.suggest(Some("nb"), "mulighetr").unwrap(),
        ["mulighet", "muligheter", "mulighets", "muligheta"]
    );
    assert_eq!(spelling.suggest(Some("nb"), "sansynlig").unwrap(), ["sannsynlig", "san synlig"]);

    let given = || vec!["e-post".to_owned(), "kommer ikke".to_owned(), "kommer-ikke".to_owned(), "post e".to_owned()];
    let mut norwegian = given();
    without_idle_splits("nb", &mut norwegian);
    assert_eq!(norwegian, ["e-post", "kommer ikke"]);
    let mut capital = vec!["I dag".to_owned(), "Å se".to_owned(), "U stabilitet".to_owned()];
    without_idle_splits("nn", &mut capital);
    assert_eq!(capital, ["I dag", "Å se"]);
    // A language whose words of one letter are not known is left as it is.
    let mut english = given();
    without_idle_splits("en", &mut english);
    assert_eq!(english, given());
}
