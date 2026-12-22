//! What is asked of Pandoc before a document is read into paragraphs: what
//! the reference style makes of its citations, with the works each
//! bibliography lists, and its formulas as Typst writes them. Nothing is
//! asked where there is none.
//!
//! Citations are worked out for each bibliography by themselves, which are
//! those under the element that it stands under and under no other
//! bibliography further in: so their numbers, their *ibid.* and the letters
//! after a year begin anew there (record 0182). One further out lists what
//! is cited under those within it too, without working those citations out.

use std::collections::{HashMap, HashSet, VecDeque};
use std::hash::{DefaultHasher, Hash, Hasher};
use std::path::Path;
use std::sync::atomic::AtomicBool;
use std::sync::{Arc, Mutex, OnceLock};

use serde_json::{Map, Value, json};

use super::made::Details;
use super::order::Stretch;
use crate::document::bibliography::{Bibliography, gather};
use crate::document::breaks;
use crate::document::kinds;
use crate::document::pandoc::{Converter, meta_bool, meta_string};
use crate::document::{Block, Document, Inline, walk};
use crate::error::{Error, IoContext, Result};
use crate::export::asked::{self, Turned};
use crate::export::tools::Tools;
use crate::fsutil::write_atomic;
use crate::library::Library;
use crate::templates::GeneratedPart;
use crate::tr;

/// What a document is read with.
pub struct Means<'a> {
    pub tools: &'a Tools,
    pub resources: &'a Path,
    pub library: Option<&'a Library>,
    /// The folder the files of pictures are in.
    pub pictures: Option<&'a Path>,
    /// The file of the reference style.
    pub style: &'a Path,
    /// Where files for Pandoc may be put.
    pub work: &'a Path,
    pub stop: &'a AtomicBool,
}

/// A work as a bibliography has it.
#[derive(Debug)]
pub struct Listed {
    pub key: Arc<str>,
    /// What the style writes of it, in Pandoc's tree.
    pub words: Vec<Value>,
}

/// What was answered.
#[derive(Debug, Default)]
pub struct Asked {
    /// What the style wrote of a citation, by where the citation stands in
    /// memory, and the bibliography that has its works, by the number of its element.
    citations: HashMap<*const Inline, (Value, Option<usize>)>,
    /// What each bibliography has, by the number of its element.
    lists: HashMap<usize, Arc<Answer>>,
    formulas: HashMap<(bool, String), Turned>,
    /// The works cited that nothing is known of.
    pub missing: Vec<String>,
    /// What there is to say of it to the writer.
    pub said: Vec<String>,
    /// How many bibliographies Pandoc was asked to work out, and not found among what it answered before.
    pub asked: usize,
}

impl Asked {
    /// What the reference style wrote of a citation, in Pandoc's tree: words,
    /// or a note. Nothing for one whose works are not found.
    pub fn citation(&self, citation: &Inline) -> Option<&[Value]> {
        self.citations.get(&std::ptr::from_ref(citation))?.0.as_array().map(Vec::as_slice)
    }

    /// The bibliography that the works of a citation are listed in, by the number of its element.
    pub fn listed(&self, citation: &Inline) -> Option<usize> {
        self.citations.get(&std::ptr::from_ref(citation))?.1
    }

    /// The works that the bibliography which an element is has, in their order.
    pub fn works(&self, element: usize) -> impl ExactSizeIterator<Item = &Listed> {
        self.lists.get(&element).map_or(&[][..], |answer| &answer.works).iter()
    }

    /// A formula as Typst writes it; nothing where it could not be read.
    pub fn formula(&self, display: bool, tex: &str) -> Option<&str> {
        let (typst, problem) = self.formulas.get(&(display, asked_as(tex)))?;
        problem.is_none().then_some(typst.as_str())
    }

    /// The parts of a formula between the places where the writer said that
    /// it may break, each as Typst writes it: nothing where it has no such
    /// places, or one of its parts could not be read by itself.
    pub fn parts(&self, display: bool, tex: &str) -> Option<Vec<&str>> {
        let parts = breaks::parts(tex);
        if parts.len() < 2 {
            return None;
        }
        parts.into_iter().map(|part| self.formula(display, part)).collect()
    }
}

/// What is asked of a formula: what was written, without the places where it may break, which Pandoc does not read
/// everywhere and which the formula is set by apart.
fn asked_as(tex: &str) -> String {
    breaks::unmarked(tex).trim().to_owned()
}

/// Goes through what is printed of an element, every line of text and every
/// block, in the order it is read in.
fn through<'a>(s: &Stretch<'a>, doc: &Document, line: &mut dyn FnMut(&'a [Inline]), tex: &mut dyn FnMut(&str)) {
    if let Some(heading) = s.heading {
        line(heading);
    }
    // A note to oneself is in no document.
    let draft = std::cell::Cell::new(false);
    walk(
        s.blocks,
        &mut |block| {
            draft.set(matches!(block, Block::Paragraph { name, .. } if kinds::facts(name, &doc.kinds).base == "draft"));
            if let Block::Equation { tex: written, .. } = block {
                tex(written);
            }
        },
        &mut |content| {
            if !draft.get() {
                line(content);
            }
        },
    );
}

/// Asks for all there is to ask for.
pub fn ask(doc: &Document, stretches: &[Stretch], means: &Means) -> Result<Asked> {
    let mut wanted: Vec<(bool, String)> = Vec::new();
    let mut lines: Vec<Vec<&[Inline]>> = Vec::new();
    let mut display = Vec::new();
    fn inline(line: &[Inline], wanted: &mut Vec<(bool, String)>) {
        for i in line {
            match i {
                Inline::Math { tex } => wanted.push((false, tex.trim().to_owned())),
                Inline::Footnote { content, .. } => inline(content, wanted),
                _ => {}
            }
        }
    }
    for stretch in stretches {
        let mut here = Vec::new();
        through(stretch, doc, &mut |line| here.push(line), &mut |tex| display.push((true, tex.trim().to_owned())));
        here.iter().for_each(|line| inline(line, &mut wanted));
        // The title that a title page prints stands nowhere else.
        if stretch.makes {
            inline(Details::of(stretch, doc).title, &mut wanted);
        }
        lines.push(here);
    }
    wanted.extend(display);
    // Those that may break, as they were written; and all as they are asked for.
    let marked: Vec<(bool, String)> = wanted.iter().filter(|(_, tex)| tex.contains(breaks::MARK)).cloned().collect();
    wanted.iter_mut().for_each(|(_, tex)| *tex = asked_as(tex));
    wanted.retain(|(_, tex)| !tex.is_empty());
    let mut seen = HashSet::new();
    wanted.retain(|w| seen.insert(w.clone()));
    // The parts of a formula that may break are set each by itself: what keeps one of them from being read is
    // nothing to say to the writer, as the formula is then set whole.
    let parts = marked.iter().flat_map(|(display, tex)| {
        let parts = breaks::parts(tex);
        let parts = if parts.len() > 1 { parts } else { Vec::new() };
        parts.into_iter().map(|part| (*display, asked_as(part)))
    });
    let parts: Vec<(bool, String)> = parts.filter(|part| seen.insert(part.clone())).collect();
    let all = [&wanted[..], &parts[..]].concat();
    let formulas = asked::turned(means.tools, means.resources, &all, means.stop)?;
    let mut out = Asked { said: asked::unread(&wanted, &formulas), formulas, ..Default::default() };
    citations(doc, stretches, &lines, means, &mut out)?;
    Ok(out)
}

/// The citations that are worked out by themselves, and who lists them.
#[derive(Default)]
struct Range<'a> {
    /// The element that they are cited in or under; none for the document.
    of: Option<usize>,
    /// The bibliographies there, by the numbers of their elements: each has the same works.
    lists: Vec<usize>,
    /// The citations, and what they are made in.
    cites: Vec<*const Inline>,
    blocks: Vec<Value>,
    /// The works cited, by their keys, in their order.
    cited: Vec<&'a str>,
    /// Those that are listed too, as they are cited under a bibliography further in.
    also: Vec<&'a str>,
}

/// Each bibliography with what it is about. What none is over stands first.
fn ranges<'a>(stretches: &[Stretch], over: &[Option<usize>]) -> Vec<Range<'a>> {
    let mut out = vec![Range::default()];
    for (n, stretch) in stretches.iter().enumerate() {
        if GeneratedPart::of_kind(stretch.as_.unwrap_or_default()) != Some(GeneratedPart::Bibliography) {
            continue;
        }
        match out.iter_mut().find(|range| range.of == over[n]) {
            Some(range) => range.lists.push(n),
            None => out.push(Range { of: over[n], lists: vec![n], ..Range::default() }),
        }
    }
    out
}

/// What was answered of one range.
#[derive(Debug, Default)]
struct Answer {
    /// What was made of each citation, in their order.
    cites: Vec<Value>,
    works: Vec<Listed>,
}

/// What was answered, by all that was asked, what was used last in front.
type Answered = VecDeque<(u64, Arc<Answer>)>;

/// So many answers are remembered for each bibliography of a document: a
/// text is changed far oftener than what it cites, and writers go back. In
/// the tests one program makes many documents at once, and each would push
/// out what was answered for the others.
const REMEMBERED: usize = if cfg!(test) { 1000 } else { 8 };

/// How many are asked for at once.
const AT_ONCE: usize = 4;

fn remembered() -> std::sync::MutexGuard<'static, Answered> {
    static ANSWERED: OnceLock<Mutex<Answered>> = OnceLock::new();
    ANSWERED.get_or_init(Default::default).lock().unwrap_or_else(|e| e.into_inner())
}

/// Has the citations made, each a paragraph of its own, but those of a note
/// together in a note with its words: what a style writes of a work depends
/// on what was cited before it, on whether that was in the same note, and on
/// whether words of the note stand before it. Notes that cite nothing are
/// among them, since they are counted too.
fn citations(
    doc: &Document,
    stretches: &[Stretch],
    lines: &[Vec<&[Inline]>],
    means: &Means,
    out: &mut Asked,
) -> Result<()> {
    let bibliography = gather(doc, means.library);
    if bibliography.keys.is_empty() {
        out.missing = bibliography.missing;
        return Ok(());
    }
    let keys = &bibliography.keys;
    let converter =
        Converter { keys, language: doc.language.as_deref(), begins: Default::default(), extras: Default::default() };
    let over = over(stretches);
    let about = |n: usize| std::iter::successors(Some(n), |&n| over[n]);
    let mut ranges = ranges(stretches, &over);
    for (n, lines) in lines.iter().enumerate() {
        // The nearest bibliography over it is the one they belong to.
        let range = about(n).find_map(|of| ranges.iter().position(|range| range.of == Some(of))).unwrap_or(0);
        let range = &mut ranges[range];
        for inline in lines.iter().copied().flatten() {
            let within = match inline {
                Inline::Citation { .. } => std::slice::from_ref(inline),
                Inline::Footnote { content, .. } if !content.is_empty() => content,
                _ => continue,
            };
            let before = range.cites.len();
            for inline in within {
                let Inline::Citation { items, .. } = inline else { continue };
                let known: Vec<&str> = items.iter().filter_map(|i| keys.get(&i.id)).map(String::as_str).collect();
                if !known.is_empty() {
                    range.cites.push(inline);
                    range.cited.extend(known);
                }
            }
            if range.cites.len() > before || matches!(inline, Inline::Footnote { .. }) {
                range.blocks.push(json!({"t": "Para", "c": converter.inlines(std::slice::from_ref(inline))}));
            }
        }
    }
    let once = |keys: &mut Vec<&str>, not: &[&str]| {
        let mut seen: HashSet<String> = not.iter().map(|key| (*key).to_owned()).collect();
        keys.retain(|key| seen.insert((*key).to_owned()));
    };
    ranges.iter_mut().for_each(|range| once(&mut range.cited, &[]));
    for n in 0..ranges.len() {
        if ranges[n].lists.is_empty() {
            continue;
        }
        let of = ranges[n].of;
        let is_within = |range: &&Range| {
            range.of != of && (of.is_none() || range.of.is_some_and(|m| about(m).any(|m| Some(m) == of)))
        };
        let mut also: Vec<&str> = ranges.iter().filter(is_within).flat_map(|range| range.cited.clone()).collect();
        once(&mut also, &ranges[n].cited);
        ranges[n].also = also;
    }
    ranges.retain(|range| !range.cites.is_empty() || !range.also.is_empty());

    let style = std::fs::read(means.style).ok();
    let asks: Vec<Ask> = ranges.iter_mut().map(|range| Ask::of(range, doc, means, &bibliography, &style)).collect();
    let before = asks.iter().map(|ask| {
        let mut kept = remembered();
        let at = kept.iter().position(|a| a.0 == ask.key)?;
        let found = kept.remove(at)?;
        kept.push_front(found.clone());
        Some(found.1)
    });
    let mut answers: Vec<Option<Arc<Answer>>> = before.collect();
    let new: Vec<usize> = (0..asks.len()).filter(|&n| answers[n].is_none()).collect();
    out.asked = new.len();
    if !new.is_empty() {
        std::fs::create_dir_all(means.work).context(|| tr!("io-creating", path = means.work))?;
    }
    // Pandoc alone is asked from other threads, and nothing of the document.
    let (tools, of, work, stop) = (means.tools, means.style, means.work, means.stop);
    for some in new.chunks(AT_ONCE) {
        let made: Vec<Result<Answer>> = std::thread::scope(|scope| {
            let ask = |&n: &usize| {
                let ask = &asks[n];
                scope.spawn(move || ask.answer(n, tools, of, work, stop))
            };
            let asked: Vec<_> = some.iter().map(ask).collect();
            let stopped = || Err(Error::invalid(tr!("program-failed", program = "Pandoc", message = "no document")));
            asked.into_iter().map(|made| made.join().unwrap_or_else(|_| stopped())).collect()
        });
        for (&n, made) in some.iter().zip(made) {
            let made = Arc::new(made?);
            let mut kept = remembered();
            kept.push_front((asks[n].key, made.clone()));
            kept.truncate(REMEMBERED * asks.len());
            answers[n] = Some(made);
        }
    }
    for (range, answer) in ranges.into_iter().zip(answers.into_iter().flatten()) {
        if answer.cites.len() == range.cites.len() {
            let list = range.lists.first().copied();
            out.citations.extend(range.cites.into_iter().zip(answer.cites.iter().map(|made| (made.clone(), list))));
        } else {
            let (asked, answered) = (range.cites.len(), answer.cites.len());
            tracing::error!(asked, answered, "the citations are not those asked for");
        }
        out.lists.extend(range.lists.into_iter().map(|list| (list, answer.clone())));
    }
    out.missing = bibliography.missing;
    Ok(())
}

/// The element right over each in the row.
fn over(stretches: &[Stretch]) -> Vec<Option<usize>> {
    let mut open: Vec<usize> = Vec::new();
    let one = |(n, stretch): (usize, &Stretch)| {
        while open.last().is_some_and(|&m| stretches[m].depth >= stretch.depth) {
            open.pop();
        }
        let over = open.last().copied();
        open.push(n);
        over
    };
    stretches.iter().enumerate().map(one).collect()
}

/// What Pandoc is asked of one range.
struct Ask {
    tree: Value,
    /// The works it is of, as BibLaTeX.
    works: String,
    /// Tells it from every other that might be answered otherwise.
    key: u64,
}

impl Ask {
    fn of(range: &mut Range, doc: &Document, means: &Means, works: &Bibliography, style: &Option<Vec<u8>>) -> Ask {
        let mut meta = Map::new();
        if let Some(lang) = doc.language.as_deref().map(str::trim).filter(|l| !l.is_empty()) {
            meta.insert("lang".into(), meta_string(lang));
        }
        // What has no bibliography leads to none.
        let listed = !range.lists.is_empty();
        meta.insert("link-citations".into(), meta_bool(listed));
        meta.insert("suppress-bibliography".into(), meta_bool(!listed));
        if !range.also.is_empty() {
            let cite = |key: &&str| {
                json!({
                    "citationId": key, "citationPrefix": [], "citationSuffix": [], "citationNoteNum": 0,
                    "citationMode": {"t": "NormalCitation"}, "citationHash": 0
                })
            };
            let cites: Vec<Value> = range.also.iter().map(cite).collect();
            let cite = json!({"t": "Cite", "c": [cites, [{"t": "Str", "c": "@*"}]]});
            meta.insert("nocite".into(), json!({"t": "MetaInlines", "c": [cite]}));
        }
        let blocks = std::mem::take(&mut range.blocks);
        let tree = json!({ "pandoc-api-version": means.tools.pandoc_api, "meta": meta, "blocks": blocks });
        let works = works.of(range.cited.iter().chain(&range.also).copied());
        let mut h = DefaultHasher::new();
        (tree.to_string(), &works, style).hash(&mut h);
        Ask { tree, works, key: h.finish() }
    }

    /// Asks, as the `n`th of those that may be asked at the same time.
    fn answer(&self, n: usize, tools: &Tools, style: &Path, work: &Path, stop: &AtomicBool) -> Result<Answer> {
        let bib = work.join(format!("references-{n}.bib"));
        write_atomic(&bib, self.works.as_bytes())?;
        let args = asked::citation_arguments(style, &bib);
        let mut tree = self.tree.clone();
        let said = asked::citations(tools, &args, &mut tree, work, stop)?;
        for line in said.lines().filter(|l| !l.trim().is_empty()) {
            tracing::warn!("of the citations: {line}");
        }
        let mut answer = Answer::default();
        for block in tree["blocks"].as_array().into_iter().flatten() {
            if block["t"] == "Div" && block["c"][0][0] == "refs" {
                answer.works.extend(block["c"][1].as_array().into_iter().flatten().filter_map(listed));
            } else {
                cites_in(block, &mut answer.cites);
            }
        }
        Ok(answer)
    }
}

/// A work of a bibliography, as it stands in what Pandoc answers.
fn listed(entry: &Value) -> Option<Listed> {
    let key = entry["c"][0][0].as_str()?.strip_prefix("ref-")?.into();
    let blocks = entry["c"][1].as_array().into_iter().flatten();
    let words = blocks.filter_map(|block| block["c"].as_array()).flatten().cloned().collect();
    Some(Listed { key, words })
}

/// What was made of each citation in a tree, in the order of the text.
fn cites_in(value: &Value, out: &mut Vec<Value>) {
    match value {
        Value::Array(items) => items.iter().for_each(|v| cites_in(v, out)),
        Value::Object(map) if map.get("t").is_some_and(|t| t == "Cite") => out.push(value["c"][1].clone()),
        Value::Object(map) => map.values().for_each(|v| cites_in(v, out)),
        _ => {}
    }
}
