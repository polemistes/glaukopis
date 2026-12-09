Norwegian (Bokmål and Nynorsk) spelling dictionaries for Glaukopis
==================================================================

Made 2026-12-09, from the word lists fetched that day and Norsk ordbank
as the National Library had it for download, of 2022-02-01.
Made by: scripts/make-norwegian-dictionaries.py (in the tree of Glaukopis)

These are Hunspell dictionaries of full forms for Norwegian Bokmål
(nb_NO) and Norwegian Nynorsk (nn_NO). The word lists are made from the
official word lists of Bokmålsordboka and Nynorskordboka and from Norsk
ordbank; the affix files
are those of the spell-norwegian project, recoded to UTF-8, as LibreOffice
has them.


Spell-check word lists
----------------------

nb_NO.dic  784793 entries  (Norwegian Bokmål)
nn_NO.dic  541306 entries  (Norwegian Nynorsk)

Of them 311304 and 80617 are entries that only Norsk ordbank has, and
19464 in Bokmål are the nouns in -het of nb_NO-het.txt (below). The
lists of 2026-10-01, made from the dictionaries' lists alone, had 455277
and 460564 entries.

Encoding: UTF-8 (SET UTF-8 in the corresponding .aff files).

Sizes before, for comparison: LibreOffice's version 3.0 of the Norwegian
dictionaries had 708615 and 540664 entries, 9.3 MB and 6.5 MB, and
Glaukopis read the lists of version 2.2 beside them, 5.3 MB and 3.3 MB,
for their flags of compounding; these lists are 12.0 MB and 7.7 MB and
replace both.


Source
------

The University of Bergen publishes the word lists of the two dictionaries
at https://ord.uib.no/ord_1_Ordlister.html. The file used is, for each
language, lemma_expanded.json:

  https://ord.uib.no/bm/fil/lemma_expanded.json   (Bokmål, 16 MB)
  https://ord.uib.no/nn/fil/lemma_expanded.json   (Nynorsk, 15 MB)

with, for each headword, its article id, word class, sub class, paradigm
codes, and a list of inflected forms for each paradigm; and
inflection_tags.json, which says what each form is (the headword itself
is the first tagged form and is not repeated in the lists). The word
classes are those of Universal Dependencies (word_class.json,
sub_word_class.json). Bokmål has 106962 lemmas, Nynorsk 122690.

A dictionary explains words, and leaves out those that explain themselves:
Bokmålsordboka has "instabilitet" and no "ustabilitet", and few of the
words in -het and -ing that anyone makes as they write. Norsk ordbank,
the full list of forms of each language, which the National Library of
Norway (Språkbanken) has for download, has them:

  https://www.nb.no/sbfil/leksikalske_databaser/ordbank/20220201_norsk_ordbank_nob_2005.tar.gz
  https://www.nb.no/sbfil/leksikalske_databaser/ordbank/20220201_norsk_ordbank_nno_2012.tar.gz

(Bokmål by the norm of 2005, 154824 lemmas; Nynorsk by that of 2012,
117445 lemmas; both as they stood 2022-02-01.) Of each archive the list
of forms is read (fullformsliste.txt, fullformer_2012.txt), which has for
each form the number of its lemma and what the form is, in words ("subst
mask appell ent ub", "verb inf", "adj <perf-part> fl"), and the list of
lemmas (lemma.txt, lemma_2012.txt).


How the lists are made
----------------------

Every inflected form of every paradigm of every headword, and the headword
itself, is an entry, once; a form that several headwords or word classes
share has the union of their flags. Forms with a space in them
(expressions, "17. mai") and bare affixes ("-ere") are left out. A slash
in a word is written "\/". The entries are sorted, and the first line is
their number, as Hunspell wants.

Every form of Norsk ordbank that is within the norm is an entry in the
same way, those the dictionary's list has already and those it lacks,
but for the small words that do not inflect: its adverbs, prepositions
and conjunctions (adv, prep, konj, sbu) are not taken. Among them are
"idag", "ikveld", "istedet", "ihvertfall", "forøvrig" and "ombord" as one
word, which the norm writes as two and the dictionaries do not have. The
one form "tilstede" is left out for the same reason: a verb, to grant,
which nobody writes, and what "til stede" is most often miswritten as.

The flags are those the affix files define: COMPOUNDFLAG z, with which a
word may begin, continue or end a compound, and SFX J, which adds the
genitive -s to a word not ending in s. COMPOUNDMIN is 4, and Bokmål has
CHECKCOMPOUNDTRIPLE. By word class:

  NOUN       every form: z J; and the headword + "s" as an entry with z,
             for the s that links the parts of a compound (bærekraftsmål,
             språkrådsdirektør). The affix files have no ONLYINCOMPOUND
             flag, so that entry also passes on its own, as the genitive
             that it is.
  PROPN      every form: J
  ADJ        every form: z (storbonde, iskaldt, steinrike)
  VERB       the infinitive and the imperative: z (skrivebord);
             the other forms: no flags
  PFX,       prefixes of compounds, written "alpe-", "anti-": without the
  COMPPFX    hyphen, with z, when at least four letters long
  the rest   no flags (adverbs, prepositions, determiners, pronouns,
             conjunctions, interjections, abbreviations, symbols)

and in the words of Norsk ordbank, by the same rule:

  subst      every form: z J; the lemma + "s" with z
  subst prop every form: J
  adj        every form: z; but a participle (<perf-part>, <pres-part>),
             which the dictionary's list has among the forms of the
             verb: no flags
  verb       the infinitive that is not a passive, and the imperative: z;
             the other forms: no flags
  pref       as PFX
  the rest   no flags, where taken at all (see above)

The passive infinitive (skrives) had z in the lists of 2026-10-01, as an
infinitive; it has none now.

Neither list has every noun in -het that is made of an adjective and
written ("rolighet", "fornærmethet", "søkbarhet"). For Bokmål, the file
nb_NO-het.txt in the tree of Glaukopis is a list of 3244 such nouns, each
an entry in all its forms (-het, -heta, -heten, -heter, -hetene) with z J,
and with the linking s (-hets) with z, as a noun of the lists. It was made
2026-12-09: every adjective of the two lists, and every past participle
used as one, whose word in -het they lacked was looked up in two word
frequency lists of the National Library of Norway (Språkbanken, CC0):

  https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-12/
      (N-gram - bokmål, the unigrams of newspapers)
  https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-70/
      (N-grammer fra NBdigital 2021, the Bokmål unigrams of books,
      counted from 1950 on)

and the 3575 found at least once were read one by one. What was clearly
wrong was left out: forms run together by the scanning ("utseendehet"),
words where another noun does the work ("fleksibelhet", "likehet"), and
those that would let a misspelling through ("vissthet", "bevisthet").

With one flag for compounding, any form of a noun may begin a compound,
so a word such as "husenebil" passes, as it did with the earlier lists.
The linking -e of compounds (barnehage) has no rule: such compounds pass
where the dictionaries have them as words.


Licence and attribution
-----------------------

1. The word lists: Bokmålsordboka and Nynorskordboka

   Published by the University of Bergen (Universitetet i Bergen) and the
   Language Council of Norway (Språkrådet), at ordbøkene.no and
   ord.uib.no.

   Licence: Creative Commons Attribution 4.0 International (CC BY 4.0),
   https://creativecommons.org/licenses/by/4.0/

   Attribution, as the dictionaries ask for it:

     Bokmålsordboka/Nynorskordboka, Universitetet i Bergen og Språkrådet,
     ordbøkene.no, CC-BY 4.0.

   What was found, 2026-10-01:

   - https://ordbokene.no/nno/about/open-data says that the two
     dictionaries are open resources that may be used, shared and built
     on by anyone, for commercial purposes too; that they are published
     under CC BY 4.0, which holds for the content and for the data got
     through the API at ord.uib.no alike; and that the source is to be
     given in the product or service that presents the content, in the
     words above. It links the licence at
     https://creativecommons.org/licenses/by/4.0/deed.no.
   - https://ordbokene.no/nob/about/open-data (the Bokmål page) says that
     the content may be used for any purpose, commercial included, under
     the given terms, and links "the open licence" at
     https://w3.uib.no/nb/ub/spesialsamlingene/182212/lisens, which is
     reachable only within the university's network (HTTP 403); the
     address https://www.uib.no/ub/spesialsamlingene/182212/lisens that
     the site gave earlier redirects to the front page of the Special
     Collections. So the terms were read from the Nynorsk page, which is
     the same page in the other language. To ask: ord@uib.no.
   - https://ord.uib.no/ord_2_API.html, the page of the API, says nothing
     of the licence.

2. The inflections, and the words the dictionaries leave out: Norsk ordbank

   The inflections in the word lists of the dictionaries are those of
   Norsk ordbank, and the forms the dictionaries' lists lack are taken
   from it as it is downloaded (see Source). It is the
   lexical database of Bokmål and Nynorsk, which the National Library of
   Norway (Nasjonalbiblioteket, Språkbanken) publishes under CC BY 4.0,
   with Nasjonalbiblioteket as the holder of the rights:

     https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-5/
       (Bokmål, hdl:21.11146/5, licence CC BY)
     https://www.nb.no/sprakbanken/ressurskatalog/oai-nb-no-sbr-41/
       (Nynorsk, hdl:21.11146/41, licence CC BY)

   Attribution: Norsk ordbank, Nasjonalbiblioteket (Språkbanken), CC BY 4.0.

3. The affix files

   nb_NO.aff and nn_NO.aff are from the spell-norwegian project, and are
   the ones LibreOffice's dictionaries (dictionaries/no in its repository,
   version 3.0) have, recoded from ISO 8859-1 to UTF-8 and not changed
   otherwise.

     Copyright: The spell-norwegian project
     Licence: GNU GPL version 2 (see COPYING)

The lists are not the dictionaries or Norsk ordbank as published: they
are the inflected forms picked out of them, put together, with flags
added and some left out, as said above.


Attribution summary
-------------------

  Bokmålsordboka/Nynorskordboka, Universitetet i Bergen og Språkrådet,
      ordbøkene.no, CC-BY 4.0 — the words and their forms
  Norsk ordbank, Nasjonalbiblioteket (Språkbanken) — the inflections,
      and the words the dictionaries leave out (CC BY 4.0)
  The spell-norwegian project — the affix files (GNU GPL v2)
  The word frequency lists of Nasjonalbiblioteket (Språkbanken), CC0 —
      used to choose the nouns in -het of Bokmål; none of them is copied
