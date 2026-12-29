//! A text of XML changed where it stands: what is to be put in the place of
//! some of it is gathered while its tree is read, and all of it done at once.

use std::ops::Range;

use roxmltree::Node;

use super::W;

#[derive(Default)]
pub struct Edits(Vec<(Range<usize>, String)>);

impl Edits {
    pub fn put(&mut self, at: Range<usize>, text: impl Into<String>) {
        self.0.push((at, text.into()));
    }

    pub fn insert(&mut self, at: usize, text: impl Into<String>) {
        self.put(at..at, text);
    }

    pub fn remove(&mut self, node: Node) {
        self.put(node.range(), "");
    }

    /// A part of the text with all that is about it done.
    pub fn done_within(self, text: &str, within: Range<usize>) -> String {
        let moved = |(at, new): (Range<usize>, String)| (at.start - within.start..at.end - within.start, new);
        let its = self.0.into_iter().filter(|(at, _)| within.start <= at.start && at.end <= within.end);
        Edits(its.map(moved).collect()).done(&text[within.clone()])
    }

    /// The text with all of it done. Of two that are about the same, the one that begins first holds.
    pub fn done(mut self, text: &str) -> String {
        // What is put before a thing stands before what is put in its place.
        self.0.sort_by_key(|(at, _)| (at.start, at.end));
        let mut out = String::with_capacity(text.len() + self.0.iter().map(|(_, new)| new.len()).sum::<usize>());
        let mut at = 0;
        for (range, new) in self.0 {
            if range.start < at {
                continue;
            }
            out.push_str(&text[at..range.start]);
            out.push_str(&new);
            at = range.end;
        }
        out.push_str(&text[at..]);
        out
    }
}

pub fn is(node: Node, tag: &str) -> bool {
    node.has_tag_name((W, tag))
}

pub fn child<'a, 'i>(node: Node<'a, 'i>, tag: &str) -> Option<Node<'a, 'i>> {
    node.children().find(|n| is(*n, tag))
}

pub fn value<'a>(node: Node<'a, '_>, attribute: &str) -> Option<&'a str> {
    node.attribute((W, attribute))
}

/// The id of the style of a paragraph.
pub fn style<'a>(paragraph: Node<'a, '_>) -> Option<&'a str> {
    value(child(child(paragraph, "pPr")?, "pStyle")?, "val")
}

/// The id of the style of a run of words.
pub fn run_style<'a>(run: Node<'a, '_>) -> Option<&'a str> {
    value(child(child(run, "rPr")?, "rStyle")?, "val")
}

/// Where the inner of an element begins that has one.
pub fn inner(node: Node, text: &str) -> usize {
    let range = node.range();
    text[range.clone()].find('>').map_or(range.end, |n| range.start + n + 1)
}

/// The words of a paragraph, what stands in it that is no words left out; a line that ends as a space.
pub fn words(node: Node) -> String {
    let mut out = String::new();
    // What stands in a text box that hangs on it is no words of it.
    let own = |n: &Node| !n.ancestors().take_while(|of| *of != node).any(|of| is(of, "txbxContent"));
    for n in node.descendants().filter(own) {
        if is(n, "t") {
            out.push_str(n.text().unwrap_or(""));
        } else if is(n, "br") || is(n, "tab") {
            out.push(' ');
        }
    }
    out
}

/// What is said of a paragraph itself, put where Word wants it: `said` is
/// whole elements, each taking the place of one of its name that is there.
pub fn say(edits: &mut Edits, paragraph: Node, text: &str, said: &[(&str, String)]) {
    const ORDER: [&str; 18] = [
        "pStyle",
        "keepNext",
        "keepLines",
        "pageBreakBefore",
        "widowControl",
        "numPr",
        "suppressLineNumbers",
        "pBdr",
        "shd",
        "tabs",
        "suppressAutoHyphens",
        "spacing",
        "ind",
        "contextualSpacing",
        "jc",
        "outlineLvl",
        "rPr",
        "sectPr",
    ];
    if said.is_empty() {
        return;
    }
    let place = |tag: &str| ORDER.iter().position(|t| *t == tag).unwrap_or(ORDER.len());
    let Some(of) = child(paragraph, "pPr") else {
        let mut said: Vec<_> = said.iter().collect();
        said.sort_by_key(|(tag, _)| place(tag));
        let whole: String = said.iter().map(|(_, element)| element.as_str()).collect();
        let range = paragraph.range();
        if text[range.clone()].ends_with("/>") && !paragraph.has_children() {
            edits.put(range, format!("<w:p><w:pPr>{whole}</w:pPr></w:p>"));
        } else {
            edits.insert(inner(paragraph, text), format!("<w:pPr>{whole}</w:pPr>"));
        }
        return;
    };
    // Put together anew: more may be said at one place.
    let mut all: Vec<(usize, String)> = of
        .children()
        .filter(Node::is_element)
        .filter(|n| !said.iter().any(|(tag, _)| is(*n, tag)))
        .map(|n| (place(n.tag_name().name()), text[n.range()].to_owned()))
        .collect();
    all.extend(said.iter().map(|(tag, element)| (place(tag), element.clone())));
    all.sort_by_key(|(place, _)| *place);
    let whole: String = all.into_iter().map(|(_, element)| element).collect();
    edits.put(of.range(), format!("<w:pPr>{whole}</w:pPr>"));
}
