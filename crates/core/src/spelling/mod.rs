//! Spelling: the words of a text are checked against Hunspell's
//! dictionaries, which Spellbook reads.
//!
//! Dictionaries are looked for where the writer may have put one (the data
//! directory), among the languages imported (`languages`), where
//! the application has its own (none now, in its resources), and where the
//! system has them (`/usr/share/hunspell` and its like), in that order; the first of a language that is found is the
//! one used ([`found`]). A dictionary is read when a text in its language is
//! first checked, which for Norwegian takes a moment, and is kept.
//!
//! A text is checked in the language of its map. English without
//! a country is checked with the American and the British dictionary both,
//! and a word is right if either has it. Norwegian without more is Bokmål.
//!
//! The writer's own words ([`own`]) are taken in by a dictionary when it is
//! read, and when one is added. What is not checked at all is said in
//! [`words`].
//!
//! Case is the dictionary's to say, unless the writer said otherwise
//! ([`Case::Any`]): then a word is right where the dictionary
//! has it in small letters, with a first capital, or in capitals, as a poem
//! written in small letters only needs.

pub mod found;
pub mod own;
pub mod words;

use std::borrow::Cow;
use std::collections::{BTreeMap, HashMap};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, MutexGuard, OnceLock, PoisonError, RwLock};
use std::time::Instant;

use encoding_rs::Encoding;
use icu_properties::props::Script;
use serde::Serialize;
use spellbook::Dictionary;

use crate::error::{Error, IoContext, Result};
use crate::paths::DataDir;
use crate::tr;

pub use found::{Found, Place, Source};
pub use own::OwnWords;

/// How many suggestions are given for a word, at most.
const SUGGESTIONS: usize = 8;

/// How many of them may be words a dictionary only puts together, at most:
/// as many as Hunspell gives.
const PUT_TOGETHER: usize = 3;

/// What lets a dictionary put words together freely, in its affix file: any
/// word that bears the flag with any other.
const PUTS_TOGETHER: [&str; 5] = ["COMPOUNDFLAG", "COMPOUNDBEGIN", "COMPOUNDMIDDLE", "COMPOUNDLAST", "COMPOUNDEND"];

/// The dictionaries, those that have been read, and the writer's words.
pub struct Spelling {
    places: Vec<Place>,
    own: OwnWords,
    /// The dictionaries found, looked for when first needed, and again when
    /// the languages are listed.
    found: RwLock<Option<Vec<Found>>>,
    /// The dictionaries that have been read or are being read, by their
    /// affix file. Each is read once, however many ask for it at the time.
    read: Mutex<HashMap<PathBuf, Arc<Slot>>>,
    /// Words are added and taken away one at a time.
    writing: Mutex<()>,
}

type Slot = OnceLock<std::result::Result<Arc<Read>, String>>;

/// A dictionary that has been read.
struct Read {
    /// The language it is for: `en-US`.
    tag: String,
    dictionary: RwLock<Dictionary>,
    /// The script its words are written in; the words of other scripts are
    /// not checked with it.
    script: Option<Script>,
    /// Where it was found: its files are read once more for [`Read::held`].
    found: Found,
    /// The same dictionary without its rules for putting words together,
    /// which has only the words it holds: made when a suggestion is first
    /// asked for, and none where the dictionary puts no words together.
    held: OnceLock<Option<RwLock<Dictionary>>>,
}

/// Whether a word is right only in the case the dictionary has it in.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Case {
    /// As the dictionary has it: `oslo` is wrong where it has `Oslo`.
    Kept,
    /// In any of the dictionary's cases: in small letters, with a first
    /// capital, or in capitals.
    Any,
}

/// How a text in a language is checked.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Checking {
    /// The dictionaries: one, or for English without a country, two.
    pub dictionaries: Vec<Found>,
    /// The script of their words, as ISO 15924 names it: `Latn`.
    pub script: Option<String>,
    /// The language whose list of the writer's own words holds: `en`.
    pub words: String,
}

fn lock<T>(mutex: &Mutex<T>) -> MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(PoisonError::into_inner)
}

/// The language whose list of the writer's own words holds for a text in
/// a language: that without the country, `en` for `en-GB`.
pub fn words_language(language: Option<&str>) -> String {
    let tag = found::normalise(language.filter(|l| !l.trim().is_empty()).unwrap_or("en"));
    found::primary(&tag)
}

impl Spelling {
    pub fn new(places: Vec<Place>, words: impl Into<PathBuf>) -> Self {
        Spelling {
            places,
            own: OwnWords::new(words),
            found: RwLock::new(None),
            read: Mutex::new(HashMap::new()),
            writing: Mutex::new(()),
        }
    }

    /// The dictionaries the writer has put in the data directory, those
    /// imported, those of the application, and those of the
    /// system, in that order.
    pub fn open(data: &DataDir, resources: &Path) -> Self {
        let imported = crate::languages::Languages::new(data.languages()).dir(crate::languages::Kind::Spelling);
        let mut places = vec![
            Place::new(data.dictionaries(), Source::Own),
            Place::new(imported, Source::Imported),
            Place::new(resources.join("dictionaries"), Source::Application),
        ];
        places.extend(found::system_dirs().into_iter().map(|dir| Place::new(dir, Source::System)));
        Spelling::new(places, data.words())
    }

    /// The dictionaries there are, looked for anew: one may have been put in
    /// place or taken away since.
    pub fn languages(&self) -> Vec<Found> {
        let now = found::find(&self.places);
        // What was read of a dictionary no longer found is let go.
        lock(&self.read).retain(|aff, _| now.iter().any(|f| f.aff() == *aff));
        *self.found.write().unwrap_or_else(PoisonError::into_inner) = Some(now.clone());
        now
    }

    /// Forgets what was found and read, so that a dictionary imported in
    /// the place of one that was read is read anew.
    pub fn forget(&self) {
        lock(&self.read).clear();
        *self.found.write().unwrap_or_else(PoisonError::into_inner) = None;
    }

    fn found(&self) -> Vec<Found> {
        if let Some(found) = self.found.read().unwrap_or_else(PoisonError::into_inner).as_ref() {
            return found.clone();
        }
        self.languages()
    }

    /// The dictionaries a text in the language is checked with, found but
    /// not read.
    pub fn chosen(&self, language: Option<&str>) -> Vec<Found> {
        let found = self.found();
        found::choose(&found, language).into_iter().cloned().collect()
    }

    /// How a text in the language is checked, with its dictionaries read
    /// now if they were not. None, where there is no dictionary for it.
    pub fn prepare(&self, language: Option<&str>) -> Result<Option<Checking>> {
        let dictionaries = self.chosen(language);
        if dictionaries.is_empty() {
            return Ok(None);
        }
        let read = dictionaries.iter().map(|f| self.read(f)).collect::<Result<Vec<_>>>()?;
        Ok(Some(Checking {
            dictionaries,
            script: read[0].script.and_then(words::script_name).map(str::to_owned),
            words: words_language(language),
        }))
    }

    /// The dictionaries of the language, read.
    fn read_for(&self, language: Option<&str>) -> Result<Vec<Arc<Read>>> {
        let dictionaries = self.chosen(language);
        if dictionaries.is_empty() {
            let language = language.filter(|l| !l.trim().is_empty()).unwrap_or("en");
            return Err(Error::not_found(tr!("spelling-dictionary-for", language = language)));
        }
        dictionaries.iter().map(|f| self.read(f)).collect()
    }

    /// A dictionary, read if it was not. While it is being read, those who
    /// ask for it wait for it.
    fn read(&self, found: &Found) -> Result<Arc<Read>> {
        let key = found.aff();
        let slot = lock(&self.read).entry(key.clone()).or_default().clone();
        match slot.get_or_init(|| self.load(found).map(Arc::new).map_err(|e| e.to_string())) {
            Ok(read) => Ok(read.clone()),
            Err(message) => {
                // Tried again when next asked for: the files may have been mended.
                let mut read = lock(&self.read);
                if read.get(&key).is_some_and(|s| Arc::ptr_eq(s, &slot)) {
                    read.remove(&key);
                }
                Err(Error::invalid(message.clone()))
            }
        }
    }

    fn load(&self, found: &Found) -> Result<Read> {
        let started = Instant::now();
        let (aff, dic, extra) = texts(found)?;
        let dictionary = self.made_of(found, &aff, &dic)?;
        let script = dictionary_script(&aff, &dic);
        tracing::info!(
            dictionary = %found.name,
            extra,
            ms = started.elapsed().as_millis() as u64,
            "dictionary read"
        );
        Ok(Read {
            tag: found.tag.clone(),
            dictionary: RwLock::new(dictionary),
            script,
            found: found.clone(),
            held: OnceLock::new(),
        })
    }

    /// A dictionary made of its rules and its words, with the writer's own
    /// words taken in.
    fn made_of(&self, found: &Found, aff: &str, dic: &str) -> Result<Dictionary> {
        let mut dictionary = Dictionary::new(aff, dic)
            .map_err(|e| Error::invalid(tr!("spelling-unreadable", name = &found.name, message = e.to_string())))?;
        // Own words that cannot be read are set aside by `list`, which the
        // writer is told; the dictionary is used without them. A list that
        // could not even be set aside is said in the log.
        let own = self.own.list(&found::primary(&found.tag)).unwrap_or_else(|e| {
            tracing::warn!(%e, "the own words are not used");
            Vec::new()
        });
        for word in &own {
            take_in(&mut dictionary, word);
        }
        Ok(dictionary)
    }

    /// The words a dictionary holds, where it also puts words together (see
    /// [`Read::held`]): made now if it was not. No word is added to the
    /// writer's own while it is made, so that it has them all.
    fn held<'a>(&self, read: &'a Read) -> Option<&'a RwLock<Dictionary>> {
        read.held
            .get_or_init(|| {
                let _writing = lock(&self.writing);
                let started = Instant::now();
                let made = texts(&read.found).and_then(|(aff, dic, _)| {
                    without_putting_together(&aff).map(|aff| self.made_of(&read.found, &aff, &dic)).transpose()
                });
                match made {
                    Ok(held) => {
                        if held.is_some() {
                            tracing::info!(
                                dictionary = %read.found.name,
                                ms = started.elapsed().as_millis() as u64,
                                "the words a dictionary holds read"
                            );
                        }
                        held.map(RwLock::new)
                    }
                    Err(e) => {
                        tracing::warn!(%e, "the words a dictionary holds could not be read");
                        None
                    }
                }
            })
            .as_ref()
    }

    /// For each word, whether it is right in the language, in the case the
    /// dictionary has it or in any. Words that are not checked (see
    /// [`words`]) are right.
    pub fn check(&self, language: Option<&str>, words: &[String], case: Case) -> Result<Vec<bool>> {
        let read = self.read_for(language)?;
        let script = read[0].script;
        let dictionaries: Vec<_> =
            read.iter().map(|r| r.dictionary.read().unwrap_or_else(PoisonError::into_inner)).collect();
        let known = |word: &str| dictionaries.iter().any(|d| is_right(d, word));
        Ok(words
            .iter()
            .map(|word| {
                let word = words::prepared(word);
                !words::is_checked(&word, script)
                    || known(&word)
                    || (case == Case::Any && other_cases(&word).iter().any(|w| known(w)))
            })
            .collect())
    }

    /// What a misspelt word may be, the likeliest first. Where the language
    /// has two dictionaries, their suggestions are taken in turn.
    ///
    /// The quick ways are tried first (letters swapped, left out, doubled,
    /// the replacements a dictionary names); the slow one, which goes
    /// through all the words of the dictionary for those that look alike,
    /// only where the quick ones find nothing.
    ///
    /// A dictionary that puts words together (Norwegian, German) passes
    /// nearly any two of its words as one, and near a word that is not in
    /// it there are many such: *ustabilteit* for *ustabilitet*. What is
    /// suggested is therefore the words it holds. Only where the quick ways
    /// find none of those are words it puts together given as well, after
    /// what the slow way finds and [`PUT_TOGETHER`] at most: a long word
    /// with one letter wrong is most often such a word.
    ///
    /// A word split in two is suggested for the space that was not typed
    /// (*kommerikke*). In Norwegian the splits that mend nothing are left
    /// out ([`without_idle_splits`]).
    pub fn suggest(&self, language: Option<&str>, word: &str) -> Result<Vec<String>> {
        let read = self.read_for(language)?;
        let word = words::prepared(word);
        let lists: Vec<Vec<String>> = read.iter().map(|r| self.suggested(r, &word)).collect();
        let mut suggestions: Vec<String> = Vec::new();
        let longest = lists.iter().map(Vec::len).max().unwrap_or(0);
        for i in 0..longest {
            for list in &lists {
                if let Some(s) = list.get(i)
                    && !suggestions.contains(s)
                {
                    suggestions.push(s.clone());
                }
            }
        }
        suggestions.truncate(SUGGESTIONS);
        Ok(suggestions)
    }

    /// What one dictionary suggests for a word.
    fn suggested(&self, read: &Read, word: &str) -> Vec<String> {
        let dictionary = read.dictionary.read().unwrap_or_else(PoisonError::into_inner);
        let language = found::primary(&read.tag);
        let mut quick = Vec::new();
        dictionary.suggester().with_ngram_suggestions(false).suggest(word, &mut quick);
        without_idle_splits(&language, &mut quick);
        let Some(held) = self.held(read) else {
            if quick.is_empty() {
                dictionary.suggest(word, &mut quick);
                without_idle_splits(&language, &mut quick);
            }
            return quick;
        };
        let held = held.read().unwrap_or_else(PoisonError::into_inner);
        let (mut words, put_together): (Vec<String>, Vec<String>) =
            quick.into_iter().partition(|suggestion| holds(&held, suggestion));
        if words.is_empty() {
            held.suggest(word, &mut words);
            without_idle_splits(&language, &mut words);
            let put_together: Vec<String> =
                put_together.into_iter().filter(|s| !words.contains(s)).take(PUT_TOGETHER).collect();
            words.truncate(SUGGESTIONS - put_together.len());
            words.extend(put_together);
        }
        words
    }

    /// The writer's own words, by language.
    pub fn own_words(&self) -> BTreeMap<String, Vec<String>> {
        self.own.all()
    }

    /// Adds a word to the writer's own, for the language of a text; the
    /// dictionaries of the language that have been read take it in at once.
    pub fn add_word(&self, language: Option<&str>, word: &str) -> Result<()> {
        let _writing = lock(&self.writing);
        let key = words_language(language);
        let word = words::prepared(word.trim());
        self.own.add(&key, &word)?;
        self.own_changed(&key, &word, true);
        crate::changes::changed(crate::changes::Area::Words);
        Ok(())
    }

    /// A word was added to the writer's own of a language (`en`), or taken
    /// away from them: here, or in the list itself, as by the
    /// synchronization. The dictionaries of the language that have been read
    /// take it in at once.
    pub fn own_changed(&self, language: &str, word: &str, added: bool) {
        if !added {
            // A dictionary cannot be made to forget a word it was given,
            // without forbidding it where it had the word itself: those of
            // the language are read anew when next needed.
            lock(&self.read).retain(|_, slot| !of_language(slot, language));
            return;
        }
        for read in self.read_of(language) {
            take_in(&mut read.dictionary.write().unwrap_or_else(PoisonError::into_inner), word);
            if let Some(Some(held)) = read.held.get() {
                take_in(&mut held.write().unwrap_or_else(PoisonError::into_inner), word);
            }
        }
    }

    /// Takes a word away from the writer's own words of a language (`en`).
    pub fn remove_word(&self, language: &str, word: &str) -> Result<()> {
        let _writing = lock(&self.writing);
        let key = words_language(Some(language));
        if self.own.remove(&key, word)? {
            self.own_changed(&key, word, false);
            crate::changes::changed(crate::changes::Area::Words);
        }
        Ok(())
    }

    /// The dictionaries that have been read for a language (`en`).
    fn read_of(&self, language: &str) -> Vec<Arc<Read>> {
        lock(&self.read)
            .values()
            .filter(|slot| of_language(slot, language))
            .filter_map(|slot| slot.get()?.as_ref().ok().cloned())
            .collect()
    }
}

/// Whether a dictionary has been read, and is of the language (`en`).
fn of_language(slot: &Slot, language: &str) -> bool {
    slot.get().and_then(|r| r.as_ref().ok()).is_some_and(|read| found::primary(&read.tag) == language)
}

/// The files of a dictionary as text: its rules, and its words with those of
/// its extra list, and whether it has such a list.
fn texts(found: &Found) -> Result<(String, String, bool)> {
    let aff_path = found.aff();
    let dic_path = found.dic();
    let aff_bytes = fs::read(&aff_path).context(|| tr!("io-reading", path = &aff_path))?;
    let dic_bytes = fs::read(&dic_path).context(|| tr!("io-reading", path = &dic_path))?;
    let extra_bytes = fs::read(found.extra()).ok();
    let encoding =
        encoding_of(&aff_bytes).ok_or_else(|| Error::invalid(tr!("spelling-encoding", name = &found.name)))?;
    let (aff, _, _) = encoding.decode(&aff_bytes);
    let (mut dic, _, _) = encoding.decode(&dic_bytes);
    if let Some(extra) = &extra_bytes {
        let (extra, _, _) = encoding.decode(extra);
        dic = Cow::Owned(joined(&dic, &extra));
    }
    Ok((aff.into_owned(), dic.into_owned(), extra_bytes.is_some()))
}

/// The rules of a dictionary without those that let it put words together
/// freely ([`PUTS_TOGETHER`]). None, where it has no such rule.
fn without_putting_together(aff: &str) -> Option<String> {
    let puts_together = |line: &&str| line.split_whitespace().next().is_some_and(|name| PUTS_TOGETHER.contains(&name));
    if !aff.lines().any(|line| puts_together(&line)) {
        return None;
    }
    let mut rules = String::with_capacity(aff.len());
    for line in aff.lines().filter(|line| !puts_together(line)) {
        rules.push_str(line);
        rules.push('\n');
    }
    Some(rules)
}

/// Whether a suggestion is of words the dictionary holds: one word, or
/// several with spaces between.
fn holds(held: &Dictionary, suggestion: &str) -> bool {
    held.check(suggestion) || (suggestion.contains(' ') && suggestion.split(' ').all(|word| held.check(word)))
}

/// Takes out of what is suggested the splits that mend nothing, in a
/// language whose words of one letter the core knows
/// ([`words::of_one_letter`]): a split that sets a single letter apart which
/// is no word (*mulighet r*; *i dag* stays), and the split written with a
/// hyphen, which the engine gives beside every one with a space
/// (*kommer-ikke* beside *kommer ikke*). A word with a hyphen that is no
/// such twin stays.
fn without_idle_splits(language: &str, suggestions: &mut Vec<String>) {
    let Some(letters) = words::of_one_letter(language) else { return };
    let given = suggestions.clone();
    suggestions.retain(|suggestion| {
        if suggestion.contains(' ') {
            return suggestion
                .split(' ')
                .all(|part| part.chars().count() != 1 || letters.contains(&part.to_lowercase().as_str()));
        }
        !suggestion.match_indices('-').any(|(at, _)| {
            let mut spaced = suggestion.clone();
            spaced.replace_range(at..=at, " ");
            given.contains(&spaced)
        })
    });
}

/// Whether the dictionary has the word. A typographic apostrophe is tried
/// as the plain one as well, which is how most dictionaries have it.
fn is_right(dictionary: &Dictionary, word: &str) -> bool {
    dictionary.check(word) || (word.contains('’') && dictionary.check(&word.replace('’', "'")))
}

/// A word in the cases other than its own that a dictionary may have it in:
/// in small letters, with a first capital, and in capitals.
fn other_cases(word: &str) -> Vec<String> {
    let small = word.to_lowercase();
    let mut letters = small.chars();
    let capital: String = letters.next().map(|first| first.to_uppercase().chain(letters).collect()).unwrap_or_default();
    let capitals = word.to_uppercase();
    let mut cases = Vec::with_capacity(3);
    for case in [small, capital, capitals] {
        if case != word && !cases.contains(&case) {
            cases.push(case);
        }
    }
    cases
}

/// Gives a dictionary one of the writer's words, as a word of its own
/// without endings. The apostrophe is the plain one, which a dictionary that
/// knows the typographic one turns it into.
fn take_in(dictionary: &mut Dictionary, word: &str) {
    if let Err(e) = dictionary.add(&word.replace('’', "'")) {
        tracing::warn!(word, error = %e, "a word of the writer's could not be taken in");
    }
}

/// Two lists of words as one. The first line of a list says how many words
/// it has, which is how much room is made for them: that of the two is
/// their sum.
fn joined(list: &str, more: &str) -> String {
    let (count, words) = list.split_once('\n').unwrap_or((list, ""));
    let (more_count, more_words) = more.split_once('\n').unwrap_or((more, ""));
    let number = |line: &str| line.trim().parse::<usize>().unwrap_or(0);
    let mut all = String::with_capacity(list.len() + more.len() + 1);
    all.push_str(&(number(count) + number(more_count)).to_string());
    all.push('\n');
    all.push_str(words);
    if !all.ends_with('\n') {
        all.push('\n');
    }
    all.push_str(more_words);
    all
}

/// The encoding the files of a dictionary are written in, as its affix file
/// names it (`SET UTF-8`); ISO 8859-1 where it names none, as Hunspell has
/// it. None, where it is one that cannot be read.
fn encoding_of(aff: &[u8]) -> Option<&'static Encoding> {
    let text = aff.strip_prefix(b"\xEF\xBB\xBF").unwrap_or(aff);
    let label = text
        .split(|b| *b == b'\n')
        .map(|line| line.trim_ascii())
        .find_map(|line| line.strip_prefix(b"SET").filter(|rest| rest.first().is_some_and(u8::is_ascii_whitespace)))
        .map(|rest| String::from_utf8_lossy(rest.trim_ascii()).to_ascii_lowercase());
    let Some(label) = label else { return Some(encoding_rs::WINDOWS_1252) };
    let label = match label.as_str() {
        "microsoft-cp1251" => "windows-1251",
        "tis620-2533" => "tis-620",
        other => other,
    };
    Encoding::for_label(label.as_bytes())
}

/// The script of a dictionary's words: that of the letters it tries when it
/// looks for what a word may be, or, where it names none, of its first
/// words.
fn dictionary_script(aff: &str, dic: &str) -> Option<Script> {
    let tried = aff.lines().find_map(|line| line.strip_prefix("TRY").filter(|rest| rest.starts_with([' ', '\t'])));
    tried.and_then(|letters| words::main_script(letters.chars())).or_else(|| {
        words::main_script(dic.lines().skip(1).take(2000).flat_map(|line| line.split('/').next()).flat_map(str::chars))
    })
}

#[cfg(test)]
mod tests;
