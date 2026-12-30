# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = Modifications
review-since-last = Depuis votre dernière révision
review-since-beginning = Depuis le début de l’historique
review-since-session = Depuis que { $who } a commencé, le { $when }
review-since-named = Depuis « { $name } »
# When the moment compared with was, under what it is.
review-since-when = À partir du { $when }
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = Oublier ce que vous avez accepté
review-own = Vos propres modifications aussi
review-show-org = Afficher en Org
review-unit = Réviser par
review-by-sentence = Phrase
review-by-paragraph = Paragraphe
review-left = { $count ->
    [one] Il reste { $count } modification
    [many] Il reste { $count } modifications
   *[other] Il reste { $count } modifications
}
review-position = { $index } sur { $count }
review-working = Calcul des modifications…
review-failed = Les modifications n’ont pas pu être établies.
review-nothing = Plus rien à réviser
review-nothing-text = Toutes les modifications que les autres ont faites depuis ont été acceptées.
review-list = Les modifications

## What a change is.

review-kind-changed = Modifié
review-kind-added = Nouveau texte
review-kind-removed = Texte supprimé
review-kind-moved = Déplacé
review-kind-divided = Divisé
review-kind-joined = Fusionné
review-kind-object = { $what ->
    [figure] Image
    [table] Tableau
    [equation] Équation
    [citation] Citation
    [math] Formule
    [footnote] Note
    [crossref] Renvoi
    [place] Numéro
   *[other] Quelque chose qui n’est pas du texte
}
review-kind-put-in = Ajout : { $what }
review-kind-taken-out = Retrait : { $what }
review-kind-altered = Modification : { $what }
review-element-added = Élément ajouté
review-element-removed = Élément supprimé
review-element-moved = Élément déplacé
review-element-heading = Imprimé comme titre
review-element-no-heading = Plus imprimé comme titre
review-element-printed-usual = Nom imprimé selon le document
review-element-excluded = N’est plus imprimé
review-element-included = De nouveau imprimé
review-element-only-in-boxes = Seulement dans des cadres désormais
review-element-not-only-in-boxes = N’est plus seulement dans des cadres
review-element-other = Élément modifié
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = Numérotation « { $name } » ajoutée
review-numbering-removed = Numérotation « { $name } » supprimée
review-numbering-changed = Numérotation « { $name } » modifiée
# For an element and what is under it.
review-numbering-off = Numérotation « { $name } » désactivée
review-numbering-on = Numérotation « { $name } » activée
review-numbering-turned = Numérotation « { $name } » commencée ou arrêtée dans le texte
review-numbering-ordered = Numérotations dans un autre ordre
# Where a change is: the name of the element.
review-in = Dans « { $element } »
review-moved-from = De « { $element } »
review-untitled = Sans titre
review-gone-element = Un élément qui n’est plus là
review-was = Avant
review-is = Après
review-nothing-there = Rien
review-someone = Quelqu’un
review-now-under = Maintenant sous « { $element } »
review-was-under = Était sous « { $element } »

## What is done with a change.

review-accept = Accepter
review-reject = Rejeter
review-later = Plus tard
review-previous = Modification précédente
review-rejected-elsewhere = Un élément qui a été supprimé se ramène depuis l’historique, et une cellule avec son tableau.
review-versions = Son historique
review-versions-count = { $count ->
    [one] Une version
    [many] { $count } versions
   *[other] { $count } versions
}
review-versions-reading = Lecture de son historique…
review-versions-none = Rien ne s’est passé entre les deux bouts.
review-versions-failed = Son historique n’a pas pu être lu.
review-version-by = { $who }, { $when }
review-accept-up-to = Accepter jusqu’ici
review-use-version = Prendre cette version

## Without the history.

review-no-history = L’historique de ce document n’est pas tenu
review-no-history-text = Les modifications sont révisées d’après l’historique du document, qui dit qui a changé quoi, et quand. Il est tenu à partir du moment où il est activé.
review-turn-on = Tenir l’historique
review-turn-on-elsewhere = Il s’active avec l’historique du document.
