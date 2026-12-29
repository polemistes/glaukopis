use serde_json::{Value, json};

use super::reading::{Item, Lane, Read, Step, What};
use super::reading_tests::{of, printed, read_in};
use crate::set::flow_tests::{with, with_kinds_as};
use glaukopis_document::fixtures::{count, kind, para, text};
use glaukopis_document::{Block, Cell, Table};

fn read(blocks: Vec<Block>, more: Value) -> Read {
    // A line with the source keeps with what is before it, and a name of the writer's own over something with that.
    let mut styles = json!({"source": {"withBefore": true}, "over": {"withNext": true}});
    styles.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
    let design = with_kinds_as(with(json!({"styles": styles})), &["source", "over"]);
    read_in(&of(blocks), &design, "chicago-author-date")
}

fn image(more: Value) -> Block {
    let mut said = json!({"kind": "figure", "id": "a", "file": "00", "extension": "png"});
    said.as_object_mut().unwrap().extend(more.as_object().unwrap().clone());
    serde_json::from_value(said).unwrap()
}

fn says(name: &str, words: &str) -> Block {
    kind(name, vec![text(words)])
}

fn table() -> Block {
    let cell = |words: &str| Cell { content: vec![para(vec![text(words)])], ..Default::default() };
    Block::Table(Table { rows: vec![vec![cell("one"), cell("two")]], ..Default::default() })
}

/// What stands in the row, each by its style, with what goes along with it before and after a stroke.
fn row(read: &Read) -> Vec<String> {
    let words = |item: &Item| match &item.what {
        What::Text(text) => text.ready.text.clone(),
        _ => String::new(),
    };
    let all = |of: &[Item]| of.iter().map(words).collect::<Vec<_>>().join("+");
    let one = |item: &Item| {
        let (before, after) = item.kept.split_at(item.kept_before);
        let with = if item.kept.is_empty() { String::new() } else { format!("[{}|{}]", all(before), all(after)) };
        format!("{}:{}{with}", item.style, words(item))
    };
    read.items.iter().skip(1).map(one).collect()
}

#[test]
fn what_keeps_with_an_image_goes_along_with_it_and_is_no_thing_of_the_row() {
    let blocks = || {
        vec![
            para(vec![text("Before.")]),
            image(json!({})),
            says("caption", "An owl."),
            says("source", "By one who saw it."),
            para(vec![text("After.")]),
            says("caption", "Of nothing."),
        ]
    };
    let there = read(blocks(), json!({}));
    assert_eq!(
        row(&there),
        ["text:Before.", "figure:[|An owl.+By one who saw it.]", "text:After.", "caption:Of nothing."]
    );
    // All of it is read, each once, in its place.
    assert_eq!(printed(&there)[1..], ["Before.", "An owl.", "By one who saw it.", "After.", "Of nothing."]);
    assert_eq!(there.items[2].kept[1].place.steps, [Step::Block(3)]);
    // Where the kind keeps with nothing, it is a paragraph like any other.
    let apart = read(blocks(), json!({"caption": {"withBefore": false}}));
    assert_eq!(row(&apart)[1..4], ["figure:", "caption:An owl.", "source:By one who saw it."]);
}

#[test]
fn a_caption_before_a_table_goes_along_with_it_and_another_paragraph_there_only_where_the_text_flows_around_it() {
    let blocks = |thing: Block| {
        vec![says("over", "Of owls"), says("table-caption", "How many"), thing, says("source", "By one.")]
    };
    assert_eq!(row(&read(blocks(table()), json!({}))), ["over:Of owls", "table:[How many|By one.]"]);
    let around = json!({"wrap": true, "align": "left"});
    assert_eq!(row(&read(blocks(image(around)), json!({}))), ["figure:[Of owls+How many|By one.]"]);
    // What stands between two goes along with the one before it.
    let two = vec![image(json!({})), says("caption", "The first."), says("table-caption", "The next."), table()];
    assert_eq!(row(&read(two, json!({}))), ["figure:[|The first.]", "table:[The next.|]"]);
}

#[test]
fn a_note_to_oneself_parts_nothing_and_what_is_in_a_cell_stands_by_itself() {
    let blocks = vec![image(json!({})), says("draft", "Another image?"), says("caption", "An owl.")];
    assert_eq!(row(&read(blocks, json!({}))), ["figure:[|An owl.]"]);
    let equation: Block = serde_json::from_value(json!({"kind": "equation", "id": "e", "tex": " "})).unwrap();
    let cell = Cell { content: vec![equation.clone(), says("caption", "(1)")], ..Default::default() };
    let there = read(vec![Block::Table(Table { rows: vec![vec![cell]], ..Default::default() })], json!({}));
    let What::Table(table) = &there.items[1].what else { panic!() };
    assert_eq!(table.rows[0][0].items.len(), 1);
    // What cannot be shown leaves its caption to stand by itself.
    assert_eq!(row(&read(vec![equation, says("caption", "(1)")], json!({}))), ["caption:(1)"]);
    // So does one that cannot be read, which stands as it was written; alone, and where it was left alone of several.
    let unread = json!({"kind": "equation", "id": "e", "tex": "\\frac{1}{"});
    let unread: Block = serde_json::from_value(unread).unwrap();
    let written = ["over:Of owls", "equation:\\frac{1}{", "caption-after-equation:(1)", "source:By one."];
    let blocks = |thing: Vec<Block>| {
        let after = vec![says("caption", "(1)"), says("source", "By one.")];
        [vec![says("over", "Of owls")], thing, after].concat()
    };
    assert_eq!(row(&read(blocks(vec![unread.clone()]), json!({}))), written);
    let items = [blocks(vec![unread]), vec![image(json!({}))]].concat();
    let boxed = with(json!({
        "styles": {"source": {"withBefore": true}, "over": {"withNext": true}},
        "pages": {"text": {"boxes": {"a": {"carries": {"figure": "a"}}}}}
    }));
    let boxed = with_kinds_as(boxed, &["source", "over"]);
    let alone = read_in(&of(vec![Block::Row { items }]), &boxed, "chicago-author-date");
    assert_eq!(row(&alone), [written.as_slice(), &["figure:"]].concat());
}

#[test]
fn what_a_box_names_is_out_of_a_row_and_out_of_a_cell_with_what_goes_along_with_it() {
    let read = |blocks: Vec<Block>, ids: &[&str]| {
        let boxes: Value = ids.iter().map(|id| (*id, json!({"carries": {"figure": id}}))).collect();
        let design = with(json!({"pages": {"text": {"boxes": boxes}}}));
        read_in(&of(blocks), &design, "chicago-author-date")
    };
    // Which text each is of, with its steps.
    let steps = |read: &Read| {
        let of = |item: &Item| (matches!(item.lane, Lane::Box(_)), item.place.steps.clone());
        read.items.iter().skip(1).map(of).collect::<Vec<_>>()
    };
    let images = || {
        let items = vec![
            image(json!({"id": "a"})),
            says("caption", "One."),
            image(json!({"id": "b"})),
            says("caption", "Other."),
        ];
        vec![Block::Row { items }, says("caption", "Both."), para(vec![text("After.")])]
    };
    // The one that is left stands as it would alone, with what was said of both.
    let one = read(images(), &["b"]);
    assert_eq!(row(&one), ["figure:[|One.+Both.]", "figure:[|Other.]", "text:After."]);
    let (block, of) = (Step::Block, Step::Of);
    assert_eq!(steps(&one), [(false, vec![block(0), of(0)]), (true, vec![block(0), of(2)]), (false, vec![block(2)])]);
    // Without both there is nothing beside what was said of them, which stays in the text.
    let none = read(images(), &["a", "b"]);
    assert_eq!(row(&none), ["caption:Both.", "figure:[|One.]", "figure:[|Other.]", "text:After."]);
    // Of one in a cell the cell is left with nothing in it, and is there all the same.
    let cell = |content: Vec<Block>| Cell { content, ..Default::default() };
    let first = cell(vec![image(json!({"id": "a"})), says("caption", "One.")]);
    let rows = vec![vec![first, cell(vec![para(vec![text("Beside.")])])]];
    let there = read(vec![Block::Table(Table { rows, ..Default::default() })], &["a"]);
    assert_eq!(row(&there), ["table:", "figure:[|One.]"]);
    assert_eq!(steps(&there)[1], (true, vec![block(0), Step::Cell(0, 0), block(0)]));
    let What::Table(table) = &there.items[1].what else { panic!() };
    assert_eq!(table.rows[0].iter().map(|cell| cell.items.len()).collect::<Vec<_>>(), [0, 1]);
}

#[test]
fn words_point_to_an_image_by_the_count_in_what_goes_along_with_it() {
    let refers = glaukopis_document::Inline::refers("a", Default::default());
    let caption = kind("caption", vec![text("Figure "), count("", "1"), text(". An owl.")]);
    let there = read(vec![para(vec![refers]), image(json!({})), says("source", "By one."), caption], json!({}));
    assert_eq!(printed(&there)[1], "Figure 1");
}
