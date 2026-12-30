# Les mots de Glaukopis en français

Ce fichier dit quel mot français est choisi pour chaque mot propre à
l’application (voir `locales/GLOSSARY.md`), et comment on s’adresse à la
personne qui écrit. Un mot choisi ici est le même dans tous les fichiers.
Il dit ce qui vaut pour 0.4.0 ; les choix d’avant sont dans l’historique du
fichier.

## La forme d’adresse

- **Vous**, partout où il faut s’adresser à la personne : « Sélectionnez du
  texte… », « vos mots ». Jamais « tu ».
- **Les commandes à l’infinitif**, comme le font les logiciels en français :
  « Enregistrer », « Supprimer », « Composer à partir d’ici ». Les boutons,
  les menus et les éléments de la palette sont des infinitifs ; les onglets,
  les champs et les titres sont des noms.
- Les indications (`.hint`) et les messages peuvent être des phrases
  entières, à l’indicatif ou à l’impératif de politesse.
- Les mots de recherche (`.also`) sont des synonymes que l’on taperait en
  français, sans majuscule, séparés par des virgules.

## La typographie

- Les guillemets français « … », avec une espace fine insécable (U+202F)
  à l’intérieur : « { $name } ».
- Une espace fine insécable (U+202F) avant `;` `:` `!` `?` et `%`.
- L’apostrophe typographique ’ ; les points de suspension `…` ; le tiret
  demi-cadratin « – » pour les intervalles, le tiret cadratin « — » pour
  les incises.
- Les formes du pluriel : `one` (0 et 1), `many` (le million et au-delà,
  que la vérification exige) et `other`. La forme `many` s’écrit comme
  `other`.
- Un nom que le programme met dans la phrase (`{ $level }`, `{ $style }`)
  ne doit jamais demander un accord ni une élision : « Titre de chaque
  { $level } », « { $name } : nom », et non « Titre de { $level } ».
- Les touches comme un clavier français les nomme : Ctrl, Maj, Alt,
  Entrée, Suppr, Échap, Retour arrière, Tab, Espace, Début, Fin,
  Page préc., Page suiv., Inser, flèches ← ↑ → ↓ (Alt+Maj+↑).
- Les tailles de fichier en **Mo** et **Go** ; **dpi** → **ppp**.

## Le travail

- **document** → le **document** : un travail, un seul arbre d’éléments, dont
  l’élément du haut porte le nom. Il s’appelait *projet* jusqu’à 0.4.0 : ce mot
  ne se dit plus, sinon des projets de logiciels dont Glaukopis est fait.
  Jamais d’un fichier : ce qu’on importe et ce qu’on exporte est un **fichier**.
- **document file**, **Glaukopis file** → le **fichier de document**, le
  **fichier Glaukopis**
- **tree** → l’**arbre**
- **map** → ne se dit plus : la vue est le **diagramme**, et ce qui se crée est
  un **document** ou un **élément**. Ne reste que **mind map** → la **carte
  mentale**, le fichier d’un autre logiciel.
- **element** → l’**élément** ; **sub-elements** → les **sous-éléments** ;
  **sibling element** → **élément de même niveau** ; **the element in view** →
  l’**élément affiché** ; **the centre** → le **centre**
- **the diagram** → le **diagramme** ; **the text** → le **texte** (la vue
  « texte ») ; **Pages** → les **pages**, la troisième vue
- **passage** → le **passage**
- **kind** (d’un paragraphe, de mots) → le **type**, toujours dit en entier là
  où il pourrait se confondre : **type de paragraphe**, **type de mots**. Seul
  (« Créer un type… »), il ne se dit que dans leurs menus. Un type est un sens,
  jamais une apparence. Trois choses à ne pas mêler :
  - **document type** → le **type de document**, **toujours en entier**, aussi
    là où l’anglais dit *type* seul : « un type de document à vous » ;
  - **type** d’un fichier ou d’une référence → **type de fichier**, **type** ;
  - **part** → la **partie** : ce qu’un élément est dans le document (un
    chapitre, une dédicace, une annexe). Jamais *type* d’un élément.
- **label** (d’un élément, un nom et une couleur) → l’**étiquette**
- **level** → le **niveau** ; **set as** → **définir comme**
- **title block** → le **bloc de titre**, jamais *page de titre*
- **typeset** → **composer**, la **composition** ; **Typeset from here** →
  **Composer à partir d’ici** (la commande), **Composé à partir d’ici** (le
  signe) ; **what is typeset** → ce qui est composé
- **printed** / **not printed** → **imprimé** / **non imprimé** ; **shown** /
  **not shown** (un nom, un numéro) → **affiché** / **non affiché**
- **look** → l’**aspect** : comment un type de paragraphe, une partie ou un
  document se présente. Pas « mise en page », qui ne reste que pour la
  disposition d’une page lue par l’OCR.
- **style** → le **style** : le **style de référence** (citations et
  bibliographie) et, à côté des pages, le **style de texte**.
- **choice** / **option** (d’un type de document) → le **choix** / l’**option**
- **Document properties** → **Propriétés du document** ; d’un élément,
  **Propriétés** ; **details** → les **informations** ; les parties de cette
  fenêtre, à gauche → les **rubriques**
- **requirements** → les **exigences** ; **limit** → la **limite** ;
  **checklist** → la **liste de contrôle**
- **export** → **exporter** ; **import**, **bring in**, **take in** →
  **importer** (le français n’a pas de mot courant plus simple)
- **convert** → **convertir** ; **an earlier version** → une **version
  antérieure** ; **a later version** → une **version plus récente**
- **progress** → l’**avancement** ; **status** → l’**état**

## Les pages

- **box** → le **cadre**, le mot de Writer et de Scribus : **cadre de texte**,
  **cadre d’image**, **cadre d’élément**. Pas « bloc » (InDesign), qui est pris
  par le bloc de titre, ni « boîte ». Sa **border** est donc la **bordure**.
- **Only in boxes** → **Seulement dans des cadres**
- **running text** → le **texte courant** ; **Main text** → le **texte
  principal** ; **Loose elements** → **Éléments isolés** ; **New texts in** →
  **Nouveaux textes dans**
- **design** (d’une page) → le **gabarit**, le mot d’InDesign ; **Custom** →
  **Personnalisé**
- **adjust** → **ajuster** ; **adjusted by hand** → **ajusté à la main** ;
  **fix** / **fixed** → **fixer** / **fixé** ; **Reset** → **Réinitialiser** ;
  **Applies to** → **S’applique à**
- **tie** → l’**attache**, **attacher**, **détacher** ; elle **tient** ou **ne
  tient pas** ; **in step with** → **en parallèle avec**
- **left over** (dans un cadre plein) → **de trop**
- **facing pages** → les **pages en regard** ; **right-hand page** → la **page
  de droite** ; **spine** → le **dos** ; **fold** → le **pli** ; **panel** (d’un
  dépliant) → le **volet** ; **leaflet** → le **dépliant**
- **margins** : **intérieure**, **extérieure**, **du haut**, **du bas**, **de
  gauche**, **de droite** ; **inset**, **room inside** → l’**espace
  intérieur** d’un cadre, la marge intérieure étant celle de la page, près du dos
- **page size** → le **format de page** ; **orientation** : **portrait**,
  **paysage**
- **header** / **footer** → l’**en-tête** / le **pied de page** ; **running
  head** → le **titre courant**
- **bleed** → le **fond perdu** ; **crop marks** → les **traits de coupe** ;
  **fold marks** → les **traits de pliage** ; **overprint** → la
  **surimpression** ; **knockout** → la **défonce** ; **spot colour** → le **ton
  direct** ; **press** → la **presse** ; **output profile** → le **profil de
  sortie** ; **coated paper** → le **papier couché**
- **booklet** → le **livret** ; **sheet** → la **feuille** ; **paper weight** →
  le **grammage**
- **line spacing** → l’**interligne** ; **kerning** → le **crénage** ; **letter
  spacing** → l’**interlettrage** ; **hyphenation** → la **césure**, et une
  **coupure** pour chaque mot coupé ; **justification** → la **justification** ;
  **baseline grid** → la **grille de base**
- **drop cap** → la **lettrine** ; **pull quote** → l’**exergue** ; **run-in
  heading** → le **titre dans la ligne** ; **hanging indent** → le **retrait
  suspendu** ; **first-line indent** → le **retrait de la première ligne**
- **left** / **right indent** → le **retrait à gauche** / **à droite**
- **set of choices** (pour un fichier exporté) → le **préréglage**
- **weight** (d’une police) → la **graisse** ; **swashes** → les **lettres
  ornées** ; **lining** / **old-style figures** → les chiffres **alignés** /
  **elzéviriens** ; **tabular figures** → les **chiffres tabulaires**
- **text wrap** → l’**habillage** ; **background** → le **fond** ; **line**,
  **rule** (d’un tableau, des notes) → le **filet** ; **gradient**, **shading**
  → le **dégradé** ; **corners** → les **coins**
- **header row** → la **ligne d’en-tête** ; **banded rows** → les **lignes
  alternées**
- **contents** → la **table des matières** ; **entry** → l’**entrée** ; **tab**
  (dans une ligne) → la **tabulation**
- **zoom in** / **zoom out** → **agrandir** / **réduire** ; **Fit the width** →
  **Ajuster à la largeur** ; **Actual size** → **Taille réelle**

## Les numéros et les champs

- **numbering** → la **numérotation** ; **saved numberings** → les
  **numérotations enregistrées** ; **number** → le **numéro** ; **numbered** →
  **numéroté** ; **Begin again** → **Recommencer** ; **turned off** →
  **désactivé** ; **places** (dans le texte) → les **endroits**
- **field** → le **champ** ; **count** → le **numéro d’ordre** : *Figure 3*,
  *Planche 3*. Pas « compteur », qui dit l’outil et non le numéro.
- **annotation** → l’**annotation**, des mots dans la marge

## Références et citations

- **the library** → ne se dit presque plus : **vos références**, « parmi vos
  références » ; **your files** → **vos fichiers**. « Bibliothèque » reste pour
  celles de Zotero et des catalogues.
- **reference** → la **référence** ; **collection** → la **collection** ;
  **attachment** → le **fichier joint**
- **assign** → **attribuer** (un fichier à une référence) ; **the
  going-through** → le **passage en revue**, **passer en revue**
- **note** → la **note** (sur une référence, de bas de page, de fin)
- **citation** → la **citation** ; **cite** → **citer** ; **locator** → le
  **repère** (page, chapitre, vers, ligne)
- **lookup** → la **recherche en ligne** ; **record** → la **notice**
- **loose citations** → les **citations non liées**
- **match** → la **correspondance** (certaine, probable, possible)
- **reference manager** → le **logiciel de gestion bibliographique**
- **duplicates** → les **doublons** ; **merge** → **fusionner**
- **bibliography** → la **bibliographie**

## Ce qui vient de l’extérieur

- **Inbox** → la **Boîte de réception**, avec une majuscule ; un de ses
  dossiers **reçoit**
- **Quick document** → le **document rapide**
- **surface** → la **surface** ; **card** → la **fiche** (la fiche que l’on
  étale sur une table ; « carte » est la carte mentale) ; **Gather** →
  **Rassembler** ; **Expand** / **Collapse** → **Déplier** / **Replier**
- **Snippets**, **snippet**, **stack** → les **Extraits**, l’**extrait**, la
  **pile** : seulement là où ce que contenait une version antérieure est
  converti, et **New snippet** au téléphone → **Nouvel extrait**
- **collected** → **recueilli** ; **a part of the screen cut** → une partie de
  l’écran **découpée**

## Mots et marques

- **foreign words** → les **mots étrangers** ; **title of a work** → le **titre
  d’œuvre** ; **term** → le **terme** ; **mention** → la **mention**
- **highlight** → le **surlignage** ; **surligner**
- **marks** → les **marques** : italique, gras, petites capitales, souligné,
  **exposant**, **indice**, barré, code ; **formatting marks** → les
  **caractères invisibles**
- **stage direction** → la **didascalie** ; **speech** → la **réplique** ;
  **speaker** → le **locuteur** (le type de paragraphe) ; **scene heading** →
  l’**intitulé de scène**
- **page break**, **column break**, **line break** → le **saut de page**, le
  **saut de colonne**, le **saut de ligne**
- **language tag** → le **code de langue** ; **script** → l’**écriture** ;
  **non-breaking space** → l’**espace insécable** (féminin)
- **set by hand** → **réglé à la main** ; **Clear formatting** → **Effacer la
  mise en forme** ; **indent** / **outdent** → **augmenter** / **diminuer le
  retrait**

## Images, tableaux et formules

- **image** → l’**image**, aussi dans un texte, et là où le nom du message dit
  `picture` ou `figure`
- **figure** → la **figure** : seulement ce qu’une légende appelle ainsi
  (*Figure 1*, *Liste des figures*)
- **caption** → la **légende** ; **table caption** → la **légende de tableau** ;
  **description** → la **description** (d’une image, pour qui ne la voit pas)
- **cross-reference**, **pointer** → le **renvoi** ; **target** → la **cible**
- **table** → le **tableau** ; **formula** → la **formule** ; **equation** →
  l’**équation** ; **placing**, **placement** → le **placement**, la
  **position**
- **metadata** → les **métadonnées** ; « planche (sans métadonnées).jpg »
- **edited** / **smaller** (dans le nom d’un fichier) → **modifiée** /
  **réduite** ; **split** (une image) → **scinder** ; **Straighten** →
  **Redresser** ; **Crop** → **Recadrer** ; **Turn** → **Tourner** ; **Flip** →
  **Retourner**
- **thumbnails** → les **vignettes** ; **SVG, a drawing** → **un dessin**

## Temps, commentaires, historique, partage

- **timeline** → la **frise chronologique** ; **lane** → le **couloir** ; **time
  stamp** → la **datation** ; **when** → **Quand** ; **chronology** → la
  **chronologie**
- **comment** → le **commentaire** ; **reply** → **répondre** ; **resolve** /
  **resolved** → **résoudre** / **résolu** ; **reopen** → **rouvrir**
- **history** → l’**historique** ; il est **tenu** ou non ; **changes** → les
  **modifications** ; **review** → la **révision** ; **accept** / **reject** →
  **accepter** / **rejeter**
- **sharing** → le **partage** ; **join** → **rejoindre** ; **leave** →
  **quitter** ; **owner** → le **propriétaire** ; **members** → les **membres** ;
  **Stop sharing** → **Cesser de partager**
- **chat** → la **discussion** ; **message** → le **message**
- **association** → l’**association** ; **arrow** → la **flèche**
- **synchronization** → la **synchronisation** ; **device** → l’**appareil** :
  un ordinateur ou un téléphone. *Ordinateur* seulement là où l’anglais dit
  *computer*.
- **contributor** → le **contributeur** ; **role** → le **rôle** : **Auteur**,
  **Éditeur scientifique**, **Traducteur**, **Illustrateur**. « Éditeur » seul
  est le *publisher*. **Edited by** → **Édité par** ; **Anonymize** →
  **Anonymiser**

## Lecture et vérification

- **spelling** → l’**orthographe** ; **dictionary** → le **dictionnaire** ;
  **misspelling** → le **mot mal orthographié** ; **suggestion** → la
  **suggestion**
- **OCR** reste OCR ; **reading text** → la **lecture du texte** ; **scan** → la
  **numérisation**, **scanned** → **numérisé** ; **made searchable** → rendu
  **interrogeable** ; **unreadable** → **illisible**
- **confidence** → la **confiance** ; **unsure words** → les **mots
  incertains** ; **Gothic type** → les **caractères gothiques** ; **Fraktur
  model** → le **modèle Fraktur**
- **language package** → le **paquet de langue**
- **search** / **replace** → **rechercher** / **remplacer** ; **found** →
  **trouvé** ; **No matches** → **Rien trouvé** ; **Match case** → **Respecter la
  casse**

## L’interface

- **the row at the top** → la **barre** du haut ; **the list** → la **liste** (à
  gauche : Documents, Références, Fichiers) ; **Start screen** → l’**écran
  d’accueil**
- **the panel at the side**, **pane** → le **volet** ; **the document pane** → le
  **volet du document**
- **side** → le **côté** (une moitié de la vue scindée) ; **Split view** → **Vue
  scindée** ; **beside** → **à côté** ; **the path** → le **chemin**
- **the palette** → la **palette** ; **Commands** → **Commandes** ; **the writing
  tools** → les **outils d’écriture** ; **keyboard shortcuts** → les **raccourcis
  clavier**
- **fold** / **unfold** → **replier** / **déplier** ; **enter** → **entrer** ;
  **up** → **remonter**
- **tab** (d’un document, d’une fenêtre) → l’**onglet** ; **bookmark** → le
  **signet** ; **the viewer** → la **visionneuse**
- **settings** → les **réglages** ; **data folder** → le **dossier des données** ;
  **trash** → la **corbeille**, d’où l’on **ramène** ; **default** → **par
  défaut** ; **location** (d’un programme) → l’**emplacement**
- **sort** → **trier**, **Par nom**, **Par date d’ajout**… ; **Newest first** →
  **Les plus récents d’abord** ; **Top level** → **Premier niveau**
- **left out** → **laissé de côté**
- **select** → **sélectionner** ; **choose**, **pick** → **choisir** ; **press**
  → **appuyer sur** (un bouton, une touche), et **cliquer sur** (une chose des
  pages) ; **drag** → **glisser** ; **drop** → **déposer**
- **Make** → **Créer** ; **Remove** → **Retirer** ; **Delete** → **Supprimer** ;
  **Keep** → **Garder** ; **Edit** → **Modifier** ; **More** → **Plus** ;
  **Dismiss** (une remarque) → **Ignorer**
- **credits** → les **crédits**

## Les cartes mentales d’autres logiciels

Dites comme l’interface française de ces logiciels les dit : **clouds** → les
**nuages** ; **summaries** → les **résumés** ; **boundaries** → les **limites** ;
**hyperlinks** → les **liens** ; **icons** → les **icônes**, les **marqueurs**
(XMind) ; **attributes** → les **attributs** (« Kind », « Time » et « Left out »
gardent leur nom anglais dans toutes les langues) ; **labels** → les
**étiquettes**.

## Les noms qui ne se traduisent pas

Glaukopis ; Pandoc, Typst, Tesseract, Hunspell, LaTeX, LuaLaTeX, BibLaTeX,
Zotero, CSL, Markdown, Org ; Freeplane, FreeMind, XMind, OPML ; les noms de
formats de fichier (DOCX, ODT, PDF, PDF/A, PDF/X, EPUB, RTF, HTML, SVG, PNG) ;
les noms de polices ; les noms de styles de référence (APA, Chicago, MLA) ; DOI,
ISBN, ISSN, ORCID, arXiv, URL ; les noms des projets dont Glaukopis est fait, et
de leurs licences.
