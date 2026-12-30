# The panel Levels beside the pages: what each level of a document does, and
# its other parts, each opened to say all of it. See locales/README.md.

# The head of the panel, and the button in the bar of the pages that opens it.
levels-title = Niveauer
# Said where the document type has no levels.
levels-none = Ingen niveauer.
# The first row of the panel: what every name has, which each level and other part says over where it says otherwise.
levels-all-names = Alle navne
# What every line of a level or an other part is called.
levels-line-called = Navn
# Of an other part: the level whose look and pages it has where it says nothing of its own.
levels-line-like = Baseret på
levels-line-begins = Begynder
levels-line-page = Første side
# How the number is printed, written as an example: Chapter 1, § 1.1, A.
levels-line-number = Nummer
levels-line-numbered = Nummer vises
levels-line-again = Fra 1 igen
levels-line-named = Navn vises
levels-line-together = Sat sammen
levels-line-after = Efter overskriften
# The room before an element whose name is not printed.
levels-line-room = Luft før, uden navn
levels-line-contents = I indholdsfortegnelsen
# Of an other part: the style its paragraphs are set in.
levels-line-text = Tekst
levels-line-look = Udseende
levels-like-none = Intet niveau
levels-begins-text = Fortløbende
levels-begins-column = I en ny spalte
levels-begins-page = På en ny side
levels-begins-right = På en højreside
levels-begins-left = På en venstreside
# The first page has the design of the pages it comes among.
levels-page-none = Som resten
# A design of pages made for the number and the name of a level to stand each by itself, by the design it was made on.
levels-page-apart = { $design }, nummer for sig
levels-numbered-always = Altid
levels-numbered-named = Hvor der er et navn
levels-numbered-nameless = Hvor der ikke er et navn
levels-numbered-never = Aldrig
levels-again-never = Aldrig
# $level is what a level over it is called: In each Part.
levels-again-in = I { $level ->
        [kapitel] hvert
        [Kapitel] hvert
        [afsnit] hvert
        [Afsnit] hvert
        [underafsnit] hvert
        [Underafsnit] hvert
        [underunderafsnit] hvert
        [Underunderafsnit] hvert
        [bilag] hvert
        [Bilag] hvert
        [digt] hvert
        [Digt] hvert
        [vers] hvert
        [Vers] hvert
        [opslag] hvert
        [Opslag] hvert
        [brev] hvert
        [Brev] hvert
        [bind] hvert
        [Bind] hvert
        [nummer] hvert
        [Nummer] hvert
        [stykke] hvert
        [Stykke] hvert
        [essay] hvert
        [Essay] hvert
       *[other] hver
    } { $level }
levels-together-before = Nummer før navnet
levels-together-over = Nummer over navnet
levels-together-under = Nummer under navnet
levels-together-apart = Hver for sig
# Told where a level is set to have its number and its name each by itself and none of its elements is on the pages yet.
levels-apart-later = Nummeret til { $level } får sin boks, hvor det første element begynder.
levels-after-on = Fortsæt
levels-after-page = Ny side
# The buttons of Look, each opening everything about it: of an other part also its text; and of each its entry in a contents.
levels-look-number = Nummer
levels-look-name = Navn
levels-look-after = Første afsnit
levels-look-text = Tekst
levels-look-entry = Punkt
# Told at Text of Look where no style is chosen in the line Text.
levels-look-text-none = Vælg først en typografi under Tekst
# Said at the right of a level whose elements have no number.
levels-no-number = intet nummer
# The button under the levels, and the menu of a level with Over this and Under this.
levels-add = Tilføj niveau
levels-over = Over dette
levels-under = Under dette
# What a level that was added is called until the writer calls it something.
levels-new = Nyt niveau
levels-menu = Mere
levels-rename = Omdøb
levels-take-away = Slet niveau
levels-as-in-type = Nulstil til dokumenttypen
levels-others = Andre dele
# Puts an element of an other part into the document, where such stand.
levels-other-add = Tilføj
    .label = Tilføj { $part }
