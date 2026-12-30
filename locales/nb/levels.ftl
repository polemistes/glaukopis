# The panel Levels beside the pages: what each level of a document does, and
# its other parts, each opened to say all of it. See locales/README.md.

# The head of the panel, and the button in the bar of the pages that opens it.
levels-title = Nivåer
# Said where the document type has no levels.
levels-none = Ingen nivåer.
# The first row of the panel: what every name has, which each level and other part says over where it says otherwise.
levels-all-names = Alle navn
# What every line of a level or an other part is called.
levels-line-called = Navn
# Of an other part: the level whose look and pages it has where it says nothing of its own.
levels-line-like = Basert på
levels-line-begins = Begynner
levels-line-page = Første side
# How the number is printed, written as an example: Chapter 1, § 1.1, A.
levels-line-number = Nummer
levels-line-numbered = Nummer vises
levels-line-again = Fra 1 igjen
levels-line-named = Navn vises
levels-line-together = Satt sammen
levels-line-after = Etter overskriften
# The room before an element whose name is not printed.
levels-line-room = Luft før, uten navn
levels-line-contents = I innholdsfortegnelsen
# Of an other part: the style its paragraphs are set in.
levels-line-text = Tekst
levels-line-look = Utseende
levels-like-none = Ikke noe nivå
levels-begins-text = Kontinuerlig
levels-begins-column = I en ny spalte
levels-begins-page = På en ny side
levels-begins-right = På en høyreside
levels-begins-left = På en venstreside
# The first page has the design of the pages it comes among.
levels-page-none = Som resten
# A design of pages made for the number and the name of a level to stand each by itself, by the design it was made on.
levels-page-apart = { $design }, nummer for seg
levels-numbered-always = Alltid
levels-numbered-named = Der det er et navn
levels-numbered-nameless = Der det ikke er noe navn
levels-numbered-never = Aldri
levels-again-never = Aldri
# $level is what a level over it is called: In each Part.
levels-again-in = I { $level ->
        [kapittel] hvert
        [Kapittel] hvert
        [avsnitt] hvert
        [Avsnitt] hvert
        [stykke] hvert
        [Stykke] hvert
        [dikt] hvert
        [Dikt] hvert
        [brev] hvert
        [Brev] hvert
        [bilag] hvert
        [Bilag] hvert
        [vedlegg] hvert
        [Vedlegg] hvert
        [innlegg] hvert
        [Innlegg] hvert
        [nummer] hvert
        [Nummer] hvert
        [hefte] hvert
        [Hefte] hvert
        [bind] hvert
        [Bind] hvert
       *[other] hver
    } { $level }
levels-together-before = Nummer foran navnet
levels-together-over = Nummer over navnet
levels-together-under = Nummer under navnet
levels-together-apart = Hver for seg
# Told where a level is set to have its number and its name each by itself and none of its elements is on the pages yet.
levels-apart-later = Nummeret til { $level } får boksen sin der det første begynner.
levels-after-on = Fortsett
levels-after-page = Ny side
# The buttons of Look, each opening everything about it: of an other part also its text; and of each its entry in a contents.
levels-look-number = Nummer
levels-look-name = Navn
levels-look-after = Første avsnitt
levels-look-text = Tekst
levels-look-entry = Oppføring
# Told at Text of Look where no style is chosen in the line Text.
levels-look-text-none = Velg først en stil under Tekst
# Said at the right of a level whose elements have no number.
levels-no-number = uten nummer
# The button under the levels, and the menu of a level with Over this and Under this.
levels-add = Legg til nivå
levels-over = Over dette
levels-under = Under dette
# What a level that was added is called until the writer calls it something.
levels-new = Nytt nivå
levels-menu = Mer
levels-rename = Gi nytt navn
levels-take-away = Slett nivå
levels-as-in-type = Tilbakestill til dokumenttypen
levels-others = Andre deler
# Puts an element of an other part into the document, where such stand.
levels-other-add = Legg til
    .label = Legg til { $part }
