//! Colours as they are said: `#1a2b3c`, `#1a2b3c80` with how much shows,
//! and inks, `cmyk(0, 100, 80, 10)` in hundredths.

use typst::visualize::{Cmyk, Color, Paint, ProcessColor};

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
}
