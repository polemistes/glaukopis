//! Whether the letters of a font have serifs, seen on the letters themselves: many fonts say nothing of it in their files.

use ttf_parser::{Face, OutlineBuilder};

/// Seen on the H, which has them at its feet in every font that has them, and in no other: there is then far more ink
/// along the feet than a quarter of the way up. Of the fonts that were looked at it is from 1.8 to 8 times as much where
/// there are serifs, and at most 1.2 where there are none. Nothing of a font that has no H.
pub(super) fn has_serifs(face: &Face) -> Option<bool> {
    let mut drawn = Outline::default();
    let room = face.outline_glyph(face.glyph_index('H')?, &mut drawn)?;
    let (foot, top) = (f32::from(room.y_min), f32::from(room.y_max));
    let ink = |up: f32| drawn.ink(foot + up * (top - foot));
    Some(ink(0.01) > 1.5 * ink(0.25))
}

/// The outline of a letter, as straight lines from point to point.
#[derive(Default)]
struct Outline {
    lines: Vec<[(f32, f32); 2]>,
    begun: (f32, f32),
    at: (f32, f32),
}

impl Outline {
    /// How much ink there is along a level line.
    fn ink(&self, y: f32) -> f32 {
        let crossed = self.lines.iter().filter(|[a, b]| (a.1 <= y) != (b.1 <= y));
        let across = |[a, b]: &[(f32, f32); 2]| a.0 + (y - a.1) * (b.0 - a.0) / (b.1 - a.1);
        let mut edges: Vec<(f32, i32)> =
            crossed.map(|line| (across(line), if line[1].1 > line[0].1 { 1 } else { -1 })).collect();
        edges.sort_by(|a, b| a.0.total_cmp(&b.0));
        let mut turns = 0;
        let mut between = |two: &[(f32, i32)]| {
            turns += two[0].1;
            if turns == 0 { 0.0 } else { two[1].0 - two[0].0 }
        };
        edges.windows(2).map(&mut between).sum()
    }
}

impl OutlineBuilder for Outline {
    fn move_to(&mut self, x: f32, y: f32) {
        (self.begun, self.at) = ((x, y), (x, y));
    }

    fn line_to(&mut self, x: f32, y: f32) {
        self.lines.push([self.at, (x, y)]);
        self.at = (x, y);
    }

    fn quad_to(&mut self, x1: f32, y1: f32, x: f32, y: f32) {
        let ((x0, y0), near) = (self.at, |end: f32, bend: f32| end + (bend - end) * 2.0 / 3.0);
        self.curve_to(near(x0, x1), near(y0, y1), near(x, x1), near(y, y1), x, y);
    }

    fn curve_to(&mut self, x1: f32, y1: f32, x2: f32, y2: f32, x: f32, y: f32) {
        let (x0, y0) = self.at;
        for t in (1..=8u8).map(|n| f32::from(n) / 8.0) {
            let u = 1.0 - t;
            let on = |a: f32, b: f32, c: f32, d: f32| {
                u * u * u * a + 3.0 * u * u * t * b + 3.0 * u * t * t * c + t * t * t * d
            };
            self.line_to(on(x0, x1, x2, x), on(y0, y1, y2, y));
        }
    }

    fn close(&mut self) {
        self.line_to(self.begun.0, self.begun.1);
    }
}
