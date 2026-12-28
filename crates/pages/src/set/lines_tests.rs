use std::sync::Arc;

use super::lines::*;
use crate::read::fields::Late;
use crate::read::letters::Kind;
use crate::read::ready::{Came, Ready, Thing, Wish, Wished};
use crate::read::settings::{Align, Caps, Look, Tab};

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
    Want {
        start: 0,
        first: Some(0.0),
        beside: (0.0, 0.0),
        carry: Carry::default(),
        rooms,
        followed: &[],
        whole: &[],
        stop: None,
        more: 0,
    }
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
    // Where a word is wider than the line, it is divided whatever the rules say.
    for width in (70..260).step_by(10).map(f64::from).filter(|&width| usual.wants().0 <= width) {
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
fn a_word_wider_than_its_line_is_divided_where_its_language_allows_and_else_broken_at_the_side() {
    const LONG: &str = "Donaudampfschifffahrtsgesellschaftskapitän";
    const ADDRESS: &str = "https://example.org/the/owl/of/athena/looked/out/over/a/sleeping/city";
    let text = format!("It was the {LONG}, who looked at {ADDRESS} and saw it.");
    let (long, address) = (text.find(LONG).unwrap(), text.find(ADDRESS).unwrap());
    let (long, address) = (long..long + LONG.len(), address..address + ADDRESS.len());
    // Also where dividing is turned off, and where the word has a capital, which the rules do not divide.
    for look in [Look { hyphenate: false, ..look() }, Look { hyphen_capitals: false, ..look() }] {
        // Where words are divided as usual, those of the address may be too.
        let usual = look.hyphenate;
        let m = measured(&text, look);
        assert!(m.wants().0 > 120.0);
        for width in [36.0, 60.0, 90.0, 120.0] {
            let lines = whole(&m, width);
            covers(&m, &lines);
            for l in &lines {
                assert!(!l.too_full(), "{width}: {:?}", &text[l.start..l.end]);
                // A hyphen or a stop hangs a little past the side.
                assert!(end_of(&m, l) < width + 3.0, "{width}: {} {:?}", end_of(&m, l), &text[l.start..l.end]);
            }
            let within = |range: &std::ops::Range<usize>, l: &Line| range.start < l.end && l.end < range.end;
            // The word is divided with a hyphen, where its language allows it; where a part of it that its language
            // gives is itself wider than the line, as in the narrowest, that is broken at the side. Each such line is
            // told to be divided only for that.
            let divided: Vec<&Line> = lines.iter().filter(|l| within(&long, l)).collect();
            let by_language = divided.iter().filter(|l| l.hyphen).count();
            assert!(by_language > 0 && (width < 90.0 || by_language == divided.len()), "{width}: {divided:?}");
            assert!(divided.iter().all(|l| l.broken), "{width}: {divided:?}");
            // The address is no word of a language: it is broken at the side, with no hyphen.
            let broken: Vec<&Line> = lines.iter().filter(|l| within(&address, l)).collect();
            assert!(!broken.is_empty() && (usual || broken.iter().all(|l| !l.hyphen)), "{width}: {broken:?}");
            // Where nothing was wider than its line, no line is told so.
            assert!(lines.iter().filter(|l| !within_any(&[&long, &address], l)).all(|l| !l.broken));
        }
        // Where there is room nothing is divided for want of it: an address may still end a line at a slash.
        let lines = whole(&m, 500.0);
        assert!(lines.iter().all(|l| !within_any(&[&long], l) && !l.broken), "{lines:?}");
    }
    // A number in a room narrower than itself, as in a narrow cell, is broken between its digits.
    let m = measured("939", Look { size: 8.0, ..look() });
    let narrow = m.wants().0 * 0.6;
    let lines = whole(&m, narrow);
    covers(&m, &lines);
    assert!(lines.len() > 1 && lines.iter().all(|l| !l.too_full()), "{narrow}: {lines:?}");
    // A text with no such word is divided as it was: what is had only for those costs nothing else.
    let m = measured(ENGLISH, look());
    for width in [140.0, 220.0] {
        assert!(whole(&m, width).iter().all(|l| !l.too_full()));
    }
}

fn within_any(ranges: &[&std::ops::Range<usize>], l: &Line) -> bool {
    ranges.iter().any(|range| range.start < l.end && l.end < range.end)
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

/// Lines with something in their way: so many are parted in two, so wide each, and the rest are whole. With the rooms
/// it is said which of them another follows at its height.
fn parted(count: usize, [left, right]: [f64; 2], width: f64) -> (Vec<Room>, Vec<usize>) {
    let two = [Room { x: 0.0, width: left }, Room { x: width - right, width: right }];
    let rooms = (0..count).flat_map(|_| two).chain(wide(width)).collect();
    (rooms, (0..count).map(|n| n * 2).collect())
}

/// Whether a line ends within a word, between two of its letters.
fn ends_in_a_word(m: &Measured, l: &Line) -> bool {
    let text = &m.ready.text;
    let is_letter = |c: Option<char>| c.is_some_and(char::is_alphabetic);
    l.end > l.start
        && l.end == l.next
        && is_letter(text[..l.end].chars().next_back())
        && is_letter(text[l.end..].chars().next())
}

#[test]
fn no_word_is_divided_from_one_part_of_a_line_to_the_other() {
    let (mut before, mut after) = (0, 0);
    for (text, lang) in [(ENGLISH, "en"), (NORWEGIAN, "nb")] {
        for align in [Align::Justified, Align::Start] {
            let of = |hyphenate: bool| Look { hyphenate, align, language: Some(lang.into()), ..look() };
            let (m, never) = (measured(text, of(true)), measured(text, of(false)));
            for left in (64..150).step_by(9).map(f64::from) {
                let (rooms, followed) = parted(7, [left, 170.0 - left], 230.0);
                let said = Want { followed: &followed, ..want(&rooms) };
                let lines = m.lines(&said);
                covers(&m, &lines);
                for (n, l) in lines.iter().enumerate() {
                    assert!(
                        !(followed.contains(&n) && ends_in_a_word(&m, l)),
                        "{left}: {n} {:?}",
                        &text[l.start..l.end]
                    );
                    // It is left empty only where the word that comes next has no room in it.
                    let next = text[l.next..].split(' ').next().unwrap();
                    let word = measured(next, of(true)).wants().0;
                    assert!(
                        !l.is_left_empty() || (followed.contains(&n) && word > l.room.width - 3.0),
                        "{left}: {next}"
                    );
                }
                after += lines.iter().filter(|l| ends_in_a_word(&m, l)).count();
                let as_if_whole = m.lines(&want(&rooms));
                before += followed.iter().filter(|&&n| as_if_whole.get(n).is_some_and(|l| l.hyphen)).count();
                // Where no words are divided, and each has room, all is as if nothing were said of it.
                if never.wants().0 <= left.min(170.0 - left) {
                    assert_eq!(never.lines(&said), never.lines(&want(&rooms)), "{left}");
                }
            }
        }
    }
    // Else words would be, and at the end of a whole line and of the last part of one they are.
    assert!(before > 20 && after > 20, "{before} {after}");
}

#[test]
fn a_part_of_a_line_that_a_word_has_no_room_in_is_left_empty() {
    let text = "Extraordinarily, the well-known characteristics of an owl are seen.";
    let words = |m: &Measured, lines: &[Line]| -> Vec<String> {
        lines.iter().map(|l| format!("{}{}", &m.ready.text[l.start..l.end], if l.hyphen { "-" } else { "" })).collect()
    };
    let set = |text: &str, look: Look, say: &dyn Fn(&mut Ready), [left, right]: [f64; 2]| {
        let look = Arc::new(look);
        let mut r = Ready::new(look.clone());
        r.words(text, &look, 0);
        say(&mut r);
        let m = Measured::new(r.done());
        let (rooms, followed) = parted(3, [left, right], 300.0);
        let lines = m.lines(&Want { followed: &followed, ..want(&rooms) });
        covers(&m, &lines);
        words(&m, &lines)
    };
    let nothing = |_: &mut Ready| {};
    for hyphenate in [true, false] {
        let of = || Look { hyphenate, align: Align::Start, ..look() };
        // The first word has no room in the first part of the line, and stands in the next.
        let lines = set(text, of(), &nothing, [50.0, 120.0]);
        assert_eq!(lines[..2], ["", "Extraordinarily, the well-"], "{hyphenate}");
        // A word that has a hyphen of its own may part there.
        let lines = set("The well-known owl", of(), &nothing, [50.0, 120.0]);
        assert_eq!(lines, ["The well-", "known owl"], "{hyphenate}");
        // Where a word may be divided, as the writer said, it is not from the one part to the other.
        let may = |r: &mut Ready| r.places.divided.push((0..15, vec![5]));
        assert_eq!(set(text, of(), &may, [50.0, 120.0])[..2], ["", "Extraordinarily, the well-"], "{hyphenate}");
        let soft = set("Extra\u{ad}ordinarily, the owl", of(), &nothing, [50.0, 120.0]);
        assert_eq!(soft[..2], ["", "Extra\u{ad}ordinarily, the owl"], "{hyphenate}");
        // But where they had the line end there, it does.
        let must = |r: &mut Ready| r.places.ends.push(5);
        let lines = set(text, of(), &must, [50.0, 120.0]);
        assert!(lines[0] == "Extra-" && lines[1].starts_with("ordinarily, the"), "{hyphenate}: {lines:?}");
        // One with no room in either is divided at the end of the line.
        let lines = set(text, of(), &nothing, [40.0, 60.0]);
        assert!(lines[0].is_empty() && lines[1].ends_with('-') && lines[1].len() > 4, "{hyphenate}: {lines:?}");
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
        tabs: vec![Tab { at: 0.0, align: Align::End, fill: ".".into(), past: false }],
        ..look()
    };
    let plain = Look { tabs: vec![Tab { align: Align::End, ..Tab::default() }], ..look.clone() };
    let m = measured("The owl\t7", plain);
    let set = m.set(&whole(&m, 300.0)[0]);
    let begins = |bit: &Bit| if let Bit::Text { x, item, .. } = bit { Some((*x, item.text.to_string())) } else { None };
    let words: Vec<(f64, String)> = set.bits.iter().filter_map(begins).collect();
    assert!(words.len() == 2 && words[1].1 == "7" && words[1].0 > 290.0, "{words:?}");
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
fn what_finds_no_room_at_a_tab_ends_at_its_place_on_the_next_line() {
    let end = Tab { at: 200.0, align: Align::End, ..Tab::default() };
    let start = Tab { at: 30.0, ..Tab::default() };
    // Where the last line begins, what stands on it, and where that ends.
    let last = |text: &str, tabs: Vec<Tab>, hanging: f64| {
        let more = Look { align: Align::Start, hang: 0.0, hyphenate: false, indent_hanging: hanging, tabs, ..look() };
        let m = measured(text, more);
        let lines = whole(&m, 200.0);
        assert_eq!(lines.len(), 2, "{text:?}");
        let set = m.set(&lines[1]);
        let word = set.places.iter().find(|p| p.start > text.rfind('\t').unwrap()).unwrap().x;
        (word, lines[1].room.x + set.start + set.width)
    };
    let verse = "Love-thoughts lie rich when canopied with";
    for hanging in [0.0, 21.0] {
        for between in ["\t", " \t", "\t\t"] {
            for tabs in [vec![end.clone()], vec![start.clone(), end.clone()]] {
                let (word, ends) = last(&format!("{verse}{between}Exeunt"), tabs, hanging);
                assert!(word > 100.0 && (ends - 200.0).abs() < 0.02, "{between:?} {hanging} {word} {ends}");
            }
        }
        // What only begins at its place begins its line, as every other word.
        let (word, _) = last(&format!("{verse}\tExeunt"), vec![start.clone()], hanging);
        assert!(word.abs() < 0.02, "{word}");
    }
}

#[test]
fn the_dots_of_all_lines_stand_under_each_other() {
    let tab = Tab { align: Align::End, fill: ".".into(), past: true, ..Tab::default() };
    let look = Look { align: Align::Start, hang: 0.0, indent_end: 30.0, tabs: vec![tab], ..look() };
    let dots = |text: &str, width: f64| {
        let m = measured(text, look.clone());
        let lines = whole(&m, width - 30.0);
        let set = m.set(lines.last().unwrap());
        let dots = set.bits.iter().find_map(|bit| match bit {
            Bit::Text { x, item, .. } if item.text.starts_with('.') => Some((*x, item.clone())),
            _ => None,
        });
        let (mut x, item) = dots.expect("no dots");
        let mut at = Vec::new();
        for glyph in &item.glyphs {
            at.push(x);
            x += glyph.x_advance.get() * item.size.to_pt();
        }
        let number = set.places.last().unwrap();
        assert!((number.x + number.width - width).abs() < 0.02, "the number is at the side, past the indent");
        let begins = set.places.iter().find(|p| p.start > text.find('\t').unwrap()).unwrap().x;
        assert!(x < begins + 0.02, "and clear of the dots");
        at
    };
    let (one, other) = (dots("The owl\t7", 300.0), dots("A chapter with a longer name\t123", 300.0));
    assert!(one.len() > other.len() && other.len() > 10);
    assert!(other.iter().all(|x| one.iter().any(|one| (one - x).abs() < 0.02)));
}

#[test]
fn what_stands_at_a_tab_takes_no_room_of_what_stands_before_it() {
    let tab = Tab { align: Align::End, past: true, ..Tab::default() };
    let first = Tab { at: 30.0, ..Tab::default() };
    let long = "1\tThe owl of Athena looked out over a sleeping city and its battlements\t123";
    let lines = |end: f64| {
        let look = Look {
            align: Align::Start,
            indent_end: end,
            hyphenate: false,
            tabs: vec![first.clone(), tab.clone()],
            ..look()
        };
        let m = measured(long, look);
        let set = |line: &Line| {
            let set = m.set(line);
            // How far what stands before the last tab reaches, and the whole line.
            let upto = m.ready.text[line.start..line.end].rfind('\t').filter(|at| *at > 2).map(|at| line.start + at);
            let before = set.places.iter().filter(|p| upto.is_none_or(|at| p.start < at)).map(|p| p.x + p.width);
            (before.fold(0.0, f64::max), set.start + set.width)
        };
        whole(&m, 200.0).iter().map(set).collect::<Vec<_>>()
    };
    for end in [0.0, 24.0] {
        let lines = lines(end);
        assert!(lines.len() > 1);
        assert!(lines.iter().all(|line| line.0 < 200.5), "{lines:?}");
        assert!((lines.last().unwrap().1 - 200.0 - end).abs() < 0.02, "{lines:?}");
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
    r.thing(Thing { frame, key: 1, room: [0.0; 2], fonts: None }, &plain, 18);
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

/// Where text would stand that is not written, there are grey lines, and nothing of the letter that says so.
#[test]
fn words_that_are_not_written_are_one_grey_line_on_each_line() {
    use typst::layout::{Abs, Frame, FrameItem, Size};
    use typst::visualize::Geometry;
    let grey = |letters: usize| UNWRITTEN.to_string().repeat(letters);
    let words = format!("Page 7 {} {} {} end", grey(5), grey(3), grey(8));
    let of = measured(&words, look());
    let mut frame = Frame::hard(Size::new(Abs::pt(500.0), Abs::pt(40.0)));
    let line = &of.lines(&want(&wide(500.0)))[0];
    of.set(line).onto(&mut frame, 10.0, 20.0);
    let (mut written, mut lines) = (String::new(), Vec::new());
    for (at, item) in frame.items() {
        match item {
            FrameItem::Text(item) => written.push_str(&item.text),
            FrameItem::Shape(shape, _) => {
                let Geometry::Rect(size) = shape.geometry else { panic!("{shape:?}") };
                lines.push((at.x.to_pt(), at.y.to_pt(), size));
            }
            _ => {}
        }
    }
    assert_eq!(written.split_whitespace().collect::<Vec<_>>(), ["Page", "7", "end"]);
    let [(x, y, size)] = lines[..] else { panic!("{lines:?}") };
    // It stands on the line, after the words before it, and is no higher than small letters.
    assert!(x > 30.0 && size.x.to_pt() > 40.0 && (y + size.y.to_pt() - 20.0).abs() < 0.01 && size.y.to_pt() < 7.0);
}

/// A paragraph of which something was asked.
fn wished(text: &str, look: &Look, wishes: &[Wish]) -> Measured {
    let look = Arc::new(look.clone());
    let mut r = Ready::new(look.clone());
    r.words(text, &look, 0);
    r.places.wishes = wishes.to_vec();
    Measured::new(r.done())
}

/// The line of some that has a place.
fn with(lines: &[Line], at: usize) -> Line {
    *lines.iter().find(|l| l.start <= at && at < l.next).unwrap()
}

#[test]
fn a_line_that_was_asked_to_be_looser_or_tighter_is_so_wherever_it_can_be() {
    let (mut asked, mut done, mut open) = (0, 0, 0);
    // As the text of the plain design, in columns that a book may have.
    let look = || Look { letter_min: 0.01, letter_max: 0.012, ..look() };
    for text in [ENGLISH, NORWEGIAN] {
        for width in (200..380).step_by(4) {
            let room = f64::from(width);
            let usual = measured(text, look());
            let lines = whole(&usual, room);
            for line in lines.iter().filter(|l| !l.last) {
                let (range, than) = (line.start..line.end, line.ratio);
                let middle = line.start.midpoint(line.end);
                for what in [Wished::Wider { than, room }, Wished::Closer { than, room }] {
                    let wider = matches!(what, Wished::Wider { .. });
                    // Asked of lines that one would ask it of.
                    if (wider && than > -0.4) || (!wider && than < 0.7) {
                        continue;
                    }
                    let m = wished(text, &look(), &[Wish { range: range.clone(), what }]);
                    let now = whole(&m, room);
                    covers(&m, &now);
                    assert!(now.iter().all(|l| !l.too_full()), "{width}: {now:?}");
                    let is = with(&now, middle).ratio;
                    if std::env::var_os("SHOW").is_some() {
                        let of = |lines: &[Line]| {
                            lines
                                .iter()
                                .map(|l| format!("{:.2}{}", l.ratio, if l.hyphen { "-" } else { "" }))
                                .collect::<Vec<_>>()
                                .join(" ")
                        };
                        println!("{width} {wider} {than:.2} -> {is:.2}: {} | {}", of(&lines), of(&now));
                    }
                    asked += 1;
                    done += usize::from(if wider { is > than + 0.04 } else { is < than - 0.04 });
                    open += usize::from(
                        now.iter().any(|l| !l.last && l.ratio > 2.4) && lines.iter().all(|l| l.last || l.ratio < 1.5),
                    );
                    // In a room of another width it is of no account.
                    assert_eq!(whole(&m, room + 1.0), whole(&usual, room + 1.0));
                }
            }
        }
    }
    println!("{done} of {asked} as they were asked, {open} with a line too open for it");
    assert!(asked > 40 && done * 10 >= asked * 9, "{done} of {asked}");
    assert!(open * 10 <= asked, "{open} of {asked}");
}

#[test]
fn the_spaces_of_a_line_that_is_not_justified_are_made_wider_themselves() {
    for align in [Align::Start, Align::Middle, Align::End, Align::Justified] {
        let l = Look { align, hang: 0.0, ..look() };
        let usual = measured(ENGLISH, l.clone());
        let lines = whole(&usual, 240.0);
        let last = *lines.last().unwrap();
        let ask = |than: f64, wider: bool| {
            let room = 240.0;
            let what = if wider { Wished::Wider { than, room } } else { Wished::Closer { than, room } };
            let m = wished(ENGLISH, &l, &[Wish { range: last.start..last.end, what }]);
            let now = whole(&m, 240.0);
            assert_eq!(now.iter().map(|l| l.end).collect::<Vec<_>>(), lines.iter().map(|l| l.end).collect::<Vec<_>>());
            let set = m.set(now.last().unwrap());
            (set.width, set.start, now.last().unwrap().loose)
        };
        let (was, start) = (usual.set(&last).width, usual.set(&last).start);
        let (wider, from, loose) = ask(0.0, true);
        assert!(wider > was + 0.4 && loose == 0.25, "{align:?}: {was} {wider}");
        assert!(ask(loose, true).0 > wider + 0.4, "asked again, it is more");
        assert!(ask(0.0, false).0 < was - 0.1);
        // It still stands at its side, or in the middle.
        match align {
            Align::End => assert!((from + wider - start - was).abs() < 0.01),
            Align::Middle => assert!((2.0 * from + wider - 2.0 * start - was).abs() < 0.01),
            _ => assert_eq!(from, start),
        }
    }
}

#[test]
fn words_that_are_kept_as_a_line_stay_one_whatever_is_written_before_them() {
    let l = look();
    let m = measured(ENGLISH, l.clone());
    let line = whole(&m, 240.0)[2];
    let kept = &ENGLISH[line.start..line.end];
    let (mut held, mut hyphen) = (0, 0);
    for words in ["", "So ", "It is said that ", "It is said by some, who should have known it, that ", "Well then, "] {
        let text = format!("{words}{ENGLISH}");
        let range = words.len() + line.start..words.len() + line.end;
        let m = wished(&text, &l, &[Wish { range, what: Wished::Line }]);
        for width in [240.0, 244.0, 250.0] {
            let lines = whole(&m, width);
            covers(&m, &lines);
            held += usize::from(lines.iter().any(|l| &text[l.start..l.end] == kept));
            hyphen += usize::from(lines.iter().any(Line::too_full));
        }
        // Where there is no room for them they are divided as any others.
        assert!(whole(&m, 120.0).iter().all(|l| !l.too_full()));
    }
    assert_eq!((held, hyphen), (15, 0));
}

#[test]
fn a_space_can_be_so_much_wider_than_it_would_be() {
    let l = Arc::new(Look { align: Align::Start, ..look() });
    let set = |wider: f64| {
        let mut r = Ready::new(l.clone());
        r.words("one two three", &l, 0);
        if wider != 0.0 {
            r.places.wider.insert(3, wider);
        }
        let m = Measured::new(r.done());
        let line = whole(&m, 200.0)[0];
        let places = m.set(&line).places;
        [3, 7].map(|at| places.iter().find(|p| p.start == at).unwrap().width)
    };
    let usual = set(0.0);
    assert!((set(1.5)[0] - usual[0] - 1.5).abs() < 1e-9 && set(1.5)[1] == usual[1]);
    assert!(set(-50.0)[0] > 0.0);
}

#[test]
fn a_paragraph_comes_to_a_line_more_or_fewer_where_it_can_give() {
    // Over many widths, a paragraph is asked for a line fewer and a line more: where it comes to that, its spaces are
    // no further from their best than they may be, and it is no more than one part in a hundred closer or wider.
    let m = measured(&format!("{ENGLISH} {ENGLISH}"), Look { align: Align::Justified, ..look() });
    let (mut fewer, mut more, mut widths) = (0, 0, 0);
    for width in (220..=340).step_by(6).map(f64::from) {
        widths += 1;
        let rooms = wide(width);
        let as_it_is = m.lines(&want(&rooms)).to_vec();
        for by in [-1, 1] {
            let given = m.lines(&Want { more: by, ..want(&rooms) }).to_vec();
            covers(&m, &given);
            if given.len() == as_it_is.len() {
                // It could not be done, and the paragraph is as it would be.
                assert_eq!(given, as_it_is, "at {width}");
                continue;
            }
            assert_eq!(given.len() as i32, as_it_is.len() as i32 + by, "at {width}");
            let worst = |lines: &[Line]| lines.iter().filter(|l| !l.last).map(|l| l.ratio.abs()).fold(0.0, f64::max);
            assert!(worst(&given) <= worst(&as_it_is).max(1.0) + 1e-6, "at {width}");
            assert!(given.iter().all(|l| !l.too_full() && l.gives <= 0.012 + 1e-9), "at {width}");
            if by < 0 { fewer += 1 } else { more += 1 }
        }
    }
    // Most paragraphs of some length can give a line one way or the other.
    assert!(fewer + more >= widths / 2, "{fewer} fewer and {more} more of {widths}");
    // A paragraph that is not asked for more is as it was.
    assert_eq!(m.lines(&Want { more: 0, ..want(&wide(300.0)) }).to_vec(), whole(&m, 300.0));
}

#[test]
fn no_line_begins_after_it_ends() {
    let look = Arc::new(look());
    let formula = || {
        let frame = typst::layout::Frame::soft(typst::layout::Size::splat(typst::layout::Abs::pt(10.0)));
        Thing { frame, key: 1, room: [0.0; 2], fonts: None }
    };
    let set = |words: &str, thing: bool, count: usize| {
        let mut r = Ready::new(look.clone());
        if thing {
            r.thing(formula(), &look, 0);
        }
        r.words(words, &look, u32::from(thing));
        let m = Measured::new(r.done());
        let lines = whole(&m, 200.0);
        covers(&m, &lines);
        assert_eq!(lines.len(), count, "{words:?}: {lines:?}");
        for line in &lines {
            assert!(line.start <= line.end && line.end <= line.next, "{words:?}: {line:?}");
            m.reach(line);
            m.set(line);
        }
    };
    for thing in [false, true] {
        // Two breaks at the end, of which the first ends a line and the other stands on one of its own.
        set("x\n\n", thing, 2);
        set("x\n\n\n", thing, 3);
        set("שלום\n\n", thing, 2);
    }
}

/// What waits for the pages stands whole on a line, and no line ends within it: neither where a word of what stands in
/// its stead may be divided, nor after a dash there. Else it would be found on no line, and never be put in.
#[test]
fn no_line_ends_within_what_waits_for_the_pages() {
    let look = Arc::new(look());
    for instead in ["The\u{a0}transformation\u{a0}of\u{a0}it", "000–000", "continued\u{a0}on\u{a0}page\u{a0}000"] {
        for before in ["See ", "See", "It is told in the "] {
            let mut r = Ready::new(look.clone());
            r.words(before, &look, 0);
            r.field(instead, Late::Page, &look, before.len() as u32, Came::Thing);
            r.words(" and more of it there.", &look, before.len() as u32 + 1);
            let m = Measured::new(r.done());
            let field = m.ready.fields[0].range.clone();
            for width in [40.0, 60.0, 90.0] {
                let lines = whole(&m, width);
                covers(&m, &lines);
                let is_whole = |l: &Line| l.start <= field.start && field.end <= l.end;
                assert!(lines.iter().any(is_whole), "{instead} in {width}: {lines:?}");
            }
        }
    }
}

#[test]
fn a_sentence_ends_with_the_signs_of_greek_and_of_chinese_and_japanese_too() {
    for ends in ["He left.", "«Left?»", "(so…)", "τί λέγεις;", "τί λέγεις\u{37e}", "「行く。」", "『何？』）"]
    {
        assert!(ends_a_sentence(ends), "{ends}");
    }
    for goes_on in ["He left;", "ἦλθε·", "so:", "「行く」", ";"] {
        assert!(!ends_a_sentence(goes_on), "{goes_on}");
    }
}
