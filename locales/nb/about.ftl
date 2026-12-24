# Dokumentegenskaper: det et elements dokument sier om seg selv,
# opplysningene, typen (hva du skriver, malen), referansestilen, språket og
# sjekklisten over det som kreves av det.

about-window = Dokumentegenskaper
# I menyen til et element.
about-menu = Dokumentegenskaper …
about-sections = Delene av vinduet

## Delene av vinduet, slik de står nedover til venstre.

about-section-details = Opplysninger
about-section-language = Språk
about-section-checklist = Sjekkliste

## Opplysningene: det som står på første side, og i metadataene til filene.

about-title = Tittel
about-title-placeholder = Navnet på elementet
about-subtitle = Undertittel
about-name = Navn
about-affiliation = Tilknytning
about-email = E-post
about-orcid = ORCID
about-date = Dato
about-keywords = Nøkkelord
about-keywords-placeholder = Skilt med komma
about-keywords-count = { $count ->
    [one] { $count } nøkkelord
   *[other] { $count } nøkkelord
}
# Nøkkelordene som er gitt, og det meste malen tillater.
about-keywords-of = { $count } av { $limit }
about-identifiers = Identifikatorer
about-identifier-isbn = ISBN
about-identifier-edition = Utgave
about-identifier-publisher = Forlag
about-identifier-place = Sted
about-identifier-doi = DOI
about-identifier-name = Navn på en annen identifikator
about-identifier-name-placeholder = ISSN, LCCN …
# Ved siden av et pluss: legger til identifikatoren som er navngitt.
about-identifier-add = identifikator

## Språket.

about-language = Språket i teksten

## Sjekklisten: det malen krever, mot det treet inneholder.

about-checklist-clear = Ingenting å bemerke.
about-requirement-words = Antall ord
about-requirement-anonymous = Til fagfellevurdering: bidragsyterne skrives ikke ut.

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

about-section-type = Dokumenttype

## Fewer words, stage 3: the source of a layout's requirements, under the layout the type brings.

about-layout-source = Kilde: { $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = Bidragsytere
about-add-contributor = Legg til en bidragsyter
about-contributor-role = Rollen til bidragsyter { $number }
about-role-author = Forfatter
about-role-editor = Redaktør
about-role-translator = Oversetter
about-contributor-name = Navn på bidragsyter { $number }
about-contributor-affiliation = Tilknytningen til bidragsyter { $number }
about-contributor-email = E-post til bidragsyter { $number }
about-contributor-orcid = ORCID til bidragsyter { $number }
about-page-lines = Linjenumre
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonymiser
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Navnene på bidragsyterne står i teksten i:

## Fanen Referansestil, og det dokumentet krever, i fanen Sjekkliste.

# Det siste blant referansestilene, som åpner søket etter flere.
about-style-more = Flere stiler …
about-words = { $count } ord
# Ordene i teksten, og det meste malen tillater.
about-words-of = { $count } av { $limit } ord
about-limit-words = Ordgrense
about-limit-abstract-words = Ordgrense for sammendrag
about-limit-keywords = Maks antall nøkkelord
about-quoted-from = Sitat satt for seg fra
about-quoted-words = ord
about-quoted-lines = linjer
about-requirement-note = Merknad
about-section-style = Referansestil
about-style-change = Endre denne referansestilen …
# Valget av ingen egen stil for dokumentet: den dokumenttypen har, med navnet.
about-style-of-type = Som dokumenttypen: { $name }
