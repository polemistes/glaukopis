//! The fonts that pages are set with, and what a family of them has that can
//! be chosen, so that the window offers what there is and nothing else: its
//! weights and its widths, whether it has an italic, and the features of its
//! letters, with what the font itself calls those that mean another thing in
//! every font.

use std::collections::{BTreeMap, HashMap};
use std::sync::{Mutex, OnceLock, PoisonError};

use serde::{Deserialize, Serialize};
use typst::layout::Abs;
use typst::text::{AxisValue, FontInfo, FontStretch, FontStyle, FontVariant, FontWeight, StandardAxes, Tag};
use typst_kit::fonts::FontStore;

/// The fonts there are: those of the computer, and those that come with
/// Typst, in that order. The fonts of Typst are compiled in only with the
/// feature `embedded-fonts`: on Windows and macOS, where nothing else would
/// install them; a package of Linux is built without them and depends on the
/// packages of the fonts instead, so that the application is the smaller and
/// the fonts are shared and kept up by the system. They are found once.
pub(crate) fn fonts() -> &'static FontStore {
    static FONTS: OnceLock<FontStore> = OnceLock::new();
    FONTS.get_or_init(|| {
        let began = std::time::Instant::now();
        let mut store = FontStore::new();
        store.extend(typst_kit::fonts::system());
        #[cfg(feature = "embedded-fonts")]
        store.extend(typst_kit::fonts::embedded());
        tracing::info!(took = ?began.elapsed(), "the fonts that pages are set with are found");
        store
    })
}

/// The families of the fonts there are, in order, each once.
pub fn families() -> Vec<String> {
    let mut out: Vec<String> = fonts().book().families().map(|(name, _)| name.to_owned()).collect();
    out.sort_by_key(|name| name.to_lowercase());
    out.dedup();
    out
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
}

/// The weights and the widths that a font is told by which can be as heavy and as wide as one likes.
const WEIGHTS: [u16; 9] = [100, 200, 300, 400, 500, 600, 700, 800, 900];
const WIDTHS: [f64; 9] = [0.5, 0.625, 0.75, 0.875, 1.0, 1.125, 1.25, 1.5, 2.0];
/// English as it is written in the United States, which every font has its names in, as Windows counts languages.
const ENGLISH: u16 = 0x0409;

/// What a family has; nothing of one that is not there.
pub fn has(family: &str) -> Option<FontHas> {
    let family = family.trim().to_lowercase();
    let book = fonts().book();
    let faces: Vec<&FontInfo> = book.select_family(&family).filter_map(|index| book.info(index)).collect();
    let upright = FontVariant::new(FontStyle::Normal, FontWeight::REGULAR, FontStretch::NORMAL);
    let font = fonts().font(book.select(&family, upright)?)?;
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
    Some(out)
}

/// Whether a family sets small capitals of its own, by the feature `smcp` of
/// its upright letters. None where there is no font of the family. Found out
/// once for each.
pub fn has_small_caps(family: &str) -> Option<bool> {
    static KNOWN: OnceLock<Mutex<HashMap<String, Option<bool>>>> = OnceLock::new();
    let family = family.trim().to_lowercase();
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

    #[test]
    fn the_families_there_are_are_told_each_once() {
        let families = families();
        // Those that come with Typst are there wherever they are compiled in;
        // without them, the fonts are the computer's alone, whatever it has.
        #[cfg(feature = "embedded-fonts")]
        assert!(families.iter().any(|f| f == "Libertinus Serif"), "{families:?}");
        let mut lowered: Vec<String> = families.iter().map(|f| f.to_lowercase()).collect();
        lowered.dedup();
        assert_eq!(lowered.len(), families.len(), "each family once");
    }

    #[test]
    #[cfg(feature = "embedded-fonts")]
    fn a_family_has_small_capitals_of_its_own_or_has_none() {
        assert_eq!(has_small_caps("DejaVu Sans Mono"), Some(false));
        assert_eq!(has_small_caps(" Libertinus Serif"), Some(true));
        assert_eq!(has_small_caps("No Such Font"), None);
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
        // It comes with Typst, and is not there where the fonts are those of the computer alone.
        if let Some(math) = has("New Computer Modern Math") {
            assert!(!math.italic && !math.features.iter().any(|tag| tag == "smcp"), "{math:?}");
        }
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
