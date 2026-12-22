mod book; mod engine; mod flow; mod out; mod edition; mod magazine; mod changes;
use engine::*;
/// A text as `text/prepare.py` wrote it, into paragraphs: {s:…} are marks in the margin, {n:…} notes.
pub fn read(path: &str, styles: [usize; 3], first_id: u32) -> (Vec<Para>, Vec<Para>) {
    let t = std::fs::read_to_string(path).unwrap(); let (mut ps, mut ns) = (vec![], vec![]); let mut id = first_id; let mut waiting: Vec<(usize, usize, String)> = vec![];
    let mut add = |ps: &mut Vec<Para>, style, s: &str, waiting: &mut Vec<(usize, usize, String)>| {
        let mut p = Para { id, style, plain: String::new(), runs: vec![], notes: vec![], marks: vec![], key: 0 }; id += 1; let mut rest = s;
        while let Some(i) = rest.find('{') { p.plain += &rest[..i]; let j = rest[i..].find('}').unwrap() + i; let (k, v) = (&rest[i + 1..i + 2], &rest[i + 3..j]);
            if k == "s" { p.marks.push((p.plain.len(), v.to_owned())) } else { let a = p.plain.len(); p.plain += v; p.runs.push((a..p.plain.len(), Kind::Super)); waiting.push((ps.len(), a, v.to_owned())); }
            rest = &rest[j + 1..]; }
        p.plain += rest; while p.plain.ends_with(' ') { p.plain.pop(); } p.rekey(); ps.push(p);
    };
    for l in t.lines() { let (k, v) = l.split_once('\t').unwrap(); match k {
        "C" => { let (a, b) = v.split_once('\t').unwrap(); add(&mut ps, styles[1], a, &mut waiting); add(&mut ps, styles[2], b, &mut waiting); }
        "P" => add(&mut ps, styles[0], v, &mut waiting),
        _ => { let (n, v) = v.split_once('\t').unwrap(); if let Some(i) = waiting.iter().rposition(|w| w.2 == n) { let (p, off, _) = waiting.remove(i);
            let mut q = Para { id: 1_000_000 + ns.len() as u32, style: 0, plain: format!("{n}. {v}"), runs: vec![], notes: vec![], marks: vec![], key: 0 }; q.rekey(); ps[p].notes.push((off, ns.len())); ps[p].notes.sort(); ns.push(q); } }
    } }
    (ps, ns)
}
fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(String::as_str) { Some("edition") => edition::run(), Some("magazine") => magazine::run(), Some("book") => changes::run(), Some("typst") => changes::typst(), _ => println!("edition, magazine, book or typst") }
}
