//! Recognising the same work twice.
//!
//! A match is **certain** when the identifiers agree (DOI; ISBN of a whole
//! book) or when everything that can be compared is identical. It is
//! **probable** when title, first author and year agree closely. Parts of the
//! same book share its ISBN and sometimes its DOI, editions share a title, and
//! volumes share almost everything: each of these is told apart.

use std::collections::HashMap;

use serde::{Deserialize, Serialize};

use crate::bib::latex::fold;
use crate::library::entry::Entry;
use crate::library::schema::is_whole_book;
use crate::written::identifiers::{doi, isbn};

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Certainty {
    Probable,
    Certain,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "kebab-case")]
pub enum Reason {
    Doi,
    Isbn,
    Identical,
    /// Alike in title, author and year, each as far as it says.
    Alike {
        title: Agreement,
        author: Agreement,
        year: Agreement,
    },
    File,
    /// The name of a file says the title, the author or the year of it.
    Name,
    /// A line or two of the first page of a file agree with its title, and
    /// its author's name is on the page.
    FirstPage,
    /// The name of the folder a file stands in, named as files are, with a
    /// year, says what the file's own name leaves out.
    Folder,
}

/// How far two entries agree in one of what tells works apart. The order is
/// from the least to the most: a group of several is as alike as its least
/// alike pair.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Agreement {
    /// One of them says nothing of it.
    None,
    /// Alike without being the same: titles that differ in a few letters or
    /// in a subtitle, an author in common, years a year apart.
    Like,
    Same,
}

impl Agreement {
    pub fn weaker(self, other: Agreement) -> Agreement {
        self.min(other)
    }
}

impl Reason {
    /// The weaker of two reasons of being alike; anything else as it is.
    pub fn weaken(self, other: Reason) -> Reason {
        match (self, other) {
            (Reason::Alike { title, author, year }, Reason::Alike { title: t, author: a, year: y }) => {
                Reason::Alike { title: title.weaker(t), author: author.weaker(a), year: year.weaker(y) }
            }
            _ => self,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Match {
    /// Position in the list the index was built from.
    pub index: usize,
    pub certainty: Certainty,
    pub reasons: Vec<Reason>,
}

#[derive(Debug, Clone, Default)]
pub struct Fingerprint {
    doi: Option<String>,
    isbns: Vec<String>,
    /// Title and subtitle, folded, without a leading article.
    title: String,
    /// The title alone.
    main_title: String,
    families: Vec<String>,
    year: Option<i32>,
    entry_type: String,
    whole_book: bool,
    container: String,
    volume: String,
    number: String,
    first_page: String,
    edition: String,
}

const ARTICLES: &[&str] = &[
    "the ", "a ", "an ", "der ", "die ", "das ", "ein ", "eine ", "le ", "la ", "les ", "l ", "un ", "une ", "il ",
    "lo ", "i ", "gli ", "el ", "los ", "las ", "den ", "det ", "de ", "en ", "et ",
];

pub(crate) fn without_article(folded: &str) -> &str {
    for a in ARTICLES {
        if let Some(rest) = folded.strip_prefix(a)
            && !rest.is_empty()
        {
            return rest;
        }
    }
    folded
}

pub fn fingerprint(entry: &Entry) -> Fingerprint {
    let main = fold(entry.get("title").unwrap_or(""));
    let full = fold(&entry.title_plain());
    let pages = entry.get("pages").unwrap_or("");
    let first_page: String = pages.chars().take_while(|c| c.is_alphanumeric()).collect();
    Fingerprint {
        doi: entry.get("doi").and_then(doi::normalise),
        isbns: entry.get("isbn").map(isbn::normalise).unwrap_or_default(),
        title: without_article(&full).to_owned(),
        main_title: without_article(&main).to_owned(),
        families: entry.creators().iter().map(|p| p.family_key()).filter(|f| !f.is_empty()).collect(),
        year: entry.year(),
        entry_type: entry.entry_type.clone(),
        whole_book: is_whole_book(&entry.entry_type),
        container: fold(&entry.container_plain()),
        volume: fold(entry.get("volume").unwrap_or("")),
        number: fold(entry.get("number").or_else(|| entry.get("issue")).unwrap_or("")),
        first_page: first_page.to_lowercase(),
        edition: fold(entry.get("edition").unwrap_or("")),
    }
}

fn similarity(a: &str, b: &str) -> f64 {
    if a.is_empty() || b.is_empty() {
        return 0.0;
    }
    if a == b {
        return 1.0;
    }
    strsim::normalized_levenshtein(a, b)
}

/// How alike two titles are, allowing for one of them lacking its subtitle.
fn title_similarity(a: &Fingerprint, b: &Fingerprint) -> f64 {
    let mut best = similarity(&a.title, &b.title);
    for (x, y) in [(&a.main_title, &b.title), (&a.title, &b.main_title), (&a.main_title, &b.main_title)] {
        // A main title of one or two words agrees with too much to count on its own.
        if x.split(' ').count() >= 3 && y.split(' ').count() >= 3 {
            best = best.max(similarity(x, y));
        }
    }
    best
}

fn differ(a: &str, b: &str) -> bool {
    !a.is_empty() && !b.is_empty() && a != b
}

fn same_first_family(a: &Fingerprint, b: &Fingerprint) -> Option<bool> {
    match (a.families.first(), b.families.first()) {
        (Some(x), Some(y)) => {
            Some(x == y || similarity(x, y) >= 0.85 || a.families.contains(y) || b.families.contains(x))
        }
        _ => None,
    }
}

/// Compares two fingerprints.
pub fn compare(a: &Fingerprint, b: &Fingerprint) -> Option<(Certainty, Vec<Reason>)> {
    // Where no DOI or ISBN is shared, only the title, the first author and the
    // year can make two entries one; the years and the authors, which are
    // cheap to compare, are asked first. What is found is the same: the
    // titles, which are dear to compare, are compared for fewer.
    let shared_doi = matches!((&a.doi, &b.doi), (Some(x), Some(y)) if x == y);
    let shared_isbn = a.isbns.iter().any(|i| b.isbns.contains(i));
    if !shared_doi && !shared_isbn {
        let years_apart = matches!((a.year, b.year), (Some(x), Some(y)) if (x - y).abs() > 1);
        if years_apart || same_first_family(a, b) == Some(false) {
            return None;
        }
    }
    let titles = title_similarity(a, b);
    let mut reasons = Vec::new();
    let mut certainty = None;

    // Different volumes or parts of one work are different entries, whatever else agrees.
    let told_apart = differ(&a.volume, &b.volume) && a.whole_book && b.whole_book;

    if let (Some(x), Some(y)) = (&a.doi, &b.doi) {
        if x == y {
            reasons.push(Reason::Doi);
            // A DOI shared by entries with different titles is the DOI of the
            // book they are both in.
            certainty = Some(if titles >= 0.5 || a.title.is_empty() || b.title.is_empty() {
                Certainty::Certain
            } else {
                Certainty::Probable
            });
        } else if titles < 0.98 {
            // Different DOIs: different works, unless the titles are the same
            // (a preprint and its published form).
            return None;
        }
    }

    if a.whole_book && b.whole_book && !told_apart && a.isbns.iter().any(|i| b.isbns.contains(i)) {
        reasons.push(Reason::Isbn);
        let c = if titles >= 0.6 || a.title.is_empty() || b.title.is_empty() {
            Certainty::Certain
        } else {
            Certainty::Probable
        };
        certainty = Some(certainty.map_or(c, |old: Certainty| old.max(c)));
    }

    if !a.title.is_empty() && titles >= 0.9 && !told_apart {
        let family = same_first_family(a, b);
        let year_ok = match (a.year, b.year) {
            (Some(x), Some(y)) => (x - y).abs() <= 1,
            _ => true,
        };
        let container_ok = a.container.is_empty()
            || b.container.is_empty()
            || similarity(&a.container, &b.container) >= 0.8
            || a.container.contains(&b.container)
            || b.container.contains(&a.container);
        let placed_apart = differ(&a.volume, &b.volume)
            || (differ(&a.first_page, &b.first_page) && a.container == b.container && !a.container.is_empty());
        let editions_apart = differ(&a.edition, &b.edition);
        // Short titles ("Introduction", "Review") need the author to agree.
        let short = a.title.split(' ').count() < 3;
        let family_ok = match family {
            Some(same) => same,
            None => !short,
        };

        if family_ok && year_ok && container_ok && !placed_apart && !editions_apart {
            let identical = titles >= 0.999
                && a.families == b.families
                && a.year == b.year
                && a.year.is_some()
                && !a.families.is_empty()
                && a.entry_type == b.entry_type
                && a.container == b.container
                && a.number == b.number;
            if identical {
                reasons.push(Reason::Identical);
                certainty = Some(Certainty::Certain);
            } else {
                // Alike when one lacks its subtitle, or the words differ a little.
                let title = if similarity(&a.title, &b.title) >= 0.999 { Agreement::Same } else { Agreement::Like };
                let author = match (a.families.first(), b.families.first()) {
                    (Some(x), Some(y)) if x == y => Agreement::Same,
                    (Some(_), Some(_)) => Agreement::Like,
                    _ => Agreement::None,
                };
                let year = match (a.year, b.year) {
                    (Some(x), Some(y)) if x == y => Agreement::Same,
                    (Some(_), Some(_)) => Agreement::Like,
                    _ => Agreement::None,
                };
                reasons.push(Reason::Alike { title, author, year });
                certainty = Some(certainty.unwrap_or(Certainty::Probable));
            }
        }
    }

    certainty.map(|c| (c, reasons))
}

/// An index over a list of entries, for finding what matches a candidate
/// without comparing it to every entry.
#[derive(Debug, Default, Clone)]
pub struct Index {
    prints: Vec<Fingerprint>,
    by_doi: HashMap<String, Vec<usize>>,
    by_isbn: HashMap<String, Vec<usize>>,
    by_word: HashMap<String, Vec<usize>>,
}

/// The words of a title that an index is kept by: the first four of more than three letters.
fn index_words(title: &str) -> Vec<&str> {
    let mut words: Vec<&str> = title.split(' ').filter(|w| w.chars().count() > 3).take(4).collect();
    if words.is_empty() {
        words = title.split(' ').filter(|w| !w.is_empty()).take(2).collect();
    }
    words
}

impl Index {
    pub fn new<'a>(entries: impl IntoIterator<Item = &'a Entry>) -> Self {
        let mut index = Index::default();
        for e in entries {
            index.push(fingerprint(e));
        }
        index
    }

    pub fn len(&self) -> usize {
        self.prints.len()
    }

    pub fn is_empty(&self) -> bool {
        self.prints.is_empty()
    }

    pub fn push(&mut self, print: Fingerprint) -> usize {
        let i = self.prints.len();
        if let Some(doi) = &print.doi {
            self.by_doi.entry(doi.clone()).or_default().push(i);
        }
        for isbn in &print.isbns {
            self.by_isbn.entry(isbn.clone()).or_default().push(i);
        }
        for w in index_words(&print.title) {
            self.by_word.entry(w.to_owned()).or_default().push(i);
        }
        self.prints.push(print);
        i
    }

    fn candidates(&self, print: &Fingerprint) -> Vec<usize> {
        let mut out: Vec<usize> = Vec::new();
        if let Some(doi) = &print.doi {
            out.extend(self.by_doi.get(doi).into_iter().flatten());
        }
        for isbn in &print.isbns {
            out.extend(self.by_isbn.get(isbn).into_iter().flatten());
        }
        for w in index_words(&print.title) {
            out.extend(self.by_word.get(w).into_iter().flatten());
        }
        out.sort_unstable();
        out.dedup();
        out
    }

    /// The fingerprints, in the order of the list the index was built from.
    pub fn prints(&self) -> &[Fingerprint] {
        &self.prints
    }

    /// The entries that match, the most certain first.
    pub fn find(&self, print: &Fingerprint, except: Option<usize>) -> Vec<Match> {
        let mut out: Vec<Match> = self
            .candidates(print)
            .into_iter()
            .filter(|&i| Some(i) != except)
            .filter_map(|i| {
                compare(print, &self.prints[i]).map(|(certainty, reasons)| Match { index: i, certainty, reasons })
            })
            .collect();
        out.sort_by(|a, b| b.certainty.cmp(&a.certainty).then(a.index.cmp(&b.index)));
        out
    }
}

/// How alike a line of a first page must be to a title to be taken for it.
const FIRST_PAGE_ALIKE: f64 = 0.9;
/// How many works a first page is taken to be, at most.
const FIRST_PAGE_MATCHES: usize = 5;

/// The works whose title stands on the first page of a file, in a line or
/// two lines one after the other, where the name of the first author stands
/// on the page as well: what a title page or the head of an article says.
/// Each is probable, the most alike first, at most five.
pub fn by_first_page(prints: &[Fingerprint], page: &str) -> Vec<Match> {
    let page = Page::of(page, 2);
    let mut out: Vec<(f64, Match)> = Vec::new();
    for (index, print) in prints.iter().enumerate() {
        let Some(family) = print.families.first() else { continue };
        if print.title.is_empty() || !page.names(family) {
            continue;
        }
        let best = page.title_like(print);
        if best >= FIRST_PAGE_ALIKE {
            out.push((best, Match { index, certainty: Certainty::Probable, reasons: vec![Reason::FirstPage] }));
        }
    }
    out.sort_by(|a, b| b.0.total_cmp(&a.0).then(a.1.index.cmp(&b.1.index)));
    out.into_iter().take(FIRST_PAGE_MATCHES).map(|(_, m)| m).collect()
}

/// A page of text as titles are looked for in it: each line, and each run
/// of lines one after the other up to `span`, as a title would be; and the
/// words that stand on it.
struct Page {
    titles: Vec<Fingerprint>,
    words: std::collections::HashSet<String>,
}

impl Page {
    fn of(page: &str, span: usize) -> Page {
        let lines: Vec<String> = page.lines().map(fold).filter(|l| !l.is_empty()).collect();
        let words = lines.iter().flat_map(|l| l.split(' ')).map(str::to_owned).collect();
        let mut titles: Vec<Fingerprint> = Vec::new();
        for i in 0..lines.len() {
            for end in i + 1..=(i + span).min(lines.len()) {
                let title = without_article(&lines[i..end].join(" ")).to_owned();
                titles.push(Fingerprint { main_title: title.clone(), title, ..Default::default() });
            }
        }
        Page { titles, words }
    }

    /// Whether every word of a family name, folded, stands on the page.
    fn names(&self, family: &str) -> bool {
        !family.is_empty() && family.split(' ').all(|w| self.words.contains(w))
    }

    /// How alike the title of a work is to the line or lines of the page most like it.
    fn title_like(&self, print: &Fingerprint) -> f64 {
        self.titles.iter().map(|t| title_similarity(print, t)).fold(0.0, f64::max)
    }
}

/// How well a page bears out a work found elsewhere, as a search of the
/// services found it (record 0156): its title, of three words at least,
/// stands on the page, in a line
/// or in up to three lines one after the other, as alike as a title on a
/// first page must be, and the family name of one of its people stands
/// there too. The likeness of the title where it does, else none.
pub fn on_page(print: &Fingerprint, page: &str) -> Option<f64> {
    // A title of one or two words, *Estonia*, stands as a line on too many
    // pages to tell anything by.
    if print.title.split(' ').count() < 3 || page.trim().is_empty() {
        return None;
    }
    let page = Page::of(page, 3);
    if !print.families.iter().any(|f| page.names(f)) {
        return None;
    }
    Some(page.title_like(print)).filter(|&best| best >= FIRST_PAGE_ALIKE)
}

/// Whether the family name of one of the people of a work stands on a page.
pub fn named_on_page(print: &Fingerprint, page: &str) -> bool {
    let page = Page::of(page, 1);
    print.families.iter().any(|f| page.names(f))
}

/// How alike the titles of two works are, allowing for one of them lacking
/// its subtitle: what a title must come to, at least, to be taken for the
/// other is [`TITLES_ALIKE`].
pub fn titles_alike(a: &Fingerprint, b: &Fingerprint) -> f64 {
    title_similarity(a, b)
}

/// How alike two titles must be to be taken for one: as a title on a first page.
pub const TITLES_ALIKE: f64 = FIRST_PAGE_ALIKE;

impl Fingerprint {
    /// The family names of its people, folded, as they are compared.
    pub fn families(&self) -> &[String] {
        &self.families
    }

    /// Whether it says a title.
    pub fn has_title(&self) -> bool {
        !self.title.is_empty()
    }
}

/// Groups of entries that match one another, for "Find duplicates".
#[derive(Debug, Clone, Serialize)]
pub struct Group {
    pub ids: Vec<String>,
    pub certainty: Certainty,
    pub reasons: Vec<Reason>,
}

pub fn find_groups(entries: &[Entry]) -> Vec<Group> {
    let index = Index::new(entries);
    let mut parent: Vec<usize> = (0..entries.len()).collect();
    fn root(parent: &mut [usize], mut i: usize) -> usize {
        while parent[i] != i {
            parent[i] = parent[parent[i]];
            i = parent[i];
        }
        i
    }
    let mut info: HashMap<(usize, usize), (Certainty, Vec<Reason>)> = HashMap::new();
    for i in 0..entries.len() {
        for m in index.find(&index.prints[i], Some(i)) {
            if m.index > i {
                let (a, b) = (root(&mut parent, i), root(&mut parent, m.index));
                if a != b {
                    parent[b.max(a)] = a.min(b);
                }
                info.insert((i, m.index), (m.certainty, m.reasons));
            }
        }
    }
    let mut groups: HashMap<usize, Group> = HashMap::new();
    for ((a, _), (certainty, reasons)) in info {
        let r = root(&mut parent, a);
        let g =
            groups.entry(r).or_insert(Group { ids: Vec::new(), certainty: Certainty::Certain, reasons: Vec::new() });
        // A group is as certain as its weakest link.
        g.certainty = g.certainty.min(certainty);
        for reason in reasons {
            // Of the ways of being alike there is one, as weak as the weakest pair.
            if let Some(known) = g.reasons.iter_mut().find(|r| matches!(r, Reason::Alike { .. }))
                && matches!(reason, Reason::Alike { .. })
            {
                *known = known.weaken(reason);
                continue;
            }
            if !g.reasons.contains(&reason) {
                g.reasons.push(reason);
            }
        }
    }
    for (i, entry) in entries.iter().enumerate() {
        let r = root(&mut parent, i);
        if let Some(g) = groups.get_mut(&r) {
            g.ids.push(entry.id.clone());
        }
    }
    let mut out: Vec<Group> = groups.into_values().filter(|g| g.ids.len() > 1).collect();
    let position: HashMap<&str, usize> = entries.iter().enumerate().map(|(i, e)| (e.id.as_str(), i)).collect();
    out.sort_by_key(|g| position.get(g.ids[0].as_str()).copied().unwrap_or(0));
    out
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::library::draft_from_source;

    /// A library of many works, many of whose titles share the words a field
    /// uses, with some duplicates in it: what finding them costs.
    fn many(count: usize) -> Vec<Entry> {
        const COMMON: [&str; 8] =
            ["Greek", "Homer", "Studies", "History", "Poetry", "Ancient", "Essays", "Introduction"];
        let rare = |n: usize| format!("Word{}", n % 3000);
        let mut out = Vec::with_capacity(count);
        let mut seed: u64 = 7;
        let mut next = || {
            seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
            (seed >> 33) as usize
        };
        for i in 0..count {
            // Half the titles begin with one or two of the common words.
            let mut words: Vec<String> = Vec::new();
            if next() % 2 == 0 {
                words.push(COMMON[next() % COMMON.len()].into());
                if next() % 2 == 0 {
                    words.push(COMMON[next() % COMMON.len()].into());
                }
            }
            for _ in 0..(2 + next() % 4) {
                words.push(rare(next()));
            }
            let title = words.join(" ");
            let family = format!("Family{}", next() % 800);
            let year = 1900 + next() % 125;
            let source = format!("@book{{k{i}, author={{{family}, A.}}, title={{{title}}}, date={{{year}}}}}");
            let mut entry = draft_from_source(&source).unwrap().to_entry();
            entry.id = format!("e{i}");
            out.push(entry);
        }
        // A hundred that are there twice.
        for i in 0..100 {
            let mut twice = out[i * 7].clone();
            twice.id = format!("again{i}");
            out.push(twice);
        }
        out
    }

    #[test]
    #[ignore = "a measure, to be run in release: cargo test --release -p glaukopis-core -- --ignored many_entries"]
    fn many_entries() {
        for count in [5_000, 20_000] {
            let entries = many(count);
            let began = std::time::Instant::now();
            let groups = find_groups(&entries);
            let took = began.elapsed();
            let (built, index) = {
                let b = std::time::Instant::now();
                let index = Index::new(&entries);
                (b.elapsed(), index)
            };
            let b = std::time::Instant::now();
            let one = index.find(&fingerprint(&entries[3]), None).len();
            let found_one = b.elapsed();
            let largest = index.by_word.values().map(Vec::len).max().unwrap_or(0);
            eprintln!(
                "{count} entries: duplicates found in {took:?} ({} groups); index made in {built:?}; one looked up in {found_one:?} ({one} matches); the largest bucket holds {largest}",
                groups.len()
            );
            assert!(groups.len() >= 100);
        }
    }

    fn entry(src: &str) -> Entry {
        let mut e = draft_from_source(src).unwrap().to_entry();
        e.id = e.key.clone();
        e
    }

    fn cmp(a: &str, b: &str) -> Option<(Certainty, Vec<Reason>)> {
        compare(&fingerprint(&entry(a)), &fingerprint(&entry(b)))
    }

    #[test]
    fn the_same_doi_is_certain() {
        let r = cmp(
            "@article{a, title={Wrath in Homer}, author={Muellner, L.}, doi={10.1000/xyz}}",
            "@article{b, title={Wrath in {Homer}}, author={Leonard Muellner}, doi={https://doi.org/10.1000/XYZ}}",
        );
        assert_eq!(r.unwrap().0, Certainty::Certain);
    }

    #[test]
    fn chapters_of_one_book_are_not_each_other() {
        // They share the ISBN and the year; the titles differ.
        assert_eq!(
            cmp(
                "@incollection{a, author={Nagy, G.}, title={Homeric Questions}, booktitle={A Companion}, isbn={9780801823886}, date={2004}}",
                "@incollection{b, author={Lord, A.}, title={Oral Poetry and Its Singers}, booktitle={A Companion}, isbn={9780801823886}, date={2004}}",
            ),
            None
        );
        // Two introductions by the same author in different books.
        assert_eq!(
            cmp(
                "@incollection{a, author={Nagy, G.}, title={Introduction}, booktitle={Greek Epic Fragments}, date={2004}}",
                "@incollection{b, author={Nagy, G.}, title={Introduction}, booktitle={The Homeric Hymns Reconsidered}, date={2004}}",
            ),
            None
        );
    }

    #[test]
    fn the_same_book_described_twice() {
        let r = cmp(
            "@book{a, author={Nagy, Gregory}, title={The Best of the Achaeans}, subtitle={Concepts of the Hero in Archaic Greek Poetry}, date={1979}, isbn={0801823889}}",
            "@book{b, author={G. Nagy}, title={Best of the Achaeans: Concepts of the hero in archaic Greek poetry}, year={1979}, isbn={978-0-8018-2388-6}}",
        )
        .unwrap();
        assert_eq!(r.0, Certainty::Certain);
        assert!(r.1.contains(&Reason::Isbn));

        // Without identifiers, and one lacking the subtitle: probable.
        let r = cmp(
            "@book{a, author={Nagy, Gregory}, title={The Best of the Achaeans}, subtitle={Concepts of the Hero in Archaic Greek Poetry}, date={1979}}",
            "@book{b, author={Nagy, G.}, title={The Best of the Achaeans}, year={1980}}",
        )
        .unwrap();
        assert_eq!(
            r,
            (
                Certainty::Probable,
                vec![Reason::Alike { title: Agreement::Like, author: Agreement::Same, year: Agreement::Like }]
            )
        );
        // The year on one of them only, and the author of one among the authors of the other.
        let r = cmp(
            "@book{a, author={Lord, Albert and Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}",
            "@book{b, author={Nagy, G.}, title={The Best of the Achaeans}}",
        )
        .unwrap();
        assert_eq!(
            r,
            (
                Certainty::Probable,
                vec![Reason::Alike { title: Agreement::Same, author: Agreement::Like, year: Agreement::None }]
            )
        );
    }

    #[test]
    fn identical_entries_are_certain() {
        let r = cmp(
            "@article{a, author={West, M. L.}, title={The Rise of the Greek Epic}, journaltitle={JHS}, volume={108}, date={1988}, pages={151--172}}",
            "@article{b, author={West, Martin L.}, title={The rise of the Greek epic}, journal={JHS}, volume={108}, year={1988}, pages={151-172}}",
        )
        .unwrap();
        assert_eq!(r, (Certainty::Certain, vec![Reason::Identical]));
    }

    #[test]
    fn editions_volumes_and_authors_tell_apart() {
        assert_eq!(
            cmp(
                "@book{a, author={Kirk, G. S.}, title={The Iliad: A Commentary}, volume={1}, date={1985}}",
                "@book{b, author={Kirk, G. S.}, title={The Iliad: A Commentary}, volume={2}, date={1985}}",
            ),
            None
        );
        assert_eq!(
            cmp(
                "@book{a, author={Lord, A.}, title={The Singer of Tales}, date={1960}}",
                "@book{b, author={Lord, A.}, title={The Singer of Tales}, edition={2}, date={2000}}",
            ),
            None
        );
        assert_eq!(
            cmp(
                "@book{a, author={Smith, J.}, title={A History of Greece}, date={1990}}",
                "@book{b, author={Jones, P.}, title={A History of Greece}, date={1990}}",
            ),
            None
        );
    }

    #[test]
    fn index_and_groups() {
        let entries = vec![
            entry("@book{a, author={Nagy, G.}, title={The Best of the Achaeans}, date={1979}}"),
            entry("@book{b, author={Lord, A.}, title={The Singer of Tales}, date={1960}}"),
            entry("@book{c, author={Nagy, Gregory}, title={Best of the Achaeans}, date={1979}}"),
            entry("@article{d, title={Something Else Entirely}, doi={10.1/x}}"),
            entry("@article{e, title={Something else entirely}, doi={10.1/X}}"),
            entry("@book{f, author={Nagy, G.}, title={The best of the Achaeans}, date={1979}}"),
        ];
        let index = Index::new(&entries);
        let m = index.find(&fingerprint(&entries[2]), Some(2));
        assert_eq!(m.iter().map(|m| m.index).collect::<Vec<_>>(), vec![0, 5]);

        let groups = find_groups(&entries);
        assert_eq!(groups.len(), 2);
        assert_eq!(groups[0].ids, vec!["a", "c", "f"]);
        assert_eq!(groups[1].ids, vec!["d", "e"]);
        assert_eq!(groups[1].certainty, Certainty::Certain);
    }

    #[test]
    fn the_title_on_the_first_page() {
        let entries = vec![
            entry(
                "@book{a, author={Nagy, Gregory}, title={The Best of the Achaeans}, subtitle={Concepts of the Hero in Archaic Greek Poetry}, date={1979}}",
            ),
            entry("@book{b, author={Lord, Albert B.}, title={The Singer of Tales}, date={1960}}"),
            entry("@book{c, author={Nagy, Gregory}, title={Pindar's Homer}, date={1990}}"),
        ];
        let index = Index::new(&entries);
        // A title page: the title over two lines, the author's name below it.
        let page = "THE BEST OF\nTHE ACHAEANS\nConcepts of the Hero in Archaic Greek Poetry\n\nGREGORY NAGY\n\nThe Johns Hopkins University Press\nBaltimore and London";
        let found = by_first_page(index.prints(), page);
        assert_eq!(found, vec![Match { index: 0, certainty: Certainty::Probable, reasons: vec![Reason::FirstPage] }]);
        // The head of an article, with the title on a line of its own.
        let page = "Oral Tradition 12 (1997)\nThe Singer of Tales\nAlbert B. Lord";
        assert_eq!(by_first_page(index.prints(), page).iter().map(|m| m.index).collect::<Vec<_>>(), vec![1]);
    }

    #[test]
    fn the_name_without_the_title_is_not_enough() {
        let entries = vec![entry("@book{a, author={Nagy, Gregory}, title={The Best of the Achaeans}, date={1979}}")];
        let index = Index::new(&entries);
        // The author's name, and another of the author's works.
        let page = "HOMERIC QUESTIONS\nGregory Nagy\nUniversity of Texas Press";
        assert!(by_first_page(index.prints(), page).is_empty());
        // The title, and another author: a review, or a work cited.
        let page = "The Best of the Achaeans\nreviewed by M. L. West";
        assert!(by_first_page(index.prints(), page).is_empty());
    }

    #[test]
    fn greek_titles() {
        let r = cmp(
            "@book{a, author={Μαρωνίτης, Δ. Ν.}, title={Ομηρικά μεγαθέματα}, date={1999}}",
            "@book{b, author={Μαρωνίτης, Δ.}, title={Ὁμηρικὰ μεγαθέματα}, date={1999}}",
        );
        assert!(r.is_some());
    }
}
