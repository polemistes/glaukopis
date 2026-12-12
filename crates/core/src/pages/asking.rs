//! What is asked of Pandoc before a document is read into paragraphs: what
//! the reference style makes of its citations, and its formulas as Typst
//! writes them. All of it in one round each, and nothing where there is
//! none.

use std::collections::{HashMap, VecDeque};
use std::hash::{DefaultHasher, Hash, Hasher};
use std::path::Path;
use std::sync::atomic::AtomicBool;
use std::sync::{Arc, Mutex, OnceLock};

use serde_json::{Map, Value, json};

use super::order::Stretch;
use crate::document::bibliography::gather;
use crate::document::pandoc::{Converter, meta_bool, meta_string};
use crate::document::{Block, Document, Inline, walk};
use crate::error::{IoContext, Result};
use crate::export::asked::{self, Turned};
use crate::export::tools::Tools;
use crate::formats::kinds;
use crate::fsutil::write_atomic;
use crate::library::Library;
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

/// What was answered.
#[derive(Debug, Default)]
pub struct Asked {
    /// What the style wrote of a citation, by where the citation stands in memory.
    citations: HashMap<*const Inline, Value>,
    formulas: HashMap<(bool, String), Turned>,
    /// The works cited that nothing is known of.
    pub missing: Vec<String>,
    /// What there is to say of it to the writer.
    pub said: Vec<String>,
}

impl Asked {
    /// What the reference style wrote of a citation, in Pandoc's tree: words,
    /// or a note. Nothing for one whose works are not found.
    pub fn citation(&self, citation: &Inline) -> Option<&[Value]> {
        self.citations.get(&std::ptr::from_ref(citation))?.as_array().map(Vec::as_slice)
    }

    /// A formula as Typst writes it; nothing where it could not be read.
    pub fn formula(&self, display: bool, tex: &str) -> Option<&str> {
        let (typst, problem) = self.formulas.get(&(display, tex.trim().to_owned()))?;
        problem.is_none().then_some(typst.as_str())
    }
}

/// Goes through what is printed of a document, every line of text and every
/// block, in the order it is read in.
fn through<'a>(
    stretches: &[Stretch<'a>],
    doc: &Document,
    line: &mut dyn FnMut(&'a [Inline]),
    tex: &mut dyn FnMut(&str),
) {
    for s in stretches {
        if let Some(heading) = s.heading {
            line(heading);
        }
        // A note to oneself is in no document.
        let draft = std::cell::Cell::new(false);
        walk(
            s.blocks,
            &mut |block| {
                draft.set(
                    matches!(block, Block::Paragraph { name, .. } if kinds::facts(name, &doc.kinds).base == "draft"),
                );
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
}

/// Asks for all there is to ask for.
pub fn ask(doc: &Document, stretches: &[Stretch], means: &Means) -> Result<Asked> {
    let mut wanted: Vec<(bool, String)> = Vec::new();
    let mut lines: Vec<&[Inline]> = Vec::new();
    let mut display = Vec::new();
    through(stretches, doc, &mut |line| lines.push(line), &mut |tex| display.push((true, tex.trim().to_owned())));
    fn inline(line: &[Inline], wanted: &mut Vec<(bool, String)>) {
        for i in line {
            match i {
                Inline::Math { tex } => wanted.push((false, tex.trim().to_owned())),
                Inline::Footnote { content, .. } => inline(content, wanted),
                _ => {}
            }
        }
    }
    for line in &lines {
        inline(line, &mut wanted);
    }
    wanted.extend(display);
    wanted.retain(|(_, tex)| !tex.is_empty());
    let mut seen = std::collections::HashSet::new();
    wanted.retain(|w| seen.insert(w.clone()));
    let formulas = asked::turned(means.tools, means.resources, &wanted, means.stop)?;
    let mut out = Asked { said: asked::unread(&wanted, &formulas), formulas, ..Default::default() };
    citations(doc, &lines, means, &mut out)?;
    Ok(out)
}

/// What was answered, by all that was asked.
type Answered = VecDeque<(u64, Arc<Vec<Value>>)>;

/// What was answered for the documents asked of last: a text is changed far
/// oftener than what it cites.
fn remembered() -> &'static Mutex<Answered> {
    static ANSWERED: OnceLock<Mutex<Answered>> = OnceLock::new();
    ANSWERED.get_or_init(Default::default)
}

/// Has the citations made, each a paragraph of its own, but those of a note
/// together in a note with its words: what a style writes of a work depends
/// on what was cited before it, on whether that was in the same note, and on
/// whether words of the note stand before it. Notes that cite nothing are
/// among them, since they are counted too.
fn citations(doc: &Document, lines: &[&[Inline]], means: &Means, out: &mut Asked) -> Result<()> {
    let bibliography = gather(doc, means.library);
    if bibliography.keys.is_empty() {
        out.missing = bibliography.missing;
        return Ok(());
    }
    let keys = &bibliography.keys;
    let converter = Converter {
        keys,
        language: doc.language.as_deref(),
        run_in: Vec::new(),
        begins: Default::default(),
        page_break: None,
        deepest: 6,
        extras: Default::default(),
    };
    let known =
        |i: &Inline| matches!(i, Inline::Citation { items, .. } if items.iter().any(|i| keys.contains_key(&i.id)));
    let mut asked: Vec<*const Inline> = Vec::new();
    let mut blocks: Vec<Value> = Vec::new();
    for inline in lines.iter().copied().flatten() {
        match inline {
            Inline::Citation { .. } if known(inline) => asked.push(inline),
            Inline::Footnote { content, .. } if !content.is_empty() => {
                asked.extend(content.iter().filter(|i| known(i)).map(std::ptr::from_ref));
            }
            _ => continue,
        }
        blocks.push(json!({"t": "Para", "c": converter.inlines(std::slice::from_ref(inline))}));
    }

    let mut meta = Map::new();
    if let Some(lang) = doc.language.as_deref().map(str::trim).filter(|l| !l.is_empty()) {
        meta.insert("lang".into(), meta_string(lang));
    }
    meta.insert("link-citations".into(), meta_bool(false));
    meta.insert("suppress-bibliography".into(), meta_bool(true));
    let mut tree = json!({ "pandoc-api-version": means.tools.pandoc_api, "meta": meta, "blocks": blocks });

    let mut h = DefaultHasher::new();
    (tree.to_string(), &bibliography.text, std::fs::read(means.style).ok()).hash(&mut h);
    let key = h.finish();
    let before =
        remembered().lock().unwrap_or_else(|e| e.into_inner()).iter().find(|a| a.0 == key).map(|a| a.1.clone());
    let answered = match before {
        Some(answered) => answered,
        None => {
            std::fs::create_dir_all(means.work).context(|| tr!("io-creating", path = means.work))?;
            let bib = means.work.join("references.bib");
            write_atomic(&bib, bibliography.text.as_bytes())?;
            let args = asked::citation_arguments(means.style, &bib);
            let said = asked::citations(means.tools, &args, &mut tree, means.work, means.stop)?;
            for line in said.lines().filter(|l| !l.trim().is_empty()) {
                tracing::warn!("of the citations: {line}");
            }
            let mut made = Vec::new();
            cites_in(&tree["blocks"], &mut made);
            let made = Arc::new(made);
            let mut kept = remembered().lock().unwrap_or_else(|e| e.into_inner());
            kept.push_front((key, made.clone()));
            kept.truncate(8);
            made
        }
    };
    if answered.len() == asked.len() {
        out.citations = asked.into_iter().zip(answered.iter().cloned()).collect();
    } else {
        tracing::error!(asked = asked.len(), answered = answered.len(), "the citations are not those asked for");
    }
    out.missing = bibliography.missing;
    Ok(())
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
