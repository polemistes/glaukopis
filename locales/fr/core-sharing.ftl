# What the core says of sharing documents through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = Entrez l’adresse du serveur.
core-sharing-no-spaces = L’adresse d’un serveur ne contient pas d’espaces.
# The scheme is what was typed before "://".
core-sharing-scheme = Un serveur se joint par http ou https, non par « { $scheme } ».
core-sharing-not-an-address = Cela ne ressemble pas à l’adresse d’un serveur.
core-sharing-no-server = Il n’y a pas de serveur Glaukopis à { $host }. Vérifiez l’adresse auprès de la personne qui vous l’a donnée.
core-sharing-no-answer-behind = { $host } est là, mais le serveur derrière ne répond pas
core-sharing-newer = Le serveur est plus récent que cette version de Glaukopis, qu’il faut mettre à jour pour l’utiliser.

## What the server refuses, by its kind.

core-sharing-no-room = Le document n’est plus sur le serveur.
core-sharing-not-admitted = Le serveur n’admet plus cette copie du document.
core-sharing-not-owner = Seul le propriétaire peut faire cela.
core-sharing-bad-code = Le code n’est pas valable. Il a peut-être été mal tapé, déjà utilisé ou retiré, ou il a expiré.
core-sharing-exists = Le document est déjà sur le serveur.
core-sharing-full = Le serveur contient autant de documents qu’il est réglé pour en contenir.
core-sharing-password-asked = Ce serveur demande un mot de passe à ceux qui partagent des documents par lui.
core-sharing-password-wrong = Le mot de passe n’est pas celui que le serveur demande.
core-sharing-too-many = Trop de tentatives ont été faites d’ici. Réessayez dans dix minutes.
core-sharing-no-file = Le serveur n’a pas l’image.
core-sharing-server-error = { $host } a répondu par une erreur.

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = Le document n’a pas de nom.
core-sharing-bad-id = L’identifiant du document n’est pas de ceux que le serveur peut utiliser.
core-sharing-many-invitations = Il y a déjà cinquante invitations ouvertes ; retirez-en quelques-unes.
core-sharing-no-collaborator = Il n’y a pas de tel collaborateur.
core-sharing-not-whole = Le fichier n’est pas arrivé entier.
core-sharing-bad-file-name = Un fichier est nommé par le SHA-256 de ce qu’il contient : 64 caractères, chacun de 0 à 9 ou de a à f.
core-sharing-not-as-named = Ce qui a été envoyé n’est pas ce que son nom dit : son SHA-256 est un autre.
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = Le fichier est plus gros que ce que ce serveur accepte : un fichier peut faire { $most } au plus.
core-sharing-project-full = Il n’y a pas de place pour le fichier : les fichiers d’un document peuvent faire { $most } en tout au plus sur ce serveur.

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = Le serveur ne garde plus ce que ces appareils synchronisent.
# The texts of a document, the snippets or the library use something this version does not know.
core-sharing-later = Une version plus récente de Glaukopis a écrit quelque chose sur un autre appareil. Mettez celui-ci à jour pour le synchroniser.
core-sharing-home-not-admitted = Le serveur n’admet plus cet appareil : il a peut-être été retiré de ceux qui sont synchronisés.
core-sharing-home-full = Le serveur synchronise les appareils d’autant de personnes qu’il est réglé pour en accepter.
core-sharing-many-computers = Seize appareils sont déjà synchronisés, ce qui est le maximum ; retirez-en un d’abord.
core-sharing-many-codes = Il y a déjà cinq codes ouverts ; retirez-en un.
core-sharing-no-computer = Il n’y a pas d’appareil de ce genre parmi ceux qui sont synchronisés.
core-sharing-no-computer-name = L’appareil n’a pas de nom.
core-sharing-bad-kind = Le type d’un document s’écrit avec une à seize lettres minuscules.
core-sharing-bad-document = L’identifiant du document n’est pas de ceux que le serveur peut utiliser.
core-sharing-many-documents = Le serveur garde autant de documents pour ces appareils qu’il peut en garder.
core-sharing-not-an-exchange = Le serveur n’a pas pu lire ce qui a été envoyé.
core-sharing-unreadable-change = Une modification envoyée n’a pas pu être lue.
core-sharing-document-too-large = Un document, les références ou les fichiers seraient plus gros que ce que garde ce serveur.
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = Il n’y a pas de place pour le fichier : les fichiers synchronisés peuvent faire { $most } en tout au plus sur ce serveur.

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host } n’accepte pas une image aussi grosse.
core-sharing-picture-larger = Une image est plus grosse que ce que { $host } accepte ({ $most } Mo au plus), et ne parvient pas aux autres.
core-sharing-picture-not-sent = Une image n’a pas pu être envoyée : { $error }.
core-sharing-picture-says = Une image avec des métadonnées n’a pas été envoyée : { $name }.
core-sharing-picture-not-fetched = Une image n’a pas pu être récupérée : { $error }.
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = Un fichier donné par { $host } n’est pas celui qu’il annonçait : il a été abîmé en chemin, ou là où il est gardé.
# The fonts that a document has with it. $name: the name of the file.
core-sharing-font-larger = La police { $name } est plus grosse que ce que { $host } accepte ({ $most } Mo au plus), et ne parvient pas aux autres.
core-sharing-font-not-sent = La police { $name } n’a pas pu être envoyée : { $error }.
core-sharing-font-not-fetched = La police { $name } n’a pas pu être récupérée : { $error }.

## Publishing and joining.

core-sharing-shared-already = Le document est déjà partagé.
core-sharing-own-code = Le code est celui de « { $name } », qui est partagé depuis cet ordinateur : vous l’avez déjà.
