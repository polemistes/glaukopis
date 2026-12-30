# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = Obrázek „{ $name }“ není v tomto počítači a je vynechán.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Soubor jednoho obrázku nelze umístit tam, kde se dokument vytváří, a obrázek je z něj vynechán: { $error }
    [few] Soubory { $count } obrázků nelze umístit tam, kde se dokument vytváří, a obrázky jsou z něj vynechány: { $error }
   *[other] Soubory { $count } obrázků nelze umístit tam, kde se dokument vytváří, a obrázky jsou z něj vynechány: { $error }
}
core-export-cover-left-out = Obrázek obálky nelze umístit tam, kde se kniha vytváří, a kniha obálku nemá: { $error }
core-export-pages-uncounted = Některé stránky se nepočítají. Tento druh souboru počítá každou stránku, takže čísla za nimi jsou vyšší než na stránkách.
core-export-astray = { $count ->
    [one] Jeden křížový odkaz v textu míří na něco, co se nesází, nebo na číslo něčeho, co číslo nemá. Je vysázen jako [?].
    [few] { $count } křížové odkazy v textu míří na něco, co se nesází, nebo na číslo něčeho, co číslo nemá. Jsou vysázeny jako [?].
   *[other] { $count } křížových odkazů v textu míří na něco, co se nesází, nebo na číslo něčeho, co číslo nemá. Jsou vysázeny jako [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Jedno číslo z číslování „{ $name }“ je vynecháno.
    [few] { $count } čísla z číslování „{ $name }“ jsou vynechána.
   *[other] { $count } čísel z číslování „{ $name }“ je vynecháno.
}
core-export-left-annotations = { $count ->
    [one] Jedna marginálie je vynechána.
    [few] { $count } marginálie jsou vynechány.
   *[other] { $count } marginálií je vynecháno.
}
core-export-left-boxes = { $count ->
    [one] Co na stránkách ukazuje jeden rámeček, je vynecháno.
    [few] Co na stránkách ukazují { $count } rámečky, je vynecháno.
   *[other] Co na stránkách ukazuje { $count } rámečků, je vynecháno.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Čísla z číslování „{ $name }“ jsou vynechána.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Pasáže
core-export-numbers-paragraphs = Odstavce
core-export-numbers-lines = Řádky
core-export-numbers-page-lines = Řádky na stránce
core-export-numbers-places = Místa v textu
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] { $count } text dokumentu nebyl odeslán a není uchován.
    [few] { $count } texty dokumentu nebyly odeslány a nejsou uchovány.
   *[other] { $count } textů dokumentu nebylo odesláno a není uchováno.
}
core-export-reading-made = čtení vytvořeného souboru

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Citace zůstaly, jak byly napsány, a bibliografie prvku { $name } je ponechána programu, který je sází.
core-export-made-biblatex-within = BibLaTeX nemůže začít citace znovu pod prvkem { $name }, pod nímž jsou další bibliografie: jeho bibliografie uvádí, co je pod ním citováno, číslované jako celý dokument.
# What stands for that name, where the element has none.
core-export-element-unnamed = bez názvu

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = vzorový dokument nelze přečíst: { $error }
core-export-pattern-lacks = vzorový dokument nemá { $name }
core-export-pattern-reading = čtení vzorového dokumentu
core-export-pattern-writing = zápis vzorového dokumentu

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = Vzorec končí dřív, než je úplný.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } není známo.
core-export-formula-unexpected = { $what } se na tomto místě neočekává.
core-export-formula-unreadable = Vzorec nelze přečíst.
core-export-formula-too-long = Vzorec je příliš dlouhý.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = „{ $formula }“ je vysázeno, jak bylo napsáno. { $problem }

## Reference styles.

core-export-style-bad-id = „{ $id }“ nemůže být identifikátorem stylu
core-export-not-a-style = Toto není styl: { $error }.
core-export-not-a-style-begin = Toto není styl: nezačíná značkou <style>.
core-export-dependent-style = Tento styl jen odkazuje na jiný styl, z něhož přebírá svou podobu. Stáhněte raději ten, podle jeho názvu.
core-export-style-unreadable = Styl nelze zpětně přečíst.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Citační styl uložený v dokumentu nelze přečíst a místo něj se používá Harvard. { $error }
core-export-style-needs-name = Styl potřebuje název.
core-export-style-own-only = Smazat lze jen vlastní styly.
# Shown after "not found: ".
core-export-the-reference-style = citační styl „{ $id }“
core-export-any-reference-style = žádný citační styl
core-export-a-reference-cited = citovaný záznam
core-export-the-style = styl „{ $id }“

## Templates.

core-export-template-bad-id = „{ $id }“ nemůže být identifikátorem typu dokumentu
core-export-the-template = typ dokumentu „{ $id }“
core-export-output-not-yet = Výstup „{ $id }“ typu dokumentu zatím nelze vytvořit: lze vytvořit jen dokument.
core-export-output-unknown = Typ dokumentu nemá výstup „{ $id }“.
