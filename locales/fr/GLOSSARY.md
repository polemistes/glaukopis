# Les mots de Glaukopis en français

Ce fichier dit quel mot français est choisi pour chaque mot propre à
l’application (voir `locales/GLOSSARY.md`), et comment on s’adresse à la
personne qui écrit. Un mot choisi ici est le même dans tous les fichiers.

## La forme d’adresse

- **Vous**, partout où il faut s’adresser à la personne : « Sélectionnez du
  texte… », « vos mots ». Jamais « tu ».
- **Les commandes à l’infinitif**, comme le font les logiciels en français :
  « Enregistrer », « Supprimer », « Ouvrir la carte ». Les boutons, les
  menus et les éléments de la palette sont des infinitifs ; les onglets et
  les titres sont des noms.
- Les indications (`.hint`) et les messages peuvent être des phrases
  entières, à l’indicatif ou à l’impératif de politesse.

## La typographie

- Les guillemets français « … », avec une espace fine insécable (U+202F)
  à l’intérieur : « { $name } ».
- Une espace fine insécable (U+202F) avant `;` `:` `!` `?`.
- L’apostrophe typographique ’ ; les points de suspension `…` ; le tiret
  demi-cadratin « – » pour les intervalles, le tiret cadratin « — » pour
  les incises.
- Les formes du pluriel : `one` (0 et 1), `many` (le million et au-delà,
  que la vérification exige) et `other`. La forme `many` s’écrit comme
  `other`.
- Les touches comme un clavier français les nomme : Ctrl, Maj, Alt,
  Entrée, Suppr, Échap, Retour arrière, Tab, Espace, Début, Fin,
  Page préc., Page suiv., Inser, flèches ← ↑ → ↓ (Alt+Maj+↑).

## Le travail

- **project** → le **projet** : un seul arbre d’éléments, dont l’élément du
  haut porte le nom du projet
- **tree** → l’**arbre** (l’arbre du projet ; « 3 arbres » sous un projet)
- **map** → la **carte** (une carte mentale ; « carte » suffit partout).
  Tout élément peut **s’ouvrir comme carte** ; on **remonte** ensuite à
  l’élément du dessus : « Remonter à « … » », le bouton **Remonter**.
- **the owl map** → la **carte de la chouette** : tous les projets en carte
  autour de la chouette, leurs dossiers comme étiquettes ; aussi la
  **carte des projets**. La chouette est celle d’Athéna, jamais un hibou.
- **element** → l’**élément** (tout élément peut s’imprimer comme
  document)
- **the centre** → le **centre**
- **the element in view** → l’**élément affiché** (le dossier affiché, sur la
  carte des projets)
- **the diagram** → le **diagramme**
- **the text** → le **texte** (la vue « texte »)
- **passage** → le **passage**
- **kind** → le **type** : le type d’un élément, d’un paragraphe, de mots.
  Un type est un sens, jamais une apparence.
- **look** → l’**aspect** : comment un type est composé dans le document
  (corps, interligne, italique…). Les aspects appartiennent au document, qui
  les tient de son type de document.
- **the Look panel** → le volet **Aspect** : le volet à côté de l’aperçu, où
  se règle tout ce qui décide de l’aspect des pages (type de document,
  aspects, citations). Ce qu’on y change est gardé comme les **modifications**
  propres du document par-dessus son type de document (« Modifié dans ce
  document ») ; **Réinitialiser** les retire. Les messages disent **l’Aspect**
  (« Selon l’Aspect », « L’Aspect met les figures à gauche »).
- **layout** → ne se dit plus à la personne qui écrit (2026-11-22). Ce que
  c’était, comment se présente la page d’un document (les marges, les polices,
  les titres, les notes, les aspects des types), est l’**aspect** du document,
  qui se règle dans l’Aspect, et qu’un type de document tient. Les fichiers
  et le code disent *format*. « Mise en page » ne reste que pour la
  disposition d’une page lue par l’OCR (*ocr-how-layout*) et dans les
  messages du cœur où l’anglais dit encore *format* (`core-export-format-…`).
- **format** → le **format** : seulement le format d’un fichier (Word, PDF,
  LaTeX…). Jamais pour l’aspect d’un document. (« Format » reste aussi le nom
  du menu des marques, comme en anglais.)
- **template** → ne se dit plus (2026-11-22) : le **type de document**, voir
  plus bas. Ce dont se compose un document d’un genre : quelles parties, dans
  quel ordre, quels types d’éléments et de passages il met sous la main,
  quel aspect et quel style de référence il apporte, ce qu’il exige (mots,
  mots-clés, anonymat), quels fichiers il produit. « Article de revue »,
  « Manuscrit de roman » et celui d’une revue sont des types de document. Il
  se choisit dans les réglages du document d’un élément, et se transmet aux
  éléments du dessous. Les fichiers et le code disent *template*.
- **pattern document** → le **document patron** : le document d’où Word et
  OpenDocument prennent leurs styles (anciennement « document modèle »).
- **style** → le **style** : le style de référence seulement (citations et
  bibliographie). Jamais pour l’aspect.
- **document settings** → les **réglages du document** : la fenêtre du
  document d’un élément (son type de document, ses informations, ses parties, son
  aspect, sa langue, la liste de contrôle). Menu : « Réglages du
  document… ».
- **details** (of a document) → les **informations** (titre, auteurs, date,
  mots-clés, identifiants)
- **part** → la **partie** : un type d’élément qui a sa place dans le
  document : le résumé, une dédicace, une annexe, la couverture. Ses places
  sont les **pages liminaires** (front matter), les **pages finales** (back
  matter) et la **couverture** (cover). Les parties que l’application fait
  elle-même : faux-titre, page de titre, mots-clés, table des matières…
- **parts of a window** (the sections chosen at the left) → les
  **rubriques** (« Rubriques de la fenêtre »), pour ne pas les confondre
  avec les parties du document.
- **requirements** → les **exigences** (de la revue, de l’éditeur, du type
  de document) ; **limit** → la **limite**
- **checklist** → la **liste de contrôle** : ce que le type de document exige, en
  regard du texte et de l’arbre
- **in hand** (kinds) → **sous la main** (les types que le type de document met sous
  la main)
- **document** → le **document**
- **the manuscript** → le **manuscrit**
- **the preview** → l’**aperçu**
- **export** → **exporter**, l’**exportation**
- **bring in** → **importer** (le français n’a pas de mot courant plus
  simple ; « importer » sert aussi pour Zotero)
- **project file** → le **fichier de projet** (un projet en un seul
  fichier)

## Références et citations

- **the library** → la **bibliothèque**
- **reference** → la **référence** (un ouvrage, un article, un chapitre)
- **collection** → la **collection**
- **attachment** → le **fichier joint**
- **the files of the library** → les **fichiers de la bibliothèque** : une
  réserve à eux, à côté des images, dans des dossiers à eux ; un fichier
  peut n’appartenir à aucune référence, à une ou à plusieurs. **assign** →
  **attribuer** (à une référence) ; **unassigned** → **sans référence** ;
  **the going-through** → le **passage en revue** (passer les fichiers en
  revue, pour les donner à leurs références)
- **note** → la **note** : une note sur une référence, dans la bibliothèque,
  et une note de bas de page ou de fin d’un document. Jamais un extrait : ce
  qui était une note du carnet est un **extrait** depuis le 2026-11-24 (voir
  *Les extraits*). Les notes d’autres logiciels que l’importation lit
  (Obsidian, Evernote, OneNote…) restent des notes.
- **citation** → la **citation** (une référence citée dans le texte, avec
  ses pages). Le type de paragraphe « quotation » s’appelle aussi
  « citation », comme dans les traitements de texte en français ; là où il
  faut distinguer, on dit « citation en retrait » ou « texte cité ».
- **cite** → **citer**
- **locator** → le **repère** (page, chapitre, vers, ligne)
- **lookup** → la **recherche en ligne** ; **chercher** (les détails d’une
  référence par DOI, ISBN ou recherche)
- **loose citations** → les **citations non liées** : des citations d’un
  texte venu d’ailleurs, reconnues comme telles mais pas encore **liées à
  une référence** de la bibliothèque ; on en **fait des citations**.
  Jusqu’au 2026-10-12 l’interface disait « citations reconnues ». Pas
  « citations libres », qui en français veut dire une citation non
  littérale.
- **bibliography** → la **bibliographie**

## Mots et marques

- **foreign words** → les **mots étrangers** (mots dans une autre langue)
- **title of a work** → le **titre d’œuvre**
- **term** → le **terme**
- **mention** → la **mention** (un mot dont on parle en tant que mot)
- **highlight** → le **surlignage** ; **surligner**
- **marks** → les **marques** : italique, gras, petites capitales,
  souligné, exposant, indice, barré, code
- **reference mark** → la **marque de référence** : un endroit de la prose
  marqué par un verset, une page ou un numéro d’édition (3:16, 327a) ; elle
  ne fait pas partie des mots. Pas « repère », qui est le locator d’une
  citation.
- **run** (paragraphs of one kind standing together) → la **suite** ; le
  **bracket** à sa gauche → le **crochet**
- **numbers** (of lines) → les **numéros** ; **numbering** → la
  **numérotation**
- **page break**, **column break**, **a break within a paragraph** → le
  **saut de page**, le **saut de colonne**, le **saut de ligne**
- **language tag** → le **code de langue** (« grc », « la », « de-CH »)

## Images, figures, tableaux et formules

- **picture** → l’**image** (le fichier, dans la réserve)
- **the store** → la **réserve** (où vivent toutes les images ; la vue de la
  barre s’appelle **Images**)
- **figure** → la **figure** (une image placée dans un texte, avec sa
  légende, sa largeur et son numéro)
- **caption** → la **légende**
- **pointer** → le **renvoi** (à une figure, un tableau, un élément, une
  page)
- **table** → le **tableau**
- **formula** → la **formule**
- **placing** → le **placement** (ici, en haut, sur le côté, flottant)

## Temps, commentaires, historique

- **timeline** → la **frise chronologique** (« la frise » quand c’est court) ;
  la **chronologie** est l’élément-tableau que la frise peut ajouter à la carte
- **when** → **Quand** (comme étiquette) ; le **moment** ou la **période**
  d’un élément dans une phrase
- **comment** → le **commentaire** ; **commenter**
- **thread** → le **fil** ; **settle** → **clore** (un fil clos), **reopen**
  → **rouvrir**
- **history** → l’**historique**
- **changes** → les **modifications** ; **review** → la **révision**
  (accepter ou rejeter une à une)
- **accept** / **reject** → **accepter** / **rejeter**
- **sharing** → le **partage** ; **working together** → **travailler
  ensemble** ; **join** → **rejoindre**
- **chat** → la **discussion** (l’onglet du volet du document, dans un projet
  partagé ; le mot des logiciels français, pas l’emprunt « chat ») ;
  **message** → le **message** ; **the conversation** → la **conversation**
  (tous les messages : « Supprimer la conversation »)
- **arrow** (of an association) → la **flèche** : **None** → **Aucune**,
  **To “…”** → **Vers « … »**, **Both ways** → **Dans les deux sens** ;
  **Colour** → **Couleur**, **None** → **Aucune** (les deux noms sont
  féminins)
- **Setting the pages…** → **Composition des pages…** (la composition, comme
  le panneau de composition)

## Lecture et vérification

- **spelling** → l’**orthographe** ; **dictionary** → le **dictionnaire** ;
  **own words** → **vos mots** (« mes mots » dans une commande)
- **reading text** → **lire le texte**, la **lecture du texte** ; **OCR**
  reste OCR là où l’anglais l’écrit
- **made searchable** → rendu **interrogeable** (le texte posé sous l’image
  des pages)
- **language package** → le **paquet de langue** : les dictionnaires
  d’orthographe et les fichiers de langue de l’OCR, importés d’un serveur ou
  d’un dossier
- **search** / **replace** → **rechercher** / **remplacer** ; **found** →
  **trouvé**

## L’interface

- **the rail** → la **barre** (la barre de gauche : Projets, Bibliothèque,
  Images, Réglages)
- **the panel at the side** → le **volet** (le volet latéral : références,
  images, commentaires, modifications, historique)
- **pane** → le **panneau** (une moitié de l’écran partagé)
- **the palette** → la **palette** (la palette de commandes)
- **the writing tools** → les **outils d’écriture**
- **fold** / **unfold** → **replier** / **déplier**
- **settings** → les **réglages**
- **data directory** → le **dossier des données**
- **credits** → les **crédits** (« Crédits et licences »)
- **your usual** (aspect, style, type de document) → **votre choix habituel**, qui
  s’accorde avec les trois
- **tab** → l’**onglet** ; **button** → le **bouton** ; **menu** → le
  **menu** ; **shortcut** → le **raccourci**
- **select** → **sélectionner** ; **selection** → la **sélection**
- **choose** → **choisir** ; **pick** → **choisir**
- **press** (a button, a key) → **appuyer sur** ; **click** → **cliquer**
- **drag** → **glisser**, **faire glisser** ; **drop** → **déposer**

## Ce que vous écrivez, l’aperçu et l’aspect (0.2.3)

- **what you are writing** → **ce que vous écrivez** : le bouton au-dessus de
  l’aperçu nomme ce qu’est le document (« Article de revue », « Thèse ») ;
  la question du **sélecteur** (chooser) est « Qu’écrivez-vous ? ». Ce
  qu’est le document, c’est le type de document de son élément.
- **About this document** → **À propos de ce document** : la fenêtre de ce
  que le document dit de lui-même (informations, langue, liste de contrôle).
  Les « réglages du document » restent le nom de ce qu’on y règle.
- **chip** → la **pastille** : la petite étiquette au bord de la page de
  l’aperçu qui nomme la ligne pressée (texte, citation, titre, titre
  courant…) et ouvre l’Aspect à sa ligne. Pas « étiquette », que la carte
  de la chouette emploie déjà pour les dossiers. Le réglage dit « nommer
  les lignes ».
- **running head** → le **titre courant** ; **header** / **footer** → l’**en-tête**
  / le **pied de page** ; leurs **places** (left, centre, right) → les
  **emplacements** (gauche, centre, droite).
- **scope** (where the changes of Look hold) → « Ces modifications valent
  pour » : tout le document, ou seulement un élément.

## La lecture des PDF et des numérisations (0.2.3)

- **the summary** (of a reading, as the dialog opens) → la **vue
  d’ensemble** (« Retour à la vue d’ensemble »). Jamais « résumé », qui est
  l’abstract d’un document.
- **the pages** (the workbench) → les **pages** : la **bande** des petites
  pages en haut (strip), et les trois **panneaux** de la page affichée.
- **what the pages take** → **ce que prennent les pages** (le texte du PDF,
  une lecture par Tesseract, ou selon la qualité du texte) ; **how Tesseract
  reads** → **comment Tesseract lit**.
- **try** (a page) → **essayer** ; a page **tried** → une page **essayée** ;
  a **trial** → un **essai** ; **Tried with** → « Essayée avec ».
- **confidence** → la **confiance** de Tesseract : **Confiance faible**,
  **Bonne confiance**, **Confiance élevée** (73 %), avec une espace fine
  insécable avant %.
- **unsure words** → les **mots incertains**.
- **stretch** (pages read alike) → la **plage** (de pages), dessinée en
  **bandeau** au-dessus de la bande des pages.
- **read poorly** → **mal lue** (une page sous 80 %).
- **what is made of it** → **ce qu’on en fait** (la forme gardée, un arbre
  par ses titres ou par ses pages, les marques de page).
- **Gothic type** → les **caractères gothiques** (l’impression allemande et
  scandinave d’autrefois) ; **Fraktur** reste le nom du caractère et du
  modèle de l’OCR : « le modèle Fraktur », « Fraktur (caractères gothiques) ».
  C’est le seul « modèle » qui reste.

## La fenêtre, l’aspect et les lignes (après 0.2.4)

Ces mots remplacent, là où ils diffèrent, ceux de plus haut : le
**panneau** (une moitié de l’écran partagé) est désormais un **côté** ; le
volet latéral est le **volet du document** ; « À propos de ce document »
est devenu **Propriétés du document** ; « Ouvrir comme carte » est devenu
**Entrer**.

- **the list** → la **liste** (la liste des projets, à gauche : l’arbre de
  tous les projets et de tous les dossiers)
- **the start screen** → l’**écran d’accueil** (quand aucun projet n’est
  ouvert)
- **side** → le **côté** : chaque côté de la fenêtre a son projet, son
  chemin et sa barre d’icônes. « Fermer ce côté », « Intervertir les
  côtés ». Pas « panneau » ni « volet ».
- **the path** → le **chemin** (en haut de chaque côté : où l’on est dans
  l’arbre) ; « Plus du chemin » pour les noms cachés derrière « … »
- **Split view** → **Vue scindée** ; le bouton court **Split** →
  **Scinder**. Pas « partagée », qui est le mot du partage avec d’autres.
- **enter** (an element) → **entrer** (dans un élément : il devient
  l’élément affiché) ; « Entrer », « Entrer à côté » ; on **remonte**
  comme avant. **Open beside** → **Ouvrir à côté**.
- **the typesetting pane** → le volet **Composition** (la **composition**) :
  les pages du côté choisi, telles qu’elles s’imprimeront, avec l’Aspect à
  côté. « Masquer la composition ». Pas « mise en pages », trop proche de
  la disposition d’une page.
- **the document pane** → le **volet du document** (références, images,
  commentaires, citations non liées, historique, modifications) ; son
  bouton dans la barre : **Document**.
- **zoom** → le **zoom** ; **Fit the width** → **Ajuster à la largeur** ;
  « 100 % » avec une espace fine insécable.
- **Marks** (the menu) → **Marques**, comme plus haut ; **the marks of
  whitespace** (¶, ↵) → les **caractères invisibles**, comme les
  traitements de texte en français.
- **hard space** → l’**espace insécable** (féminin, comme en typographie :
  « une espace insécable »)
- **Inline number** → le **numéro dans la ligne** (ce qu’on insère : 3:16,
  327a). Les **marques de référence** restent le nom de ces numéros dans
  l’aspect du document (« Les marques de référence sont rendues »).
- **clone** → le **clone** ; **cloner** : « Cloner un autre élément… »,
  « Clone de « … » », « Aller à l’original », « Ne plus être un clone »
- **sub-elements** → les **sous-éléments** ; **child element** →
  **sous-élément** ; **sibling element** → **élément de même niveau**
- **fold** / **unfold** → **replier** / **déplier**, comme plus haut
- **Time stamp…** → **Datation…** : le moment ou la période d’un élément,
  comme l’historien date un fait. « Rien n’est encore daté. »
- **image** → l’**image**, comme plus haut (l’anglais dit désormais
  *image* lui aussi)
- **look chip** → la **pastille d’aspect** (voir *chip* plus haut)
- **Document properties** → **Propriétés du document** ; **Document type**
  → le **type de document** : ce qu’est le document (« Article de revue »,
  « Thèse »). « Type » reste aussi le mot de
  *kind* : un type de document, un type de paragraphe, un type de mots.
- **Paragraph kind** / **Words kind** → **Type de paragraphe** / **Type de
  mots**
- **Default document type**, **Default look**, **Default citation style** →
  **Type de document par défaut**, **Aspect par défaut**, **Style de
  citation par défaut** ; **None** → **Aucun**
- **Key** (of a kind, Ctrl+Alt+0–9) → la **touche** ; **None** → **Aucune**
- **contributor** → le **contributeur** ; **role** → le **rôle** ; les
  trois rôles : **Auteur**, **Éditeur scientifique**, **Traducteur**.
  « Éditeur » seul est le *publisher* (l’identifiant), d’où « éditeur
  scientifique », comme dans les catalogues de bibliothèque.
- **Edited by …** → « Édité par … » ; **Translated by …** → « Traduit
  par … » ; **Edited and translated by …** → « Édité et traduit par … ».
  « Éditer » au sens d’établir un texte pour le publier, qui vaut pour une
  édition critique comme pour un volume collectif, là où « Texte établi
  par » ne vaut que pour la première et « Sous la direction de » que pour
  le second.
- **Editors and translators** (Look, the front page) → **Éditeurs
  scientifiques et traducteurs**
- **Front page** (Look) → la **Page de titre** depuis 0.3.1 (l’anglais dit
  *title page*, comme la partie *Page de titre*) ; **Anonymize the title
  page** → **Anonymiser la page de titre** ; « première page » ne reste que
  pour la première page d’un fichier ou d’un document ;
  **Anonymous** (the requirement) → **Anonyme**
- **Line numbering from here** → **Numérotation des lignes à partir
  d’ici** ; **Numbering of this line** → **Numérotation de cette ligne** ;
  **Count the lines of** → **Compter les lignes de** (« Tous les types »,
  ou un seul)
- **Counted** → **Comptée** (la ligne) ; **Its number is shown** → **Son
  numéro est affiché** : **Comme les autres**, **Toujours**, **Jamais**
- **annotation** → l’**annotation** (un mètre, le numéro d’une autre
  édition, dans la marge) : « Annotation dans la marge de droite » ;
  **Annotations on the** → **Les annotations se placent**, comme « Les
  numéros se placent » ; **Other side from the numbers** → **Du côté
  opposé aux numéros**
- **Begins where the line before ended** → **Commence où la ligne
  précédente s’arrête** (la seconde moitié d’un vers partagé entre deux
  personnages)
- **Indentation step** → le **retrait par tabulation** : la longueur dont
  Tab met un paragraphe en retrait. Pas « pas de retrait », qui se lit
  « aucun retrait ». **one step in** / **out** → **augmenter** /
  **diminuer le retrait**
- **Indent first line** → **Retrait de la première ligne**

## Un fichier dans un côté, les onglets, les images, les cartes mentales (0.2.8)

- **a file in a view** → un **fichier affiché dans un côté** : un côté de
  la fenêtre montre un fichier de la bibliothèque, PDF ou image, au lieu
  d’une carte. **the viewer** (sa barre et ses pages) → la **visionneuse**,
  le mot des logiciels en français ; dans l’interface on dit plutôt « le
  fichier », « dans un fichier » (la place des touches).
- **Show the file** → **Afficher le fichier** ; **the document of the
  other side** → **le document de l’autre côté**
- **tab** → l’**onglet**, comme plus haut ; **the tabs of a project** →
  les **onglets du projet** : « Ajouter aux onglets d’un projet… », « Les
  onglets de { $name } », « Fermer l’onglet », « Fermer les autres
  onglets », « Ouvrir de nouveau dans un nouvel onglet », « N’est plus
  dans la bibliothèque »
- **bookmark** → le **signet**, le mot des lecteurs de PDF (Acrobat,
  Okular) ; pas « marque-page », qui est celui des navigateurs. « Marquer
  cet endroit », « Le nom du signet », « Supprimer ».
- **the contents of a file** (its own table of contents) → la **table des
  matières** du fichier ; **Bookmarks and contents** → **Signets et table
  des matières**
- **drawn** (pages) → **dessinées** : « Cette page n’a pas pu être
  dessinée », « Dessin de 12 pages pour l’impression… », comme le dit déjà
  la lecture des PDF
- **locked** (a file that asks for a password) → **demande un mot de
  passe**
- **zoom** → le **zoom**, comme plus haut ; **As wide as the view** →
  **Ajuster à la largeur**, comme dans la composition ; **The whole image
  in the view** → **L’image entière** ; **Zoom, in percent** → **Zoom, en
  pourcentage** ; « 100 % » avec une espace fine insécable
- **Go to page** → **Aller à la page** ; **Page 3 of 271** → **Page 3
  sur 271**, le numéro imprimé entre parenthèses après
- **Edit** (an image) → **Modifier** ; **the image editor** → la
  **modification d’une image**. Ses actes : **Turn left** / **Turn right**
  → **Tourner à gauche** / **Tourner à droite** ; **Flip sideways** /
  **Flip upside down** → **Retourner horizontalement** / **Retourner
  verticalement**, comme les visionneuses d’images ; **Crop** →
  **Recadrer** (pas « rogner », le mot de Word) ; **Cut to 800 × 600 of
  1600 × 1200** → **Recadré à 800 × 600 sur 1600 × 1200** ; **Brightness**
  → **Luminosité** ; **Contrast** → **Contraste** ; **Saturation** →
  **Saturation** ; **As it was** → **Comme à l’origine** (un curseur remis
  à 100 %) ; **Start again** → **Recommencer** ; **Keep as a new file** →
  **Garder comme nouveau fichier** ; **Leave without keeping?** →
  **Quitter sans garder ?**
- **edited** / **smaller** (in a file's name) → **modifiée** / **réduite** :
  « planche (modifiée).jpg », « planche (réduite).jpg » ; **a copy made
  smaller** → une **copie réduite** ; **Make a smaller copy** → **Faire une
  copie plus petite** ; **Too large to be edited** → **Trop grande pour
  être modifiée**
- **a version** (of a figure's image) → une **version** ; **Versions** →
  **Versions** : l’original et les copies qui en sont faites, avec leur
  taille
- **SVG, a drawing** → **SVG, un dessin** ; un dessin n’a pas de pixels
- **thumbnails** → les **vignettes** (le mot ancien de l’imprimerie, et
  celui de Firefox et de LibreOffice) ; pas « miniatures », celui de
  Windows. **Small** / **Medium** / **Large** → **Petites** / **Moyennes**
  / **Grandes** ; **List** → **Liste** ; **View** → **Affichage**, comme
  dans le diagramme ; **Include subfolders** → **Inclure les
  sous-dossiers** ; **By kind** → **Par type**
- **Used in** → **Utilisé dans** (le fichier) : « Une figure dans
  { $project } », « Une figure dans 3 projets », « Pas encore utilisé »
- **Pixels** → **Pixels** ; **What it shows, in words** → **Ce qu’il
  montre, en mots** ; **No preview for this kind of file** → **Pas d’aperçu
  pour ce type de fichier**
- **Made from** → **Fait à partir de** (devant le nom du fichier d’où une
  copie vient) ; **Copies made from it** → **Copies faites à partir de ce
  fichier** ; **Read** (a file, in the library itself) → **Lire**
- **People** / **Year** / **Title** / **Publisher** (columns of the files)
  → **Personnes** / **Année** / **Titre** / **Éditeur** ; **tr.** (the
  translators after the authors) → **trad.**, l’abréviation des
  bibliographies françaises : « Lord ; trad. Smith »
- **Name by the reference** / **Name by their references** → **Nommer
  d’après la référence** / **Nommer d’après leurs références**
- **mind map** → la **carte mentale** ; **Freeplane**, **FreeMind**,
  **XMind** et **OPML** restent eux-mêmes ; **Import a mind map…** →
  **Importer une carte mentale…** ; **Export as a mind map…** → **Exporter
  comme carte mentale…**
- **left out** (what has no place on the other side) → **laissé de côté**.
  Les choses propres à ces logiciels, dites comme leur interface française
  les dit : **clouds** → les **nuages** (Freeplane) ; **summaries** → les
  **résumés** (Freeplane et XMind ; ici ceux de la carte, pas l’abstract) ;
  **boundaries** → les **limites** (XMind) ; **hyperlinks** → les **liens**
  vers une page web ou un fichier ; **icons** → les **icônes** ou
  **marqueurs** (XMind) ; **attributes** → les **attributs** (Freeplane ;
  « Kind », « Time » et « Left out » gardent leur nom anglais dans toutes
  les langues) ; **labels** → les **étiquettes** (XMind) ;
  **associations** → les **associations**, le mot de Glaukopis ; **times
  that could not be read** → les **datations** qui n’ont pas pu être lues ;
  **references to figures or parts** → les **renvois** à des figures ou à
  des parties ; **pictures in texts** → les **images dans des textes**
  (dont les légendes sont gardées), **images** → les **images** (les
  fichiers)
- **Save the diagram as SVG…** / **as an image…** → **Enregistrer le
  diagramme en SVG…** / **comme image…** (une image PNG), avec sa taille
  en pixels
- **Print…** → **Imprimer…** ; **Pages to print** → **Pages à imprimer** ;
  **The one page** / **All n pages** → **La seule page** / **Toutes les n
  pages** ; **From [3] to [10]** → **De [3] à [10]** ; **Preparing n pages
  for printing…** → **Préparation de n pages pour l’impression…** ;
  **Stop** → **Arrêter**
- **Numbers from the text** / **Annotations from the text** (Look, the two
  lengths) → **Distance des numéros au texte** / **Distance des annotations
  au texte**, en centimètres

## Le texte enrichi, le surlignage en couleurs, « plus récente » (0.2.14)

- **rich text** → le **texte enrichi** : un passage du texte où l’aspect se
  règle à la main, comme dans un traitement de texte, montré comme une feuille
  blanche avec ses outils en haut. Le mot des logiciels de courrier et de
  traitement de texte en français ; jamais un mot qui dise « boîte ». **Make it
  ordinary text** → **En faire du texte ordinaire** (les mots restent, ce qui
  est réglé à la main disparaît).
- **Text** / **Heading** / **Subheading** (dans le texte enrichi) →
  **Texte** / **Titre** / **Sous-titre**, comme l’échantillon des réglages
  (`settings-sample-heading`, `settings-sample-subheading`) et comme la liste
  de styles d’un traitement de texte. Un titre n’y est que de l’aspect : il
  ne fait pas partie du plan et n’a pas de numéro.
- **As the document** → **Selon le document** : ce qui retire une police, une
  taille ou une couleur réglée à la main ; un champ laissé vide fait de même
  (« Vide : selon le document. »). **Several** → **Plusieurs**.
- **set by hand** → **réglé à la main** ; **Clear formatting** → **Effacer la
  mise en forme** (le mot de Word et de LibreOffice pour ce geste) ;
  **More tools** → **Plus d’outils** ; **Another…** (une couleur) → **Une
  autre…**
- **highlight colour** → la **couleur de surlignage**, avec le mot déjà choisi
  pour *highlight* (le **surlignage**) ; **None** → **Aucun**. Les couleurs :
  Jaune, Vert, Bleu, Rose, Orange, Violet, Gris ; pour le texte enrichi : Noir,
  Gris, Rouge, Orange, Vert, Bleu, Violet, Marron.
- **Clear the note** → **Vider la note** (la fenêtre d’une note).
- **written by a later version** → **écrit par une version plus récente** de
  Glaukopis ; **Update Glaukopis** → **Mettez Glaukopis à jour**, comme le
  dit déjà le message du fichier de projet. **Written in by a later version**
  (le titre de la fenêtre, dans un projet partagé) → **Écrit avec une version
  plus récente**.
- **the notebook** → ne se dit plus (2026-11-24) : c’est la place des
  **extraits**, voir plus bas. « Carnet » ne reste que dans « carnet
  Jupyter ».

## La synchronisation, le téléphone, le type de document (0.2.15)

- **synchronization** → la **synchronisation**, **synchroniser** : le mot des
  téléphones et des programmes de courrier. Les messages disent « Cesser de
  synchroniser », comme « Cesser de partager ».
- **device** → l’**appareil** : un ordinateur ou un téléphone de la personne
  qui écrit (le mot du propriétaire, 2026-11-22). Les mots de la
  synchronisation disent *appareil*, jamais *ordinateur*, puisqu’un téléphone
  en est un ; de même « cet appareil » où l’anglais dit *this device* (le
  certificat, une image ou un fichier absents, la personne nouvelle de
  l’historique). *Ordinateur* reste dans les messages du partage d’un projet
  (« partagé depuis cet ordinateur ») et là où l’anglais dit encore
  *computer*.
- **Export** / **Import** (le menu d’un projet) → **Exporter** / **Importer**
  : un projet est *exporté* comme fichier, en Org ou comme carte mentale, et
  *importé* d’un fichier de projet, d’un fichier Org ou d’une carte mentale ;
  jamais *Enregistrer* ni *Ouvrir*, qui disent que le fichier est travaillé
  (le mot du propriétaire, 2026-11-21).
- **From Look** → **Selon l’Aspect** ; **From the document type** → **Selon
  le type de document**, comme **Selon le document**.
- **home** (ce que le serveur garde pour les appareils d’une personne ;
  l’interface ne le dit jamais) → dans les messages du cœur : « la
  synchronisation » ou « vos appareils », selon la phrase.
- **code** (créé sur un appareil, entré sur un autre pour le rejoindre) → le
  **code** ; **Join with a code** → **Rejoindre avec un code** ; **Join** →
  **Rejoindre** ; **Joining…** → **Connexion…**, comme pour un projet
  partagé.
- **Update is needed for synchronization** → **Une mise à jour est
  nécessaire pour la synchronisation** (les mots du propriétaire, dits dans
  les réglages et sur le téléphone).
- **written in on two devices while they were apart** → **écrit sur deux
  appareils alors qu’ils n’étaient pas en contact** ; le moment d’où part la
  révision est un nom, pour que « Depuis « … » » se lise en français :
  « Depuis « la rencontre des appareils » ».
- **the phone** (`phone.ftl`) → **Retour**, **Plus**, **Photographier**
  (le bouton qui ouvre l’appareil photo), **Image ou fichier**.
- **document type** → le **type de document** (Bokmål *dokumenttype*), jamais
  « modèle » ni « mise en page » depuis le 2026-11-22 : ce qu’est un document
  (une lettre, un article, une thèse), les parties qu’il apporte et son
  aspect. On en fait un à soi depuis l’Aspect (**Enregistrer comme type de
  document…**) ou depuis le sélecteur (**Nouveau type de document…**). Tous
  les messages disent ce mot (2026-11-23) ; « un autre ordinateur » reste où
  l’anglais le dit encore.
- **Breaks and whitespace** → **Sauts et espaces** ; **Enter key** → **Touche
  Entrée**, avec **Saut de paragraphe** et **Saut de ligne**.
- **Reset** (un réglage de l’Aspect revient à celui du type) →
  **Réinitialiser**.
- **what another app shared** (`core-notebook-shared-…`) → commence par une
  minuscule : « rien n’a été partagé », « { $name } n’a pas pu être lu ».

## Les extraits, les piles et les boîtes (2026-11-25)

Le carnet est devenu **Extraits** et ce qu’on y recueille est un **extrait**
(le mot du propriétaire en anglais est *Snippets*, *snippet*). Les mots
ci-dessous remplacent ceux du carnet et de ses notes, dans tous les fichiers.

- **Snippets** (la place, entre *Références* et *Fichiers* dans le commutateur
  de la bibliothèque, dans la barre du haut, dans le volet du document) →
  **Extraits**, avec une majuscule quand c’est un nom seul, comme *Références*
  et *Fichiers*. Dans une phrase on dit « les extraits », en minuscule et avec
  l’article : « Ajouté aux extraits », « Vers les extraits », « Dans les
  extraits », « Ouvrir les extraits ». Pas d’autre mot pour l’ensemble.
  Pourquoi *extrait* : c’est le mot des liseuses pour ce qu’on recueille en
  lisant (« Mes extraits » de la Kindle) et celui de la recherche
  (« extrait de code », « extrait optimisé » pour *snippet*) ; il vaut pour un
  morceau de texte, et sans effort pour un morceau d’image (« un extrait
  d’image »). Pas « note », qui reste la note d’une référence ou de bas de
  page ; pas « fragment », qui dit quelque chose de brisé ; pas « coupure »,
  qui dit la presse ; pas « capture », qui dit l’écran.
- **snippet** → un **extrait** (masculin) : une chose recueillie, un morceau de
  texte ou une image, avec un nom et ce qu’on sait d’où elle vient. Un extrait
  n’est ni un élément ni une citation tant que la personne qui écrit n’en fait
  pas une. Tous les mots qui s’accordent avec lui sont au masculin :
  « Nouvel extrait », « Non classés », « Utilisé dans », « Recueilli »,
  « Non consulté », « Pas encore placés ».
- **stack** → la **pile** (féminin) : des extraits dans l’ordre, avec des piles
  dedans, qui entre dans une carte comme éléments. Les commandes : **Stack** →
  **Empiler** (infinitif, comme les autres commandes), **Take apart** →
  **Dégrouper** (le verbe de *grouper* et *dégrouper* des logiciels de
  dessin), **Put in a stack** → **Mettre dans une pile**, **Take out of the
  stack** → **Sortir de la pile**. Pas « collection », qui est le mot de la
  bibliothèque pour un groupe de références ; pas « groupe » ni « paquet » ;
  pas « tas », qui dit le désordre.
- **box** → ne se dit plus depuis 0.3.1 : l’anglais dit **folder**, et le
  français le **dossier** (masculin) : où les extraits se rangent, une
  surface où les placer ou une liste ; un dossier reçoit ce qui vient de
  l’extérieur (« Aucun extrait dans ce dossier », « Nouveau dossier », « Nom
  du dossier », « L’extrait qu’il contient va dans… »). « Boîte » était le
  mot d’avant, et celui du carnet. Ce n’est pas la boîte d’un diagramme (un
  élément dessiné), qui n’a pas de mot dans l’interface.
- **card** (ce qui se dessine sur la surface : un extrait ou une pile) →
  **pas de mot** : « carte » est la carte mentale. Là où l’anglais dit *card*
  (*Go from one card to the next*), on dit « un extrait ou une pile ».
- **From** / **About** (les deux listes sous un extrait) → **Provenance** /
  **À propos**, chaque ligne un nom et une valeur : **Recueilli**, **Recueilli
  par**, **Arrivé** (la manière dont il est arrivé : **Écrit ici**, **Collé**,
  **Sélection dans Firefox**, **Photographié**, **Importé**…), **Appareil**,
  **Programme**, **Application**, **Appareil photo**, **Taille** (en pixels),
  **Orientation** (*Turned*), **Légende**, **Auteur**, **Publication**, **Site**,
  **Langue**, **DOI**, **Adresse des mots**, **Adresse de l’image**. *Collected*
  et *collected by* sont **recueilli** et **recueilli par**, comme le texte
  d’accueil le dit déjà (« Recueillez ici… »).
- **Kind** (le type d’un extrait, dans les filtres) → **Type** : **Tous**,
  **Texte**, **Image**, comme *kind* ailleurs.
- **Without its details** (une copie d’une image sans ce que son fichier dit
  de lui-même : où et quand elle a été prise, avec quoi, par qui) → **Sans
  ses détails** ; dans le nom d’une copie, « planche (sans détails).jpg »,
  invariable, comme « (réduite) » et « (modifiée) ».
- **Make a PDF** / **Make text of it** → **Créer un PDF** / **En faire du
  texte** ; un PDF ou un extrait de texte « a été créé » (comme un projet).
- **Names begin with** → **Les noms commencent par** (le préfixe des noms
  d’extraits sans nom, dont le reste est l’heure).
- **Put in as a quotation** → **Mettre comme citation** : la commande qui fait
  d’un extrait de texte une citation ; un extrait n’en est pas une avant.

## Les fichiers de la bibliothèque, la disposition, la surface, les images scindées (0.3.1)

Ces mots remplacent, là où ils diffèrent, ceux de plus haut.

- **type** (d’un fichier, d’un extrait, d’une référence) → **type**, jamais
  *genre* : **File type** → **Type de fichier**, **All types** → **Tous les
  types**, **By type** → **Par type**. Les détails d’un fichier : **File
  details** → **Détails du fichier**, **File size** → **Taille du fichier**,
  **Resolution** (ce qui s’appelait *Pixels*) → **Résolution**, **Description**
  (ce qui s’appelait *Ce qu’il montre, en mots*) → **Description**.
- **sort** (la liste des fichiers, des références, des projets, des
  extraits) → **Trier** ; **By name** / **By reference** / **By date added** /
  **By size** / **By author** / **By year** / **By title** → **Par nom** / **Par
  référence** / **Par date d’ajout** / **Par taille** / **Par auteur** / **Par
  année** / **Par titre** ; le sens : **A to Z** → **De A à Z**, **Newest
  first** → **Les plus récents d’abord** (**récentes** pour les références,
  **plus anciens** pour **Oldest first**).
- **the files of Snippets** (les fichiers que seuls les extraits gardent, en
  haut de la liste) → les **fichiers des extraits** : **Shown** / **Left out**
  / **Only these** → **Affichés** / **Laissés de côté** / **Seulement
  ceux-ci**.
- **made smaller** (un PDF dont les images sont rendues moins denses) →
  **réduire la taille** : « Réduire la taille… », « Réduire la taille de
  « X » », « Taille réduite : 12 Mo → 4 Mo », « La taille de « X » n’a pas pu
  être réduite » ; la copie qui en est faite est **réduite**, comme plus haut
  (« planche (réduite).jpg »). **Resolution, in dots to the inch** →
  **Résolution, en points par pouce** ; **As it is** → **Comme à l’origine** ;
  **Quality** → **Qualité** (**Haute**, **Moyenne**, **Basse**) ; **Colour** /
  **Grey** / **Black and white** → **Couleur** / **Gris** / **Noir et blanc**.
  Pas « compresser » ni « alléger », qui disent autre chose à qui lit.
- **find its reference** (la référence d’un fichier cherchée auprès des
  services, par ce qui est lu dans le fichier ou par son titre) → **Trouver sa
  référence…** ; ce qui est trouvé est une **proposition** (**Propositions**) que
  la personne qui écrit prend ou laisse ; **Given to** → **Attribué à** (verbe
  *attribuer*, comme plus haut) ; **Searched for** → **Cherché**.
- **unclutter a file** (ce qu’un PDF contient en plus de ses pages : commentaires,
  liens, signets, fichiers joints, formulaires, scripts, vignettes, ce que le
  fichier dit de lui-même) → **Nettoyer le fichier…** ; la copie est « une copie
  de « X » **sans**… » ; **markings** → les **annotations**, **thumbnails** → les
  **vignettes**.
- **title page** → la **page de titre** (voir plus haut, *Front page*).
- **arrangement** (la page divisée en cadres, dans l’Aspect et dans les
  propriétés d’un élément) → la **disposition** ; jamais « mise en page »,
  ni « modèle ». **frame** → le **cadre** (un cadre de la disposition, comme
  un cadre de texte en composition) ; **Split across** / **Split down** →
  **Diviser en largeur** / **Diviser en hauteur** (deux cadres côte à côte,
  ou l’un sous l’autre) ; **Join** → **Fusionner**, comme pour les extraits
  et les éléments ; **More than fits** → **Plus que ce qui tient**.
- **surface** → la **surface** (où les extraits et les piles, ou les éléments,
  se posent comme des cartes) ; il n’y a pas de mot pour *card* (voir plus
  haut), ni pour *pile* au sens de ce qui n’a pas de place à soi sur la
  surface, que le français ne dit que par son titre, **Non placés**. **Spread
  out** → **Étaler** (« Étaler sur la surface ») ; **Remove from surface** →
  **Retirer de la surface** ; **Take out of the stack** → **Sortir de la pile**.
  « Pile » reste le mot de *stack*.
- **where it came from** (les sources d’un élément et ce qu’on en sait) →
  **la provenance** : « D’où il vient… », « Inclure la provenance des choses ».
- **earlier versions** (d’un projet) → **versions antérieures**, comme plus
  haut : « Tel qu’il était, il se trouve parmi ses versions antérieures. »
- **split** (une image coupée en deux le long d’une ligne) → **scinder** :
  « Scinder », « Scinder les pages… », comme *Vue scindée* ; **the fold**
  (le milieu d’une double page) → le **pli** ; **cut away** (une bande retirée
  le long de la ligne) → **Couper** (**Rien**, **Un peu**, **Plus**) ;
  **Straighten** → **Redresser** (« Redresser chaque page »).
- **a part of the screen cut** → une partie de l’écran **découpée** :
  **Cut from the screen** → **Découpé de l’écran** ; pas « capturée ».
- **Collected** (le titre de la première place du téléphone) → **Recueillis**
  (les extraits recueillis, au pluriel, comme un titre de liste) ; **Not sent**
  → **Non envoyé** (la marque d’un extrait) ; l’application s’appelle
  *Glaukopis snippets* et son nom n’est dans aucun message.

## Les noms qui ne se traduisent pas

Glaukopis ; Pandoc, Typst, Tesseract, Hunspell, LaTeX, LuaLaTeX, BibLaTeX,
Zotero, CSL, Markdown, Org ; les noms de formats de fichier (DOCX, ODT, PDF,
EPUB, RTF, HTML, SVG, PNG) ; les noms de polices ; les noms de styles de
référence (APA, Chicago, MLA) ; DOI, ISBN, ISSN, ORCID, arXiv, URL ; les noms
des projets dont Glaukopis est fait, et de leurs licences.
