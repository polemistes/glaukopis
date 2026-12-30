//! Paragraphs in Word and Writer: each in the style that is named after its kind, as the document has it.
//!
//! No rule asks which kind one is. What the look of a kind says is in its style, how the paragraphs of a kind stand together
//! among it, and what a kind says of itself is done here: one that is kept as written has every space, and one that is not
//! printed is in no file. A paragraph without words prints what its look says that it does, as the stars of a break. The
//! points of a list are lists of Word and Writer, and a paragraph of the ordinary kind is written as Pandoc writes the text,
//! and has the style of that kind when the file is set right.
//!
//! A line that the writer broke is a line of its paragraph. Where the look of a kind has each line begin anew, and what one
//! has too much stand further in, Word can say that of a paragraph alone: there each line is one, and the room between
//! two such paragraphs is said where the second begins (`word/right.rs`).

use serde_json::{Value, json};

use super::form::Kind;
use super::pandoc::{Converter, Flavour, label, tokens};
use super::passages::Para;
use crate::document::{Inline, lines_of};

/// What is said in Word before the first line of a paragraph whose lines are paragraphs there, where one of its kind stands
/// before it; and whether more lines of it follow.
const ANEW: &str = "<!--gk:anew more=";

impl Converter<'_> {
    pub(super) fn in_styles(&self, paras: &[Para], after: bool, out: &mut Vec<Value>) {
        let is_point = |p: &Para| matches!(self.base_of(p.name), "item" | "numbered" | "todo");
        let mut at = 0;
        while at < paras.len() {
            if is_point(&paras[at]) {
                let to = paras[at..].iter().position(|p| !is_point(p)).map_or(paras.len(), |n| at + n);
                self.list(&paras[at..to], out);
                at = to;
                continue;
            }
            let p = &paras[at];
            let same_before = at.checked_sub(1).is_some_and(|before| self.kind_of(&paras[before]) == self.kind_of(p));
            self.in_its_style(p, after && at == 0, same_before, out);
            at += 1;
        }
    }

    /// The kind that a paragraph is set as: the ordinary one where the document has not its own.
    fn kind_of(&self, p: &Para) -> Option<&Kind> {
        self.extras.kind(p.name).or_else(|| self.extras.kind(&self.extras.form.ordinary_kind))
    }

    fn in_its_style(&self, p: &Para, after: bool, same_before: bool, out: &mut Vec<Value>) {
        let x = &self.extras;
        let Some(kind) = self.kind_of(p) else { return };
        let is_ordinary = x.kind(&x.form.ordinary_kind).is_some_and(|ordinary| std::ptr::eq(ordinary, kind));
        let lined = |content: &[Inline]| x.keeping(kind.as_written, || self.lined_in(content, p.indent, Some(p.name)));
        let lines = lines_of(p.content);
        if matches!(&lines[..], [line] if line.blank) {
            // It holds no text of its own: the look says what stands in it.
            let sign = kind.set.sign.trim();
            let mut words = Vec::new();
            match sign.is_empty() {
                true if kind.base == "break" => words.push(json!({"t": "Str", "c": "\u{a0}"})),
                true => return,
                false => tokens(sign, &mut words),
            }
            out.push(styled(kind, p.name, words));
            return;
        }
        let by_lines = x.flavour == Flavour::Docx && kind.set.lines_apart && kind.set.first < 0.0;
        if by_lines && lines.len() > 1 {
            // An empty line is room, which a paragraph of its own has as well.
            let mut from = 0;
            for (n, line) in p.content.split(|inline| matches!(inline, Inline::Break)).enumerate() {
                let (more, here) = (n + 1 < lines.len(), &p.content[from..from + line.len()]);
                from += line.len() + 1;
                let mut words = lined(here);
                if n == 0 {
                    words.splice(0..0, self.listed(p.content, p.short));
                    if same_before {
                        out.push(anew(more));
                    }
                }
                if words.is_empty() {
                    words.push(json!({"t": "Str", "c": "\u{a0}"}));
                }
                out.push(styled(kind, p.name, words));
            }
            return;
        }
        let mut words = self.listed(p.content, p.short);
        words.extend(lined(p.content));
        if words.is_empty() {
            return;
        }
        if by_lines && same_before {
            out.push(anew(false));
        }
        out.push(match (is_ordinary, after && p.indent == 0) {
            (true, true) => self.paragraph_after(words),
            (true, false) => json!({"t": "Para", "c": words}),
            _ => styled(kind, p.name, words),
        });
    }
}

fn anew(more: bool) -> Value {
    json!({"t": "RawBlock", "c": ["openxml", format!("{ANEW}{more}-->")]})
}

fn styled(kind: &Kind, name: &str, words: Vec<Value>) -> Value {
    let class = format!("gk-kind-{}", label(name));
    json!({"t": "Div", "c": [["", [class], [["custom-style", kind.style]]], [{"t": "Para", "c": words}]]})
}

#[cfg(test)]
mod tests {
    use std::collections::HashMap;

    use super::*;
    use crate::document::fixtures::{all_kinds, kind, kinds_said, lines, mark, text};
    use crate::document::{Block, Document, OwnKind, Section};
    use crate::export::form::{Form, MadeFor};
    use crate::export::pandoc::Extras;
    use glaukopis_pages::{Design, KindsWithin, Nearer, laid_over};

    /// What a document of these kinds has of some blocks, in the plain design with this said over it.
    fn made(kinds: Vec<OwnKind>, said: Value, flavour: Flavour, blocks: Vec<Block>) -> (Vec<Value>, Form) {
        let section = Section { blocks: blocks.clone(), ..Section::default() };
        let mut doc = Document { kinds, sections: vec![section], ..Document::default() };
        let of_kinds = laid_over(&Design::plain_said(), &kinds_said());
        let design = serde_json::from_value(laid_over(&of_kinds, &said)).unwrap();
        let made = MadeFor { word_processor: matches!(flavour, Flavour::Docx | Flavour::Odt), ..MadeFor::default() };
        let form = Form::made_for(&mut doc, &design, &Nearer::default(), made);
        let keys = HashMap::new();
        let extras = Extras::new(flavour, form.clone().into(), String::new(), Default::default());
        let c = Converter { keys: &keys, language: Some("en-GB"), begins: Default::default(), extras };
        let mut out = Vec::new();
        c.blocks(&blocks, &mut out);
        (out, form)
    }

    /// Each paragraph with the name of its style and its words; what is said between them as it is.
    fn said(out: &[Value]) -> Vec<String> {
        let one = |v: &Value| match v["t"].as_str() {
            Some("Div") => {
                let words = crate::export::pandoc::plain_of(v["c"][1][0]["c"].as_array().unwrap());
                format!("{}: {words}", v["c"][0][2][0][1].as_str().unwrap_or("?"))
            }
            Some("RawBlock") => v["c"][1].as_str().unwrap().to_owned(),
            Some("Para") => format!("-: {}", crate::export::pandoc::plain_of(v["c"].as_array().unwrap())),
            other => format!("{other:?}"),
        };
        out.iter().map(one).collect()
    }

    #[test]
    fn every_paragraph_is_one_in_the_style_that_has_the_name_of_its_kind() {
        let blocks = vec![
            kind("text", vec![text("As it is.")]),
            kind("quote", vec![text("Sing, goddess.")]),
            kind("quote", vec![text("The wrath.")]),
            kind("headword", vec![text("Argo")]),
            kind("gloss", vec![text("A ship.")]),
            kind("draft", vec![text("Look this up.")]),
            kind("break", vec![]),
            kind("of nobody", vec![text("As the text.")]),
        ];
        let (out, _) = made(all_kinds(), json!({}), Flavour::Docx, blocks);
        let paragraphs = [
            "-: As it is.",
            "Quotation: Sing, goddess.",
            "Quotation: The wrath.",
            "Headword: Argo",
            "Gloss: A ship.",
            "Break: * * *",
            "-: As the text.",
        ];
        assert_eq!(said(&out), paragraphs);
    }

    #[test]
    fn the_lines_of_a_kind_whose_look_hangs_them_are_paragraphs_in_word_and_lines_of_one_in_writer() {
        let stanza =
            |words: [&'static str; 2]| lines("line", vec![(None, words[0]), (Some(mark().indent(1).done()), words[1])]);
        let verse = || {
            vec![
                stanza(["one", "two"]),
                kind("speaker", vec![text("Nurse")]),
                stanza(["three", "four"]),
                stanza(["five", "six"]),
            ]
        };
        let (out, _) = made(all_kinds(), json!({}), Flavour::Docx, verse());
        let set_in = "\u{a0}".repeat(4);
        assert_eq!(
            said(&out),
            [
                "Verse: one".to_owned(),
                format!("Verse: {set_in}two"),
                "Speaker: Nurse".into(),
                "Verse: three".into(),
                format!("Verse: {set_in}four"),
                // The room between two that stand together is said where the second begins.
                "<!--gk:anew more=true-->".into(),
                "Verse: five".into(),
                format!("Verse: {set_in}six"),
            ]
        );
        let (out, _) = made(all_kinds(), json!({}), Flavour::Odt, verse());
        assert_eq!(said(&out)[0], format!("Verse: one\n{set_in}two"));
        // So it is of any kind whose look says it, and of none by its name.
        let looks =
            json!({"styles": {"line": {"linesApart": false}, "quote": {"linesApart": true, "indentHanging": 9}}});
        let both = vec![stanza(["one", "two"]), lines("quote", vec![(None, "three"), (None, "four")])];
        let (out, _) = made(all_kinds(), looks, Flavour::Docx, both);
        assert_eq!(said(&out).len(), 3, "{:?}", said(&out));
    }

    #[test]
    fn one_that_is_kept_as_written_has_every_space() {
        let (out, _) = made(
            all_kinds(),
            json!({}),
            Flavour::Docx,
            vec![lines("code", vec![(None, "if x:"), (None, "    y  = 2")])],
        );
        assert_eq!(said(&out), ["Code: if x:\n    y  = 2"]);
    }

    #[test]
    fn a_name_that_another_style_has_is_given_a_number_and_words_have_the_name_where_no_paragraph_does() {
        let own = |id: &str, name: &str| OwnKind { id: id.into(), name: name.into(), ..OwnKind::default() };
        let of = |id: &str, words: &str| Inline::Text {
            text: words.into(),
            marks: [("kind".to_owned(), json!({"name": id}))].into(),
        };
        let kinds = vec![
            own("text", "Text"),
            own("a", "Date"),
            own("b", "Heading 1"),
            own("c", "Voice"),
            own("d", "voice"),
            own("e", "Aside"),
        ];
        let blocks = vec![kind("c", vec![of("c", "both"), of("e", "words alone")])];
        let (_, form) = made(kinds, json!({}), Flavour::Docx, blocks);
        let names = |id: &str| (form.kinds[id].style.as_str(), form.kinds[id].style_of_words.as_str());
        assert_eq!(names("a"), ("Date 2", ""));
        assert_eq!(names("b"), ("Kind Heading 1", ""));
        assert_eq!((names("c"), names("d")), (("Voice", "Voice Char"), ("voice 2", "")));
        assert_eq!(names("e"), ("", "Aside"));
    }

    /// All words within something that is written, whatever they stand in.
    fn all_words(of: &Value) -> String {
        match of["t"].as_str() {
            Some("Str") => of["c"].as_str().unwrap().to_owned(),
            Some("Space") => " ".into(),
            Some("LineBreak") => "\n".into(),
            Some(_) => all_words(&of["c"]),
            None => of.as_array().into_iter().flatten().map(all_words).collect(),
        }
    }

    #[test]
    fn what_the_look_of_a_kind_says_stands_about_its_words_in_every_file() {
        let of = |id: &str, words: &str, more: &str| Inline::Text {
            text: words.into(),
            marks: [("kind".to_owned(), json!({"name": id})), (more.to_owned(), true.into())].into(),
        };
        let ship = OwnKind { id: "k1".into(), name: "Ship".into(), based_on: "mention".into(), ..OwnKind::default() };
        let kinds: Vec<OwnKind> = all_kinds().into_iter().chain([ship]).collect();
        let blocks = vec![
            kind("parenthetical", vec![text("low")]),
            kind("parenthetical", vec![text(" ")]),
            kind(
                "text",
                vec![text("Of "), of("mention", "one", "em"), of("mention", " two", "strong"), of("k1", "3", "em")],
            ),
            lines("quote", vec![(Some(mark().indent(1).done()), "in"), (None, "on")]),
            kind("item", vec![text("point")]),
        ];
        let looks = json!({"styles": {"quote": {"signBefore": "@quotation-mark"}, "item": {"signAfter": ";"}}});
        for (flavour, inset) in [(Flavour::Docx, "\u{a0}\u{a0}\u{a0}\u{a0}"), (Flavour::Plain, "")] {
            let (out, _) = made(kinds.clone(), looks.clone(), flavour, blocks.clone());
            let all = all_words(&out.into());
            for words in ["(low)", "Of “one two”“3”", &format!("{inset}“in\n"), "point;"] {
                assert!(all.contains(words), "{words}: {all}");
            }
            assert!(!all.contains("()"), "{all}");
        }
    }

    #[test]
    fn the_running_text_of_a_file_is_the_ordinary_kind_of_the_document() {
        let kinds = |ordinary: &str| {
            ["text", "speech"].map(|id| OwnKind {
                id: id.into(),
                name: id.into(),
                ordinary: id == ordinary,
                ..OwnKind::default()
            })
        };
        let blocks = ["text", "speech", "gone"].map(|id| kind(id, vec![text(id)])).to_vec();
        let looks = json!({"styles": {"speech": {"size": 8}}});
        let (out, form) = made(kinds("speech").to_vec(), looks.clone(), Flavour::Docx, blocks.clone());
        assert_eq!(said(&out), ["text: text", "-: speech", "-: gone"]);
        assert_eq!((form.ordinary(), form.text.set.size), ("speech", 8.0));
        let (out, form) = made(kinds("").to_vec(), looks, Flavour::Docx, blocks);
        assert_eq!(said(&out), ["-: text", "speech: speech", "-: gone"]);
        assert_eq!((form.ordinary(), form.text.set.size), ("text", 10.5));
    }

    #[test]
    fn a_chapter_typeset_by_itself_has_the_kinds_that_the_document_has_not_as_it_says_them() {
        let own = |id: &str, name: &str| OwnKind { id: id.into(), name: name.into(), ..OwnKind::default() };
        let note = OwnKind { printed: Some(false), ..own("aside", "Aside") };
        let within = |colour: &str| KindsWithin {
            kinds: vec![own("voice", "Voice"), note.clone()],
            said: json!({"styles/voice/colour": colour}).as_object().unwrap().clone(),
        };
        let nearer = Nearer {
            kinds_within: [("one", "#ff0000"), ("two", "#ff0000"), ("three", "#0000ff")]
                .map(|(id, colour)| (id.to_owned(), within(colour)))
                .into(),
            ..Nearer::default()
        };
        let section = |id: &str, depth: u8| Section {
            level: depth,
            depth,
            element: Some(id.into()),
            heading: Some(vec![text(id)]),
            blocks: vec![kind("voice", vec![text(id)]), kind("aside", vec![text("Not this.")])],
            ..Section::default()
        };
        let sections =
            vec![section("one", 1), section("under", 2), section("two", 1), section("three", 1), section("four", 1)];
        let mut doc = Document { kinds: vec![own("text", "Text")], sections, ..Document::default() };
        let made = MadeFor { word_processor: true, ..MadeFor::default() };
        let form = Form::made_for(&mut doc, &Design::plain(), &nearer, made);
        let keys = HashMap::new();
        let extras = Extras::new(Flavour::Docx, form.into(), String::new(), Default::default());
        let c = Converter { keys: &keys, language: None, begins: Default::default(), extras };
        let out = c.document(&doc, &[1, 23], Default::default());
        let blocks = out["blocks"].as_array().unwrap();
        let printed: Vec<Value> = blocks.iter().filter(|b| b["t"] == "Div" || b["t"] == "Para").cloned().collect();
        // Two that look the same share a style, and a note to oneself of theirs is in no file. Where nothing says them, both
        // are ordinary text.
        assert_eq!(
            said(&printed),
            ["Voice: one", "Voice: under", "Voice: two", "Voice 2: three", "-: four", "-: Not this."]
        );
    }
}
