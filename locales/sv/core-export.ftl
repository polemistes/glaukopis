# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = Bilden ”{ $name }” finns inte på den här datorn och utelämnas.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Filen till en bild kunde inte läggas där dokumentet skapas, och bilden utelämnas ur det: { $error }
   *[other] Filerna till { $count } bilder kunde inte läggas där dokumentet skapas, och bilderna utelämnas ur det: { $error }
}
core-export-cover-left-out = Omslagsbilden kunde inte läggas där boken skapas, och boken får inget omslag: { $error }
core-export-pages-uncounted = Några sidor räknas inte. Den här typen av fil räknar varje sida, så numren efter dem är högre än på sidorna.
core-export-astray = { $count ->
    [one] En korshänvisning i texten pekar på något som inte bryts om, eller på numret till något som inte har något. Den sätts som [?].
   *[other] { $count } korshänvisningar i texten pekar på sådant som inte bryts om, eller på numret till sådant som inte har något. De sätts som [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Ett nummer i ”{ $name }” utelämnas.
   *[other] { $count } nummer i ”{ $name }” utelämnas.
}
core-export-left-annotations = { $count ->
    [one] En anmärkning utelämnas.
   *[other] { $count } anmärkningar utelämnas.
}
core-export-left-boxes = { $count ->
    [one] Det som en ruta visar på sidorna utelämnas.
   *[other] Det som { $count } rutor visar på sidorna utelämnas.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Numren i ”{ $name }” utelämnas.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Passager
core-export-numbers-paragraphs = Stycken
core-export-numbers-lines = Rader
core-export-numbers-page-lines = Rader på sidan
core-export-numbers-places = Ställen i texten
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] { $count } text i dokumentet skickades inte, och finns inte kvar.
   *[other] { $count } texter i dokumentet skickades inte, och finns inte kvar.
}
core-export-reading-made = läsningen av filen som skapades

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Källhänvisningarna behålls som de skrevs, och litteraturförteckningen för { $name } överlåts åt programmet som sätter dem.
core-export-made-biblatex-within = BibLaTeX kan inte börja om med källhänvisningarna under { $name }, som har litteraturförteckningar under sig: dess litteraturförteckning listar det som det hänvisas till under elementet, numrerat som i hela dokumentet.
# What stands for that name, where the element has none.
core-export-element-unnamed = ett element utan namn

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = mönsterdokumentet kunde inte läsas: { $error }
core-export-pattern-lacks = mönsterdokumentet har ingen { $name }
core-export-pattern-reading = läsningen av mönsterdokumentet
core-export-pattern-writing = skrivningen av mönsterdokumentet

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = Formeln slutar innan den är fullständig.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } är inte känt.
core-export-formula-unexpected = { $what } väntades inte där det står.
core-export-formula-unreadable = Formeln kunde inte läsas.
core-export-formula-too-long = Formeln är för lång.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = ”{ $formula }” är satt så som den skrevs. { $problem }

## Reference styles.

core-export-style-bad-id = ”{ $id }” kan inte vara id för en stil
core-export-not-a-style = Det här är inte en stil: { $error }.
core-export-not-a-style-begin = Det här är inte en stil: den börjar inte med <style>.
core-export-dependent-style = Den här stilen nämner bara en annan stil, som den tar sin form från. Hämta den stilen efter dess namn i stället.
core-export-style-unreadable = Stilen kunde inte läsas tillbaka.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Referensstilen som sparats i dokumentet kunde inte läsas, och Harvard används i stället. { $error }
core-export-style-needs-name = En stil behöver ett namn.
core-export-style-own-only = Bara dina egna stilar kan raderas.
# Shown after "not found: ".
core-export-the-reference-style = referensstilen ”{ $id }”
core-export-any-reference-style = någon referensstil alls
core-export-a-reference-cited = en referens som det hänvisas till
core-export-the-style = stilen ”{ $id }”

## Templates.

core-export-template-bad-id = ”{ $id }” kan inte vara id för en dokumenttyp
core-export-the-template = dokumenttypen ”{ $id }”
core-export-output-not-yet = Filen ”{ $id }” i dokumenttypen kan inte skapas än: bara dokumentet kan skapas.
core-export-output-unknown = Dokumenttypen har ingen fil ”{ $id }”.
