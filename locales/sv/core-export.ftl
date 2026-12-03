# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

# A frame of an arrangement was given more than it has room for; the name is the element's.
core-export-too-much = Mer än vad som ryms i en ram: { $name }
core-export-too-much-unnamed = ett element utan namn
core-export-picture-missing = Bilden ”{ $name }” finns inte på den här datorn och utelämnas ur dokumentet.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Filen till en bild kunde inte läggas där dokumentet görs, och bilden utelämnas ur det: { $error }
   *[other] Filerna till { $count } bilder kunde inte läggas där dokumentet görs, och bilderna utelämnas ur det: { $error }
}
core-export-cover-left-out = Omslagsbilden kunde inte läggas där boken görs, och boken får inget omslag: { $error }
core-export-astray = { $count ->
    [one] En korshänvisning i texten pekar på något som inte finns i dokumentet. Den sätts som [?].
   *[other] { $count } korshänvisningar i texten pekar på sådant som inte finns i dokumentet. De sätts som [?].
}
core-export-latex-font = { $font } är inte installerat. Dokumentet sätts i Latin Modern, det typsnitt LaTeX har av sig självt.
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] { $count } text i dokumentet skickades inte, och finns inte kvar.
   *[other] { $count } texter i dokumentet skickades inte, och finns inte kvar.
}
# Shown after "not found: ".
core-export-preview-document = förhandsvisningens dokument
core-export-reading-pdf = läsningen av den PDF som gjordes
core-export-reading-made = läsningen av dokumentet som gjordes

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
core-export-style-needs-name = En stil behöver ett namn.
core-export-style-own-only = Bara dina egna stilar kan raderas.
# Shown after "not found: ".
core-export-the-reference-style = referensstilen ”{ $id }”
core-export-any-reference-style = någon referensstil alls
core-export-a-reference-cited = en referens som det hänvisas till
core-export-the-style = stilen ”{ $id }”

## Document formats.

core-export-not-a-length = ”{ $length }” är inte en längd

## Templates.

core-export-template-bad-id = ”{ $id }” kan inte vara id för en dokumenttyp
core-export-template-needs-name = En dokumenttyp behöver ett namn.
core-export-template-own-only = Bara dina egna dokumenttyper kan raderas.
core-export-template-bad-look = Utseendet för dokumenttypen ”{ $id }” kan inte läsas: { $message }
core-export-the-template = dokumenttypen ”{ $id }”
core-export-output-not-yet = Filen ”{ $id }” i dokumenttypen kan inte göras än: bara dokumentet kan göras.
core-export-output-unknown = Dokumenttypen har ingen fil ”{ $id }”.

## Stage 5 of the settings in plain words: LaTeX's hyphenation.

core-export-latex-no-hyphenation = LaTeX har inga avstavningsmönster för { $language }: orden avstavas som engelska ord tills språkets paket i TeX Live är installerat (på Arch texlive-langeuropean för de flesta europeiska språk).

## The data folder, more than one window, favourites: the typesetting in a child of its own.

core-export-typeset-time = Typst tog längre tid på sig att sätta dokumentet än det får, och stoppades.
core-export-typeset-memory = Typst tog mer minne för att sätta dokumentet än det får, och stoppades.
core-export-typeset-ended = Typst slutade innan dokumentet var satt: { $message }
