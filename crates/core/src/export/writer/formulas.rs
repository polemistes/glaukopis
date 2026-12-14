//! The formulas of a document for Writer, each a small document of its own in
//! the file: set in the letters of the text, and those on a line of their own
//! without the number that the converter has put into them, which stands in the
//! text beside them.

use std::collections::HashMap;

use crate::export::form::Form;
use crate::export::package::{put, text_of};

/// What the converter writes before the number of a formula, as Pandoc makes it a formula of the web.
const BEFORE: &str = "<mspace width=\"2.0em\"></mspace><mtext mathvariant=\"normal\">";
const AFTER: &str = "</mtext>";

/// The number in a formula: where it is written with the room before it, and what it is.
fn number(formula: &str) -> Option<(usize, usize, &str)> {
    let at = formula.rfind(BEFORE)?;
    let from = at + BEFORE.len();
    let to = from + formula[from..].find(AFTER)?;
    let end = to + AFTER.len();
    // It is the last thing in it.
    let last = formula[end..].trim_start().trim_start_matches("</mrow>").trim_start().starts_with("<annotation");
    last.then(|| (at, end, &formula[from..to]))
}

/// The numbers that the formulas have in them, by the folder of each in the file.
pub fn found(files: &[(String, Vec<u8>)]) -> HashMap<String, String> {
    let formulas = files.iter().filter(|(name, _)| name.starts_with("Formula-") && name.ends_with("/content.xml"));
    let one = |(name, bytes): &(String, Vec<u8>)| {
        let text = String::from_utf8_lossy(bytes);
        let (_, _, number) = number(&text)?;
        Some((name.trim_end_matches("content.xml").to_owned(), number.to_owned()))
    };
    formulas.filter_map(one).collect()
}

/// Sets every formula in the letters of the text, and takes their numbers out of those named.
pub fn set(files: &mut Vec<(String, Vec<u8>)>, f: &Form, numbered: &[String]) {
    for folder in numbered {
        let name = format!("{folder}content.xml");
        if let Ok(mut text) = text_of(files, &name)
            && let Some((from, to, number)) = number(&text)
        {
            // The same is said once more in the way that Writer's own formulas are written.
            let again = [format!("~~ &quot;{number}&quot;"), format!(" \\qquad \\text{{{number}}}")];
            text.replace_range(from..to, "");
            put(files, &name, again.iter().fold(text, |text, again| text.replacen(again, "", 1)));
        }
    }
    let font = crate::export::package::xml(&f.text.set.font);
    let mut items = format!(
        "<config:config-item config:name=\"BaseFontHeight\" config:type=\"short\">{}</config:config-item>",
        f.text.set.size.round().max(1.0)
    );
    for what in ["Variables", "Functions", "Numbers", "Text"] {
        items.push_str(&format!(
            "<config:config-item config:name=\"FontName{what}\" config:type=\"string\">{font}</config:config-item>"
        ));
    }
    items.push_str(
        "<config:config-item config:name=\"FontVariablesIsItalic\" config:type=\"boolean\">true</config:config-item>",
    );
    for (name, bytes) in files.iter_mut() {
        if !name.starts_with("Formula-") || !name.ends_with("/settings.xml") {
            continue;
        }
        let mut text = String::from_utf8_lossy(bytes).into_owned();
        if let Some(at) = text.find("</config:config-item-set>") {
            text.insert_str(at, &items);
            *bytes = text.into_bytes();
        }
    }
}
