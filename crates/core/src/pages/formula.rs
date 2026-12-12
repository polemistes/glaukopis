//! Formulas, set by Typst each as one whole thing in the look of the words
//! about it.

use std::collections::HashMap;
use std::hash::{DefaultHasher, Hash, Hasher};
use std::sync::{Mutex, OnceLock};

use typst::foundations::NativeElement;
use typst::layout::Abs;
use typst::model::ParElem;
use typst::text::{TextElem, TextSize};

use super::ready::Thing;
use super::settings::Look;
use super::{colour, letters};

/// The most formulas remembered.
const REMEMBERED: usize = 20_000;

/// Sets a formula written as Typst writes one. Nothing where Typst cannot
/// read it.
pub fn set(typst: &str, look: &Look, display: bool) -> Option<Thing> {
    static SET: OnceLock<Mutex<HashMap<u64, Option<Thing>>>> = OnceLock::new();
    let mut h = DefaultHasher::new();
    (typst, look.size.to_bits(), &look.colour, display).hash(&mut h);
    let key = h.finish();
    let known = SET.get_or_init(Default::default);
    if let Some(thing) = known.lock().unwrap_or_else(|e| e.into_inner()).get(&key) {
        return thing.clone();
    }
    let made = letters::content_of(typst).and_then(|formula| {
        let formula = formula
            .set(TextElem::size, TextSize(Abs::pt(look.size.clamp(0.5, 2000.0)).into()))
            .set(TextElem::fill, colour::paint(&look.colour));
        let formula = if display { formula } else { ParElem::new(formula).pack() };
        letters::lay(&formula, f64::INFINITY, f64::INFINITY, false)
    });
    let thing = match made {
        Ok(frame) => Some(Thing { frame, key }),
        Err(e) => {
            tracing::warn!("Typst could not set a formula: {e}");
            None
        }
    };
    let mut known = known.lock().unwrap_or_else(|e| e.into_inner());
    if known.len() >= REMEMBERED {
        known.clear();
    }
    known.insert(key, thing.clone());
    thing
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_formula_is_as_wide_as_what_it_holds_and_larger_in_larger_words() {
        let look = |size: f64| Look { size, colour: "#000000".into(), ..Look::default() };
        let small = set("$x_i lt.eq alpha$", &look(10.0), false).unwrap().frame;
        let large = set("$x_i lt.eq alpha$", &look(20.0), false).unwrap().frame;
        assert!(small.width().to_pt() > 15.0 && small.width().to_pt() < 40.0, "{:?}", small.width());
        assert!((large.width() / small.width() - 2.0).abs() < 0.01);
        assert!(small.baseline() > Abs::zero() && small.baseline() <= small.height());
        let sum = set("$ sum_(i=1)^n i $", &look(10.0), true).unwrap().frame;
        assert!(sum.height() > small.height() && sum.width().to_pt() < 60.0, "{:?}", sum.size());
        assert!(set("$frac(1$", &look(10.0), false).is_none());
    }
}
