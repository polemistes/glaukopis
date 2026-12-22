//! How the names of persons, and what is said of them, stand in a line.

use super::{Contributor, term};

/// The lines under the authors on the title page: each author's
/// affiliation, e-mail and ORCID, in one line, and a line that two authors
/// share once.
pub fn affiliation_lines(authors: &[&Contributor]) -> Vec<String> {
    let mut lines: Vec<String> = Vec::new();
    for a in authors {
        let line = [a.affiliation.as_deref(), a.email.as_deref()]
            .into_iter()
            .flatten()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .collect::<Vec<_>>()
            .join(", ");
        let line = match a.orcid.as_deref().map(str::trim).filter(|o| !o.is_empty()) {
            Some(o) if line.is_empty() => format!("ORCID {o}"),
            Some(o) => format!("{line}, ORCID {o}"),
            None => line,
        };
        if !line.is_empty() && !lines.contains(&line) {
            lines.push(line);
        }
    }
    lines
}

/// Names in a line, in the language of the document: *A*, *A and B*, *A, B
/// and C*; what stands between them and before the last is the language's,
/// spaces and all, as Japanese has *A・B・C* with none.
pub fn joined(names: &[String], language: Option<&str>) -> String {
    match names {
        [] => String::new(),
        [one] => one.clone(),
        [rest @ .., last] => {
            let between = term(language, "document-names-between");
            let before_last = term(language, "document-names-last");
            format!("{}{before_last}{last}", rest.join(&between))
        }
    }
}

/// The lines of the editors and the translators on the title page, in the
/// language of the document: *Edited by …*, then *Translated by …*; or
/// one, *Edited and translated by …*, where they are the same persons in
/// the same order. Nothing where there are neither.
pub fn role_lines(editors: &[String], translators: &[String], language: Option<&str>) -> Vec<String> {
    let line = |id: &str, names: &[String]| term(language, id).replace("{}", &joined(names, language));
    if !editors.is_empty() && editors == translators {
        return vec![line("document-edited-and-translated-by", editors)];
    }
    let mut out = Vec::new();
    if !editors.is_empty() {
        out.push(line("document-edited-by", editors));
    }
    if !translators.is_empty() {
        out.push(line("document-translated-by", translators));
    }
    out
}
