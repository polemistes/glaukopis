//! Colours as they are said: `#1a2b3c`, `#1a2b3c80` with how much shows,
//! and inks, `cmyk(0, 100, 80, 10)` in hundredths.
//!
//! A ground may shade from one colour to another, or on through several,
//! which is said as one string where a colour would stand: `linear(90,
//! #aa0000, #ffffff)` by the angle in degrees, clockwise from left to right,
//! so that 90 goes down; and `round(#ffffff, #aa0000 80%, #000000)` from the
//! middle outwards, to the furthest that the ground reaches. A colour may have
//! its place said after it; those without stand evenly between the others.
//! What is shaded is the ground as it stands there: where a paragraph goes
//! over the end of a page, each part of it is shaded from end to end.

use std::collections::BTreeMap;
use std::sync::Arc;

use typst::foundations::Smart;
use typst::layout::{Angle, Axes, Ratio};
use typst::visualize::{
    Cmyk, Color, ColorSpace, Gradient, LinearGradient, Paint, ProcessColor, ProcessColorSpace, RadialGradient,
};

use super::shapes::Shape;

/// A colour as it is said; none where it is none.
pub fn read(said: &str) -> Option<Color> {
    let said = said.trim();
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
    let stops = placed(&stops);
    // Inks stay inks where there is nothing else. All else is mixed as a screen does it, and as the window does.
    let inks = stops.iter().all(|(colour, _)| matches!(colour, Color::Process(ProcessColor::Cmyk(_))));
    let space = if inks { ProcessColorSpace::Cmyk } else { ProcessColorSpace::Srgb };
    let stops = stops.into_iter().map(|(colour, at)| (colour.to_process_space(space), Ratio::new(at))).collect();
    let (space, relative, anti_alias) = (ColorSpace::Process(space), Smart::Auto, true);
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
