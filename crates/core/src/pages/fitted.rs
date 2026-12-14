//! Text that is made smaller until it has room in its box, where that is said
//! of the box (`BoxDesign::shrink`): an advertisement, a title that is now
//! short and now long.
//!
//! All of it is made smaller alike, the letters and what is between them, the
//! notes and the pictures in it. So nothing of it is measured again: it is set
//! as it is in a room larger by as much, and what came of that is drawn so much
//! smaller. How much smaller is found by trying, each time once more in a room
//! of another size; and nothing is smaller than it must be.

/// No text is made smaller than such a part of what it is, whatever is said.
const LEAST: f64 = 0.05;
/// The size is found as near as this, in parts of what the text is: of letters of forty points less than a tenth of one.
const NEAR: f64 = 0.002;

/// What something came to at the largest size that it fits at.
#[derive(Debug)]
pub(super) struct Fitted<T> {
    pub made: T,
    /// How large it is of what it would be.
    pub scale: f64,
    /// It has room. If not, it is as small as it may be.
    pub fits: bool,
}

/// The largest size, from all of it down to so small a part as is said, at
/// which something fits: it is made at a size, and then said whether it does.
pub(super) fn fitted<T>(least: f64, mut make: impl FnMut(f64) -> (T, bool)) -> Fitted<T> {
    let (made, fits) = make(1.0);
    let whole = Fitted { made, scale: 1.0, fits };
    if fits || least >= 1.0 {
        return whole;
    }
    let least = least.max(LEAST);
    let (made, fits) = make(least);
    let mut best = Fitted { made, scale: least, fits };
    let mut too_large = 1.0;
    while best.fits && too_large - best.scale > NEAR {
        let scale = f64::midpoint(best.scale, too_large);
        match make(scale) {
            (made, true) => best = Fitted { made, scale, fits: true },
            _ => too_large = scale,
        }
    }
    best
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_largest_size_that_fits_is_found() {
        let of = |least: f64, room: f64| {
            let mut tries = 0;
            let found = fitted(least, |scale| {
                tries += 1;
                ((), scale <= room)
            });
            (found.scale, found.fits, tries)
        };
        // What fits is as it is, and nothing is tried that cannot be asked for.
        assert_eq!((of(0.5, 1.0), of(1.0, 0.7)), ((1.0, true, 1), (1.0, false, 1)));
        let (scale, fits, tries) = of(0.5, 0.8);
        assert!(fits && scale <= 0.8 && scale > 0.8 - NEAR && tries < 12, "{scale} in {tries}");
        assert_eq!(of(0.5, 0.3), (0.5, false, 2));
        // Nothing is made to nothing.
        assert_eq!(of(0.0, 0.0), (LEAST, false, 2));
    }
}
