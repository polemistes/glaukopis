# 0019 — Spelling

Date: 2026-09-28. Status: accepted.

## Context

The one the application is made for asked for spelling to be checked, and
for a suggestion of what to check it with; grammar only if a free checker
is found that works well.

The web view can underline words it does not know, but it does so by the
system's means, differently on each system, without a say in the language
of a text, and it sees only the text that has an editor (ADR 0017).

The dictionaries that free programs share are those of Hunspell: LibreOffice
and Firefox use them, and there is one for almost every language. For
Norwegian, LibreOffice's is made from Norsk Ordbank of the National
Library. Hunspell itself is C++; Spellbook, which the editor Helix uses, reads
the same dictionaries in Rust. Tried against Hunspell with LibreOffice's
Bokmål dictionary, on 10,312 words, compounds among them, it judged every
one the same, and it reads the dictionary in less than a fifth of a second.

## Decision

- **Spellbook in the core, with Hunspell's dictionaries.** English (United
  States and Great Britain) and Norwegian (Bokmål and Nynorsk) come with
  the application, from LibreOffice's dictionaries, with their licences.
  Dictionaries that are installed on the system (`/usr/share/hunspell` and
  its like) are used for other languages, and a dictionary can be put in
  the data directory.
- **A text is checked in the language of its map** (ADR 0020). English
  without a country takes the words of both.
- **The writer's own words** are kept in the data directory, a list for each
  language, and hold in all projects. Words ignored in a project are kept
  in the project, so that those it is shared with have them too.
- **What is not checked:** citations, formulas and other things that are not
  text; words with digits; addresses; and words written in another script
  than the dictionary's, such as Greek in an English text.
- **Words are underlined where they stand**, in the editors and in the text
  that is drawn without one. The menu of a word gives what it may be, and
  lets it be added to one's words or ignored in the project.
- **Grammar is not checked.** Harper, a free checker in Rust, is good and
  fast, but only for English; LanguageTool knows many languages, but not
  Norwegian, and is a Java server.

## Why not otherwise

- *The web view's own checking*: different on every system, deaf to the
  language of the text, and blind to the text without an editor.
- *Hunspell or Nuspell compiled in*: the same dictionaries and the same
  judgements, with C++ to build on every system.

## Consequences

- The Norwegian dictionaries are large, some sixteen megabytes together;
  they are read when a text in the language is first checked.
- What is suggested for a misspelt word is found when it is asked for, and
  may take half a second in Norwegian, whose words are long.

## Addendum, 2026-12-09: what is suggested is the words a dictionary holds

The owner found non-words among what a misspelt word may be, in Bokmål:
*ustabilteit*, *ustabilintet* for *ustabilitet*, *ensrettekthet*,
*ensrettehett* for *ensrettethet*. The Norwegian dictionaries let any two
words of four letters or more be one (the rule that makes
*kaffemaskinreparatør* right), so near a word that is not in the list there
are always some that are two words by chance, *ustabil* and *teit*, and the
engine gave every one of them, though it reads the limit Hunspell has on
them.

- **What is suggested is the words the dictionary holds.** A dictionary that
  puts words together is read a second time without that rule when a
  suggestion is first asked for (a few tens of megabytes for Bokmål, a
  tenth of a second or two), and a suggestion the second one does not know is a word
  that is only put together.
- **Words put together are given only where the quick ways find no word of
  the dictionary's own**, after what the slow way finds among the words it
  holds, and three at most, as Hunspell gives. A long word with one letter
  wrong is most often such a word (*språkrådsdirektr*), which is why they
  are not left out altogether.
- **The slow way is now taken where the quick ways find only words put
  together**, which it was not: *intresant* got *intersant* and no
  *interessant*.
- A dictionary that puts no words together, as the English ones, suggests
  as before.
- **Spellbook is taken from its repository, at one commit, until a version
  is released with what was mended there in June 2026** (the owner's yes,
  the same day). Version 0.4.2 has a mistake in the rule by which three of
  a letter are written as two where words meet (*buss* and *stopp*,
  *busstopp*): it dropped a letter where any two words met, so that
  *sansynlig*, *kildekritikseminar* and *sykelverkstedeier* passed as
  right, and *ustabileitet* (*ustabil* and *leitet*) was suggested. The
  tests hold both. `crates/core/Cargo.toml` says it where the commit is
  named.

The same day, on the owner's word ("Make the fuller word list, drop the
kinds of split. No offer to join words", and that it holds for Nynorsk too):

- **The Norwegian dictionaries are made from two lists together.** The
  lists of Bokmålsordboka and Nynorskordboka are those of dictionaries,
  which leave out the words that explain themselves: *instabilitet* is
  there and *ustabilitet* is not, nor *ensrettethet*, *målrettethet*,
  *uoversiktlighet*. Norsk ordbank, the full list of forms that the
  National Library publishes (CC BY 4.0, as it stood in 2022), has them,
  and every form of it that the dictionary's list lacks is an entry too,
  with flags by the same rule: 765,329 entries in Bokmål where there were
  455,277, and 541,306 in Nynorsk where there were 460,564, its edition
  being the smaller. A rule for *-het* on every adjective, which was the
  other way, would have passed forms nobody writes and missed the rest.
- **The small words are the dictionaries' to say.** Norsk ordbank has
  *idag*, *ikveld*, *istedet*, *ihvertfall*, *forøvrig*, *ombord* among
  its adverbs and prepositions, which the norm writes as two words and the
  dictionaries do not have: none of its adverbs, prepositions and
  conjunctions is taken, nor the one form *tilstede*, a verb nobody writes
  and what *til stede* is most often miswritten as. The tests hold these
  to be wrong.
- **In Norwegian the splits that mend nothing are not suggested.** A word
  split in two mends the space that was not typed (*kommer ikke*, *i
  huset*) and stays. The engine gives every split with a hyphen as well
  (*kommer-ikke*), and tries every place, so that a letter is set apart
  (*mulighet r*, *u stabilitet*): both are left out, but a split after *i*
  or *å*, which are words. It is done where the core knows the words of
  one letter of a language, which is Bokmål and Nynorsk; other languages
  are as the engine gives them.
- **Not built:** an offer to join two neighbouring words that are one word
  in the dictionary, for the commoner mistake of writing one word as two.
  A list of words cannot see it, both words being right.

## Addendum, 2026-12-09: the nouns in -het of Bokmål

Asked how hard it would be to go through the adjectives of the Bokmål list
and add their words in *-het* where right, and then, on the owner's word,
"We leave out the ones that are clearly wrong. See how many new we get with
the frequency lists if it is possible", and "Do it":

- **A noun in *-het* is added where it is written, not wherever it can be
  made.** Of the 21,000 adjectives of the two lists, 2,226 had their word in
  *-het*; of the rest, those found at least once in the National Library's
  word frequency lists of newspapers and of books from 1950 on (CC0) were
  read one by one, with the past participles used as adjectives: 3,575 in
  all. 318 were left out as clearly wrong (forms run together by the
  scanning, words where another noun does the work, as *fleksibelhet*
  beside *fleksibilitet*, and those that would let a misspelling through,
  as *vissthet*), and 13 were asked of the owner, who took in eight
  (*rikhet*, *grimhet*, *homohet*, *dyphet*, *kaldhet*, *formellhet*,
  *komfortabelhet*, *ukomfortabelhet*) and left out five (*enshet*,
  *uenshet*, *konstanthet*, *afrohet*, *daglighet*). 3,252 are kept in
  `packaging/languages/dictionaries/nb_NO-het.txt`, which the script reads
  and which may be changed by hand: 19,512 entries more, in all the forms
  of a noun. The rule for every adjective, which the addendum before set
  aside, is still not taken: the lists find only three in four of the
  words in *-het* the dictionary already had, so that a correct word that is
  rare in print stays underlined.
- **Bokmål's package has a version of its own**, 2026.12.09.3, so that
  Nynorsk's, unchanged byte for byte, is not offered anew.
