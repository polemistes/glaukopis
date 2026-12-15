//! Colours as they are said: `#1a2b3c`, `#1a2b3c80` with how much shows,
//! and inks, `cmyk(0, 100, 80, 10)` in hundredths.
//!
//! A special ink, which a press prints as an ink of its own, is said by its
//! name and how it looks where it is not printed so, on a screen and on a
//! press that has not got it: `ink(PANTONE 185 C, cmyk(0, 91, 76, 0))`, and
//! with how much of it is laid, `ink(PANTONE 185 C, cmyk(0, 91, 76, 0), 40%)`.
//! Any colour may be said to be printed over what is under it, `over(…)`,
//! or cut out of it, `out(…)`; where nothing is said, what is black ink
//! alone is printed over where the press says so, and all else is cut out.
//! These are of what is printed alone: a screen shows them as they look.
//!
//! A ground may shade from one colour to another, or on through several,
//! which is said as one string where a colour would stand: `linear(90,
//! #aa0000, #ffffff)` by the angle in degrees, clockwise from left to right,
//! so that 90 goes down; and `round(#ffffff, #aa0000 80%, #000000)` from the
//! middle outwards, to the furthest that the ground reaches. A colour may have
//! its place said after it; those without stand evenly between the others.
//! What is shaded is the ground as it stands there: where a paragraph goes
//! over the end of a page, each part of it is shaded from end to end. One that
//! goes from a special ink to white, or between amounts of one, is a shading
//! of that ink alone, and is printed with it; any other shades between the
//! looks of its colours.

use std::collections::BTreeMap;
use std::sync::Arc;

use typst::ecow::EcoString;
use typst::foundations::Smart;
use typst::layout::{Angle, Axes, Ratio};
use typst::visualize::{
    Cmyk, Color, ColorSpace, Gradient, LinearGradient, Paint, ProcessColor, ProcessColorSpace, RadialGradient,
    SpotColor, SpotColorant, SpotColorantName,
};

use super::shapes::Shape;

/// A colour as it is said; none where it is none.
pub fn read(said: &str) -> Option<Color> {
    let said = said.trim();
    for (word, printed) in [("over", Printed::Over), ("out", Printed::Out)] {
        if let Some(inner) = called(said, word) {
            return Some(mark(read(inner)?, printed));
        }
    }
    if let Some(inner) = called(said, "ink") {
        return special(inner);
    }
    process(said)
}

/// What is said within `word(…)`, where that is what is said.
fn called<'a>(said: &'a str, word: &str) -> Option<&'a str> {
    said.strip_prefix(word)?.trim_start().strip_prefix('(')?.strip_suffix(')')
}

/// A special ink, of what is said within `ink(…)`: its name, how it looks,
/// and how much of it is laid. A name has no comma of its own; and `All` and
/// `None`, which mean all inks and none to a PDF, are no names of an ink.
fn special(said: &str) -> Option<Color> {
    let (name, rest) = said.split_once(',')?;
    let name = name.trim();
    let (look, tint) = match rest.rsplit_once(',') {
        // The look may have commas of its own.
        Some((look, tint)) if tint.trim().ends_with('%') => {
            let tint: f64 = tint.trim().trim_end_matches('%').trim().parse().ok().filter(|of: &f64| of.is_finite())?;
            (look, (tint / 100.0).clamp(0.0, 1.0))
        }
        _ => (rest, 1.0),
    };
    let Some(Color::Process(look)) = process(look.trim()) else { return None };
    if name.is_empty() || name.starts_with(MARK) || ["all", "none"].iter().any(|of| name.eq_ignore_ascii_case(of)) {
        return None;
    }
    let name = Some(SpotColorantName::Custom(EcoString::from(name)));
    Some(Color::Spot(SpotColor::new(Arc::new(SpotColorant { name, fallback: look }), Ratio::new(tint))))
}

/// How something of a colour is printed on a press.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Printed {
    /// As the press says: what is black ink alone over, all else out.
    AsUsual,
    /// Over what is under it, so that both are seen where they meet.
    Over,
    /// Cut out of what is under it.
    Out,
}

/// What a colour that is printed over or cut out carries in its name: a
/// colour of a screen or of inks is carried as a special ink of the name
/// alone, with itself as its look, and a special ink has it before its name.
/// None types it.
const MARK: char = '\u{1}';

fn mark(colour: Color, printed: Printed) -> Color {
    let word = match printed {
        Printed::AsUsual => return colour,
        Printed::Over => "over",
        Printed::Out => "out",
    };
    let (colour, _) = printed_as(&colour);
    let (name, fallback, tint) = match &colour {
        Color::Process(look) => (format!("{MARK}{word}"), *look, Ratio::one()),
        Color::Spot(ink) => {
            let name = match &ink.colorant.name {
                Some(SpotColorantName::Custom(name)) => name.to_string(),
                _ => return colour,
            };
            (format!("{MARK}{word}{MARK}{name}"), ink.colorant.fallback, ink.tint)
        }
    };
    let name = Some(SpotColorantName::Custom(EcoString::from(name)));
    Color::Spot(SpotColor::new(Arc::new(SpotColorant { name, fallback }), tint))
}

/// A colour as it is printed, and how: whether it was said to be printed
/// over or cut out, and the colour itself without that.
pub fn printed_as(colour: &Color) -> (Color, Printed) {
    let Color::Spot(ink) = colour else { return (colour.clone(), Printed::AsUsual) };
    let Some(SpotColorantName::Custom(name)) = &ink.colorant.name else { return (colour.clone(), Printed::AsUsual) };
    let Some(marked) = name.strip_prefix(MARK) else { return (colour.clone(), Printed::AsUsual) };
    let (word, name) = marked.split_once(MARK).unwrap_or((marked, ""));
    let printed = if word == "over" { Printed::Over } else { Printed::Out };
    let fallback = ink.colorant.fallback;
    if name.is_empty() {
        return (Color::Process(fallback), printed);
    }
    let name = Some(SpotColorantName::Custom(EcoString::from(name)));
    (Color::Spot(SpotColor::new(Arc::new(SpotColorant { name, fallback }), ink.tint)), printed)
}

/// A colour of a screen or of inks; none where it is none.
fn process(said: &str) -> Option<Color> {
    if let Some(hex) = said.strip_prefix('#') {
        let hex: String = match hex.len() {
            3 | 4 => hex.chars().flat_map(|c| [c, c]).collect(),
            _ => hex.to_owned(),
        };
        if !hex.is_ascii() || !matches!(hex.len(), 6 | 8) {
            return None;
        }
        let part = |i: usize| hex.get(i..i + 2).and_then(|p| u8::from_str_radix(p, 16).ok());
        return Some(Color::from_u8(part(0)?, part(2)?, part(4)?, if hex.len() == 8 { part(6)? } else { 255 }));
    }
    let inks = said.strip_prefix("cmyk(")?.strip_suffix(')')?;
    let inks: Vec<f32> = inks.split(',').filter_map(|p| p.trim().trim_end_matches('%').parse().ok()).collect();
    let [c, m, y, k] = inks[..] else { return None };
    let of = |v: f32| (v / 100.0).clamp(0.0, 1.0);
    Some(Color::Process(ProcessColor::Cmyk(Cmyk { c: of(c), m: of(m), y: of(y), k: of(k) })))
}

/// A colour as Typst paints with it; black where it is none. Black is
/// painted as black alone, not as a mixture of three.
pub fn paint(said: &str) -> Paint {
    read(said).filter(|c| *c != Color::from_u8(0, 0, 0, 255)).unwrap_or(Color::BLACK).into()
}

/// Which way the colours of a ground follow each other.
#[derive(Debug, Clone, Copy, PartialEq)]
enum Way {
    /// Along a line, by its angle in degrees.
    Along(f64),
    /// From the middle outwards.
    Outwards,
}

/// A colour, and where it stands, in parts of one, where that is said.
type Stop = (Color, Option<f64>);

/// A ground as Typst paints with it, where it is cut to a shape; none where
/// what is said is no ground.
pub fn ground(said: &str, shape: &Shape) -> Option<Paint> {
    let Some((way, stops)) = shading(said) else { return read(said).map(|_| paint(said)) };
    // How a colour is printed, over or cut out, is of no account in a shading.
    let stops: Vec<(Color, f64)> = placed(&stops).into_iter().map(|(colour, at)| (printed_as(&colour).0, at)).collect();
    let (space, stops) = match one_ink(&stops) {
        Some(ink) => {
            let tint = |colour: &Color| match colour {
                Color::Spot(of) => of.tint,
                _ => Ratio::zero(),
            };
            let of =
                |(colour, at): (Color, f64)| (Color::Spot(SpotColor::new(ink.clone(), tint(&colour))), Ratio::new(at));
            (ColorSpace::Spot(ink.as_ref().clone()), stops.into_iter().map(of).collect())
        }
        None => {
            // Inks stay inks where there is nothing else. All else is mixed as a screen does it, and as the window does.
            let inks = stops.iter().all(|(colour, _)| match colour {
                Color::Process(colour) => matches!(colour, ProcessColor::Cmyk(_)),
                Color::Spot(ink) => matches!(ink.colorant.fallback, ProcessColor::Cmyk(_)),
            });
            let space = if inks { ProcessColorSpace::Cmyk } else { ProcessColorSpace::Srgb };
            let of = |(colour, at): (Color, f64)| (colour.to_process_space(space), Ratio::new(at));
            (ColorSpace::Process(space), stops.into_iter().map(of).collect())
        }
    };
    let (relative, anti_alias) = (Smart::Auto, true);
    let middle = Axes::splat(Ratio::new(0.5));
    Some(Paint::Gradient(match way {
        Way::Along(angle) => {
            Gradient::Linear(Arc::new(LinearGradient { stops, angle: Angle::deg(angle), space, relative, anti_alias }))
        }
        Way::Outwards => Gradient::Radial(Arc::new(RadialGradient {
            stops,
            center: middle,
            radius: Ratio::new(shape.furthest()),
            focal_center: middle,
            focal_radius: Ratio::zero(),
            space,
            relative,
            anti_alias,
        })),
    }))
}

/// The special ink of a shading that is of nothing else: every colour of it
/// that special ink, by its name, or white, which is none of it. Each is
/// given the look of the first, which is the one look that it has.
fn one_ink(stops: &[(Color, f64)]) -> Option<Arc<SpotColorant>> {
    let ink = stops.iter().find_map(|(colour, _)| match colour {
        Color::Spot(ink) if matches!(ink.colorant.name, Some(SpotColorantName::Custom(_))) => Some(&ink.colorant),
        _ => None,
    })?;
    let white = |colour: &ProcessColor| Color::from(colour.to_rgb()).to_vec4_u8() == [255; 4];
    let of_it = |(colour, _): &(Color, f64)| match colour {
        Color::Spot(other) => other.colorant.name == ink.name,
        Color::Process(colour) => white(colour),
    };
    stops.iter().all(of_it).then(|| ink.clone())
}

/// A ground with the colours that it names looked up; none where it names one
/// that there is not, or is no ground.
pub fn named(said: &str, colours: &BTreeMap<String, String>) -> Option<String> {
    let mut out = String::new();
    let mut rest = said;
    while let Some((before, after)) = rest.split_once('@') {
        // A name may have more words than one: the longest of those there are that stands here.
        let ends = |name: &&String| {
            let after = after.strip_prefix(name.as_str());
            after.is_some_and(|after| after.chars().next().is_none_or(|c| c.is_whitespace() || matches!(c, ',' | ')')))
        };
        let name = colours.keys().filter(ends).max_by_key(|name| name.len())?;
        out.push_str(before);
        out.push_str(&colours[name]);
        rest = &after[name.len()..];
    }
    out.push_str(rest);
    ground(&out, &Shape::Square).map(|_| out)
}

/// A colour as the web writes it, `#rrggbb`, for what knows no inks: of a
/// ground that shades from one to another the first. None where nothing can be read.
pub fn hex(said: &str) -> Option<String> {
    let colour = read(said).or_else(|| shading(said)?.1.into_iter().next().map(|stop| stop.0))?;
    let [red, green, blue, _] = Color::from(colour.to_rgb()).to_vec4_u8();
    Some(format!("#{red:02x}{green:02x}{blue:02x}"))
}

/// Colours after one another, with the places of those that have one said, in parts of one; none where it is no such thing.
fn shading(said: &str) -> Option<(Way, Vec<Stop>)> {
    let inner = |name: &str| said.trim().strip_prefix(name)?.trim_start().strip_prefix('(')?.strip_suffix(')');
    let (way, all) = match inner("linear") {
        Some(all) => {
            let (angle, colours) = all.split_once(',')?;
            let angle: f64 = angle.trim().parse().ok().filter(|angle: &f64| angle.is_finite())?;
            (Way::Along(angle.rem_euclid(360.0)), colours)
        }
        None => (Way::Outwards, inner("round")?),
    };
    // Inks have commas of their own.
    let mut deep = 0;
    let colours = all.split(|c: char| {
        deep += i32::from(c == '(') - i32::from(c == ')');
        c == ',' && deep == 0
    });
    let stop = |said: &str| {
        let said = said.trim();
        let at = said.rsplit_once(char::is_whitespace).and_then(|(colour, at)| Some((colour, at.strip_suffix('%')?)));
        let Some((colour, at)) = at else { return Some((read(said)?, None)) };
        let at: f64 = at.parse().ok().filter(|at: &f64| at.is_finite())?;
        Some((read(colour)?, Some((at / 100.0).clamp(0.0, 1.0))))
    };
    let stops = colours.map(stop).collect::<Option<Vec<_>>>()?;
    (stops.len() > 1).then_some((way, stops))
}

/// Where each of some colours stands: the first at the beginning and the last
/// at the end, where nothing else is said, none before the one it comes
/// after, and those of which nothing is said evenly between the others. What
/// comes of it begins at nought and ends at one.
fn placed(stops: &[Stop]) -> Vec<(Color, f64)> {
    let last = stops.len() - 1;
    let mut known: Vec<(usize, f64)> = Vec::new();
    for (n, (_, at)) in stops.iter().enumerate() {
        let usual = if n == 0 { Some(0.0) } else { (n == last).then_some(1.0) };
        if let Some(at) = at.or(usual) {
            known.push((n, known.last().map_or(at, |before| at.max(before.1))));
        }
    }
    let mut out: Vec<(Color, f64)> = Vec::new();
    for (n, (colour, _)) in stops.iter().enumerate() {
        let after = known.partition_point(|(of, _)| *of < n).min(known.len() - 1);
        let (to, until) = known[after];
        let (from, since) = known[after.saturating_sub(1)];
        let part = if to > from { (n - from) as f64 / (to - from) as f64 } else { 1.0 };
        out.push((colour.clone(), since + (until - since) * part));
    }
    // Of several at one place the first and the last are seen; at the ends only the one towards the middle.
    let mut n = 1;
    while n + 1 < out.len() {
        if out[n - 1].1 == out[n].1 && out[n].1 == out[n + 1].1 { _ = out.remove(n) } else { n += 1 }
    }
    if out.len() > 1 && out[1].1 == 0.0 {
        out.remove(0);
    }
    if out.len() > 1 && out[out.len() - 2].1 == 1.0 {
        out.pop();
    }
    if out[0].1 > 0.0 {
        out.insert(0, (out[0].0.clone(), 0.0));
    }
    if out[out.len() - 1].1 < 1.0 {
        out.push((out[out.len() - 1].0.clone(), 1.0));
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn colours_of_the_screen_and_inks_are_read() {
        assert_eq!(read("#fff"), Some(Color::from_u8(255, 255, 255, 255)));
        assert_eq!(read("#10203040"), Some(Color::from_u8(16, 32, 48, 64)));
        assert!(
            matches!(read("cmyk(0, 100, 50%, 10)"), Some(Color::Process(ProcessColor::Cmyk(c))) if c.m == 1.0 && c.y == 0.5)
        );
        for none in ["", "#12", "red", "cmyk(1,2,3)", "#ååå"] {
            assert_eq!(read(none), None, "{none}");
        }
    }

    #[test]
    fn a_special_ink_is_said_by_its_name_and_how_it_looks() {
        let Some(Color::Spot(ink)) = read(" ink( PANTONE 185 C , cmyk(0, 91, 76, 0) ) ") else {
            panic!("no special ink")
        };
        assert_eq!(ink.colorant.name, Some(SpotColorantName::Custom("PANTONE 185 C".into())));
        assert!(matches!(ink.colorant.fallback, ProcessColor::Cmyk(c) if c.m == 0.91));
        assert_eq!(ink.tint, Ratio::one());
        let Some(Color::Spot(some)) = read("ink(Gold, #c9a227, 40%)") else { panic!("no tint") };
        assert_eq!((some.tint.get() * 100.0).round(), 40.0);
        // What a screen shows of it.
        assert_eq!(hex("ink(Gold, #c9a227)").as_deref(), Some("#c9a227"));
        for none in ["ink()", "ink(Gold)", "ink(, #fff)", "ink(Gold, red)", "ink(Gold, linear(0, #fff, #000))"] {
            assert_eq!(read(none), None, "{none}");
        }
    }

    #[test]
    fn all_and_none_are_no_names_of_a_special_ink() {
        for none in ["ink(All, #fff)", "ink(None, cmyk(0, 0, 0, 100))", "ink(all, #c9a227, 50%)", "ink( NONE , #000)"] {
            assert_eq!(read(none), None, "{none}");
        }
        assert!(read("ink(Allure, #c9a227)").is_some());
    }

    /// The special ink that a ground is a shading of, with how much of it is laid at each place, in hundredths.
    fn shaded_with(said: &str) -> Option<(String, Vec<u32>)> {
        let Some(Paint::Gradient(Gradient::Linear(shading))) = ground(said, &Shape::Square) else { panic!("{said}") };
        let ColorSpace::Spot(ink) = &shading.space else { return None };
        let Some(SpotColorantName::Custom(name)) = &ink.name else { panic!("{said}") };
        let tints = shading.stops.iter().map(|(colour, _)| match colour {
            Color::Spot(of) if of.colorant.as_ref() == ink => (of.tint.get() * 100.0).round() as u32,
            other => panic!("{other:?} in a shading of {name}"),
        });
        Some((name.to_string(), tints.collect()))
    }

    #[test]
    fn a_shading_of_one_special_ink_is_of_that_ink_alone() {
        let gold = |tints: &[u32]| Some(("Gold".to_owned(), tints.to_vec()));
        assert_eq!(shaded_with("linear(0, ink(Gold, cmyk(0, 20, 90, 10)), #ffffff)"), gold(&[100, 0]));
        assert_eq!(shaded_with("linear(0, cmyk(0,0,0,0), ink(Gold, #c9a227, 40%), #fff)"), gold(&[0, 40, 0]));
        // Between amounts of it, the look of the first holding for all.
        assert_eq!(shaded_with("linear(0, ink(Gold, #c9a227, 20%), ink(Gold, #000080, 90%))"), gold(&[20, 90]));
        // How it is printed is of no account in a shading.
        assert_eq!(shaded_with("linear(0, over(ink(Gold, #c9a227)), #fff)"), gold(&[100, 0]));
        // With any other colour it shades between the looks.
        for other in [
            "linear(0, ink(Gold, #c9a227), #000000)",
            "linear(0, ink(Gold, #c9a227), #ffffff80)",
            "linear(0, ink(Gold, #c9a227), ink(Silver, #c0c0c0))",
            "linear(0, #fff, #ffffff)",
        ] {
            assert_eq!(shaded_with(other), None, "{other}");
        }
        let looks = |said: &str| match ground(said, &Shape::Square) {
            Some(Paint::Gradient(of)) => of.space(),
            other => panic!("{other:?}"),
        };
        let space = |of| ColorSpace::Process(of);
        assert_eq!(
            looks("linear(0, ink(Gold, cmyk(0, 20, 90, 10)), cmyk(0, 0, 0, 100))"),
            space(ProcessColorSpace::Cmyk)
        );
        assert_eq!(looks("linear(0, ink(Gold, #c9a227), cmyk(0, 0, 0, 100))"), space(ProcessColorSpace::Srgb));
    }

    #[test]
    fn what_is_printed_over_or_cut_out_is_known_and_looks_as_it_did() {
        let black = Color::Process(ProcessColor::Cmyk(Cmyk { c: 0.0, m: 0.0, y: 0.0, k: 1.0 }));
        assert_eq!(printed_as(&read("cmyk(0,0,0,100)").unwrap()), (black.clone(), Printed::AsUsual));
        let over = read("over(cmyk(0, 0, 0, 100))").unwrap();
        assert_eq!(printed_as(&over), (black, Printed::Over));
        assert_eq!(over.to_rgb(), read("cmyk(0,0,0,100)").unwrap().to_rgb());
        let (gold, printed) = printed_as(&read("out(ink(Gold, #c9a227, 50%))").unwrap());
        assert_eq!((gold, printed), (read("ink(Gold, #c9a227, 50%)").unwrap(), Printed::Out));
        // The last that is said holds.
        assert_eq!(printed_as(&read("over(out(#123456))").unwrap()).1, Printed::Over);
        assert_eq!(hex("over(#123456)").as_deref(), Some("#123456"));
        assert_eq!(read("over(nothing)"), None);
        assert_eq!(read("ink(\u{1}over, #fff)"), None);
    }

    /// Where the colours of a shading stand, in hundredths, each told by its red.
    fn stops(said: &str) -> Vec<(u8, u32)> {
        let stops = shading(said).map(|(_, stops)| placed(&stops)).unwrap_or_default();
        stops.iter().map(|(c, at)| (c.to_vec4_u8()[0], (at * 100.0).round() as u32)).collect()
    }

    #[test]
    fn the_colours_of_a_shading_stand_where_it_is_said_or_evenly_between() {
        assert_eq!(stops("linear(90, #100, #200)"), [(0x11, 0), (0x22, 100)]);
        assert_eq!(stops("round(#100, #200, #300)"), [(0x11, 0), (0x22, 50), (0x33, 100)]);
        assert_eq!(stops(" linear( -45 ,#100,#200 80%, #300, #400 ) ")[1..3], [(0x22, 80), (0x33, 90)]);
        // It is of one colour to where the first stands, and from the last on.
        assert_eq!(stops("linear(0, #100 20%, #200 60%)"), [(0x11, 0), (0x11, 20), (0x22, 60), (0x22, 100)]);
        // None stands before the one it comes after, nor outside of it all.
        assert_eq!(stops("linear(0, #100, #200 70%, #300 30%, #400)")[1..3], [(0x22, 70), (0x33, 70)]);
        assert_eq!(stops("linear(0, #100 -30%, #200 400%)"), [(0x11, 0), (0x22, 100)]);
        // Of those that stand at one place two are seen, and at the ends one.
        assert_eq!(stops("linear(0, #100, #200 50%, #300 50%, #400 50%, #500)").len(), 4);
        assert_eq!(stops("linear(0, #100 0%, #200 0%, #300)"), [(0x22, 0), (0x33, 100)]);
        assert_eq!(stops("linear(0, #100 100%, #200, #300)"), [(0x11, 0), (0x11, 100)]);
    }

    #[test]
    fn a_ground_is_a_colour_or_a_shading_or_none() {
        let of = |said: &str| ground(said, &Shape::Square);
        assert_eq!(of("#aa0000"), Some(Color::from_u8(170, 0, 0, 255).into()));
        assert_eq!(of("#000"), Some(Color::BLACK.into()));
        let Some(Paint::Gradient(Gradient::Linear(one))) = of("linear(90, #1a2b3c80, cmyk(0, 100, 80, 10) 40%, #fff)")
        else {
            panic!("no shading along a line")
        };
        assert_eq!((one.stops.len(), one.angle.to_deg().round()), (3, 90.0));
        assert_eq!(one.space, ColorSpace::Process(ProcessColorSpace::Srgb));
        // What shows through it does so in the shading too.
        assert_eq!(one.stops[0].0.to_vec4_u8(), [0x1a, 0x2b, 0x3c, 0x80]);
        let Some(Paint::Gradient(Gradient::Radial(one))) = of("round(cmyk(0,0,0,0), cmyk(0,100,0,0))") else {
            panic!("no shading outwards")
        };
        assert_eq!(one.space, ColorSpace::Process(ProcessColorSpace::Cmyk));
        // To the corners of what is square, and to the edge of what is round.
        assert!((one.radius.get() * 2f64.sqrt() - 1.0).abs() < 0.001);
        let round = ground("round(#fff, #000)", &Shape::Round);
        assert!(matches!(round, Some(Paint::Gradient(Gradient::Radial(of))) if of.radius.get() == 0.5));
        for none in [
            "",
            "red",
            "linear(90)",
            "linear(90, #fff)",
            "linear(#fff, #000)",
            "linear(NaN, #fff, #000)",
            "linear(90, #fff, red)",
            "linear(90, #fff, #000",
            "linear(90, #fff, #000 x%)",
            "round()",
            "round(#fff, , #000)",
            "conic(#fff, #000)",
        ] {
            assert_eq!(of(none), None, "{none}");
        }
    }

    #[test]
    fn the_names_of_colours_in_a_ground_are_looked_up() {
        let colours = [("accent", "#aa0000"), ("accent soft", "#eedddd"), ("ink", "cmyk(0, 0, 0, 90)")];
        let colours = colours.map(|(name, of)| (name.to_owned(), of.to_owned())).into();
        let of = |said: &str| named(said, &colours);
        assert_eq!(of("@accent").as_deref(), Some("#aa0000"));
        assert_eq!(of("#fff").as_deref(), Some("#fff"));
        assert_eq!(
            of("linear(90, @accent soft 20%, @accent,@ink)").as_deref(),
            Some("linear(90, #eedddd 20%, #aa0000,cmyk(0, 0, 0, 90))")
        );
        for none in ["@gone", "linear(90, @accent, @gone)", "@accents", "words"] {
            assert_eq!(of(none), None, "{none}");
        }
    }
}
