use std::sync::Arc;

use super::letters::Kind;
use super::lines::*;
use super::ready::{Ready, Thing};
use super::settings::{Align, Caps, Look, Tab};

const ENGLISH: &str = "The owl of Athena, which the Greeks called glaux, looked out over the sleeping city, and nothing \
    that stirred beneath the battlements, neither the watchman nor the cats, escaped those extraordinary luminous eyes; \
    for wisdom, as the philosophers never tired of repeating, begins its flight only when the day is already ending, \
    and whatever the morning had left unexplained was now to be considered carefully and without any haste at all.";

const NORWEGIAN: &str = "Høstmørket kom tidligere enn vanlig det året, og fiskeværet lå innhyllet i en tåke som ikke ville \
    lette. Kirkeklokkene ringte uten at noen visste hvorfor, og barna ble sendt innendørs mens mennene samlet seg ved \
    bryggekanten for å drøfte sommerens uforklarlige hendelser og fiskerikommisjonens siste bestemmelser.";

fn look() -> Look {
    Look { font: "Libertinus Serif".into(), language: Some("en".into()), ..Look::default() }
}

fn measured(text: &str, look: Look) -> Measured {
    let look = Arc::new(look);
    let mut r = Ready::new(look.clone());
    r.words(text, &look, 0);
    Measured::new(r.done())
}

fn wide(width: f64) -> [Room; 1] {
    [Room { x: 0.0, width }]
}

fn want(rooms: &[Room]) -> Want<'_> {
    Want { start: 0, first: Some(0.0), carry: Carry::default(), rooms, whole: &[] }
}

fn whole(m: &Measured, width: f64) -> Vec<Line> {
    m.lines(&want(&wide(width))).to_vec()
}

/// Every letter of the text is on one line and no other.
fn covers(m: &Measured, lines: &[Line]) {
    let mut at = 0;
    for l in lines {
        assert_eq!(l.start, at);
        assert!(m.ready.text[l.end..l.next].trim().is_empty(), "{:?}", &m.ready.text[l.end..l.next]);
        at = l.next;
    }
    assert_eq!(at, m.ready.text.len());
    assert!(lines.last().unwrap().end_of_paragraph);
}

fn end_of(m: &Measured, line: &Line) -> f64 {
    let s = m.set(line);
    s.start + s.width
}

#[test]
fn justified_lines_reach_both_sides() {
    for (text, lang) in [(ENGLISH, "en"), (NORWEGIAN, "nb")] {
        let m = measured(text, Look { hang: 0.0, language: Some(lang.into()), ..look() });
        for width in [140.0, 220.0, 330.0] {
            let lines = whole(&m, width);
            covers(&m, &lines);
            for l in &lines[..lines.len() - 1] {
                assert!(!l.too_full(), "{width}: {:?}", &m.ready.text[l.start..l.end]);
                assert!((end_of(&m, l) - width).abs() < 0.02, "{width}: {} {:?}", end_of(&m, l), l);
            }
            assert!(end_of(&m, lines.last().unwrap()) <= width + 0.02);
        }
    }
}

#[test]
fn signs_hang_past_the_sides() {
    let m = measured(ENGLISH, look());
    let lines = whole(&m, 220.0);
    let comma = lines.iter().find(|l| m.ready.text[..l.end].ends_with(',')).expect("a line that ends with a comma");
    assert!(end_of(&m, comma) > 220.5);
    let letter = lines.iter().find(|l| !l.hyphen && m.ready.text[..l.end].ends_with('e')).expect("a line of letters");
    assert!((end_of(&m, letter) - 220.0).abs() < 0.02);
}

#[test]
fn words_are_divided_by_the_rules_said() {
    let nb = |look: Look| measured(NORWEGIAN, Look { language: Some("nb".into()), ..look });
    let strict = nb(Look { hyphen_before: 4, hyphen_after: 5, hyphen_shortest: 9, hyphens_in_row: 1, ..look() });
    let never = nb(Look { hyphenate: false, ..look() });
    let usual = nb(look());
    let letters = |c: &char| c.is_alphabetic();
    let (mut divided, mut in_row) = (0, 0);
    for width in (70..260).step_by(10).map(f64::from) {
        let lines = whole(&strict, width);
        covers(&strict, &lines);
        for l in lines.iter().filter(|l| l.hyphen) {
            let before = NORWEGIAN[..l.end].chars().rev().take_while(letters).count();
            let after = NORWEGIAN[l.end..].chars().take_while(letters).count();
            assert!(before >= 4 && after >= 5 && before + after >= 9, "{before} {after}");
            divided += 1;
        }
        assert!(lines.windows(2).all(|w| !(w[0].hyphen && w[1].hyphen)));
        assert!(whole(&never, width).iter().all(|l| !l.hyphen));
        // Two on end are allowed as usual, and never three.
        let lines = whole(&usual, width);
        in_row += lines.windows(2).filter(|w| w[0].hyphen && w[1].hyphen).count();
        assert!(lines.windows(3).all(|w| !w.iter().all(|l| l.hyphen)));
    }
    assert!(divided > 5 && in_row > 0, "{divided} {in_row}");
}

#[test]
fn a_line_that_goes_on_in_another_box_is_divided_as_if_nothing_happened() {
    let m = measured(ENGLISH, look());
    let all = whole(&m, 170.0);
    for n in 1..all.len() {
        let rest = m.lines(&Want { start: all[n].start, first: None, carry: all[n - 1].carry, ..want(&wide(170.0)) });
        assert_eq!(rest[..], all[n..], "from line {n}");
    }
    // And where no word may be divided at the foot, the line ends elsewhere.
    let divided = all.iter().find(|l| l.hyphen).expect("a divided word");
    let again = m.lines(&Want { whole: &[divided.end], ..want(&wide(170.0)) });
    covers(&m, &again);
    assert!(again.iter().all(|l| l.end != divided.end));
}

#[test]
fn every_line_has_a_room_of_its_own() {
    let m = measured(ENGLISH, Look { hang: 0.0, ..look() });
    let rooms: Vec<Room> =
        (0..6).map(|n| Room { x: 10.0 * n as f64, width: 240.0 - 20.0 * n as f64 }).chain(wide(240.0)).collect();
    let lines = m.lines(&want(&rooms));
    covers(&m, &lines);
    for (n, l) in lines[..lines.len() - 1].iter().enumerate() {
        assert_eq!(l.room, rooms[n.min(6)]);
        assert!((end_of(&m, l) - l.room.width).abs() < 0.02);
    }
}

#[test]
fn letters_lead_back_also_where_they_are_joined_and_where_they_run_the_other_way() {
    // Joined: "ffi" and "fi" are one glyph each in this font.
    let m = measured("The official office filed five affidavits offhand.", look());
    assert!(m.shaped.clusters.iter().any(|c| c.end - c.start > 1), "no letters are joined");
    let mut seen = String::new();
    for c in &m.shaped.clusters {
        seen.push_str(&m.ready.text[c.start..c.end]);
    }
    assert_eq!(seen, m.ready.text);
    // Divided within what is joined, both halves are there.
    for width in (40..120).step_by(5) {
        let lines = whole(&m, f64::from(width));
        covers(&m, &lines);
        for l in &lines {
            let s = m.set(l);
            assert_eq!(s.places.iter().map(|p| p.end - p.start).sum::<usize>(), l.end - l.start);
        }
    }
    // From right to left, within a text from left to right.
    let m = measured("The word שלום עולם means peace to the world, and it is read from the right.", look());
    assert!(m.shaped.mixed);
    let lines = whole(&m, 130.0);
    covers(&m, &lines);
    let set = m.set(&lines[0]);
    let x = |s: &str| set.places.iter().find(|p| m.ready.text[p.start..].starts_with(s)).map(|p| p.x);
    if let (Some(first), Some(second)) = (x("שלום"), x("לום")) {
        assert!(first > second, "{first} {second}");
    }
}

#[test]
fn a_gap_of_a_fixed_width_stays_while_the_others_stretch() {
    let look = Arc::new(Look { hang: 0.0, ..look() });
    let mut r = Ready::new(look.clone());
    r.words(ENGLISH, &look, 0);
    r.places.gaps.insert(7, 12.0);
    let m = Measured::new(r.done());
    let lines = whole(&m, 220.0);
    let set = m.set(&lines[0]);
    let gap = set.places.iter().find(|p| p.start == 7).unwrap();
    assert_eq!(gap.width, 12.0);
    assert!((end_of(&m, &lines[0]) - 220.0).abs() < 0.02);
}

#[test]
fn a_line_ends_where_it_was_said() {
    let end = ENGLISH.find(" looked").unwrap();
    let look = Arc::new(Look { hang: 0.0, ..look() });
    let mut r = Ready::new(look.clone());
    r.words(ENGLISH, &look, 0);
    r.places.ends.push(end);
    let m = Measured::new(r.done());
    let lines = whole(&m, 220.0);
    covers(&m, &lines);
    assert_eq!(lines[0].end, end);
    // It is justified as the others are, and is no end of the paragraph.
    assert!(!lines[0].last && (end_of(&m, &lines[0]) - 220.0).abs() < 0.02);
    // Where the writer ended the line, it is not.
    let m = measured("A line of verse\nand another, longer than the first", Look { hang: 0.0, ..look_of(&look) });
    let lines = whole(&m, 220.0);
    assert!(lines[0].last && !lines[0].end_of_paragraph && end_of(&m, &lines[0]) < 150.0);
}

fn look_of(look: &Arc<Look>) -> Look {
    (**look).clone()
}

#[test]
fn letters_give_way_where_they_are_allowed_to() {
    let near = |min, max| {
        let m = measured(ENGLISH, Look { hang: 0.0, hyphenate: false, letter_min: min, letter_max: max, ..look() });
        whole(&m, 150.0).iter().map(|l| l.ratio.abs()).fold(0.0, f64::max)
    };
    assert!(near(0.02, 0.03) < near(0.0, 0.0));
    let m = measured(ENGLISH, Look { hang: 0.0, letter_min: 0.02, letter_max: 0.03, ..look() });
    let lines = whole(&m, 150.0);
    for l in &lines[..lines.len() - 1] {
        assert!((end_of(&m, l) - 150.0).abs() < 0.05, "{}", end_of(&m, l));
    }
}

#[test]
fn a_last_line_is_not_a_scrap() {
    // Whatever the width, the last line holds more than two letters' width where it can.
    let m = measured(ENGLISH, Look { shortest_last: 4.0, ..look() });
    let scraps = (150..320).step_by(3).filter(|w| m.set(whole(&m, f64::from(*w)).last().unwrap()).width < 42.0).count();
    let m = measured(ENGLISH, Look { shortest_last: 0.0, ..look() });
    let before = (150..320).step_by(3).filter(|w| m.set(whole(&m, f64::from(*w)).last().unwrap()).width < 42.0).count();
    assert!(scraps <= before && scraps <= 3, "{scraps} of {before}");
}

#[test]
fn tabs_go_to_their_places() {
    let look = Look {
        align: Align::Start,
        hang: 0.0,
        tabs: vec![Tab { at: 0.0, align: Align::End, fill: ".".into() }],
        ..look()
    };
    for text in ["The owl\t7", "A chapter with a longer name\t123"] {
        let m = measured(text, look.clone());
        let lines = whole(&m, 300.0);
        assert_eq!(lines.len(), 1);
        let set = m.set(&lines[0]);
        let last = set.places.last().unwrap();
        assert!((last.x + last.width - 300.0).abs() < 0.02);
        assert!(set.bits.len() > 2, "no dots");
        assert!(m.shaped.clusters.iter().any(|c| c.kind == Kind::Tab));
    }
}

#[test]
fn capitals_lines_under_words_and_things_stand_in_the_line() {
    let plain = Arc::new(look());
    let upper = Arc::new(Look { caps: Caps::Upper, underline: true, behind: Some("#ffee00".into()), ..look() });
    let mut r = Ready::new(plain.clone());
    r.words("Before ", &plain, 0);
    r.words("straße", &upper, 7);
    r.words(" and ", &plain, 13);
    let mut frame = typst::layout::Frame::soft(typst::layout::Size::splat(typst::layout::Abs::pt(30.0)));
    frame.set_baseline(typst::layout::Abs::pt(20.0));
    r.thing(Thing { frame, key: 1 }, &plain, 18);
    r.words(" after.", &plain, 19);
    let m = Measured::new(r.done());
    let lines = whole(&m, 400.0);
    let set = m.set(&lines[0]);
    let rules = set.bits.iter().filter(|b| matches!(b, Bit::Rule { .. })).count();
    assert_eq!(rules, 2, "one under and one behind, whole");
    assert!(set.bits.iter().any(|b| matches!(b, Bit::Thing { y, .. } if *y == -20.0)));
    assert_eq!(m.reach(&lines[0]), (20.0, 10.0));
    let after = set.places.iter().find(|p| m.ready.text[p.start..].starts_with("after")).unwrap();
    assert_eq!(m.ready.source(after.start), 20);
}

/// A page to be looked at: `GLAUKOPIS_PAGES=<folder>` says where it is put.
#[test]
fn a_page_to_look_at() {
    use typst::layout::{Abs, Frame, Size};
    let Some(to) = std::env::var_os("GLAUKOPIS_PAGES").filter(|to| !to.is_empty()) else { return };
    let mut frame = Frame::soft(Size::new(Abs::pt(400.0), Abs::pt(560.0)));
    let mut y = 40.0;
    let mut put = |m: &Measured, rooms: &[Room]| {
        for l in m.lines(&Want { first: Some(m.ready.look.indent_first), ..want(rooms) }).iter() {
            m.set(l).onto(&mut frame, 50.0 + l.room.x, y);
            y += m.ready.look.line_spacing;
        }
        y += 8.0;
    };
    put(&measured(ENGLISH, look()), &wide(300.0));
    put(&measured(NORWEGIAN, Look { language: Some("nb".into()), indent_first: 14.0, ..look() }), &wide(300.0));
    put(
        &measured(ENGLISH, Look { align: Align::Start, font: "Libertinus Sans".into(), size: 9.0, ..look() }),
        &wide(180.0),
    );
    let round: Vec<Room> = (0..14)
        .map(|n| {
            let dy = (n as f64 * 14.0 - 60.0).abs();
            let x = if dy < 60.0 { (3600.0 - dy * dy).sqrt() } else { 0.0 };
            Room { x, width: 300.0 - x }
        })
        .collect();
    put(&measured(NORWEGIAN, Look { language: Some("nb".into()), ..look() }), &round);
    let page = typst_layout::Page {
        frame,
        bleed: Default::default(),
        fill: typst::foundations::Smart::Auto,
        numbering: None,
        supplement: Default::default(),
        number: 1,
    };
    std::fs::write(std::path::Path::new(&to).join("lines.svg"), typst_svg::svg(&page, &Default::default())).unwrap();
}
