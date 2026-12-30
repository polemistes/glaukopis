# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = Synchronisation
sync-about = Les documents, les références, les fichiers et vos réglages seront synchronisés entre les appareils.
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = La Boîte de réception sera la même ici que sur vos ordinateurs.

## Before it is on.

sync-server = Serveur
sync-computer-name = Nom de cet appareil
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = Comment cet appareil commence
sync-how-start = Commencer ici
sync-how-join = Rejoindre avec un code
sync-password = Mot de passe du serveur
sync-code = Code
sync-start = Démarrer la synchronisation
sync-starting = Démarrage…
sync-join = Rejoindre
sync-joining = Connexion…
sync-unreachable = Le serveur n’a pas pu être joint.

## While it is on.

sync-working = Synchronisation…
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = Dernière synchronisation : { $when }
sync-never = Pas encore synchronisé
sync-offline = Le serveur ne peut pas être joint. Ce qui est écrit ici est gardé, et envoyé dès que possible.
sync-refused = La synchronisation s’est arrêtée sur cet appareil
sync-now = Synchroniser maintenant
sync-computers = Appareils
sync-this-computer = { $name } (cet appareil)
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = Dernière connexion : { $when }
sync-computers-unread = Le serveur n’a pas pu être interrogé sur les appareils synchronisés.
sync-add = Ajouter un appareil…
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = Entrez le code sur l’autre appareil, en choisissant { $join } sous Synchronisation dans ses réglages. Il ne peut servir qu’une fois, jusqu’à { $until }.
sync-code-failed = Aucun code n’a pu être créé.
sync-rename-title = Renommer l’appareil
sync-remove-title = Retirer « { $name } » ?
sync-remove-message = Il n’est plus synchronisé. Ce qui s’y trouve y reste.
# $why is what went wrong, a sentence of its own.
sync-remove-failed = « { $name } » n’a pas pu être retiré. { $why }
sync-stop = Cesser de synchroniser sur cet appareil
sync-stop-title = Cesser de synchroniser sur cet appareil ?
sync-stop-message = Ce qui se trouve sur cet appareil y reste tel quel. Ce qui est écrit sur vos autres appareils ne vient plus ici, et ce qui est écrit ici ne va plus vers eux.
sync-stop-message-alone = Ce qui se trouve sur cet appareil y reste tel quel. C’est le seul appareil synchronisé : il ne reste donc rien sur le serveur.
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = La Boîte de réception reste ici telle qu’elle est. C’est le seul appareil qui soit synchronisé : il ne reste donc rien sur le serveur. Vos autres documents, vos références et vos fichiers ne sont pas sur cet appareil : ce que le serveur en garde est supprimé.
sync-stop-confirm = Cesser de synchroniser
sync-stop-failed = La synchronisation n’a pas pu être arrêtée

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } Mo
sync-size-gigabytes = { $size } Go
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = Entre vos appareils : un fichier jusqu’à { $file }, tous les fichiers jusqu’à { $files }, un document jusqu’à { $document }.
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = Documents partagés : un fichier jusqu’à { $file }, tous les fichiers d’un document jusqu’à { $files }, son texte et son historique jusqu’à { $document }.
# Under the address of another server that documents are shared through.
sync-limits-documents = Un fichier jusqu’à { $file }, tous les fichiers d’un document jusqu’à { $files }, son texte et son historique jusqu’à { $document }.
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = Serveurs des documents partagés

## Written apart.

sync-apart = « { $name } » a été écrit sur deux appareils alors qu’ils n’étaient pas en contact.
sync-apart-show = Afficher les modifications
sync-apart-no-history = Son historique n’est pas conservé : les modifications ne peuvent donc pas être affichées. Le document tel qu’il était avant se trouve parmi ses versions antérieures.
sync-apart-earlier = Versions antérieures
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = la rencontre des appareils
