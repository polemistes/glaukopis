#!/usr/bin/env python3
"""Makes the Norwegian dictionaries of spelling, Bokmål and Nynorsk, from the
word lists of Bokmålsordboka and Nynorskordboka and from Norsk ordbank.

    scripts/make-norwegian-dictionaries.py [--work DIR] [--fetch] [--out DIR]

The University of Bergen publishes the lists at
https://ord.uib.no/ord_1_Ordlister.html: for each language a file
`lemma_expanded.json` with every headword, its word class and sub class, and
every inflected form of every paradigm it has, with `inflection_tags.json`
saying what each form is. The lists are downloaded into the work directory
(`packaging/build/dictionaries` unless --work says otherwise; never into the
tree), and from them `nb_NO.dic` and `nn_NO.dic` are written in
`packaging/languages/dictionaries`, as lists of full forms for Hunspell. The affix
files `nb_NO.aff` and `nn_NO.aff` beside them, of the spell-norwegian
project, are kept as they are and give the flags their meaning; see
packaging/languages/dictionaries/README.md for the flags and the licences.

The dictionaries explain words, and leave out those that explain themselves:
Bokmålsordboka has `instabilitet` and no `ustabilitet`, and few of the words
in -het and -ing that anyone makes as they write. Norsk ordbank, the full
list of forms that the National Library (Språkbanken) publishes for each
language, is older, of 2022, and half again as large, and has them. Its
archive is downloaded beside the lists, and every form in it that the
dictionary's list lacks is an entry too, with flags by the same rule.

Neither has every noun in -het that is made of an adjective and written:
`nb_NO-het.txt`, beside the dictionaries, is a list of those in Bokmål that
were found in the National Library's word frequency lists and read one by
one, and each of them is a noun of the dictionary too, in all its forms.

Needs only Python 3 and the standard library. The lists are 16 MB each, the
archives of Norsk ordbank 15 MB.
"""

import argparse
import io
import json
import re
import sys
import tarfile
import urllib.request
from collections import defaultdict
from datetime import date
from pathlib import Path

SITE = "https://ord.uib.no"
FILES = ("lemma_expanded.json", "inflection_tags.json", "word_class.json", "sub_word_class.json")
LANGUAGES = {"bm": "nb_NO", "nn": "nn_NO"}

# Norsk ordbank, as the National Library has it for download: Bokmål by the
# norm of 2005 and Nynorsk by that of 2012, both as they stood in 2022. See
# https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-5/ and -sbr-41/.
ORDBANK_SITE = "https://www.nb.no/sbfil/leksikalske_databaser/ordbank"
ORDBANK = {"bm": "20220201_norsk_ordbank_nob_2005.tar.gz", "nn": "20220201_norsk_ordbank_nno_2012.tar.gz"}
# The small words that do not inflect are the dictionary's to say, and none
# of them is taken from Norsk ordbank: among its adverbs and prepositions
# are `idag`, `istedet`, `ihvertfall`, `forøvrig` and `ombord`, written as
# one word, which the norm writes as two and the dictionaries do not have.
# (adv, prep, konj and sbu are adverbs, prepositions and the two kinds of
# conjunctions.)
ORDBANK_NOT = ("adv", "prep", "konj", "sbu")
# And one form of a verb, for the same reason: `tilstede` is to grant, which
# nobody writes, and is what `til stede` is most often miswritten as.
ORDBANK_NOT_FORMS = {"tilstede"}

# Nouns in -het, of Bokmål, chosen by hand: see the head of the file.
HET = {"bm": "nb_NO-het.txt"}

# The flags, as the affix files of spell-norwegian define them. They have one
# flag for compounding, COMPOUNDFLAG z, which lets a word begin, continue or
# end a compound, and one rule that makes the genitive, SFX J, which adds an
# s to a word that does not end in one.
COMPOUND = "z"
GENITIVE = "J"
# Nothing shorter than this is a part of a compound (COMPOUNDMIN 4).
COMPOUND_MIN = 4


def fetch(work: Path, language: str, force: bool) -> Path:
    """Downloads the files of a language into the work directory, where they
    are not already."""
    folder = work / language
    folder.mkdir(parents=True, exist_ok=True)
    for name in FILES:
        target = folder / name
        if target.exists() and not force:
            continue
        url = f"{SITE}/{language}/fil/{name}"
        print(f"fetching {url}", file=sys.stderr)
        with urllib.request.urlopen(url, timeout=120) as response:
            target.write_bytes(response.read())
    target = folder / ORDBANK[language]
    if not target.exists() or force:
        url = f"{ORDBANK_SITE}/{ORDBANK[language]}"
        print(f"fetching {url}", file=sys.stderr)
        with urllib.request.urlopen(url, timeout=300) as response:
            target.write_bytes(response.read())
    return folder


def usable(form: str) -> bool:
    """Whether a form can be an entry: one word, with no space in it, and not
    a bare affix such as `-ere` or `anti-`."""
    return bool(form) and not re.search(r"\s", form) and not form.startswith("-") and not form.endswith("-")


def escaped(form: str) -> str:
    """A slash in a word is written `\\/` in a `.dic` file."""
    return form.replace("/", "\\/")


def build(folder: Path) -> tuple[dict[str, set[str]], dict[str, int]]:
    """Reads a `lemma_expanded.json` and gives every entry with its flags,
    and a count of what became of the lemmas."""
    with open(folder / "lemma_expanded.json", encoding="utf-8") as f:
        lemmas = json.load(f)
    with open(folder / "inflection_tags.json", encoding="utf-8") as f:
        tags_of = dict(json.load(f))

    entries: dict[str, set[str]] = defaultdict(set)
    counts: dict[str, int] = defaultdict(int)

    def add(form: str, flags: str = "") -> None:
        if usable(form):
            entries[form].update(flags)
            counts["forms"] += 1

    for lemma, _article, word_class, sub_class, _paradigms, paradigms in lemmas:
        counts[word_class] += 1
        tags = tags_of.get(sub_class)

        if word_class == "NOUN":
            # Every form may be a part of a compound and take the genitive.
            add(lemma, COMPOUND + GENITIVE)
            for forms in paradigms:
                for form in forms:
                    add(form, COMPOUND + GENITIVE)
            # The s that links the first part of a compound to the next
            # (bærekraftsmål, arbeidsplass): the genitive of the headword as a
            # word that may begin a compound. The affix file has no rule for
            # it inside a compound, and no ONLYINCOMPOUND flag, so it stands
            # as a word of its own too; which is the genitive, and right.
            if not lemma.endswith("s") and usable(lemma):
                add(lemma + "s", COMPOUND)
                counts["linking s"] += 1

        elif word_class == "PROPN":
            # A proper noun takes the genitive, and is no part of a compound.
            add(lemma, GENITIVE)
            for forms in paradigms:
                for form in forms:
                    add(form, GENITIVE)

        elif word_class == "ADJ":
            # Begins a compound (storbonde) and ends one, in any of its forms
            # (iskaldt, steinrike).
            add(lemma, COMPOUND)
            for forms in paradigms:
                for form in forms:
                    add(form, COMPOUND)

        elif word_class == "VERB":
            # The infinitive and the imperative, which is the stem, begin
            # compounds (skrivebord, skrivbar); the other forms do not.
            add(lemma, COMPOUND)
            for forms in paradigms:
                for i, form in enumerate(forms):
                    # The forms are the tagged ones less the first, which is
                    # the headword itself.
                    tag = tags[i + 1] if tags and len(forms) == len(tags) - 1 else ()
                    stem = ("Inf" in tag and "Pass" not in tag) or "Imp" in tag
                    add(form, COMPOUND if stem else "")

        elif word_class in ("PFX", "COMPPFX"):
            # Written `alpe-`, `anti-`: first parts of compounds, and nothing
            # on their own. Those long enough to be a part of a compound are
            # taken, without the hyphen, as words that may begin one; too
            # short to compound, they would only pass on their own.
            part = lemma.rstrip("-")
            if len(part) >= COMPOUND_MIN:
                add(part, COMPOUND)
                counts["compounding prefixes"] += 1

        else:
            # Adverbs, prepositions, determiners, pronouns, conjunctions,
            # interjections, abbreviations, symbols, expressions: as they are.
            add(lemma)
            for forms in paradigms:
                for form in forms:
                    add(form)

    return entries, counts


def table(archive: tarfile.TarFile, name: str):
    """The rows of one of the tables of Norsk ordbank, which are lines of
    fields with tabs between, in ISO 8859-1, under a line of headings. The
    name is a pattern: the list of forms is `fullformsliste.txt` in Bokmål
    and `fullformer_2012.txt` in Nynorsk."""
    member = next(m for m in archive.getmembers() if re.fullmatch(name, m.name.rsplit("/", 1)[-1]))
    with io.TextIOWrapper(archive.extractfile(member), encoding="iso-8859-1", newline="") as lines:
        for line in lines:
            fields = line.rstrip("\r\n").split("\t")
            if fields[0].isdigit():
                yield fields


def add_ordbank(folder: Path, language: str, entries: dict[str, set[str]], counts: dict[str, int]) -> None:
    """Adds the forms of Norsk ordbank to the entries, with flags by the rule
    of `build`. Its list of forms has for each form the number of its lemma
    and what the form is, in words: `subst mask appell ent ub`, `verb inf`,
    `adj <perf-part> fl`."""
    before = len(entries)

    def add(form: str, flags: str = "") -> None:
        if usable(form):
            entries[form].update(flags)

    with tarfile.open(folder / ORDBANK[language]) as archive:
        lemma_of = {fields[1]: fields[2] for fields in table(archive, r"lemma(_\d+)?\.txt")}
        nouns: set[str] = set()
        for fields in table(archive, r"fullform\w*\.txt"):
            lemma, form, tags = fields[1], fields[2], fields[3].split()
            # Only what is within the norm: the last field says so.
            if fields[-1] != "normert":
                continue
            if not tags:
                add(form)
            elif tags[0] in ORDBANK_NOT or form in ORDBANK_NOT_FORMS:
                counts["small words left"] += 1
            elif tags[0] == "subst" and "prop" in tags:
                add(form, GENITIVE)
            elif tags[0] == "subst":
                add(form, COMPOUND + GENITIVE)
                nouns.add(lemma)
            elif tags[0] == "adj":
                # The participles are forms of the verb, which the
                # dictionary's list has among the verb's and gives no flag.
                participle = "<perf-part>" in tags or "<pres-part>" in tags
                add(form, "" if participle else COMPOUND)
            elif tags[0] == "verb":
                stem = ("inf" in tags and "pass" not in tags) or "imp" in tags
                add(form, COMPOUND if stem else "")
            elif tags[0] == "pref":
                part = form.rstrip("-")
                if len(part) >= COMPOUND_MIN:
                    add(part, COMPOUND)
            else:
                add(form)
        # The linking s, as for the nouns of the dictionary's list.
        for lemma in nouns:
            headword = lemma_of.get(lemma, "")
            if headword and not headword.endswith("s") and usable(headword):
                add(headword + "s", COMPOUND)
    counts["from ordbank"] = len(entries) - before


def add_het(source: Path, entries: dict[str, set[str]], counts: dict[str, int]) -> None:
    """Adds the nouns in -het of a list chosen by hand, one to a line, each in
    the forms a noun in -het has in Bokmål (-het, -heta, -heten, -heter,
    -hetene) with the flags of a noun, and with the linking s."""
    before = len(entries)
    for line in source.read_text(encoding="utf-8").splitlines():
        word = line.strip()
        if not word or word.startswith("#"):
            continue
        if not word.endswith("het") or not usable(word):
            sys.exit(f"{source}: {word!r} is no noun in -het")
        for ending in ("", "a", "en", "er", "ene"):
            entries[word + ending].update(COMPOUND + GENITIVE)
        entries[word + "s"].update(COMPOUND)
    counts["from the list in -het"] = len(entries) - before


def write(entries: dict[str, set[str]], target: Path) -> int:
    """Writes the entries as a `.dic` file: the count, then each word with
    its flags, sorted."""
    lines = []
    for form in sorted(entries):
        flags = "".join(sorted(entries[form]))
        lines.append(f"{escaped(form)}/{flags}" if flags else escaped(form))
    with open(target, "w", encoding="utf-8", newline="\n") as f:
        f.write(f"{len(lines)}\n")
        f.write("\n".join(lines))
        f.write("\n")
    return len(lines)


def main() -> None:
    root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--work", type=Path, default=root / "packaging" / "build" / "dictionaries",
                        help="where the downloaded lists are kept (default: packaging/build/dictionaries)")
    parser.add_argument("--fetch", action="store_true", help="download the lists anew, though they are there")
    parser.add_argument("--out", type=Path, default=root / "packaging" / "languages" / "dictionaries",
                        help="where the dictionaries are written (default: packaging/languages/dictionaries)")
    args = parser.parse_args()

    for language, name in LANGUAGES.items():
        folder = fetch(args.work, language, args.fetch)
        entries, counts = build(folder)
        add_ordbank(folder, language, entries, counts)
        if language in HET:
            add_het(args.out / HET[language], entries, counts)
        target = args.out / f"{name}.dic"
        count = write(entries, target)
        size = target.stat().st_size
        print(f"{target}: {count} entries, {size / 1e6:.1f} MB, from {counts['NOUN']} nouns, "
              f"{counts['ADJ']} adjectives, {counts['VERB']} verbs; {counts['linking s']} words with a linking s, "
              f"{counts['compounding prefixes']} compounding prefixes; {counts['from ordbank']} entries that only "
              f"Norsk ordbank has; {counts['from the list in -het']} entries of the list in -het; fetched {date.today().isoformat()}")


if __name__ == "__main__":
    main()
