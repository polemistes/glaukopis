//! The little document that shows what a reference style does: one work
//! cited, the same at a page, another with words before it, two together, and
//! one with its author in the sentence.

use std::collections::BTreeMap;

use super::*;

fn text(s: &str) -> Inline {
    Inline::Text { text: s.into(), marks: BTreeMap::new() }
}

fn cite(items: Vec<CiteItem>, mode: CiteMode) -> Block {
    Block::paragraph(vec![Inline::Citation { items, mode }])
}

fn item(id: &str) -> CiteItem {
    CiteItem { id: id.into(), ..Default::default() }
}

pub fn document(references: &[CarriedReference], language: Option<&str>) -> Document {
    let ids: Vec<&str> = references.iter().map(|r| r.id.as_str()).collect();
    let at = |i: usize| ids.get(i % ids.len().max(1)).copied().unwrap_or("");
    let mut blocks: Vec<Block> = Vec::new();
    if !ids.is_empty() {
        blocks.push(cite(vec![item(at(0))], CiteMode::Normal));
        blocks.push(cite(vec![CiteItem { locator: Some("45".into()), ..item(at(0)) }], CiteMode::Normal));
        blocks.push(cite(
            vec![CiteItem {
                prefix: Some(term(language, "document-sample-see")),
                locator: Some("12–14".into()),
                ..item(at(1))
            }],
            CiteMode::Normal,
        ));
        blocks.push(cite(
            vec![CiteItem { locator: Some("3".into()), label: Some("chapter".into()), ..item(at(0)) }],
            CiteMode::Normal,
        ));
        if ids.len() > 2 {
            blocks.push(cite(vec![item(at(1)), item(at(2))], CiteMode::Normal));
        }
        blocks.push(Block::paragraph(vec![
            Inline::Citation { items: vec![item(at(ids.len().min(3) - 1))], mode: CiteMode::Intext },
            text(&format!(" {}", term(language, "document-sample-argues"))),
        ]));
        // The rest, so that the bibliography shows every kind of work given.
        for id in ids.iter().skip(3) {
            blocks.push(cite(vec![item(id)], CiteMode::Normal));
        }
    }
    Document {
        language: language.map(str::to_owned),
        // Each paragraph a section of its own, so that each can be found again.
        sections: blocks
            .into_iter()
            .map(|b| Section { level: 0, heading: None, blocks: vec![b], ..Default::default() })
            .collect(),
        references: references.to_vec(),
        ..Default::default()
    }
}
