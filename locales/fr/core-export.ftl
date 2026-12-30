# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = L’image « { $name } » n’est pas sur cet ordinateur, et est laissée de côté.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Le fichier d’une image n’a pas pu être placé là où le document se fait, et l’image en est laissée de côté : { $error }
    [many] Les fichiers de { $count } images n’ont pas pu être placés là où le document se fait, et les images en sont laissées de côté : { $error }
   *[other] Les fichiers de { $count } images n’ont pas pu être placés là où le document se fait, et les images en sont laissées de côté : { $error }
}
core-export-cover-left-out = L’image de la couverture n’a pas pu être placée là où le livre se fait, et le livre n’a pas de couverture : { $error }
core-export-pages-uncounted = Certaines pages ne sont pas comptées. Ce type de fichier compte toutes les pages : les numéros qui les suivent sont donc plus élevés que sur les pages.
core-export-astray = { $count ->
    [one] Un renvoi du texte vise quelque chose qui n’est pas composé, ou le numéro de quelque chose qui n’en a pas. Il apparaît sous la forme [?].
    [many] { $count } renvois du texte visent ce qui n’est pas composé, ou le numéro de ce qui n’en a pas. Ils apparaissent sous la forme [?].
   *[other] { $count } renvois du texte visent ce qui n’est pas composé, ou le numéro de ce qui n’en a pas. Ils apparaissent sous la forme [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Un numéro de { $name } est laissé de côté.
    [many] { $count } numéros de { $name } sont laissés de côté.
   *[other] { $count } numéros de { $name } sont laissés de côté.
}
core-export-left-annotations = { $count ->
    [one] Une annotation est laissée de côté.
    [many] { $count } annotations sont laissées de côté.
   *[other] { $count } annotations sont laissées de côté.
}
core-export-left-boxes = { $count ->
    [one] Ce qu’un cadre montre sur les pages est laissé de côté.
    [many] Ce que { $count } cadres montrent sur les pages est laissé de côté.
   *[other] Ce que { $count } cadres montrent sur les pages est laissé de côté.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Les numéros de { $name } sont laissés de côté.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Passages
core-export-numbers-paragraphs = Paragraphes
core-export-numbers-lines = Lignes
core-export-numbers-page-lines = Lignes de la page
core-export-numbers-places = Endroits du texte
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] { $count } texte du document n’a pas été envoyé, et n’est pas conservé.
    [many] { $count } textes du document n’ont pas été envoyés, et ne sont pas conservés.
   *[other] { $count } textes du document n’ont pas été envoyés, et ne sont pas conservés.
}
core-export-reading-made = lecture du fichier qui a été produit

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Les citations sont gardées telles qu’elles ont été écrites, et la bibliographie de { $name } est laissée au programme qui les compose.
core-export-made-biblatex-within = BibLaTeX ne peut pas recommencer les citations sous { $name }, qui a des bibliographies au-dessous : sa bibliographie donne ce qui est cité dessous, numéroté comme l’est tout le document.
# What stands for that name, where the element has none.
core-export-element-unnamed = un élément sans nom

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = le document patron n’a pas pu être lu : { $error }
core-export-pattern-lacks = le document patron n’a pas de { $name }
core-export-pattern-reading = lecture du document patron
core-export-pattern-writing = écriture du document patron

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = La formule s’arrête avant d’être complète.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } n’est pas connu.
core-export-formula-unexpected = { $what } n’était pas attendu à cet endroit.
core-export-formula-unreadable = La formule n’a pas pu être lue.
core-export-formula-too-long = La formule est trop longue.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = « { $formula } » est composée telle qu’elle a été écrite. { $problem }

## Reference styles.

core-export-style-bad-id = « { $id } » ne peut pas être l’identifiant d’un style
core-export-not-a-style = Ceci n’est pas un style : { $error }.
core-export-not-a-style-begin = Ceci n’est pas un style : il ne commence pas par <style>.
core-export-dependent-style = Ce style ne fait que nommer un autre style, dont il prend la forme. Allez plutôt chercher celui-là par son nom.
core-export-style-unreadable = Le style n’a pas pu être relu.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Le style de référence gardé dans le document n’a pas pu être lu, et Harvard est utilisé à sa place. { $error }
core-export-style-needs-name = Un style doit avoir un nom.
core-export-style-own-only = Seuls vos propres styles peuvent être supprimés.
# Shown after "not found: ".
core-export-the-reference-style = le style de référence « { $id } »
core-export-any-reference-style = le moindre style de référence
core-export-a-reference-cited = une référence citée
core-export-the-style = le style « { $id } »

## Templates.

core-export-template-bad-id = « { $id } » ne peut pas être l’identifiant d’un type de document
core-export-the-template = le type de document « { $id } »
core-export-output-not-yet = Le fichier « { $id } » du type de document ne peut pas encore être produit : seul le document peut l’être.
core-export-output-unknown = Le type de document n’a pas de fichier « { $id } ».
