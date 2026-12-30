# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Tuotava tiedosto
documents-filter = Tekstitiedostot
documents-filter-all = Kaikki tiedostot
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Tuo elementtiin ”{ $name }”
documents-title-element = Tuo tähän elementtiin
documents-title-project = Tuo asiakirja
documents-reading = Luetaan tiedostoa { $file }…
documents-no-pandoc = Tällaiset tiedostot lukee Pandoc, jota ei ole asennettu tai jota ei löytynyt. Sen sijainnin voi kertoa asetuksissa.
documents-unread = Tiedostoa ei voitu lukea.
documents-title = Pääotsikko
# What a document made of a file is called when the file has no title.
documents-untitled = Nimetön

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Asiakirjatyyppi
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Otsikko { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Jätä numerot pois ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = ei nimeä

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Osa
   *[other] Osaa
}
documents-words = { $count ->
    [one] Sana
   *[other] Sanaa
}
documents-notes = { $count ->
    [one] Viite
   *[other] Viitettä
}
documents-figures = { $count ->
    [one] Kuva
   *[other] Kuvaa
}
documents-tables = { $count ->
    [one] Taulukko
   *[other] Taulukkoa
}
documents-equations = { $count ->
    [one] Yhtälö
   *[other] Yhtälöä
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Lähteissäsi oleviin teoksiin viitataan { $cited ->
        [1] kerran
        [2] kahdesti
       *[other] { $cited } kertaa
    }.
documents-cited-not-in-library = Teoksiin, joita ei ole lähteissäsi, viitataan { $missing ->
        [1] kerran
        [2] kahdesti
       *[other] { $missing } kertaa
    }.
documents-cited-both = Lähteissäsi oleviin teoksiin viitataan { $cited ->
        [1] kerran
        [2] kahdesti
       *[other] { $cited } kertaa
    }, teoksiin, joita niissä ei ole, { $missing ->
        [1] kerran
        [2] kahdesti
       *[other] { $missing } kertaa
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Löytyi yksi lähdeviite.
   *[other] Löytyi { $count } lähdeviitettä.
}
documents-found-made = { $count ->
    [one] Löytyi yksi viitteidenhallintaohjelman tekemä lähdeviite.
   *[other] Löytyi { $count } lähdeviitettä, kaikki viitteidenhallintaohjelman tekemiä.
}
documents-found-some-made = Löytyi { $count } lähdeviitettä, joista viitteidenhallintaohjelman tekemiä on { $made }.
documents-at-once = Muunna Zoteron lähdeviitteet, joiden teokset ovat lähteissäsi
documents-go-through-element = Käy lähdeviitteet läpi, kun tiedosto on tuotu
documents-go-through-project = Käy lähdeviitteet läpi, kun asiakirja on tehty

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Huomautukset
documents-making = Tuodaan tiedostoa…
documents-make-element = Tuo
documents-make-project = Tee asiakirja
documents-failed = Tiedostoa ei voitu tuoda.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Elementistä { $name }
