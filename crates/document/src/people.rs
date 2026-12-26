//! How the names of persons, and what is said of them, stand in a line.

use super::{Contributor, Role, term};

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

/// The lines of all but the authors on the title page, in the language of
/// the document: *Edited by …*, *Translated by …* and *Illustrated by …*;
/// one, *Edited and translated by …*, where the editors and the translators
/// are the same persons in the same order; and one for each role that the
/// writer wrote, those words as they are before the names. Nothing where
/// there are none.
pub fn role_lines(contributors: &[Contributor], language: Option<&str>) -> Vec<String> {
    let of = |role: Role| contributors.iter().filter(move |c| c.role == role && !c.name.trim().is_empty());
    let names = |role: Role| of(role).map(|c| c.name.trim().to_owned()).collect::<Vec<_>>();
    let line = |id: &str, names: &[String]| {
        let words = || term(language, id).replace("{}", &joined(names, language));
        (!names.is_empty()).then(words)
    };
    let (editors, translators) = (names(Role::Editor), names(Role::Translator));
    let mut out = Vec::new();
    if editors == translators {
        out.extend(line("document-edited-and-translated-by", &editors));
    } else {
        out.extend(line("document-edited-by", &editors));
        out.extend(line("document-translated-by", &translators));
    }
    out.extend(line("document-illustrated-by", &names(Role::Illustrator)));
    let mut others: Vec<(&str, Vec<String>)> = Vec::new();
    for c in of(Role::Other) {
        let (called, name) = (c.called(), c.name.trim().to_owned());
        match others.iter_mut().find(|(words, _)| *words == called) {
            Some((_, names)) => names.push(name),
            None => others.push((called, vec![name])),
        }
    }
    out.extend(others.iter().map(|(called, names)| format!("{called} {}", joined(names, language)).trim().to_owned()));
    out
}

impl Contributor {
    /// What the role is in the writer's own words; empty where none are said.
    pub fn called(&self) -> &str {
        self.called.as_deref().unwrap_or_default().trim()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_role_has_its_line_and_the_writers_own_words_stand_as_they_were_written() {
        let one = |role: Role, called: &str, name: &str| Contributor {
            role,
            called: Some(called.to_owned()).filter(|c| !c.is_empty()),
            name: name.into(),
            ..Default::default()
        };
        let all = [
            one(Role::Other, "photographer", "E. Four"),
            one(Role::Illustrator, "", "D. Three"),
            one(Role::Translator, "", "B. One"),
            one(Role::Other, "Foreword by", "G. Six"),
            one(Role::Other, " photographer ", "F. Five"),
            one(Role::Illustrator, "", " "),
        ];
        let lines = role_lines(&all, Some("en"));
        let others = ["photographer E. Four and F. Five", "Foreword by G. Six"];
        assert_eq!(lines, [&["Translated by B. One", "Illustrated by D. Three"], &others[..]].concat());
        // The writer's words are the same in any language.
        let lines = role_lines(&all, Some("nb"));
        assert_eq!(lines[1..3], ["Illustrert av D. Three", "photographer E. Four og F. Five"]);
        assert!(role_lines(&[], None).is_empty());
    }
}
