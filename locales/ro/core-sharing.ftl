# What the core says of sharing documents through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = Introduceți adresa serverului.
core-sharing-no-spaces = Adresa unui server nu are spații în ea.
# The scheme is what was typed before "://".
core-sharing-scheme = La un server se ajunge prin http sau https, nu prin „{ $scheme }”.
core-sharing-not-an-address = Aceasta nu arată a adresă de server.
core-sharing-no-server = Nu este niciun server Glaukopis la { $host }. Verificați adresa cu cel care v-a dat-o.
core-sharing-no-answer-behind = { $host } există, dar serverul din spatele lui nu răspunde
core-sharing-newer = Serverul este mai nou decât această versiune de Glaukopis, care trebuie adusă la zi ca să-l folosească.

## What the server refuses, by its kind.

core-sharing-no-room = Documentul nu mai este pe server.
core-sharing-not-admitted = Serverul nu mai primește această copie a documentului.
core-sharing-not-owner = Numai proprietarul poate face asta.
core-sharing-bad-code = Codul nu este valabil. Poate a fost scris greșit, folosit deja, retras, sau a expirat.
core-sharing-exists = Documentul este deja pe server.
core-sharing-full = Serverul ține atâtea documente câte este setat să țină.
core-sharing-password-asked = Acest server cere o parolă de la cei care partajează documente prin el.
core-sharing-password-wrong = Parola nu este cea pe care o cere serverul.
core-sharing-too-many = S-au făcut prea multe încercări de aici. Încercați din nou peste zece minute.
core-sharing-no-file = Serverul nu are imaginea.
core-sharing-server-error = { $host } a răspuns cu o eroare.

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = Documentul nu are nume.
core-sharing-bad-id = Identificatorul documentului nu este unul pe care serverul să-l poată folosi.
core-sharing-many-invitations = Sunt deja cincizeci de invitații deschise; retrageți câteva.
core-sharing-no-collaborator = Nu există un asemenea colaborator.
core-sharing-not-whole = Fișierul nu a sosit întreg.
core-sharing-bad-file-name = Un fișier este numit după SHA-256 al celor cuprinse în el: 64 de caractere, fiecare de la 0 la 9 sau de la a la f.
core-sharing-not-as-named = Ce s-a trimis nu este ce spune numele lui că este: are alt SHA-256.
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = Fișierul este mai mare decât primește acest server: un fișier poate avea cel mult { $most }.
core-sharing-project-full = Nu este loc pentru fișier: fișierele unui document pot avea împreună cel mult { $most } pe acest server.

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = Serverul nu mai păstrează ce sincronizează aceste dispozitive.
# The texts of a document, the snippets or the library use something this version does not know.
core-sharing-later = S-a scris ceva pe alt dispozitiv cu o versiune mai nouă a lui Glaukopis. Actualizați-o pe aceasta ca să se sincronizeze.
core-sharing-home-not-admitted = Serverul nu mai primește acest dispozitiv: poate că a fost scos dintre cele sincronizate.
core-sharing-home-full = Serverul sincronizează dispozitivele a atâția scriitori câți este setat să primească.
core-sharing-many-computers = Sunt deja sincronizate șaisprezece dispozitive, cât se poate cel mult; scoateți mai întâi unul.
core-sharing-many-codes = Sunt deja cinci coduri deschise; retrageți unul.
core-sharing-no-computer = Nu există un asemenea dispozitiv printre cele sincronizate.
core-sharing-no-computer-name = Dispozitivul nu are nume.
core-sharing-bad-kind = Tipul unui document are între una și șaisprezece litere mici.
core-sharing-bad-document = Identificatorul documentului nu este unul pe care serverul să-l poată folosi.
core-sharing-many-documents = Serverul păstrează atâtea documente pentru aceste dispozitive câte are voie.
core-sharing-not-an-exchange = Serverul nu a putut citi ce s-a trimis.
core-sharing-unreadable-change = O modificare trimisă nu s-a putut citi.
core-sharing-document-too-large = Un document, referințele sau fișierele ar fi mai mari decât păstrează acest server.
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = Nu este loc pentru fișier: fișierele sincronizate pot avea împreună cel mult { $most } pe acest server.

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host } nu primește o imagine atât de mare.
core-sharing-picture-larger = O imagine este mai mare decât primește { $host } (cel mult { $most } MB) și nu ajunge la ceilalți.
core-sharing-picture-not-sent = O imagine nu s-a putut trimite: { $error }.
core-sharing-picture-says = O imagine cu metadate nu a fost trimisă: { $name }.
core-sharing-picture-not-fetched = O imagine nu s-a putut descărca: { $error }.
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = Un fișier dat de { $host } nu este cel din lista lui: s-a stricat pe drum sau acolo unde este păstrat.
# The fonts that a document has with it. $name: the name of the file.
core-sharing-font-larger = Fontul { $name } este mai mare decât primește { $host } (cel mult { $most } MB) și nu ajunge la ceilalți.
core-sharing-font-not-sent = Fontul { $name } nu s-a putut trimite: { $error }.
core-sharing-font-not-fetched = Fontul { $name } nu s-a putut descărca: { $error }.

## Publishing and joining.

core-sharing-shared-already = Documentul este deja partajat.
core-sharing-own-code = Codul este pentru „{ $name }”, care este partajat de pe acest calculator: îl aveți deja.
