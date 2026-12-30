# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = Propriétés du document
# The same window, of an element in the document: a chapter, an article.
about-window-element = Propriétés
# In the menu of a document.
about-menu = Propriétés du document…
# In the menu of an element in it.
about-menu-element = Propriétés…
about-sections = Rubriques de la fenêtre

## The parts of the window, as they stand down its left.

about-section-details = Informations
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = Numérotation
about-section-language = Langue
about-section-checklist = Liste de contrôle

## The details: what stands on the first page, and in the metadata of the files.

about-title = Titre
about-title-placeholder = Le nom de l’élément
about-subtitle = Sous-titre
about-name = Nom
about-affiliation = Affiliation
about-email = Courriel
about-orcid = ORCID
about-date = Date
about-keywords = Mots-clés
about-keywords-placeholder = Séparés par des virgules
about-keywords-count = { $count ->
    [one] { $count } mot-clé
    [many] { $count } mots-clés
   *[other] { $count } mots-clés
}
# The keywords given, and the most the template allows.
about-keywords-of = { $count } sur { $limit }
about-identifiers = Identifiants
about-identifier-isbn = ISBN
about-identifier-edition = Édition
about-identifier-publisher = Éditeur
about-identifier-place = Lieu
about-identifier-doi = DOI
about-identifier-name = Nom d’un autre identifiant
about-identifier-name-placeholder = Nom
# Beside a plus: adds the identifier named.
about-identifier-add = identifiant

## The language.

about-language = Langue du texte

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = Rien à signaler.
about-requirement-words = Nombre de mots
about-requirement-anonymous = Pour l’évaluation : les contributeurs ne sont pas imprimés.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = Type de document

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = Source : { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Contributeurs
# Beside a plus, under the contributors: adds one.
about-add-contributor = Ajouter un contributeur
about-contributor-role = Rôle du contributeur { $number }
about-role-author = Auteur
about-role-editor = Éditeur scientifique
about-role-translator = Traducteur
about-role-illustrator = Illustrateur
# Any other role, which is then written in a field under it.
about-role-other = Autre
# Grey in that field: what the contributor did, in the writer's own words.
about-role = Rôle
# The same field, told to those who cannot see it.
about-contributor-called = Rôle du contributeur { $number } dans vos propres mots
about-contributor-name = Nom du contributeur { $number }
about-contributor-affiliation = Affiliation du contributeur { $number }
about-contributor-email = Courriel du contributeur { $number }
about-contributor-orcid = ORCID du contributeur { $number }
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonymiser
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Les noms des contributeurs se trouvent dans le texte de :

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = Plus de styles…
about-words = { $count ->
    [one] { $count } mot
    [many] { $count } mots
   *[other] { $count } mots
}
# The words of the text, and the most the template allows.
about-words-of = { $count ->
    [one] { $count } mot sur { $limit }
    [many] { $count } mots sur { $limit }
   *[other] { $count } mots sur { $limit }
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
    [one] { $count } sur { $limit } mot, notes comprises
    [many] { $count } sur { $limit } mots, notes comprises
   *[other] { $count } sur { $limit } mots, notes comprises
}
about-limit-words = Limite de mots
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = Notes comprises
about-limit-abstract-words = Limite de mots du résumé
about-limit-keywords = Limite de mots-clés
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = Note
about-section-style = Style de référence
about-style-change = Modifier ce style de référence…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = Comme le type de document : { $name }
