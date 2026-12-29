//! The fonts that pages are set with: those that come with Glaukopis, which
//! are the same on every computer, those that a document carries, and those of
//! the computer; what is set in which where a font is not there, or has not
//! the letters; and what a family of them has that can be chosen, so that the window offers what there is and nothing else: its
//! weights and its widths, whether it has an italic, and the features of its
//! letters, with what the font itself calls those that mean another thing in
//! every font.

use std::collections::{BTreeMap, HashMap};
use std::ops::Range;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, OnceLock, PoisonError};

use serde::{Deserialize, Serialize};
use ttf_parser::Permissions;
use typst::foundations::Bytes;
use typst::layout::Abs;
use typst::text::{
    AxisValue, Coverage, Font, FontBook, FontFamily, FontFlags, FontInfo, FontList, FontStretch, FontStyle,
    FontVariant, FontWeight, StandardAxes, Tag, is_default_ignorable,
};
use typst::utils::LazyHash;
use typst_kit::fonts::{FontPath, FontSource, FontStore};
use unicode_normalization::UnicodeNormalization;
use unicode_normalization::char::{canonical_combining_class, compose, decompose_canonical, is_combining_mark};
use unicode_segmentation::UnicodeSegmentation;

use super::serifs::has_serifs;
use super::settings::Look;

/// The folder of the fonts that come with Glaukopis, in its resources.
const FOLDER: &str = "fonts";

/// What formulas are set in where nothing is said of them, and in the place of a font that is not there or is not made
/// for them.
pub const FOR_FORMULAS: &str = "New Computer Modern Math";
/// The weight that font has for formulas, as Typst sets them: a little more than its regular one.
const BOOK: u16 = 450;
/// Letters so heavy or heavier are bold.
pub const BOLD: u16 = 600;

/// Whose a font is.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Whose {
    /// It comes with Glaukopis, on every computer.
    Glaukopis,
    /// The document carries its files.
    Document,
    /// It is installed on this computer.
    Computer,
}

/// The fonts that a process sets with. They are the same for as long as it
/// runs, since everything that is measured is remembered with them: so the
/// process that makes the pages of a document is begun anew where the
/// document comes to carry others (`served.rs`).
pub struct Fonts {
    store: FontStore,
    /// Of each face in the store, whose it is and the file it is in.
    faces: Vec<(Whose, PathBuf)>,
    /// What a family is set in, by its name in small letters.
    set_in: Mutex<HashMap<String, Arc<SetIn>>>,
    /// What letters of a script are set in that has a font of its own, by the names of that and of the font of their look.
    of_scripts: Mutex<HashMap<(String, String), Arc<SetIn>>>,
    /// What words are set in, by what is said of them.
    like: Mutex<HashMap<Named, Arc<Faces>>>,
    /// Of a letter that was looked for among all fonts, the faces that have it.
    having: Mutex<HashMap<char, Arc<Vec<usize>>>>,
    /// Of words that none of the families they are set in has whole, the one that was found among all.
    beyond: Mutex<HashMap<Beyond, Option<FontFamily>>>,
}

/// The font of the script of some words, where that has one of its own, that of their look, and what they are to be like.
type Named = (Option<String>, String, FontVariant);

/// The face that some words were to be of first, and the words, each with what it is to be like.
type Beyond = (Option<usize>, Vec<(FontVariant, String)>);

/// What words are set in that name a family.
#[derive(Debug)]
pub struct SetIn {
    /// The family itself, or what stands in for one that is not there; and
    /// after it those that have letters which that lacks.
    pub families: FontList,
    /// The first of them, as it is called.
    pub first: String,
    kind: Kind,
}

/// What words are set in that name a family and are to be so bold, so wide, and upright or italic.
#[derive(Debug)]
pub struct Faces {
    pub set_in: Arc<SetIn>,
    variant: FontVariant,
    /// Of each of the families the face that is the nearest to that, by its number among the fonts.
    nearest: Vec<Option<usize>>,
    signs: Signs,
}

/// The letters that the first face has, a bit for each as far as they reach that are written now, with what needs no
/// sign: every letter that is set is asked of it, and nearly every one is there.
#[derive(Debug, Clone)]
struct Signs(Box<[u64; 1 << 10]>);

impl Signs {
    fn of(face: Option<&FontInfo>) -> Signs {
        static WITHOUT: OnceLock<Signs> = OnceLock::new();
        let without = WITHOUT.get_or_init(|| {
            let mut signs = Signs(Box::new([0; 1 << 10]));
            ('\0'..='\u{ffff}').filter(|letter| needs_no_sign(*letter)).for_each(|letter| signs.put(letter.into()));
            signs
        });
        let mut signs = without.clone();
        let letters = face.into_iter().flat_map(|of| of.coverage.iter());
        letters.take_while(|letter| *letter <= 0xffff).for_each(|letter| signs.put(letter));
        signs
    }

    fn put(&mut self, letter: u32) {
        self.0[letter as usize >> 6] |= 1 << (letter & 63);
    }

    /// Whether a letter is there; nothing of one that is not told of here.
    fn has(&self, letter: char) -> Option<bool> {
        let letter = letter as usize;
        Some(self.0.get(letter >> 6)? >> (letter & 63) & 1 == 1)
    }
}

/// What formulas are set in that name a family.
#[derive(Debug, Clone, PartialEq)]
pub struct ForFormulas {
    pub family: String,
    pub weight: FontWeight,
}

/// Where the fonts are that come with Glaukopis, and the files that the
/// document carries whose pages this process makes.
static SETTLED: OnceLock<(PathBuf, Vec<PathBuf>)> = OnceLock::new();

/// Says where the resources of Glaukopis are, and which files of fonts the
/// document carries whose pages this process makes: before any font is asked
/// for. What is said first holds.
pub fn settle(resources: &Path, carried: Vec<PathBuf>) {
    let _ = SETTLED.set((resources.to_owned(), carried));
}

/// Where the resources are that were settled on; in what is being developed, those of the repository.
pub fn resources() -> PathBuf {
    match SETTLED.get() {
        Some((resources, _)) => resources.clone(),
        // Left out of what is released, which should not know where it was built.
        #[cfg(any(test, feature = "testing", debug_assertions))]
        None => Path::new(env!("CARGO_MANIFEST_DIR")).join("../../resources"),
        #[cfg(not(any(test, feature = "testing", debug_assertions)))]
        None => PathBuf::new(),
    }
}

/// The fonts there are, found once: those that come with Glaukopis, those
/// that the document carries, and those of the computer.
pub fn fonts() -> &'static Fonts {
    static FONTS: OnceLock<Fonts> = OnceLock::new();
    FONTS.get_or_init(|| {
        let began = std::time::Instant::now();
        let carried = SETTLED.get().map(|(_, carried)| carried.as_slice()).unwrap_or_default();
        #[cfg(test)]
        if crate::as_before_tests::keeps().is_some() {
            // What is compared with how it was is made alike on every computer.
            return Fonts::gathered(&resources().join(FOLDER), carried, std::iter::empty());
        }
        let found = Fonts::gathered(&resources().join(FOLDER), carried, typst_kit::fonts::system());
        tracing::info!(took = ?began.elapsed(), faces = found.faces.len(), "the fonts that pages are set with are found");
        found
    })
}

impl Fonts {
    /// The fonts of a folder, of some files and of the computer, found in
    /// that order.
    ///
    /// A family that comes with Glaukopis is set in that alone, so that its
    /// lines are the same on every computer, whatever version of it is
    /// installed. Of one that the document carries, the computer's are there
    /// beside it, for the weights that are not carried yet, and come after it.
    fn gathered(own: &Path, carried: &[PathBuf], computer: impl Iterator<Item = (FontPath, FontInfo)>) -> Fonts {
        let mut out = Fonts {
            store: FontStore::new(),
            faces: Vec::new(),
            set_in: Mutex::default(),
            of_scripts: Mutex::default(),
            like: Mutex::default(),
            having: Mutex::default(),
            beyond: Mutex::default(),
        };
        for (at, info) in in_order(typst_kit::fonts::scan(own)) {
            out.put(Whose::Glaukopis, at.path.clone(), at, info);
        }
        let of_its_own = |info: &FontInfo, fonts: &Fonts| fonts.is_whose(&info.family, Whose::Glaukopis);
        for path in carried {
            let Ok(bytes) = std::fs::read(path) else { continue };
            for font in Font::iter(Bytes::new(bytes)) {
                let info = font.info().clone();
                if !of_its_own(&info, &out) {
                    out.put(Whose::Document, path.clone(), font, info);
                }
            }
        }
        for (at, mut info) in in_order(computer) {
            if of_its_own(&info, &out) {
                continue;
            }
            if out.is_whose(&info.family, Whose::Document) {
                // Of two that are as near, Typst takes one that can be as heavy as one likes before the first.
                info.flags.remove(FontFlags::VARIABLE);
            }
            out.put(Whose::Computer, at.path.clone(), at, info);
        }
        out
    }

    /// Asks something of those that have a family, as they are in the
    /// process that makes the pages of a document which carries these files.
    fn nearest<T>(family: &str, carried: &[PathBuf], ask: impl FnOnce(&Fonts) -> T) -> T {
        if !carried.is_empty() && fonts().whose(family) != Some(Whose::Glaukopis) {
            let own = Fonts::gathered(Path::new(""), carried, std::iter::empty());
            if own.whose(family).is_some() {
                return ask(&own);
            }
        }
        ask(fonts())
    }

    fn put(&mut self, whose: Whose, path: PathBuf, source: impl FontSource, info: FontInfo) {
        self.store.push((source, info));
        self.faces.push((whose, path));
    }

    pub fn book(&self) -> &LazyHash<FontBook> {
        self.store.book()
    }

    pub fn font(&self, index: usize) -> Option<Font> {
        self.store.font(index)
    }

    fn of_family(&self, family: &str) -> std::vec::IntoIter<usize> {
        self.book().select_family(&family.trim().to_lowercase()).collect::<Vec<_>>().into_iter()
    }

    fn is_whose(&self, family: &str, whose: Whose) -> bool {
        self.of_family(family).any(|index| self.faces[index].0 == whose)
    }

    /// Whose a family is, the nearest where it is of several; nothing of one that is not there.
    pub fn whose(&self, family: &str) -> Option<Whose> {
        self.of_family(family).map(|index| self.faces[index].0).min()
    }

    /// What words are set in that name a family.
    pub fn set_in(&self, family: &str) -> Arc<SetIn> {
        let name = family.trim().to_lowercase();
        let mut known = self.set_in.lock().unwrap_or_else(PoisonError::into_inner);
        if let Some(of) = known.get(&name) {
            return of.clone();
        }
        let there = self.book().select(&name, FontVariant::default());
        let (first, kind) = match there.and_then(|index| Some((index, self.book().info(index)?))) {
            Some((index, info)) => (info.family.as_str(), Kind::of(info, self.font(index).as_ref())),
            None => stands_in(&name),
        };
        let rest = kind.then().iter().filter(|other| !other.eq_ignore_ascii_case(first));
        let families = std::iter::once(&first).chain(rest).map(|family| FontFamily::new(family)).collect();
        let made = Arc::new(SetIn { families: FontList(families), first: first.to_owned(), kind });
        known.insert(name, made.clone());
        made
    }

    /// What letters of a script are set in that has a font of its own: that first, and then what they are set in without it.
    fn set_in_for(&self, script: &str, family: &str) -> Arc<SetIn> {
        let (of_script, own) = (self.set_in(script), self.set_in(family));
        let mut known = self.of_scripts.lock().unwrap_or_else(PoisonError::into_inner);
        let made = || {
            let first = of_script.families.0.first();
            let rest = own.families.0.iter().filter(|family| Some(*family) != first);
            let families = FontList(first.into_iter().chain(rest).cloned().collect());
            Arc::new(SetIn { families, first: of_script.first.clone(), kind: of_script.kind })
        };
        known.entry((script.to_owned(), family.to_owned())).or_insert_with(made).clone()
    }

    /// What the words of a look are set in, those of a script that has a font of its own in that first.
    pub fn faces(&self, look: &Look, script: Option<&str>) -> Arc<Faces> {
        let named = |family: &str| family.trim().to_lowercase();
        let name = (script.map(named), named(&look.font.family), look.variant());
        let mut known = self.like.lock().unwrap_or_else(PoisonError::into_inner);
        if let Some(of) = known.get(&name) {
            return of.clone();
        }
        let set_in = match &name.0 {
            Some(script) => self.set_in_for(script, &name.1),
            None => self.set_in(&name.1),
        };
        let variant = name.2;
        let nearest: Vec<_> =
            (&set_in.families).into_iter().map(|family| self.book().select(family.as_str(), variant)).collect();
        let first = nearest.first().copied().flatten();
        let signs = Signs::of(first.and_then(|index| self.book().info(index)));
        let made = Arc::new(Faces { set_in, variant, nearest, signs });
        known.insert(name, made.clone());
        made
    }

    /// Whether the first face of a text has every letter of it.
    pub fn has_all(&self, faces: &Faces, text: &str) -> bool {
        text.chars().all(|letter| faces.signs.has(letter).unwrap_or_else(|| self.face_has(faces.nearest[0], letter)))
    }

    fn face_has(&self, face: Option<usize>, letter: char) -> bool {
        needs_no_sign(letter) || has_sign(face.and_then(|index| self.book().info(index)), letter)
    }

    /// Which of the families of some words is the first that has all of all of them, the words each like its faces say and
    /// of the same families; nothing where none has.
    pub fn first_with(&self, words: &[(&Faces, &str)]) -> Option<usize> {
        let info = |face: Option<usize>| self.book().info(face?);
        let has = |n: &usize| words.iter().all(|(faces, word)| has_word(info(faces.nearest[*n]), word));
        (0..words.first()?.0.nearest.len()).find(has)
    }

    /// The same among all fonts there are: of those that have it, the one that Typst would take first for a font like the
    /// first of these.
    pub fn beyond(&self, words: &[(&Faces, &str)]) -> Option<FontFamily> {
        let (faces, _) = words.first()?;
        let first = faces.nearest.first().copied().flatten();
        let key = (first, words.iter().map(|(faces, word)| (faces.variant, (*word).to_owned())).collect());
        let mut known = self.beyond.lock().unwrap_or_else(PoisonError::into_inner);
        if let Some(of) = known.get(&key) {
            return of.clone();
        }
        let of = self.look_beyond(words, first.and_then(|index| self.book().info(index)));
        known.insert(key, of.clone());
        of
    }

    fn look_beyond(&self, words: &[(&Faces, &str)], first: Option<&FontInfo>) -> Option<FontFamily> {
        let (book, faces) = (self.book(), words.first()?.0);
        // One of those that the font lacks, which few others have.
        let letters = || words.iter().flat_map(|(_, word)| word.chars()).filter(|letter| !needs_no_sign(*letter));
        let letter = letters().find(|letter| !has_whole(first, *letter)).or_else(|| letters().next())?;
        let having = self.having(letter);
        let mut found: Vec<usize> = having
            .iter()
            .filter_map(|index| Some(book.info(*index)?.family.to_lowercase()))
            .filter(|family| {
                let face = |faces: &Faces| book.info(book.select(family, faces.variant)?);
                words.iter().all(|(faces, word)| has_word(face(faces), word))
            })
            .filter_map(|family| book.select(&family, faces.variant))
            .collect();
        found.sort_unstable();
        found.dedup();
        let like = first.map(|of| {
            let mut like = without_letters(of, letter);
            // Typst sees serifs only where the file has them in one place.
            like.flags.set(FontFlags::SERIF, faces.set_in.kind == Kind::Serif);
            like
        });
        let these =
            FontBook::from_infos(found.iter().filter_map(|index| Some(without_letters(book.info(*index)?, letter))));
        let nearest = these.select_fallback(like.as_ref(), faces.variant, letter.encode_utf8(&mut [0; 4]))?;
        Some(FontFamily::new(&these.info(nearest)?.family))
    }

    /// The families that have all of some letters.
    fn with_letters(&self, letters: &[String]) -> Vec<String> {
        let book = self.book();
        let usual = |family: &str| book.info(book.select(&family.to_lowercase(), FontVariant::default())?);
        let has = |face: &FontInfo| !face.is_last_resort() && letters.iter().all(|of| has_letter(Some(face), of));
        let with = book.families().filter(|(family, _)| usual(family).is_some_and(has));
        with.map(|(family, _)| family.to_owned()).collect()
    }

    /// The faces that have a letter.
    fn having(&self, letter: char) -> Arc<Vec<usize>> {
        let mut known = self.having.lock().unwrap_or_else(PoisonError::into_inner);
        let has = |index: &usize| {
            self.book().info(*index).is_some_and(|of| !of.is_last_resort() && has_whole(Some(of), letter))
        };
        known.entry(letter).or_insert_with(|| Arc::new((0..self.faces.len()).filter(has).collect())).clone()
    }

    /// Parts a text that no font has all of by how many of the families that it is set in are not to be asked for its
    /// letters: of nearly every text it is one part, for which all are asked.
    ///
    /// Typst asks one family after the other, and a letter is set in the first that has it. But a letter that a font has
    /// not is put together where the font has what it is made of: ἄ of α and two loose signs, which then stand where the
    /// font was never drawn to have them, the accent on top of the breathing. And where a letter was typed with an accent
    /// after it, and a font has the accent and not the letter, only the accent is printed. A letter is to be of one font
    /// with all that is over and under it, so those that come before the first that has it so are not asked for it, nor
    /// for the letters beside it that are of the same font, so that these are set together. A letter that none has whole
    /// is put together, as Typst does.
    pub fn whole(&self, faces: &Faces, text: &str) -> Vec<(Range<usize>, usize)> {
        let faces: Vec<_> = faces.nearest.iter().map(|index| self.book().info((*index)?)).collect();
        let first = faces.first().copied().flatten();
        let is_apart = |letter: char| {
            letter >= '\u{c0}' && (is_combining_mark(letter) || is_made_of_more(letter) && !has_whole(first, letter))
        };
        if !text.chars().any(is_apart) {
            return vec![(0..text.len(), 0)];
        }
        // How many are not asked, whether that is for a letter that would come apart, and what stands together so.
        let mut parts: Vec<(Range<usize>, usize, bool)> = Vec::new();
        for (at, letter) in text.grapheme_indices(true) {
            let base = letter.chars().next();
            let has_all = |face: &Option<&FontInfo>| has_letter(*face, letter);
            let has_base = |face: &Option<&FontInfo>| base.is_some_and(|base| has_whole(*face, base));
            let passed = faces.iter().position(has_all).or_else(|| faces.iter().position(has_base)).unwrap_or(0);
            let is_apart = letter.chars().any(is_apart);
            match parts.last_mut() {
                Some((range, before, any)) if *before == passed => {
                    range.end = at + letter.len();
                    *any |= is_apart;
                }
                _ => parts.push((at..at + letter.len(), passed, is_apart)),
            }
        }
        let mut out: Vec<(Range<usize>, usize)> = Vec::new();
        for (range, passed, any) in parts {
            // What Typst finds the font of by itself is left to it.
            let passed = if any { passed } else { 0 };
            match out.last_mut() {
                Some((before, same)) if *same == passed => before.end = range.end,
                _ => out.push((range, passed)),
            }
        }
        out
    }

    /// Whether the letters of a family that are like this have no sign for a letter; nor has a family that is not there.
    pub fn lacks(&self, family: &str, variant: FontVariant, letter: char) -> bool {
        let face = self.book().select(&family.trim().to_lowercase(), variant);
        !has_whole(face.and_then(|index| self.book().info(index)), letter)
    }

    /// Those of a family that are made for formulas, which have what these are laid out by in the table `MATH`.
    fn made_for_formulas(&self, family: &str) -> Vec<&FontInfo> {
        let all = self.of_family(family).filter_map(|index| self.book().info(index));
        all.filter(|info| info.flags.contains(FontFlags::MATH)).collect()
    }

    /// Whether there is one of a family that formulas can be set in.
    pub fn is_for_formulas(&self, family: &str) -> bool {
        !self.made_for_formulas(family).is_empty()
    }

    /// What formulas are set in that name a family, in its bold where they stand in bold words and it has one.
    pub fn for_formulas(&self, family: &str, bold: bool) -> ForFormulas {
        let there = self.made_for_formulas(family);
        let (family, there) = match there.first() {
            Some(info) => (info.family.clone(), there),
            None => (FOR_FORMULAS.to_owned(), self.made_for_formulas(FOR_FORMULAS)),
        };
        let weights = comes_in(&there).weights;
        let near = |weight: u16| move |of: &u16| of.abs_diff(weight);
        let heavy = weights.iter().copied().filter(|of| bold && *of >= BOLD).min_by_key(near(700));
        let usual = if family == FOR_FORMULAS { BOOK } else { 400 };
        let weight = heavy.or_else(|| weights.iter().copied().min_by_key(near(usual))).unwrap_or(usual);
        ForFormulas { family, weight: FontWeight::from_number(weight) }
    }

    /// The files of a family that a document set in it carries, or is to
    /// carry, and what the writer is to know of them before it does. Of one
    /// that the document is set in (`usual`), those of the faces it was set in,
    /// and the upright and the italic in the usual weight and the bold, so
    /// that words can be emphasized where it is not installed; of one that
    /// only stands in for letters that another has not, those of the faces
    /// they were set in alone. Nothing of a family that comes with Glaukopis.
    pub fn files_of(&self, family: &str, set_in: &[Font], usual: bool) -> Carrying {
        let name = family.trim().to_lowercase();
        let usual = [FontStyle::Normal, FontStyle::Italic].into_iter().filter(|_| usual).flat_map(|style| {
            [FontWeight::REGULAR, FontWeight::BOLD].map(|weight| FontVariant::new(style, weight, FontStretch::NORMAL))
        });
        let usual = usual.filter_map(|variant| self.book().select(&name, variant));
        // Of two that are alike, one that is carried and the one it was taken from, the first.
        let used = set_in.iter().filter_map(|font| {
            let of = font.info();
            let like = |info: &FontInfo| info.variant == of.variant && info.axes == of.axes;
            self.of_family(&name).find(|index| self.book().info(*index).is_some_and(like))
        });
        let mut out = Carrying::default();
        let mut seen: Vec<&PathBuf> = Vec::new();
        for index in usual.chain(used) {
            let (whose, path) = &self.faces[index];
            // A path that is no text could not be told to the window.
            if *whose == Whose::Glaukopis || seen.contains(&path) || path.to_str().is_none() {
                continue;
            }
            seen.push(path);
            let Some(font) = self.font(index) else { continue };
            let font = font.instantiate(FontVariant::default(), Abs::pt(10.0), &Default::default());
            out.restricted |= font.ttf().permissions() == Some(Permissions::Restricted);
            out.largest = out.largest.max(std::fs::metadata(path).map_or(0, |of| of.len()));
            if *whose == Whose::Computer {
                out.files.push(path.clone());
            }
        }
        out.files.sort();
        out
    }
}

/// Whether a letter is one that Unicode says is made of others: a letter with its accent, and no accent by itself.
fn is_made_of_more(letter: char) -> bool {
    let mut of = 0;
    decompose_canonical(letter, |_| of += 1);
    of > 1 && !is_combining_mark(letter)
}

/// Whether nothing is printed for a letter, or a space that is made where the font has it not.
fn needs_no_sign(letter: char) -> bool {
    letter.is_whitespace() || is_default_ignorable(letter)
}

fn has_sign(face: Option<&FontInfo>, letter: char) -> bool {
    face.is_some_and(|of| of.coverage.contains(letter.into()))
}

/// Whether a font has one sign for a letter, or for that which Unicode says is the same: ά has two numbers.
fn has_whole(face: Option<&FontInfo>, letter: char) -> bool {
    let same = || {
        let mut same = std::iter::once(letter).nfc();
        same.next().filter(|_| same.next().is_none())
    };
    has_sign(face, letter) || same().is_some_and(|same| has_sign(face, same))
}

/// Whether a font has a letter with all that was typed over and under it: what was typed as one as one, and a sign for
/// the rest, or for the letter with it.
fn has_letter(face: Option<&FontInfo>, letter: &str) -> bool {
    let has = |letter: char| needs_no_sign(letter) || has_sign(face, letter);
    letter.chars().all(has)
        || letter.chars().all(|c| !is_made_of_more(c) || has_whole(face, c)) && joined(letter, has).into_iter().all(has)
}

/// The same of all the letters of a word.
fn has_word(face: Option<&FontInfo>, word: &str) -> bool {
    word.graphemes(true).all(|letter| has_letter(face, letter))
}

/// What a face is like, for it to be told apart from others that have a letter.
fn without_letters(face: &FontInfo, letter: char) -> FontInfo {
    let FontInfo { family, variant, flags, axes, .. } = face;
    let coverage = Coverage::from_vec(vec![letter.into()]);
    FontInfo { family: family.clone(), variant: *variant, flags: *flags, axes: axes.clone(), coverage }
}

/// A letter and what is over and under it, joined to as few signs as a font has them in: as Typst's shaper does it before
/// it asks the font for them (rustybuzz, `hb/ot_shape_normalize.rs`), taken apart and put together again.
pub fn joined(letter: &str, has: impl Fn(char) -> bool) -> Vec<char> {
    let mut out: Vec<char> = Vec::new();
    // Where the last is that is no accent, and the kind of the accent after it that was not joined to it.
    let (mut base, mut kind) = (None, 0);
    for sign in letter.nfd() {
        let its = canonical_combining_class(sign);
        let one = base.filter(|_| its > kind).and_then(|at: usize| Some((at, compose(out[at], sign)?)));
        if let Some((at, one)) = one.filter(|(_, one)| has(*one)) {
            out[at] = one;
            continue;
        }
        if its == 0 {
            base = Some(out.len());
        }
        kind = its;
        out.push(sign);
    }
    out
}

/// The files of a family that a document carries, or is to carry (`Fonts::files_of`).
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Carrying {
    /// Those of the computer, which the document lacks.
    pub files: Vec<PathBuf>,
    /// The maker of one of them, carried or not, does not let it be handed on
    /// (the embedding right *restricted* of its table `OS/2`, and no other of
    /// its marks): it is carried only where the writer says so.
    pub restricted: bool,
    /// The size of the largest of them, carried or not, in bytes.
    pub largest: u64,
}

/// Fonts as they are found, in an order that is the same every time.
fn in_order(found: impl Iterator<Item = (FontPath, FontInfo)>) -> Vec<(FontPath, FontInfo)> {
    let mut found: Vec<_> = found.collect();
    found.sort_by(|(a, _), (b, _)| (&a.path, a.index).cmp(&(&b.path, b.index)));
    found
}

/// What kind of letters a font has.
#[derive(Debug, Clone, Copy, PartialEq)]
enum Kind {
    Serif,
    Sans,
    Mono,
}

impl Kind {
    /// What a font is, which its file seldom says: Literata, Inter and Andika say nothing of serifs, in any of the
    /// places for it. So it is asked of the letters themselves; where they cannot tell, of the numbers in the file; and
    /// where nothing says it, of the name, as of a font that is not there.
    fn of(info: &FontInfo, font: Option<&Font>) -> Kind {
        if info.flags.contains(FontFlags::MONOSPACE) {
            return Kind::Mono;
        }
        let by_name = || stands_in(&info.family.to_lowercase()).1;
        let Some(font) = font else { return by_name() };
        let font = font.clone().instantiate(FontVariant::default(), Abs::pt(10.0), &Default::default());
        let face = font.ttf();
        let by_letters = has_serifs(face).map(|has| if has { Kind::Serif } else { Kind::Sans });
        let numbers = || Kind::by_numbers(face.raw_face().table(Tag::from_bytes(b"OS/2").into())?);
        by_letters.or_else(numbers).unwrap_or_else(by_name)
    }

    /// By the table `OS/2` of a font: the first two numbers of its PANOSE, and the class of its family.
    fn by_numbers(table: &[u8]) -> Option<Kind> {
        match (table.get(30)?, table.get(32..34)?) {
            (_, [2, 2..=10]) | (1..=5 | 7, _) => Some(Kind::Serif),
            (_, [2, 11..=15]) | (8, _) => Some(Kind::Sans),
            _ => None,
        }
    }

    /// Those that come with Glaukopis whose letters stand for those that a
    /// font of the kind lacks, so that they too are the same on every
    /// computer. What none of these has either is set in whatever has it.
    fn then(self) -> &'static [&'static str] {
        match self {
            Kind::Serif => &["Libertinus Serif", "Liberation Serif", "DejaVu Sans Mono", "STIX Two Math"],
            Kind::Sans => &["Inter", "Liberation Sans", "DejaVu Sans Mono", "STIX Two Math"],
            Kind::Mono => &["DejaVu Sans Mono", "Liberation Mono", "STIX Two Math"],
        }
    }
}

/// What stands in for a family that is not there, by its name in small
/// letters: one of the same widths where there is one, or one that is like
/// what the name says that it is.
fn stands_in(name: &str) -> (&'static str, Kind) {
    let says = |words: &[&str]| words.iter().any(|word| name.contains(word));
    match name {
        "times" | "times new roman" | "nimbus roman" | "tinos" | "termes" | "tex gyre termes" => {
            ("Liberation Serif", Kind::Serif)
        }
        "arial" | "helvetica" | "helvetica neue" | "nimbus sans" | "arimo" | "tex gyre heros" => {
            ("Liberation Sans", Kind::Sans)
        }
        "courier" | "courier new" | "nimbus mono ps" | "cousine" | "tex gyre cursor" => ("Liberation Mono", Kind::Mono),
        "courier final draft" | "courier screenplay" => ("Courier Prime", Kind::Mono),
        _ if says(&["mono", "code", "console", "consolas", "typewriter", "courier"]) => {
            ("DejaVu Sans Mono", Kind::Mono)
        }
        _ if says(&["sans", "gothic", "grotesk", "grotesque", "calibri", "verdana", "tahoma"]) => ("Inter", Kind::Sans),
        _ => ("Libertinus Serif", Kind::Serif),
    }
}

/// A family of fonts that can be chosen.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Family {
    pub name: String,
    pub whose: Whose,
    /// It is made for formulas.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub formulas: bool,
}

/// The families of the fonts there are, in order, each once, with whose it is.
pub fn families() -> Vec<Family> {
    let fonts = fonts();
    let one = |name: &str| Family {
        name: name.to_owned(),
        whose: fonts.whose(name).unwrap_or(Whose::Computer),
        formulas: fonts.is_for_formulas(name),
    };
    let mut out: Vec<Family> = fonts.book().families().map(|(name, _)| one(name)).collect();
    out.sort_by_key(|of| of.name.to_lowercase());
    out.dedup_by(|a, b| a.name == b.name);
    out
}

/// The families that have every one of some letters, each with what is over and under it, as they are upright and of the usual
/// weight; those of a document that carries these files too.
pub fn families_with(letters: &[String], carried: &[PathBuf]) -> Vec<String> {
    let own = Fonts::gathered(Path::new(""), carried, std::iter::empty());
    let mut out: Vec<String> = [fonts(), &own].into_iter().flat_map(|fonts| fonts.with_letters(letters)).collect();
    out.sort_by_key(|family| family.to_lowercase());
    out.dedup_by_key(|family| family.to_lowercase());
    out
}

/// Whether a file is of a font of this computer: nothing else is taken in for a document to carry.
pub fn is_of_computer(path: &Path) -> bool {
    let known = fonts().faces.iter().any(|(whose, at)| *whose == Whose::Computer && at == path);
    // The fonts are found once; one that was installed since is looked for.
    known || typst_kit::fonts::system().any(|(at, _)| at.path == path)
}

/// What a file of a font is called by its ending, by what it holds; nothing of one that is no such file.
pub fn ending_of(bytes: &[u8]) -> Option<&'static str> {
    let ending = match bytes.get(..4)? {
        [0, 1, 0, 0] | b"true" => "ttf",
        b"OTTO" => "otf",
        b"ttcf" => "ttc",
        _ => return None,
    };
    Font::new(Bytes::new(bytes.to_vec()), 0).map(|_| ending)
}

/// The families of the fonts that a file holds, each once: more than one where it is a collection.
pub fn families_in(bytes: Vec<u8>) -> Vec<String> {
    let mut out: Vec<String> = Vec::new();
    for font in Font::iter(Bytes::new(bytes)) {
        if !out.contains(&font.info().family) {
            out.push(font.info().family.clone());
        }
    }
    out
}

/// The file of the letters of a family that are so bold, and upright or
/// italic, for a window that is to show them; nothing where it has not such.
pub fn file_with(family: &str, carried: &[PathBuf], weight: u16, italic: bool) -> Option<PathBuf> {
    let style = if italic { FontStyle::Italic } else { FontStyle::Normal };
    let asked = FontVariant::new(style, FontWeight::from_number(weight), FontStretch::NORMAL);
    Fonts::nearest(family, carried, |fonts| {
        let index = fonts.book().select(&family.trim().to_lowercase(), asked)?;
        let has = comes_in(&[fonts.book().info(index)?]);
        let near = has.weights.iter().any(|of| of.abs_diff(weight) <= 100);
        (near && has.italic == italic).then(|| fonts.faces[index].1.clone())
    })
}

/// What can be chosen of a family of fonts.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FontHas {
    /// The weights it comes in, 400 the usual one, and its widths, in parts of the normal.
    pub weights: Vec<u16>,
    pub widths: Vec<f64>,
    pub italic: bool,
    /// The features of its upright letters, each by its four letters: `smcp`, `onum`, `ss01`.
    pub features: Vec<String>,
    /// What the font itself calls some of them.
    pub names: BTreeMap<String, String>,
    /// It is made for formulas.
    pub formulas: bool,
}

/// The weights and the widths that a font is told by which can be as heavy and as wide as one likes.
const WEIGHTS: [u16; 9] = [100, 200, 300, 400, 500, 600, 700, 800, 900];
const WIDTHS: [f64; 9] = [0.5, 0.625, 0.75, 0.875, 1.0, 1.125, 1.25, 1.5, 2.0];
/// English as it is written in the United States, which every font has its names in, as Windows counts languages.
const ENGLISH: u16 = 0x0409;

/// What a family has, with the files of fonts that a document carries beside those that are there for all.
pub fn has_with(family: &str, carried: &[PathBuf]) -> Option<FontHas> {
    Fonts::nearest(family, carried, |fonts| fonts.has(family))
}

/// What a family has; nothing of one that is not there.
pub fn has(family: &str) -> Option<FontHas> {
    fonts().has(family)
}

impl Fonts {
    fn has(&self, family: &str) -> Option<FontHas> {
        let family = family.trim().to_lowercase();
        let book = self.book();
        let faces: Vec<&FontInfo> = book.select_family(&family).filter_map(|index| book.info(index)).collect();
        let upright = FontVariant::new(FontStyle::Normal, FontWeight::REGULAR, FontStretch::NORMAL);
        let font = self.font(book.select(&family, upright)?)?;
        let font = font.instantiate(upright, Abs::pt(10.0), &Default::default());
        let face = font.ttf();
        let name = |id: u16| {
            let all = face.names().into_iter().filter(|name| name.name_id == id && name.is_unicode());
            let name = all.min_by_key(|name| name.language_id != ENGLISH)?.to_string()?;
            Some(name.trim().to_owned()).filter(|name| !name.is_empty())
        };
        let mut out = comes_in(&faces);
        for table in [b"GSUB", b"GPOS"] {
            for (tag, named) in features(face.raw_face().table(Tag::from_bytes(table).into()).unwrap_or_default()) {
                if let Some(name) = named.and_then(name) {
                    out.names.entry(tag.clone()).or_insert(name);
                }
                out.features.push(tag);
            }
        }
        out.features.sort();
        out.features.dedup();
        out.formulas = self.is_for_formulas(&family);
        Some(out)
    }
}

/// Whether a family sets small capitals of its own, by the feature `smcp` of
/// its upright letters; of one that is not there, what stands in for it.
/// Found out once for each.
pub fn has_small_caps(family: &str) -> Option<bool> {
    static KNOWN: OnceLock<Mutex<HashMap<String, Option<bool>>>> = OnceLock::new();
    let family = fonts().set_in(family).first.to_lowercase();
    let mut known = KNOWN.get_or_init(Default::default).lock().unwrap_or_else(PoisonError::into_inner);
    *known.entry(family).or_insert_with_key(|family| has(family).map(|of| of.features.iter().any(|tag| tag == "smcp")))
}

/// The weights, the widths and the italic that some faces have together.
fn comes_in(faces: &[&FontInfo]) -> FontHas {
    let mut out = FontHas::default();
    for face in faces {
        let axes = StandardAxes::parse(&face.axes);
        let between = |axis: Option<&typst::text::FontAxis>, of: &dyn Fn(AxisValue) -> f64| {
            axis.map(|axis| (of(axis.min), of(axis.max))).filter(|(from, to)| from < to)
        };
        match between(axes.wght, &|value| f64::from(value.0)) {
            Some((from, to)) => {
                out.weights.extend(WEIGHTS.iter().filter(|weight| (from..=to).contains(&f64::from(**weight))));
            }
            None => out.weights.push(face.variant.weight.to_number()),
        }
        match between(axes.wdth, &|value| FontStretch::from_wdth(value).to_ratio().get()) {
            Some((from, to)) => out.widths.extend(WIDTHS.iter().filter(|width| (from..=to).contains(*width))),
            None => out.widths.push(face.variant.stretch.to_ratio().get()),
        }
        out.italic |= face.variant.style != FontStyle::Normal || axes.ital.is_some() || axes.slnt.is_some();
    }
    out.weights.sort_unstable();
    out.weights.dedup();
    out.widths.sort_by(f64::total_cmp);
    out.widths.dedup();
    out
}

/// The features in the table of a font that lays out its letters, each with
/// the number of the name that the font has for it. The readers that come with
/// Typst leave the names out, so it is read here, as OpenType lays it out.
fn features(table: &[u8]) -> Vec<(String, Option<u16>)> {
    let number = |at: usize| table.get(at..at + 2).map(|of| u16::from_be_bytes([of[0], of[1]]));
    let place = |at: usize| number(at).map(usize::from);
    let Some((list, count)) = place(6).and_then(|list| Some((list, place(list)?))) else { return Vec::new() };
    let one = |n: usize| {
        let at = list + 2 + 6 * n;
        let tag = std::str::from_utf8(table.get(at..at + 4)?).ok().filter(|tag| tag.is_ascii())?;
        // Those that are another thing in every font, `ss01` and `cv01`, may say what they are called.
        let numbered = (tag.starts_with("ss") || tag.starts_with("cv")) && tag[2..].parse::<u8>().is_ok();
        let feature = list + place(at + 4)?;
        let said = place(feature).filter(|said| numbered && *said > 0);
        let named = said.and_then(|said| number(feature + said + 2)).filter(|id| *id > 0);
        Some((tag.to_owned(), named))
    };
    (0..count).map_while(one).collect()
}

#[cfg(test)]
mod tests {
    use typst::text::FontAxis;

    use super::*;
    use glaukopis_base::testing::{OWN, renamed, restricted};

    /// The fonts of a computer that has those of some files, for which the document carries some.
    fn gathered(carried: &[PathBuf], computer: &Path) -> Fonts {
        Fonts::gathered(&resources().join(FOLDER), carried, typst_kit::fonts::scan(computer))
    }

    fn of_glaukopis(file: &str) -> PathBuf {
        resources().join(FOLDER).join(file)
    }

    #[test]
    fn the_families_there_are_are_told_each_once() {
        let families = families();
        let mut lowered: Vec<String> = families.iter().map(|of| of.name.to_lowercase()).collect();
        lowered.dedup();
        assert_eq!(lowered.len(), families.len(), "each family once");
        let own = families.iter().filter(|of| of.whose == Whose::Glaukopis).map(|of| of.name.as_str());
        let all = [
            "Andika",
            "Courier Prime",
            "DejaVu Sans Mono",
            "Inter",
            "Liberation Mono",
            "Liberation Sans",
            "Liberation Serif",
            "Libertinus Math",
            "Libertinus Sans",
            "Libertinus Serif",
            "Libertinus Serif Display",
            "Literata",
            "New Computer Modern Math",
            "STIX Two Math",
        ];
        assert_eq!(own.collect::<Vec<_>>(), all);
    }

    #[test]
    fn what_comes_with_glaukopis_is_before_what_is_installed_and_what_the_document_carries_between() {
        // A computer with another file of a font that comes with Glaukopis, and with one of a writer's own.
        let computer = tempfile::tempdir().unwrap();
        std::fs::copy(of_glaukopis("literata/Literata.ttf"), computer.path().join("Literata.ttf")).unwrap();
        let own = computer.path().join("Own.ttf");
        std::fs::write(&own, renamed(&of_glaukopis("courier-prime/CourierPrime-Regular.ttf"))).unwrap();
        let fonts = gathered(&[], computer.path());
        assert_eq!(fonts.whose("literata"), Some(Whose::Glaukopis));
        assert!(fonts.of_family("Literata").all(|index| fonts.faces[index].0 == Whose::Glaukopis));
        assert_eq!((fonts.whose(OWN), fonts.whose("No Such Font")), (Some(Whose::Computer), None));
        // Its one file is all that a document set in it is to carry.
        let size = std::fs::metadata(&own).unwrap().len();
        let carrying = |files: Vec<PathBuf>| Carrying { files, restricted: false, largest: size };
        assert_eq!(fonts.files_of(OWN, &[], true), carrying(vec![own.clone()]));
        assert_eq!(fonts.files_of("Literata", &[], true), Carrying::default());

        let carried = gathered(std::slice::from_ref(&own), computer.path());
        assert_eq!(carried.whose(OWN), Some(Whose::Document));
        assert_eq!(carried.files_of(OWN, &[], true), carrying(vec![]), "it carries all there is");
        let faces: Vec<Font> = fonts.of_family(OWN).filter_map(|index| fonts.font(index)).collect();
        assert_eq!(fonts.files_of(OWN, &faces, true), carrying(vec![own.clone()]));
        assert_eq!(carried.files_of(OWN, &faces, true), carrying(vec![]), "also where the same is installed");
        // The same where it is not installed.
        let elsewhere = tempfile::tempdir().unwrap();
        assert_eq!(gathered(&[own], elsewhere.path()).whose(OWN), Some(Whose::Document));
    }

    #[test]
    fn a_font_whose_maker_does_not_let_it_be_handed_on_is_told_of_and_offered_as_any_other() {
        let computer = tempfile::tempdir().unwrap();
        let own = computer.path().join("Own.ttf");
        std::fs::write(&own, restricted(renamed(&of_glaukopis("courier-prime/CourierPrime-Regular.ttf")))).unwrap();
        let fonts = gathered(&[], computer.path());
        let size = std::fs::metadata(&own).unwrap().len();
        // What the writer says decides whether it is carried; until then it is not (`carrying-fonts.ts`).
        let told = Carrying { files: vec![own.clone()], restricted: true, largest: size };
        assert_eq!(fonts.files_of(OWN, &[], true), told);
        // Carried, it is still known to be so, and how large it is.
        let carried = gathered(std::slice::from_ref(&own), computer.path());
        assert_eq!(carried.files_of(OWN, &[], true), Carrying { files: vec![], ..told });
    }

    #[test]
    fn of_a_font_that_stands_in_for_letters_only_the_faces_they_were_set_in_are_carried() {
        let computer = tempfile::tempdir().unwrap();
        let regular = computer.path().join("Own.ttf");
        let bold = computer.path().join("Own-Bold.ttf");
        std::fs::write(&regular, renamed(&of_glaukopis("courier-prime/CourierPrime-Regular.ttf"))).unwrap();
        std::fs::write(&bold, renamed(&of_glaukopis("courier-prime/CourierPrime-Bold.ttf"))).unwrap();
        let fonts = gathered(&[], computer.path());
        let of_bold = fonts.of_family(OWN).filter(|index| fonts.faces[*index].1 == bold);
        let set_in: Vec<Font> = of_bold.filter_map(|index| fonts.font(index)).collect();
        assert_eq!(fonts.files_of(OWN, &set_in, false).files, std::slice::from_ref(&bold));
        assert!(fonts.files_of(OWN, &[], false).files.is_empty());
        let mut both = vec![regular, bold];
        both.sort();
        assert_eq!(fonts.files_of(OWN, &set_in, true).files, both, "one that is asked for has the usual faces too");
    }

    #[test]
    fn a_file_is_known_to_be_a_font_by_what_it_holds() {
        let file = of_glaukopis("courier-prime/CourierPrime-Regular.ttf");
        let bytes = std::fs::read(&file).unwrap();
        assert_eq!((ending_of(&bytes), families_in(renamed(&file))), (Some("ttf"), vec![OWN.to_owned()]));
        assert_eq!((ending_of(&bytes[..2000]), ending_of(b"OTTO"), ending_of(b"%PDF-1.7")), (None, None, None));
        assert!(families_in(b"OTTO and no more".to_vec()).is_empty());
        assert!(!is_of_computer(&file), "it is no font of the computer");
    }

    #[test]
    fn the_file_of_some_letters_is_of_those_and_of_no_other() {
        let file = |family: &str, weight: u16, italic: bool| {
            file_with(family, &[], weight, italic)
                .map(|path| path.file_name().unwrap().to_string_lossy().into_owned())
                .unwrap_or_default()
        };
        assert_eq!(file("Andika", 400, false), "Andika-Regular.ttf");
        assert_eq!(file("Andika", 700, true), "Andika-BoldItalic.ttf");
        assert_eq!([file("Literata", 400, true), file("Literata", 700, true)], ["Literata-Italic.ttf"; 2]);
        assert_eq!([file("Libertinus Sans", 700, true), file("Libertinus Serif Display", 700, false)], [""; 2]);
    }

    #[test]
    fn what_is_not_there_is_set_in_what_is_like_it() {
        let nowhere = tempfile::tempdir().unwrap();
        let fonts = gathered(&[], nowhere.path());
        assert_eq!(fonts.set_in(" literata ").first, "Literata");
        for (family, like) in [
            ("Times New Roman", "Liberation Serif"),
            ("Helvetica", "Liberation Sans"),
            ("Courier New", "Liberation Mono"),
            ("Fira Code", "DejaVu Sans Mono"),
            ("Gill Sans", "Inter"),
            ("Brill", "Libertinus Serif"),
        ] {
            assert_eq!((fonts.set_in(family).first.as_str(), fonts.whose(family)), (like, None), "{family}");
        }
    }

    #[test]
    fn a_font_borrows_from_those_of_its_own_kind_first_whatever_its_file_says_of_it() {
        let nowhere = tempfile::tempdir().unwrap();
        let fonts = gathered(&[], nowhere.path());
        for (family, next) in [
            // Not one of these says in its file, by any number, that it has serifs or has none.
            ("Literata", "Libertinus Serif"),
            ("New Computer Modern Math", "Libertinus Serif"),
            ("Andika", "Inter"),
            ("Inter", "Liberation Sans"),
            // These say it, not all in the same place.
            ("Libertinus Serif", "Liberation Serif"),
            ("Libertinus Serif Display", "Libertinus Serif"),
            ("Liberation Serif", "Libertinus Serif"),
            ("Libertinus Sans", "Inter"),
            ("Courier Prime", "DejaVu Sans Mono"),
        ] {
            let of = fonts.set_in(family);
            let all: Vec<&str> = (&of.families).into_iter().map(FontFamily::as_str).collect();
            assert_eq!(all[..2], [family.to_lowercase(), next.to_lowercase()], "{family}");
        }
    }

    #[test]
    fn a_font_with_no_latin_letters_is_of_the_kind_that_its_numbers_say_and_else_its_name() {
        let table = |class: u8, panose: [u8; 2]| [vec![0; 30], vec![class, 0], panose.to_vec()].concat();
        for (table, kind) in [
            (table(0, [2, 2]), Some(Kind::Serif)),
            (table(0, [2, 11]), Some(Kind::Sans)),
            (table(5, [0, 0]), Some(Kind::Serif)),
            (table(8, [2, 0]), Some(Kind::Sans)),
            // Of a hand, of signs, and what says nothing.
            (table(10, [3, 2]), None),
            (table(0, [0, 0]), None),
            (vec![0; 20], None),
        ] {
            assert_eq!(Kind::by_numbers(&table), kind, "{table:?}");
        }
        let of = |family: &str| {
            let info = FontInfo { family: family.to_owned(), ..fonts().book().info(0).unwrap().clone() };
            Kind::of(&FontInfo { flags: FontFlags::empty(), ..info }, None)
        };
        assert_eq!([of("Noto Sans Armenian"), of("Noto Serif Armenian")], [Kind::Sans, Kind::Serif]);
        assert_eq!(of("Mekhitar"), Kind::Serif, "nothing says what it is");
    }

    #[test]
    fn the_families_that_have_all_of_some_letters_are_told() {
        let own = |letters: &str| {
            let letters: Vec<String> = letters.split(' ').map(str::to_owned).collect();
            let with = families_with(&letters, &[]).into_iter();
            with.filter(|family| fonts().whose(family) == Some(Whose::Glaukopis)).collect::<Vec<_>>()
        };
        // Andika has the first of these letters, and not the second. A letter may be typed with its accent after it.
        assert!(own("α").contains(&"Andika".to_owned()) && !own("α ε").contains(&"Andika".to_owned()));
        let greek = own("α ε ἄ ω\u{314}\u{301}");
        assert!(["Literata", "Inter", "Libertinus Serif"].iter().all(|family| greek.contains(&(*family).to_owned())));
        let hebrew = ["Liberation Mono", "Liberation Sans", "Liberation Serif", "Libertinus Serif"];
        assert_eq!(own("ש ה \u{fb2a}"), hebrew, "and not Libertinus Sans, which lacks the last");
        // And that of a file that the document carries.
        let folder = tempfile::tempdir().unwrap();
        let file = folder.path().join("Own.ttf");
        std::fs::write(&file, renamed(&of_glaukopis("courier-prime/CourierPrime-Regular.ttf"))).unwrap();
        let with = families_with(&["é".to_owned()], &[file]);
        assert!(with.contains(&OWN.to_owned()) && with.is_sorted_by_key(|family| family.to_lowercase()), "{with:?}");
    }

    #[test]
    fn a_word_that_no_font_of_the_list_has_is_of_the_nearest_of_all_that_have_the_whole_of_it() {
        let nowhere = tempfile::tempdir().unwrap();
        let fonts = gathered(&[], nowhere.path());
        let of = |family: &str| fonts.faces(&Look { font: family.into(), ..Look::default() }, None);
        let beyond = |family: &str, word: &str| {
            let faces = of(family);
            assert_eq!(fonts.first_with(&[(&*faces, word)]), None, "{word}");
            fonts.beyond(&[(&*faces, word)]).map(|family| family.as_str().to_owned())
        };
        assert_eq!(beyond("Literata", "देवनागरी").as_deref(), Some("new computer modern math"));
        assert_eq!(beyond("Literata", "שلا"), None, "no font has both");
    }

    #[test]
    fn formulas_are_set_in_what_is_made_for_them_alone_and_in_its_bold_where_it_has_one() {
        let nowhere = tempfile::tempdir().unwrap();
        let fonts = gathered(&[], nowhere.path());
        let of = |family: &str, bold: bool| {
            let ForFormulas { family, weight } = fonts.for_formulas(family, bold);
            (family, weight.to_number())
        };
        let own = |family: &str, weight: u16| (family.to_owned(), weight);
        assert_eq!([of(FOR_FORMULAS, false), of(FOR_FORMULAS, true)], [own(FOR_FORMULAS, 450), own(FOR_FORMULAS, 700)]);
        for family in ["STIX Two Math", "Libertinus Math"] {
            assert_eq!([of(&family.to_lowercase(), false), of(family, true)], [own(family, 400), own(family, 400)]);
        }
        for other in ["Libertinus Serif", "No Such Font", ""] {
            assert_eq!(of(other, true), own(FOR_FORMULAS, 700), "{other}");
        }
        let made_for = families().into_iter().filter(|of| of.whose == Whose::Glaukopis && of.formulas);
        let made_for: Vec<String> = made_for.map(|of| of.name).collect();
        assert_eq!(made_for, ["Libertinus Math", FOR_FORMULAS, "STIX Two Math"]);
    }

    #[test]
    fn a_family_has_small_capitals_of_its_own_or_has_none() {
        assert_eq!(has_small_caps("DejaVu Sans Mono"), Some(false));
        assert_eq!(has_small_caps(" Libertinus Serif"), Some(true));
        assert_eq!(has_small_caps("No Such Font"), Some(true), "what stands in for it has them");
    }

    #[test]
    fn what_a_font_has_is_told_with_what_it_calls_its_forms() {
        let of = has("Libertinus Serif").unwrap();
        assert!(of.weights.contains(&400) && of.weights.contains(&700) && of.weights.is_sorted(), "{of:?}");
        assert_eq!((of.widths.as_slice(), of.italic), (&[1.0][..], true));
        let features = ["smcp", "onum", "dlig", "kern", "ss02"];
        assert!(features.iter().all(|of_it| of.features.iter().any(|there| there == of_it)), "{of:?}");
        assert!(of.names["ss02"].contains("'K'"), "{:?}", of.names);
        assert!(of.names.keys().all(|name| of.features.contains(name)));
        assert_eq!(has(" libertinus SERIF ").as_ref(), Some(&of));
        // One of a single weight, without small capitals or an italic of its own.
        let math = has("New Computer Modern Math").unwrap();
        assert!(!math.italic && !math.features.iter().any(|tag| tag == "smcp"), "{math:?}");
        assert!(math.formulas && !of.formulas, "made for formulas, by what it lays them out by");
        assert_eq!(has("No Such Font"), None);
    }

    #[test]
    fn a_font_that_can_be_as_heavy_as_one_likes_has_all_the_weights_it_reaches() {
        let axis = |tag: &[u8; 4], min: f32, max: f32| FontAxis {
            tag: Tag::from_bytes(tag),
            min: AxisValue(min),
            max: AxisValue(max),
            default: AxisValue(min),
        };
        let face = |axes: Vec<FontAxis>, style: FontStyle, weight: u16| {
            let book = fonts().book();
            let like = book.select_family("libertinus serif").next().and_then(|index| book.info(index)).unwrap();
            let variant = FontVariant::new(style, FontWeight::from_number(weight), FontStretch::from_number(3));
            FontInfo { axes, variant, ..like.clone() }
        };
        let able = face(vec![axis(b"wght", 250.0, 650.0), axis(b"wdth", 75.0, 110.0)], FontStyle::Normal, 400);
        let heavy = face(vec![axis(b"slnt", -10.0, 0.0)], FontStyle::Normal, 900);
        let of = comes_in(&[&able, &heavy]);
        assert_eq!(of.weights, [300, 400, 500, 600, 900]);
        assert_eq!((of.widths.as_slice(), of.italic), (&[0.75, 0.875, 1.0][..], true));
        assert!(!comes_in(&[&able]).italic);
    }

    #[test]
    fn a_table_that_is_cut_off_has_the_features_that_can_be_read() {
        let mut table = vec![0, 1, 0, 0, 0, 0, 0, 10, 0, 0];
        table.extend([0, 2]);
        table.extend(b"smcp\0\x0ess01\0\x12");
        // The one says nothing of itself, the other that its name is the 258th.
        table.extend([0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 1, 2]);
        let all = [("smcp".to_owned(), None), ("ss01".to_owned(), Some(258))];
        assert_eq!(features(&table), all);
        assert_eq!(features(&table[..table.len() - 1]), [all[0].clone(), ("ss01".to_owned(), None)]);
        assert_eq!((features(&table[..20]).len(), features(&table[..7]).len(), features(b"").len()), (1, 0, 0));
    }
}
