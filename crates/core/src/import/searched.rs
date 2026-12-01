//! A PDF searched for in words at the services (record 0156).
//!
//! Where no number printed in a PDF answered, because it has none or the
//! services do not know it, and the library has no certain match, the
//! services can be searched in words: the title and the authors of its
//! metadata, where the file keeps them as real; else what its name says
//! (with its folder's, where that says more); else the beginning of its
//! first page. The first of these that finds anything the file bears out
//! is kept. Glaukopis does not decide which line of a page is the title: it
//! searches, and keeps a hit only where its title stands on the first page
//! (or is the title of the metadata, or of the name) and the family name of
//! one of its people stands there too. Every such hit is probable, never
//! certain.
//!
//! Words the writer types are searched as typed, and what they find is
//! kept as it was found: the writer chose them.
//!
//! Nothing is asked of the network here but through the asking given, so
//! that what the file bears out is tried without it.

use std::path::Path;

use serde::Serialize;

use crate::duplicates::{self, Index, TITLES_ALIKE};
use crate::error::Result;
use crate::library::entry::{Draft, Entry};
use crate::lookup::{Hit, Outcome};
use crate::tr;

use super::pdf::{Named, PdfFacts};
use super::proposals::{MATCHES, Proposal, draft_of_name};
use super::{Candidate, CertaintyWord, PlanMatch, ReasonWord, SummaryLite, fill_missing};

/// How many words of a title and of names a search in words is given.
const WORDS: usize = 12;
/// How many words of a first page are sent at a time, as the page has them.
pub const PAGE_WORDS: usize = 20;
/// In how many stretches, one after the other: the second where the first
/// finds nothing the file bears out, as where a notice stands over the title.
const PAGE_STRETCHES: usize = 2;

/// How the services are asked for a file.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Asking {
    /// Words of a title and of names, as a search in words takes them
    /// (`lookup::lookup` with `Query::Text`).
    Words(String),
    /// The beginning of a first page, as it stands (`lookup::by_page`).
    Page(String),
}

impl Asking {
    /// The words that are sent.
    pub fn words(&self) -> &str {
        match self {
            Asking::Words(w) | Asking::Page(w) => w,
        }
    }
}

/// A work the services describe, proposed as a new reference for a file.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Described {
    /// What the reference is made of: its files name the file in the store.
    pub candidate: Candidate,
    pub summary: SummaryLite,
    /// The service that described it, as the user is told.
    pub source: String,
    /// How it was found: by the file's own words, or by the writer's.
    pub reasons: Vec<ReasonWord>,
}

/// What a search in words found for a file.
#[derive(Debug, Clone, Default)]
pub struct Searched {
    /// The words sent, as the writer is shown them.
    pub words: String,
    /// Whether they were the writer's own.
    pub typed: bool,
    /// What was kept, the nearest first, at most [`MATCHES`].
    pub hits: Vec<Hit>,
    /// What went wrong in asking, in words.
    pub failures: Vec<String>,
}

/// Whether a file is to be searched for in words: no number in it answered,
/// and no work of the library is certain.
pub fn wanted(proposal: &Proposal) -> bool {
    proposal.lookup.is_none() && !proposal.matches.iter().any(|m| m.certainty == CertaintyWord::Certain)
}

/// The words of a title and of names, as many as a search is given.
fn words_of(title: &str, people: &[String], year: Option<i32>) -> Option<String> {
    let mut words: Vec<String> = crate::lookup::search_words(title);
    words.truncate(WORDS);
    // A title of fewer than two words of letters, as a number a file was
    // named by, finds anything.
    let worded = words.iter().filter(|w| w.chars().filter(|c| c.is_alphabetic()).count() >= 3).count();
    if worded < 2 {
        return None;
    }
    // The first two of the people, by their family names.
    for person in people.iter().take(2) {
        let family = crate::bib::names::parse_one(person).family;
        if !family.is_empty() {
            words.push(family);
        }
    }
    if let Some(year) = year {
        words.push(year.to_string());
    }
    Some(words.join(" "))
}

/// The beginning of a page as it is sent: its words, without the small
/// ones, in stretches of [`PAGE_WORDS`], each of three words at least.
pub fn page_words(page: &str) -> Vec<String> {
    let words: Vec<String> = crate::lookup::search_words(page);
    words.chunks(PAGE_WORDS).take(PAGE_STRETCHES).filter(|c| c.len() >= 3).map(|c| c.join(" ")).collect()
}

/// The ways a file can be searched for by its own words, in the order they
/// are tried: the title and the authors of its metadata, what its name says,
/// the beginning of its first page.
pub fn askings_of(facts: Option<&PdfFacts>, named: Option<&Named>) -> Vec<Asking> {
    let mut out = Vec::new();
    if let Some(facts) = facts
        && let Some(title) = &facts.title
        && let Some(words) = words_of(title, &facts.authors, facts.year)
    {
        out.push(Asking::Words(words));
    }
    if let Some(named) = named
        && let Some(words) = words_of(&named.title, &named.families, named.year)
    {
        out.push(Asking::Words(words));
    }
    if let Some(facts) = facts {
        out.extend(page_words(&facts.first_page).into_iter().map(Asking::Page));
    }
    out.dedup();
    out
}

/// How well the file bears out a work the services found: the likeness of
/// its title to the line or lines of the first page, or to the title of the
/// metadata or of the name, where the family name of one of its people
/// stands there too; none where it does not.
pub fn borne_out(hit: &Draft, facts: Option<&PdfFacts>, named: Option<&Named>) -> Option<f64> {
    let print = duplicates::fingerprint(&hit.to_entry());
    if !print.has_title() {
        return None;
    }
    let page = facts.map(|f| f.first_page.as_str()).unwrap_or("");
    let mut best = duplicates::on_page(&print, page);
    // What the file says of itself elsewhere: the metadata, and the name.
    let mut others: Vec<Draft> = Vec::new();
    if let Some(facts) = facts.filter(|f| f.title.is_some()) {
        others.push(super::pdf::draft(&PdfFacts {
            doi: None,
            isbns: Vec::new(),
            arxiv: None,
            first_page: String::new(),
            beginning: String::new(),
            ..facts.clone()
        }));
    }
    if let Some(named) = named.filter(|n| !n.title.is_empty()) {
        others.push(draft_of_name(named));
    }
    for other in others {
        let said = duplicates::fingerprint(&other.to_entry());
        let alike = duplicates::titles_alike(&print, &said);
        let named_there =
            print.families().iter().any(|f| said.families().contains(f)) || duplicates::named_on_page(&print, page);
        if alike >= TITLES_ALIKE && named_there {
            best = Some(best.map_or(alike, |b: f64| b.max(alike)));
        }
    }
    best
}

/// What the file bears out of what the services found, the nearest first,
/// at most [`MATCHES`]; among equals, in the order they were found.
fn kept(hits: Vec<Hit>, facts: Option<&PdfFacts>, named: Option<&Named>) -> Vec<Hit> {
    let mut kept: Vec<(f64, Hit)> =
        hits.into_iter().filter_map(|hit| borne_out(&hit.draft, facts, named).map(|b| (b, hit))).collect();
    kept.sort_by(|a, b| b.0.total_cmp(&a.0));
    kept.into_iter().take(MATCHES).map(|(_, hit)| hit).collect()
}

/// Searches for a file by its own words, each way in turn until one finds
/// what the file bears out. `ask` asks the services. None where the file
/// gives no words to search by; where nothing was found, the words of the
/// first way tried, with nothing.
pub fn search_file(
    ask: &mut dyn FnMut(&Asking) -> Result<Outcome>,
    facts: Option<&PdfFacts>,
    named: Option<&Named>,
) -> Option<Searched> {
    let askings = askings_of(facts, named);
    let first = askings.first()?.words().to_owned();
    let mut failures = Vec::new();
    for asking in &askings {
        match ask(asking) {
            Ok(outcome) => {
                failures.extend(outcome.failures);
                let hits = kept(outcome.hits, facts, named);
                if !hits.is_empty() {
                    return Some(Searched { words: asking.words().to_owned(), typed: false, hits, failures });
                }
            }
            Err(e) => failures.push(e.to_string()),
        }
    }
    Some(Searched { words: first, typed: false, hits: Vec::new(), failures })
}

/// Searches for the words the writer typed, as typed: what is found is kept
/// as the services put it, at most [`MATCHES`].
pub fn search_typed(ask: &mut dyn FnMut(&Asking) -> Result<Outcome>, words: &str) -> Result<Searched> {
    let words = words.split_whitespace().collect::<Vec<_>>().join(" ");
    let outcome = ask(&Asking::Words(words.clone()))?;
    let mut hits = outcome.hits;
    hits.truncate(MATCHES);
    Ok(Searched { words, typed: true, hits, failures: outcome.failures })
}

/// Puts what a search found into a file's proposal: a work of the library
/// that a hit is, among the matches, probable; the others as new references
/// the services describe, made with the file at `path`, called `name`. The
/// words sent are kept with the proposal, and what went wrong in asking with
/// its notes.
pub fn propose_searched(proposal: &mut Proposal, entries: &[Entry], index: &Index, searched: Searched, path: &Path) {
    let reason = if searched.typed { ReasonWord::Words } else { ReasonWord::Searched };
    proposal.found.clear();
    for hit in searched.hits {
        let print = duplicates::fingerprint(&hit.draft.to_entry());
        let known = index.find(&print, None).into_iter().find_map(|m| entries.get(m.index));
        if let Some(entry) = known {
            if let Some(m) = proposal.matches.iter_mut().find(|m| m.id == entry.id) {
                if !m.reasons.contains(&reason) {
                    m.reasons.push(reason);
                }
            } else if proposal.matches.len() < MATCHES {
                proposal.matches.push(PlanMatch {
                    id: entry.id.clone(),
                    certainty: CertaintyWord::Probable,
                    reasons: vec![reason],
                    summary: SummaryLite::from(&entry.summary()),
                    gains: fill_missing(entry, &hit.draft).1,
                });
            }
            continue;
        }
        let mut notes = vec![tr!("core-import-details-from", service = &hit.source)];
        notes.extend(hit.remarks);
        proposal.found.push(Described {
            summary: SummaryLite::from(&hit.draft.to_entry().summary()),
            candidate: Candidate {
                draft: hit.draft,
                files: vec![std::path::absolute(path).unwrap_or_else(|_| path.to_owned()).display().to_string()],
                origin: proposal.name.clone(),
                collections: Vec::new(),
                notes,
            },
            source: hit.source,
            reasons: vec![reason],
        });
    }
    proposal.searched = Some(searched.words);
    for failure in searched.failures {
        if !proposal.notes.contains(&failure) {
            proposal.notes.push(failure);
        }
    }
}

/// What was found out of a PDF before it is compared with the library.
#[derive(Debug, Clone)]
pub struct PdfRead {
    pub facts: PdfFacts,
    /// What the services said of the number printed in it, where they knew it.
    pub lookup: Option<Candidate>,
    /// What was said in finding out.
    pub notes: Vec<String>,
    /// Whether the services were asked of its number.
    pub asked: bool,
}

/// How many files are kept read, at most: past it, the kept are let go.
const KEPT: usize = 4096;

/// What was found out of the PDFs of the library, kept by their hashes
/// while the application runs, so that a file searched for in words after
/// it was found out, or searched for again, is not read again: a scan, read
/// by Tesseract, least of all. A hash names one content, so what is kept
/// never goes stale. What was cut short, or where the services could not
/// be reached, is not kept.
#[derive(Debug, Default)]
pub struct PdfsRead {
    kept: std::sync::Mutex<std::collections::HashMap<String, PdfRead>>,
}

impl PdfsRead {
    /// What was found out of the file, where it was, with the services asked
    /// where `ask`.
    pub fn get(&self, hash: &str, ask: bool) -> Option<PdfRead> {
        let kept = self.kept.lock().unwrap_or_else(|p| p.into_inner());
        kept.get(hash).filter(|read| read.asked || !ask).cloned()
    }

    pub fn keep(&self, hash: &str, read: PdfRead) {
        let mut kept = self.kept.lock().unwrap_or_else(|p| p.into_inner());
        if kept.len() >= KEPT {
            kept.clear();
        }
        kept.insert(hash.to_owned(), read);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::import::proposals::{Known, propose};
    use crate::library::draft_from_source;
    use crate::lookup::{crossref_hits, k10plus_hits, samples};

    fn library_of(sources: &[&str]) -> Vec<Entry> {
        sources
            .iter()
            .map(|s| {
                let mut e = draft_from_source(s).unwrap().to_entry();
                e.id = e.key.clone();
                e
            })
            .collect()
    }

    fn page(text: &str) -> PdfFacts {
        PdfFacts { pages: 10, has_text: true, first_page: text.into(), ..Default::default() }
    }

    #[test]
    fn the_words_a_file_gives_of_itself() {
        let facts = PdfFacts {
            title: Some("The Best of the Achaeans".into()),
            authors: vec!["Gregory Nagy".into()],
            year: Some(1979),
            ..page("THE BEST OF\nTHE ACHAEANS\nGregory Nagy")
        };
        let named = Named { families: vec!["Nagy".into()], year: Some(1979), title: "Best of the Achaeans".into() };
        assert_eq!(
            askings_of(Some(&facts), Some(&named)),
            vec![Asking::Words("Best Achaeans Nagy 1979".into()), Asking::Page("BEST ACHAEANS Gregory Nagy".into()),],
            "the name says what the metadata says, and is asked once"
        );
        // Without metadata, the name; a page of fewer than three words is not sent.
        let bare = page("Nagy");
        assert_eq!(askings_of(Some(&bare), Some(&named)), vec![Asking::Words("Best Achaeans Nagy 1979".into())]);
        assert!(askings_of(Some(&bare), None).is_empty());
        assert!(askings_of(None, None).is_empty());
        // A long page is sent in two stretches of twenty words, no more.
        let long = page(samples::CROSSREF_PAGE_FIRST_PAGE);
        let asked = askings_of(Some(&long), None);
        assert_eq!(asked.len(), 2, "{asked:?}");
        assert!(matches!(&asked[0], Asking::Page(w) if w.split(' ').count() == PAGE_WORDS), "{asked:?}");
        assert!(matches!(&asked[1], Asking::Page(w) if w.split(' ').count() <= PAGE_WORDS), "{asked:?}");
        assert!(asked[0].words().starts_with("Annals Applied Statistics 2007"), "{asked:?}");
        assert!(asked[0].words().contains("OPTIMAL FACTORIAL DESIGNS"), "{asked:?}");
    }

    #[test]
    fn a_hit_the_first_page_bears_out_and_one_it_does_not() {
        let hits = crossref_hits(samples::CROSSREF_PAGE);
        let facts = page(samples::CROSSREF_PAGE_FIRST_PAGE);
        // The article itself: its title in two lines of the page, its authors under it.
        let right = borne_out(&hits[0].draft, Some(&facts), None);
        assert!(right.is_some_and(|b| b > 0.95), "{right:?}");
        // Works that share words with the page and are not it.
        for hit in &hits[1..] {
            assert_eq!(borne_out(&hit.draft, Some(&facts), None), None, "{:?}", hit.draft.get("title"));
        }
    }

    #[test]
    fn the_title_without_a_name_on_the_page_is_not_enough() {
        let hits = crossref_hits(samples::CROSSREF_PAGE);
        let title = hits[0].draft.get("title").unwrap().to_owned();
        // A review of it, or a list of works cited, by others.
        let facts = page(&format!("Reviews\n{title}\nreviewed by M. L. West"));
        assert_eq!(borne_out(&hits[0].draft, Some(&facts), None), None);
    }

    #[test]
    fn the_metadata_or_the_name_bears_out_a_scan() {
        let books = k10plus_hits(samples::K10_NAGY);
        // A scan without text, named for the work.
        let named = Named { families: vec!["Nagy".into()], year: Some(1979), title: "The Best of the Achaeans".into() };
        let scan = PdfFacts { pages: 300, ..Default::default() };
        assert!(borne_out(&books[0].draft, Some(&scan), Some(&named)).is_some());
        let other = Named { families: vec!["Lord".into()], year: Some(1960), title: "The Best of the Achaeans".into() };
        assert_eq!(borne_out(&books[0].draft, Some(&scan), Some(&other)), None, "another author");
    }

    /// What was asked, in order.
    type Asked = std::rc::Rc<std::cell::RefCell<Vec<Asking>>>;

    /// Asks nothing of the network: answers with what was kept, and counts.
    fn answering(outcome: Outcome) -> (impl FnMut(&Asking) -> Result<Outcome>, Asked) {
        let asked = std::rc::Rc::new(std::cell::RefCell::new(Vec::new()));
        let told = asked.clone();
        (
            move |asking: &Asking| {
                told.borrow_mut().push(asking.clone());
                Ok(outcome.clone())
            },
            asked,
        )
    }

    #[test]
    fn what_the_file_bears_out_is_proposed_as_a_new_reference() {
        let entries = library_of(&["@book{lord, author={Lord, Albert B.}, title={The Singer of Tales}, date={1960}}"]);
        let index = Index::new(&entries);
        let facts = page(samples::CROSSREF_PAGE_FIRST_PAGE);
        let known =
            Known { hash: "h".into(), name: "scan0001.pdf".into(), facts: Some(facts.clone()), ..Default::default() };
        let mut proposal = propose(&entries, &index, known);
        assert!(wanted(&proposal));
        let (mut ask, asked) = answering(Outcome { hits: crossref_hits(samples::CROSSREF_PAGE), failures: Vec::new() });
        let searched = search_file(&mut ask, Some(&facts), proposal.named.as_ref()).unwrap();
        assert_eq!(asked.borrow().len(), 1);
        assert!(matches!(asked.borrow()[0], Asking::Page(_)), "{:?}", asked.borrow());
        assert_eq!(searched.hits.len(), 1);
        propose_searched(&mut proposal, &entries, &index, searched, Path::new("/store/ab/scan0001.pdf"));
        assert!(proposal.matches.is_empty());
        assert_eq!(proposal.found.len(), 1);
        let found = &proposal.found[0];
        assert_eq!(found.reasons, vec![ReasonWord::Searched]);
        assert_eq!(found.source, "Crossref");
        assert_eq!(found.candidate.files, vec!["/store/ab/scan0001.pdf"]);
        assert!(found.candidate.draft.get("doi").is_some());
        assert_eq!(proposal.searched.as_deref(), Some(asked.borrow()[0].words()));
    }

    #[test]
    fn a_hit_that_is_a_work_of_the_library_is_proposed_as_that_work() {
        let hits = crossref_hits(samples::CROSSREF_PAGE);
        let mut work = hits[0].draft.clone();
        work.key = "it".into();
        let mut entry = work.to_entry();
        entry.id = "it".into();
        let entries = vec![entry];
        let index = Index::new(&entries);
        let facts = page(samples::CROSSREF_PAGE_FIRST_PAGE);
        let mut proposal = Proposal {
            hash: "h".into(),
            name: "x.pdf".into(),
            matches: Vec::new(),
            lookup: None,
            named: None,
            notes: Vec::new(),
            found: Vec::new(),
            searched: None,
            read: None,
        };
        let (mut ask, _) = answering(Outcome { hits, failures: vec!["K10plus: did not answer in time.".into()] });
        let searched = search_file(&mut ask, Some(&facts), None).unwrap();
        propose_searched(&mut proposal, &entries, &index, searched, Path::new("x.pdf"));
        assert_eq!(proposal.matches.len(), 1);
        assert_eq!(proposal.matches[0].id, "it");
        assert_eq!(proposal.matches[0].certainty, CertaintyWord::Probable);
        assert_eq!(proposal.matches[0].reasons, vec![ReasonWord::Searched]);
        assert!(proposal.found.is_empty());
        assert_eq!(proposal.notes, vec!["K10plus: did not answer in time."]);
    }

    #[test]
    fn nothing_borne_out_is_nothing_found() {
        let facts = page("Minutes of the meeting of the board\nheld on 3 March\nPresent: the chair and four members");
        let (mut ask, asked) = answering(Outcome { hits: crossref_hits(samples::CROSSREF_PAGE), failures: Vec::new() });
        let searched = search_file(&mut ask, Some(&facts), None).unwrap();
        assert!(searched.hits.is_empty());
        assert_eq!(searched.words, asked.borrow()[0].words());
        // Nothing found at all.
        let (mut ask, _) = answering(Outcome::default());
        assert!(search_file(&mut ask, Some(&facts), None).unwrap().hits.is_empty());
    }

    #[test]
    fn each_way_is_tried_until_one_finds_what_the_file_bears_out() {
        // The metadata names another work; the page is the article's.
        let facts = PdfFacts {
            title: Some("Proceedings of the Annual Meeting".into()),
            authors: vec!["Editor Unknown".into()],
            ..page(samples::CROSSREF_PAGE_FIRST_PAGE)
        };
        let mut asked = Vec::new();
        let mut ask = |asking: &Asking| {
            asked.push(asking.clone());
            Ok(match asking {
                Asking::Words(_) => Outcome::default(),
                Asking::Page(_) => Outcome { hits: crossref_hits(samples::CROSSREF_PAGE), failures: Vec::new() },
            })
        };
        let searched = search_file(&mut ask, Some(&facts), None).unwrap();
        assert_eq!(searched.hits.len(), 1);
        assert_eq!(asked.len(), 2);
        assert!(matches!(asked[1], Asking::Page(_)));
    }

    #[test]
    fn the_writers_own_words_are_searched_as_typed_and_not_left_out() {
        let (mut ask, asked) = answering(Outcome { hits: crossref_hits(samples::CROSSREF_PAGE), failures: Vec::new() });
        let searched = search_typed(&mut ask, "  homophily   networks ").unwrap();
        assert_eq!(asked.borrow()[0], Asking::Words("homophily networks".into()));
        assert!(searched.typed);
        // None of them is on any page, and all are kept, up to five.
        assert_eq!(searched.hits.len(), crossref_hits(samples::CROSSREF_PAGE).len().min(MATCHES));
        let mut proposal = Proposal {
            hash: "h".into(),
            name: "x.pdf".into(),
            matches: Vec::new(),
            lookup: None,
            named: None,
            notes: Vec::new(),
            found: Vec::new(),
            searched: None,
            read: None,
        };
        propose_searched(&mut proposal, &[], &Index::default(), searched, Path::new("x.pdf"));
        assert!(proposal.found.iter().all(|d| d.reasons == vec![ReasonWord::Words]));
        assert_eq!(proposal.searched.as_deref(), Some("homophily networks"));
    }

    #[test]
    fn a_file_whose_number_answered_or_that_is_certain_is_not_searched() {
        let entries = library_of(&[
            "@book{nagy, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}, doi={10.56021/9780801860157}}",
        ]);
        let index = Index::new(&entries);
        // Certain by its DOI.
        let facts =
            PdfFacts { doi: Some("10.56021/9780801860157".into()), ..page("THE BEST OF THE ACHAEANS\nGregory Nagy") };
        let proposal = propose(
            &entries,
            &index,
            Known { hash: "h".into(), name: "a.pdf".into(), facts: Some(facts), ..Default::default() },
        );
        assert!(!wanted(&proposal));
        // A number the services knew, of a work the library lacks.
        let lookup = Candidate {
            draft: draft_from_source("@article{x, title={Something Else}}").unwrap(),
            ..Default::default()
        };
        let proposal = propose(
            &entries,
            &index,
            Known { hash: "h".into(), name: "b.pdf".into(), lookup: Some(lookup), ..Default::default() },
        );
        assert!(!wanted(&proposal));
    }

    // The trial of how a first page is made a search (record 0156). Run with
    //     GLAUKOPIS_TRIAL_PDFS=<a folder of PDFs> cargo test -p glaukopis-core trial_of_real_files -- --ignored --nocapture
    // Each file's number is looked up for what it is; then the number is
    // taken out of what was read, and the file searched for by its words.

    /// What was read of a file, without the numbers printed in it.
    #[cfg(test)]
    fn without_numbers(facts: &PdfFacts) -> PdfFacts {
        let numbered = |w: &str| {
            let l = w.to_lowercase();
            l.contains("10.") && l.contains('/') || l.starts_with("arxiv") || l.contains("doi") || l.starts_with("isbn")
        };
        let page = facts
            .first_page
            .lines()
            .map(|line| line.split(' ').filter(|w| !numbered(w)).collect::<Vec<_>>().join(" "))
            .collect::<Vec<_>>()
            .join("\n");
        PdfFacts { doi: None, isbns: Vec::new(), arxiv: None, first_page: page, ..facts.clone() }
    }

    #[test]
    #[ignore = "asks the services, for a folder of PDFs named in GLAUKOPIS_TRIAL_PDFS"]
    fn trial_of_real_files() {
        use crate::lookup::{self, Query, Scope};
        let Ok(dir) = std::env::var("GLAUKOPIS_TRIAL_PDFS") else { return };
        let client = crate::net::Client::new();
        let mut paths: Vec<_> = std::fs::read_dir(&dir).unwrap().flatten().map(|e| e.path()).collect();
        paths.sort();
        let (mut found, mut wrong, mut none, mut unknown) = (0, 0, 0, 0);
        for path in paths.iter().filter(|p| p.extension().is_some_and(|e| e == "pdf")) {
            let name = path.file_name().unwrap().to_string_lossy().into_owned();
            let Ok(facts) = super::super::pdf::identify(path) else { continue };
            let truth = if let Some(doi) = &facts.doi {
                lookup::lookup(&client, &Query::Doi(doi.clone()), Scope::Any).ok()
            } else if let Some(arxiv) = &facts.arxiv {
                lookup::lookup(&client, &Query::Arxiv(arxiv.clone()), Scope::Any).ok()
            } else {
                None
            };
            let truth = truth.and_then(|o| o.hits.into_iter().next());
            let bare = without_numbers(&facts);
            let named = super::super::pdf::from_name(path.file_stem().unwrap().to_str().unwrap());
            let only_none = std::env::var("GLAUKOPIS_TRIAL_ONLY").ok();
            if only_none.as_deref().is_some_and(|o| !o.split(',').any(|n| name.contains(n))) {
                continue;
            }
            let truth_doi = truth.as_ref().and_then(|t| t.draft.get("doi").map(str::to_owned));
            let mut ask = |asking: &Asking| {
                let outcome = match asking {
                    Asking::Words(w) => lookup::lookup(&client, &Query::Text(w.clone()), Scope::Any),
                    Asking::Page(p) => lookup::by_page(&client, p),
                };
                if let Ok(o) = &outcome {
                    let at = o.hits.iter().position(|h| {
                        h.draft.get("doi").is_some() && h.draft.get("doi").map(str::to_owned) == truth_doi
                    });
                    println!(
                        "  ASKED {:?}: {} hits, the truth at {at:?}; first: {:?}",
                        asking.words().chars().take(90).collect::<String>(),
                        o.hits.len(),
                        o.hits
                            .iter()
                            .take(3)
                            .map(|h| h.draft.get("title").unwrap_or("").chars().take(60).collect::<String>())
                            .collect::<Vec<_>>()
                    );
                    if let Some(at) = at {
                        println!("  PAGE {:?}", bare.first_page.chars().take(400).collect::<String>());
                        println!(
                            "  TRUTH HIT {:?} {:?}",
                            o.hits[at].draft.get("title"),
                            o.hits[at]
                                .draft
                                .names
                                .get("author")
                                .map(|a| a.iter().map(|p| p.family.clone()).collect::<Vec<_>>())
                        );
                    }
                }
                outcome
            };
            let searched = search_file(&mut ask, Some(&bare), named.as_ref());
            let first = searched.as_ref().and_then(|s| s.hits.first());
            let said = |d: &Draft| format!("{} [{}]", d.get("title").unwrap_or(""), d.get("doi").unwrap_or(""));
            let verdict = match (first, &truth) {
                (None, _) => {
                    none += 1;
                    "NONE"
                }
                (Some(_), None) => {
                    unknown += 1;
                    "UNCHECKED"
                }
                (Some(hit), Some(truth)) => {
                    let a = duplicates::fingerprint(&hit.draft.to_entry());
                    let b = duplicates::fingerprint(&truth.draft.to_entry());
                    let same_doi = hit.draft.get("doi").is_some() && hit.draft.get("doi") == truth.draft.get("doi");
                    if same_doi || duplicates::titles_alike(&a, &b) >= TITLES_ALIKE {
                        found += 1;
                        "FOUND"
                    } else {
                        wrong += 1;
                        "WRONG"
                    }
                }
            };
            println!(
                "TRIAL {verdict:9} {name}: sent «{}»; kept {}; first {}; truth {}",
                searched.as_ref().map(|s| s.words.as_str()).unwrap_or("-"),
                searched.as_ref().map_or(0, |s| s.hits.len()),
                first.map(|h| said(&h.draft)).unwrap_or_default(),
                truth.as_ref().map(|t| said(&t.draft)).unwrap_or_default(),
            );
            std::thread::sleep(std::time::Duration::from_secs(1));
        }
        println!("TRIAL found {found}, wrong {wrong}, nothing {none}, unchecked {unknown}");
    }
}
