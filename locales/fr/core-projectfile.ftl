# What the core says of document files (ADR 0036), in English.
# See locales/README.md.

core-projectfile-not-one = Ceci n’est pas un fichier de document de Glaukopis.
# $format is a number: the form of the file, which this version does not know.
core-projectfile-later = Ce fichier de document a été écrit par une version plus récente de Glaukopis (forme { $format }). Mettez Glaukopis à jour pour l’ouvrir.
core-projectfile-no-document = Le fichier ne contient aucun document.
core-projectfile-unreadable = Le fichier de document ne peut pas être lu : { $error }
core-projectfile-unwritable = Le fichier de document n’a pas pu être écrit : { $error }
# $name is the name of a part of the file.
core-projectfile-too-large = Une partie du fichier de document est trop volumineuse : { $name }
# What the file says of its pictures could not be read; $cause is what was wrong.
core-projectfile-pictures-unreadable = Ce que le fichier de document dit de ses images n’a pas pu être lu, et elles arrivent donc sans leurs noms, leurs légendes ni leurs descriptions : { $cause }

## What was being done when the system said no, shown before what it said.

core-projectfile-reading = lecture du fichier de document
