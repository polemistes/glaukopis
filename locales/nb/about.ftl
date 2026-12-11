# Dokumentegenskaper: det et elements dokument sier om seg selv,
# opplysningene, typen (hva du skriver, malen), språket og sjekklisten over
# det malen krever. Hvordan det ser ut og hva det inneholder, settes i
# Utseende.

about-window = Dokumentegenskaper
# I menyen til et element, og nederst i Utseende.
about-menu = Dokumentegenskaper …
about-sections = Delene av vinduet

## Delene av vinduet, slik de står nedover til venstre.

about-section-details = Opplysninger
about-section-language = Språk
about-section-checklist = Sjekkliste

## Malen.

## Opplysningene: det som står på første side, og i metadataene til filene.

about-title = Tittel
about-title-placeholder = Navnet på elementet
about-subtitle = Undertittel
about-name = Navn
about-affiliation = Tilknytning
about-email = E-post
about-orcid = ORCID
about-date = Dato
about-date-placeholder = Slik den skal stå i dokumentet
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

## Delene: slagene elementer malen gir dokumentet plass til.

## Utseendet: oppsettet og kildehenvisningene, som velges og stilles inn i
## panelet ved siden av forhåndsvisningen.

## Språket.

about-language = Språket i teksten

## Sjekklisten: det malen krever, mot det treet inneholder.

about-checklist-clear = Ingenting å bemerke.
about-requirement-words = Ord i teksten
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
about-page-lines = Nummerer hver linje på den trykte siden
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = Anonymiser
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = Navnene på bidragsyterne står i teksten i:
