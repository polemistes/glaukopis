# The panel Levels beside the pages: what each level of a document does, and
# its other parts, each opened to say all of it. See locales/README.md.

# The head of the panel, and the button in the bar of the pages that opens it.
levels-title = Nivå
# Said where the document type has no levels.
levels-none = Ingen nivå.
# The first row of the panel: what every name has, which each level and other part says over where it says otherwise.
levels-all-names = Alle namn
# What every line of a level or an other part is called.
levels-line-called = Namn
# Of an other part: the level whose look and pages it has where it says nothing of its own.
levels-line-like = Basert på
levels-line-begins = Byrjar
levels-line-page = Første side
# How the number is printed, written as an example: Chapter 1, § 1.1, A.
levels-line-number = Nummer
levels-line-numbered = Vis nummer
levels-line-again = Frå 1 igjen
levels-line-named = Vis namn
levels-line-together = Sett saman
levels-line-after = Etter overskrifta
# The room before an element whose name is not printed.
levels-line-room = Luft før, utan namn
levels-line-contents = I innhaldslista
# Of an other part: the style its paragraphs are set in.
levels-line-text = Tekst
levels-line-look = Utsjånad
levels-like-none = Ikkje noko nivå
levels-begins-text = Kontinuerleg
levels-begins-column = I ei ny spalte
levels-begins-page = På ei ny side
levels-begins-right = På ei høgreside
levels-begins-left = På ei venstreside
# The first page has the design of the pages it comes among.
levels-page-none = Som resten
# A design of pages made for the number and the name of a level to stand each by itself, by the design it was made on.
levels-page-apart = { $design }, nummer for seg
levels-numbered-always = Alltid
levels-numbered-named = Der det er eit namn
levels-numbered-nameless = Der det ikkje er noko namn
levels-numbered-never = Aldri
levels-again-never = Aldri
# $level is what a level over it is called: In each Part.
levels-again-in = I { $level ->
        [kapittel] kvart
        [Kapittel] kvart
        [avsnitt] kvart
        [Avsnitt] kvart
        [stykke] kvart
        [Stykke] kvart
        [dikt] kvart
        [Dikt] kvart
        [brev] kvart
        [Brev] kvart
        [bilag] kvart
        [Bilag] kvart
        [vedlegg] kvart
        [Vedlegg] kvart
        [innlegg] kvart
        [Innlegg] kvart
        [nummer] kvart
        [Nummer] kvart
        [hefte] kvart
        [Hefte] kvart
        [band] kvart
        [Band] kvart
       *[other] kvar
    } { $level }
levels-together-before = Nummer framfor namnet
levels-together-over = Nummer over namnet
levels-together-under = Nummer under namnet
levels-together-apart = Kvar for seg
# Told where a level is set to have its number and its name each by itself and none of its elements is on the pages yet.
levels-apart-later = Nummeret til { $level } får boksen sin der det første byrjar.
levels-after-on = Hald fram
levels-after-page = Ny side
# The buttons of Look, each opening everything about it: of an other part also its text; and of each its entry in a contents.
levels-look-number = Nummer
levels-look-name = Namn
levels-look-after = Første avsnitt
levels-look-text = Tekst
levels-look-entry = Oppføring
# Told at Text of Look where no style is chosen in the line Text.
levels-look-text-none = Vel først ein stil under Tekst
# Said at the right of a level whose elements have no number.
levels-no-number = utan nummer
# The button under the levels, and the menu of a level with Over this and Under this.
levels-add = Legg til nivå
levels-over = Over dette
levels-under = Under dette
# What a level that was added is called until the writer calls it something.
levels-new = Nytt nivå
levels-menu = Meir
levels-rename = Gi nytt namn
levels-take-away = Slett nivå
levels-as-in-type = Tilbakestill til dokumenttypen
levels-others = Andre delar
# Puts an element of an other part into the document, where such stand.
levels-other-add = Legg til
    .label = Legg til { $part }
