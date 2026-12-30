# Le parole di Glaukopis in italiano

Le scelte fatte per la traduzione italiana, da tenere uguali in ogni file.
Il senso di ciascuna parola è in `locales/GLOSSARY.md`.

## Come ci si rivolge a chi scrive

- **Il tu**, come fa oggi il software in italiano (Apple, Microsoft, GNOME):
  «Seleziona del testo e premi Ctrl+Alt+C». Dove si può, la frase è
  impersonale («Il progetto non si è potuto aprire»), e si dà del tu solo
  dove serve. Mai il lei, mai il voi.
- **I comandi** (pulsanti, voci di menu, voci della tavolozza) sono
  all'imperativo di seconda persona, come in tutto il software italiano:
  «Salva», «Annulla», «Chiudi», «Elimina», «Porta dentro…». L'infinito
  («Salvare») in italiano non si usa sui pulsanti.
- **I suggerimenti** (`.hint`) e i messaggi sono frasi piane, senza punto
  finale quando sono una sola frase, come in inglese.
- **Virgolette**: «…» per le citazioni e per i nomi messi fra virgolette
  («{ $name }»); “…” solo dentro una frase già fra caporali.
- **Tasti**: Ctrl, Maiusc, Alt, Invio, Canc, Esc, Tab, Spazio, Fine, Home
  (la tastiera italiana scrive così; Cmd su Mac).
- **Plurali**: `[one]`, `[many]` e `*[other]`. Il controllo chiede anche
  `[many]`, la forma italiana dei milioni (1 000 000 → «un milione di»);
  siccome il programma scrive il numero in cifre, il testo di `[many]` è
  lo stesso di `[other]`.
- **Puntini**: il carattere `…`, non tre punti.
- **I tempi della linea del tempo**: il programma (`src/lib/project/model/time.ts`)
  legge per ora solo le forme inglesi e norvegesi (`431 BC`, `May 1453`,
  `5th century BC`, `5 years`), non `a.C.`, `maggio`, `V secolo`, `anni`. I
  suggerimenti e i segnaposto di `timeline.ftl` mostrano perciò le forme
  inglesi; `when-bc`, che serve solo a scrivere le etichette dell'asse, è
  «a.C.». Quando il programma leggerà l'italiano, si cambino
  `timeline-dates-hint`, `when-hint-dates`, `when-time-placeholder` e
  `when-margin-placeholder`.

## Le parole della 0.4.0 (2026-12-30): valgono sopra ogni altra riga

Questa sezione dice le parole di oggi. Le altre sezioni, più sotto, valgono dove
non dicono altro; le loro righe su *project*, *map*, *template*, *layout* e sul
frontespizio come *title page* raccontano com'era.

| inglese | italiano | note |
| --- | --- | --- |
| document | documento | un lavoro intero, un albero di elementi: ciò che fino alla 0.3.3 era «il progetto». Mai di un file: un file si porta dentro o si esporta, ed è «un file» |
| map | — | non c'è più: «il diagramma» per la vista, «il documento» o «gli elementi» per ciò che si fa. Resta «mappa mentale», il file di un altro programma |
| library | — | non si nomina più: «i tuoi riferimenti», «i file»; resta «biblioteca» solo in Zotero e nei campi di un riferimento |
| kind | tipo di paragrafo, tipo di parole | ciò che un paragrafo o delle parole *sono*. Sempre detto per intero dove potrebbe confondersi; «Tipo» da solo soltanto accanto al paragrafo di cui si parla. Non «genere», che per le parole è il genere grammaticale |
| type | tipo di file, tipo di documento, tipo (di un riferimento) | detto per intero |
| part | parte | ciò che un elemento è nel documento: capitolo, abstract, copertina. Non più «tipo di elemento» |
| level, Levels, Other parts | livello, Livelli, Altre parti | Parte, Capitolo, Sezione; e le parti che non sono livelli |
| label (of an element) | etichetta | un nome e un colore propri di chi scrive, che non cambiano nulla di ciò che si stampa; fino alla 0.3.3 «tipo» di elemento |
| words (of an association) | parole | ciò che si dice di un'associazione; non più «etichetta» |
| Inbox | In arrivo | la cartella che c'è sempre, con la maiuscola: «Aggiunto a In arrivo», «nella cartella In arrivo». Non «Posta in arrivo», che è della posta |
| receive (a folder) | riceve | la cartella di In arrivo in cui arriva ciò che viene da fuori: «Ricevi qui», «Riceve» |
| Quick document | Documento rapido | la finestra piccola in cui si scrive una cosa sola, che va in In arrivo |
| surface, Surfaces | tavolo, Tavoli | una cosa a sé accanto ai documenti; «Togli dal tavolo» |
| card | cartellino | ciò che sta su un tavolo |
| gather | raggruppare, Raggruppa | sotto un nuovo elemento |
| Snippets, snippet, stack | Ritagli, ritaglio, pila | solo nelle parole della conversione, al primo avvio |
| convert | convertire | ciò che ha scritto una versione precedente |
| device | dispositivo | come prima |
| typeset, Typeset from here | impaginare, Impaginato da qui | lo stato di un elemento impaginato da solo, nel menu (con la spunta) e come segno; «ciò che è impaginato». «Composizione delle pagine…» resta ciò che si dice mentre le pagine si fanno |
| printed, not printed | stampato, non stampato | di un elemento; del suo nome si dice «Mostrato», «Non mostrato» |
| design (of the pages, of a page) | impaginazione | le cornici di una pagina, il loro posto e il loro aspetto; «Nuova impaginazione». La parola era del *layout*, che ora si dice «Aspetto» |
| look | aspetto | come prima |
| box | cornice | un posto su una pagina che mostra qualcosa, come nei programmi di impaginazione: «cornice di testo», «cornice per immagine», «cornice per elemento». Non «riquadro», che è il *pane*. Anche la *frame* di Word e di Writer è «cornice» |
| Only in boxes | Solo nelle cornici | detto di un elemento |
| Loose elements | Elementi sciolti | il nome proposto per l'elemento che accoglie i nuovi testi delle cornici |
| running text; main text | testo corrente; testo principale | |
| target (of a cross-reference) | destinazione | |
| cross-reference | rimando | come prima |
| field | campo | un nome o un numero che segue ciò che dice |
| count (the field) | numero progressivo | «Figura 3»: quanti ce ne sono stati finora |
| caption; table caption | didascalia; didascalia della tabella | anche l'interruttore di tutte e tre (immagine, tabella, equazione) |
| image | immagine | un'immagine nel testo è «immagine», mai «figura»; «figura» solo nelle parole della didascalia e nell'indice delle figure |
| heading | titolo | di un elemento, sulla pagina; «riga di intestazione» in una tabella |
| run-in heading | titolo in linea | il testo comincia sulla stessa riga |
| title block | blocco del titolo | non più «frontespizio», che resta la pagina di un libro in astratto |
| contents, entry | indice, voce | |
| numbering | numerazione | «Numerazioni salvate»; si accende e si spegne; un numero è «mostrato», una riga «numerata» |
| passage | passo | anche di ciò che una numerazione numera: Passi, Paragrafi, Righe, Righe sulla pagina, Punti |
| annotation; margin note | annotazione; nota a margine | |
| adjust, adjusted by hand | regolare, regolato a mano | sulle pagine |
| Applies to | Vale per | «Solo qui», «Ogni Citazione» |
| Reset | Ripristina | |
| tie, untie | aggancio, agganciare, sganciare | due parole di due testi che stanno sulla stessa pagina; «Tiene», «Non tiene» |
| in step with | di pari passo con | due testi |
| facing pages | pagine affiancate | «che si fronteggiano» dove si spiega |
| layers | piani | ciò che sta sopra e sotto in una pagina; «livelli» sono quelli del documento |
| choice, option | scelta, opzione | di un tipo di documento |
| page size | formato della pagina | la parola degli editori; «formato» da solo resta dei file |
| bleed | abbondanza | |
| crop marks, fold marks | segni di taglio, segni di piega | |
| overprint, knockout | sovrastampa, foratura | |
| spot colour | tinta piatta | |
| printing press, output profile | macchina da stampa, profilo di stampa | |
| booklet | opuscolo | |
| leaflet, panel, flap | pieghevole, anta, risvolto | |
| spine | dorso | |
| baseline grid | griglia di base | |
| kerning, hyphenation, drop cap | crenatura, sillabazione, capolettera | |
| ligatures, swashes | legature, svolazzi | |
| pull quote | citazione in evidenza | |
| running head; header, footer | testatina; intestazione, piè di pagina | |
| remark | osservazione | ciò che le pagine hanno da dire |
| reference manager | gestore di riferimenti | Zotero, Mendeley |
| metadata | metadati | ciò che un file dice di sé |

## Il lavoro

| inglese | italiano | note |
| --- | --- | --- |
| project (nelle versioni fino alla 0.3.3) | documento | fino alla 0.3.3 «progetto»; vedi sopra |
| tree | albero | l'albero degli elementi di un documento |
| go up, up to | risalire, risali a | all'elemento sopra: «Risali a «{ $name }»» |
| the element over this one | l'elemento sopra questo | |
| the owl | la civetta | la civetta di Atena, il segno di Glaukopis; non «gufo» |
| element | elemento | |
| the centre | il centro | |
| the diagram | il diagramma | la vista a scatole e linee |
| the text | il testo | la vista a testo corrente |
| passage | passo | «il passo selezionato», come si dice di un testo |
| kind | tipo | di paragrafo, di parole: un significato, mai un aspetto; mai di un elemento, che è una *parte* |
| look | aspetto | come un tipo è reso nel documento; gli aspetti stanno nell'impaginazione |
| format | formato | solo i formati di file: Word, PDF, LaTeX… («formato di file»). Mai più nel senso di impaginazione, anche dove l'inglese del core dice ancora *format* per un'impaginazione (`core-export.ftl`). «Formato» come nome del gruppo dei segni (`editor-format`) resta: è la formattazione delle lettere |
| pattern document | documento campione | il documento da cui Word e OpenDocument prendono gli stili; non «documento modello», che ora si confonderebbe con il modello |
| document settings | impostazioni del documento | la finestra del documento di un elemento |
| details | dettagli | titolo, autori, data, parole chiave, identificativi |
| front matter | parti iniziali | ciò che sta prima del testo |
| back matter | parti finali | ciò che sta dopo il testo |
| the cover | la copertina | |
| foreword, preface, afterword | prefazione, premessa, postfazione | parti (`parts.ftl`) |
| standfirst, blurb | sommario, quarta di copertina | parti (`parts.ftl`) |
| half title, title page | occhietto, frontespizio | parti fatte dall'applicazione (`template.ftl`) |
| requirement, requires | requisito, chiede | ciò che un modello chiede: parole, parole chiave, anonimato |
| checklist | lista di controllo | ciò che il modello chiede, contro ciò che l'albero contiene |
| in hand, puts in hand | a portata di mano | i tipi che un modello offre per primi |
| the Look panel | il pannello Aspetto | accanto all'anteprima; il suo titolo è «Aspetto». «Apri Aspetto» |
| Type (a part of the look) | Caratteri | la parte dell'aspetto e dell'impaginazione con font e dimensione; «Font» resta il nome del campo |
| changes (of a document over its layout) | modifiche | «Manoscritto · 2 modifiche» |
| style | stile | solo lo stile delle citazioni e della bibliografia; «stile di citazione» per *reference style*, come in `settings.ftl` e `style.ftl` |
| document | documento | |
| the manuscript | il manoscritto | come lo chiamano gli editori |
| the preview | l'anteprima | |
| export | esportare, esportazione | |
| bring in | portare dentro | un file si porta dentro e diventa un documento o i suoi elementi; i riferimenti da Zotero si *importano* |
| bring back | riportare, riportare indietro | dal cestino, dalla cronologia |
| document file | file di documento | un documento esportato come un solo file |

## Riferimenti e citazioni

| inglese | italiano | note |
| --- | --- | --- |
| the library | — | vedi sopra; dove serve ancora, «biblioteca», mai «libreria», che è il negozio |
| reference | riferimento | un'opera della biblioteca |
| work | opera | |
| collection | raccolta | |
| attachment | allegato | |
| the files of the library | i file della biblioteca | una vista a sé, accanto ai riferimenti; «file» è invariabile |
| the library's store | il deposito della biblioteca | dove stanno i file, come il deposito delle immagini |
| assign, unassigned | assegnare, non assegnato | un file a un riferimento |
| take in (files) | aggiungere, aggiunta | «Aggiunta di 3 file…», «Un file aggiunto» |
| going-through, go through | rassegna, passare in rassegna | dei file, delle citazioni sciolte |
| note | nota | la nota scritta su un riferimento |
| citation | citazione | |
| locator | luogo | «il luogo citato»: pagina, capitolo, verso |
| lookup, look up | ricerca in rete, cercare in rete | DOI, ISBN o parole del titolo |
| loose citations | citazioni sciolte | in un testo venuto da altrove, riconosciute ma non ancora legate a un riferimento della biblioteca; fino al 2026-10-12 «citazioni trovate» |
| made into citations | farne citazioni | quando una citazione sciolta è legata al suo riferimento |
| match | abbinare, abbinamento | una citazione sciolta a un riferimento |

## Parole e segni

| inglese | italiano | note |
| --- | --- | --- |
| foreign words | parole straniere | |
| title of a work | titolo di un'opera | |
| term | termine | |
| mention | menzione | la parola in quanto parola |
| highlight | evidenziazione, evidenziato | va in ogni documento |
| marks | segni | corsivo, grassetto, maiuscoletto, sottolineato, apice, pedice, barrato, codice |
| italics, bold | corsivo, grassetto | |
| small capitals | maiuscoletto | |
| underline | sottolineato | |
| superscript, subscript | apice, pedice | |
| struck through | barrato | |
| code | codice | |
| font | font | invariabile, come nel software italiano; «carattere» solo per le lettere |

## Immagini, figure, tabelle e formule

| inglese | italiano | note |
| --- | --- | --- |
| picture | immagine | il file |
| the store | il deposito | dove stanno tutte le immagini; «archivio» resta per gli archivi veri |
| caption | didascalia | |
| pointer | rimando | «vedi figura 2» |
| table | tabella | |
| formula, equation | formula, equazione | |
| placing | collocazione | dove sta una figura sulla pagina |
| width | larghezza | |

## Tempo, commenti, cronologia

| inglese | italiano | note |
| --- | --- | --- |
| timeline | linea del tempo | |
| lane | corsia | della linea del tempo |
| chronology | tavola cronologica | l'elemento con la tabella dei tempi; «cronologia» è presa dalla history |
| when | quando | il tempo che un elemento ha |
| span | periodo | un tempo con un inizio e una fine |
| comment | commento | |
| thread | discussione | |
| settle, settled | chiudere, chiuso | una discussione |
| history | cronologia | gli stati passati di un progetto |
| changes | modifiche | |
| review | revisione | |
| accept, reject | accetta, rifiuta | |
| sharing | condivisione | |
| working together | lavorare insieme | |
| join | entrare in | un progetto condiviso |
| member | membro | |
| owner | proprietario | |
| server | server | |

## Leggere e controllare

| inglese | italiano | note |
| --- | --- | --- |
| spelling | ortografia | |
| dictionary | dizionario | |
| own words | parole proprie | aggiunte al dizionario |
| reading text, OCR | lettura del testo, OCR | con Tesseract |
| made searchable | reso ricercabile | un PDF |
| language package | pacchetto linguistico | dizionari d'ortografia e dati di Tesseract, importati da un server |
| import (a language) | importare | da un server o da una cartella |
| script | alfabeto | greco, latino, cirillico: «l'alfabeto greco è letto insieme con quello latino» |
| styles of text (of a PDF) | stili di testo | come appare il testo che ricorre accanto al corpo; da non confondere con lo stile di citazione |
| search, replace | cerca, sostituisci | |
| found, what is found | i risultati, le occorrenze | |

## L'interfaccia

| inglese | italiano | note |
| --- | --- | --- |
| the rail | la barra | a sinistra: Progetti, Biblioteca, Immagini, Impostazioni |
| the panel at the side | il pannello laterale | |
| pane | riquadro | |
| the palette | la tavolozza dei comandi | |
| the writing tools | gli strumenti di scrittura | |
| fold, fold away | ripiegare | e «aprire» per il contrario; dal 2026-10-24, dove «Apri» starebbe accanto ad «Apri» (aprire un progetto), «dispiegare»: «Ripiega», «Dispiega» |
| settings | impostazioni | |
| data directory | la cartella dei dati | |
| trash | cestino | |
| folder | cartella | |
| key, shortcut | tasto, scorciatoia | |
| sheet of keys | il foglio dei tasti | |
| placeholder | segnaposto | |
| drag, drop | trascinare, lasciare | |
| select, selection | selezionare, selezione | |
| clipboard | appunti | |
| tab | scheda | |
| undo, redo | annulla, ripeti | |
| credits | riconoscimenti | «Riconoscimenti e licenze» |
| thing (folders and projects together) | cosa | «3 cose sono state spostate» |
| the log, a run | il registro, una sessione | ciò che Glaukopis dice di sé a ogni sessione |
| the home page | la pagina dei progetti | |
| the words of Glaukopis (words.ftl) | le parole di Glaukopis | un progetto di parole, per tradurle e correggerle; «file Fluent» |

## Nuovo nella 0.2.3 (2026-10-20)

| inglese | italiano | note |
| --- | --- | --- |
| what you are writing | che cosa stai scrivendo | il pulsante sopra l'anteprima e il titolo della scelta: «Che cosa stai scrivendo?»; ciò che il documento è, cioè il suo modello |
| the chooser (of what you are writing) | la scelta di che cosa scrivi | la finestra dei modelli; «selettore» no, è parola da informatici |
| About this document | Informazioni sul documento | la finestra delle impostazioni del documento di un elemento (dettagli, lingua, lista di controllo); fino al 2026-10-20 «Impostazioni del documento» |
| chip | cartellino | la piccola etichetta al bordo della pagina dell'anteprima che dice che cos'è una riga; non «etichetta», che è già delle citazioni e delle associazioni |
| name the lines | dare un nome alle righe | l'interruttore dei cartellini |
| running head | testatina | come già in `format.ftl` e `ocr.ftl` |
| header, footer (as places) | intestazione, piè di pagina | a sinistra, al centro, a destra; sulla prima pagina e sulle altre |
| the summary (of a reading) | il riepilogo | la finestra di una lettura come si apre: «Torna al riepilogo» |
| the pages (of a reading), the workbench | le pagine | «Guarda le pagine e provale…»; la striscia in alto e i tre riquadri |
| the strip | la striscia | delle pagine in piccolo |
| try a page, a page tried | provare una pagina, pagina provata | letta una volta con le impostazioni che valgono per essa: «Prova la pagina 40» |
| trial, Tried with | prova, Provata con | le prove di una pagina, tenute ed elencate |
| confidence | affidabilità | quanto Tesseract era sicuro: «Affidabilità bassa (73%)», «Affidabilità buona (85%)», «Affidabilità alta (93%)»; il numero con `%` attaccato, come negli altri file |
| unsure words | parole incerte | «89 parole incerte su 251» |
| read poorly | letta male | una pagina sotto l'80% |
| stretch | tratto | pagine lette con impostazioni proprie, mostrate come fasce sopra la striscia; «un tratto di pagine» |
| band | fascia | sopra la striscia |
| Gothic type | caratteri gotici | la stampa dei libri tedeschi e scandinavi di un tempo; *Fraktur* resta il nome del carattere |
| the Fraktur model | il modello Fraktur | il modello di Tesseract per i caratteri gotici; «modello» qui solo insieme con *Fraktur*, mai da solo, per non confonderlo con il modello di un documento |
| What the pages take | Che cosa prendono le pagine | il testo del PDF, una lettura di Tesseract, o la qualità del testo decide pagina per pagina |
| What is made of it | Che cosa se ne fa | scelto dopo la lettura |

## Nuovo dopo la 0.2.4 (2026-10-24)

| inglese | italiano | note |
| --- | --- | --- |
| the list (at the left) | l'elenco, l'elenco dei progetti | l'unico albero di tutti i progetti e le cartelle; come già `home-pane` |
| the start screen | la schermata iniziale | quando nessun progetto è aperto |
| side (of the window) | lato | ciascun lato tiene un progetto suo: «Chiudi questo lato», «Scambia i lati»; non «metà», non «pannello» |
| the path | il percorso | in cima a ciascun lato: dove sei nell'albero; «Altro del percorso» |
| Split view, Split | Vista divisa, Dividi | il pulsante che mostra due lati; fino al 2026-10-24 «Due affiancate» |
| the typesetting pane, Typesetting | il riquadro della composizione, Composizione | le pagine come Typst le compone, con la colonna Aspetto accanto; «composizione» come la composizione tipografica. Non «impaginazione», che è il layout, né «impaginato», che le starebbe troppo vicino |
| the document pane, Document | il riquadro del documento, Documento | riferimenti, immagini, commenti… del lato in uso |
| zoom, Fit the width | zoom, Adatta alla larghezza | «Zoom» resta il nome del pulsante; «Pagine più grandi», «Pagine più piccole» |
| marks of whitespace | segni degli spazi e dei paragrafi | ¶ ↵ e il cerchietto dello spazio unificatore; «segni» da soli restano corsivo, grassetto… (il menu `editor-marks`) |
| hard space | spazio unificatore | il termine tipografico italiano, come in Word e Writer |
| Document properties | Proprietà del documento | la finestra di ciò che il documento dice di sé; fino al 2026-10-24 «Informazioni sul documento» |
| document type | tipo di documento | ciò che il documento è, il suo modello: «Tipo di documento…», «Tipo di documento predefinito», «Parti del tipo di documento». Come in norvegese, «tipo» vale qui accanto a «tipo» di paragrafo e di parole |
| paragraph kind, words kind | tipo di paragrafo, tipo di parole | «Tipi di paragrafo», «Tipi di parole» |
| enter (an element) | entrare in | l'elemento diventa quello in vista: «Entra», «Entra accanto»; al posto di «Apri come mappa» |
| open beside | aprire accanto | «Apri accanto» |
| sub-elements | sottoelementi | gli elementi sotto un elemento: «Elimina con i sottoelementi», «Elimina e alza di livello i sottoelementi» |
| child element, sibling element | sottoelemento, elemento allo stesso livello | «Aggiungi un sottoelemento», «Aggiungi un elemento allo stesso livello»; non «figlio», «fratello», da informatici |
| fold, unfold | ripiegare, dispiegare | «Ripiega questo elemento», «Dispiega tutti i sottoelementi» |
| Time stamp | Datazione | quando un elemento è, un punto o un periodo: «Datazione…»; come la datazione di un fatto o di un'opera |
| image | immagine | ciò che l'inglese prima diceva *picture*; in italiano era già «immagine» |
| look chip | cartellino dell'aspetto | il cartellino (vedi sopra) che nomina una riga dell'anteprima e apre Aspetto su di essa |
| inline number | numero nel testo | un numero o un'etichetta in un punto della prosa (Stephanus, Bekker); fino al 2026-10-24 «segno di riferimento». Non «nel rigo», perché l'impaginazione può metterlo a margine |
| contributor | contributore | le persone di un documento, ciascuna con un ruolo; come nei sistemi editoriali delle riviste. Non «collaboratore», che è già di chi condivide un progetto (`sharing.ftl`, `project-left-out`) |
| role: Author, Editor, Translator | ruolo: Autore, Curatore, Traduttore | «curatore» come in «a cura di», non «editore», che è chi pubblica |
| Edited by, Translated by, Edited and translated by | A cura di, Traduzione di, A cura e traduzione di | parole che il documento stampa sul frontespizio (`document.ftl`) |
| Editors and translators | Curatori e traduttori | l'interruttore della prima pagina in Aspetto |
| Line numbering from here | Numerazione delle righe da qui | la finestra e la voce del menu del testo |
| Numbering of this line | Numerazione di questa riga | |
| Count the lines of, Every kind | Conta le righe di, Tutti i tipi | |
| Counted | Contata | della riga |
| Its number is shown: As the others are, Always, Never | Il suo numero è mostrato: Come per le altre, Sempre, Mai | |
| annotation | annotazione | ciò che sta nel margine accanto a una riga: un metro, il numero di un'altra edizione; «Annotazione nel margine destro» |
| Indentation step | Passo di rientro | la lunghezza di un passo di Tab |
| Begins where the line before ended | Comincia dove finisce la riga precedente | la seconda metà di un verso diviso fra due personaggi |
| Anonymize the front page | Rendi anonima la prima pagina | |
| A project of all the projects | Un progetto di tutti i progetti | al posto di «Una mappa dei progetti» |

## Nuovo dopo la 0.2.5 (2026-10-31)

| inglese | italiano | note |
| --- | --- | --- |
| a file in a view, the viewer | un file in una vista, la vista di un file | un lato della finestra mostra un file della biblioteca, un PDF o un'immagine, al posto di una mappa: «Mostra il file». L'interfaccia non nomina mai il visualizzatore: dice «il file», «la vista»; dove nelle note serve un nome, «la vista del file» |
| the view (of the window, as a place) | la vista | «Alla larghezza della vista», «Tutta l'immagine nella vista»; `files-view = Vista` è invece il menu che sceglie elenco o miniature, come `diagram-view` |
| tab, the tabs of a project | scheda, le schede del progetto | i file aperti accanto a un progetto, ciascuno al suo punto, come le schede di un browser: «Schede», «Le schede di { $name }», «Chiudi la scheda», «Chiudi le altre schede», «Riapri in una nuova scheda»; «Aggiungi alle schede di un progetto…»; «Le schede del progetto» nella Vista divisa |
| bookmark, Mark this place | segnalibro, Segna questo punto | un punto, una pagina, in un file, conservato con il file nella biblioteca: «Segnalibri», «Il nome del segnalibro», «Rinomina», «Togli» |
| contents (of a file) | indice | l'indice che il PDF porta con sé: «Segnalibri e indice», «Il file non ha un indice suo»; non «sommario», che è già una parte (`parts.ftl`) |
| drawn (pages) | disegnate | le pagine di un PDF si disegnano, come già in `core-ocr.ftl`: «Questa pagina non si è potuta disegnare» |
| locked (file) | chiede una password | «Il file chiede una password, e non si può mostrare» |
| zoom: As wide as the view, The whole image in the view | zoom: Alla larghezza della vista, Tutta l'immagine nella vista | «Zoom» resta il nome del pulsante; il numero con `%` attaccato, come negli altri file; «Zoom, in percentuale», «Scegli uno zoom» |
| Go to page | Vai alla pagina | il campo della barra |
| Page 3 of 271 | Pagina 3 di 271 | il numero che la pagina ha a stampa, se è un altro, dopo fra parentesi |
| Edit (an image), the image editor | Modifica, la modifica dell'immagine | il pulsante alla fine della barra di un'immagine; non «editor», che in italiano è il programma |
| Turn left, Turn right | Ruota a sinistra, Ruota a destra | di un quarto di giro |
| Flip sideways, Flip upside down | Specchia, Capovolgi | a specchio da sinistra a destra; sottosopra. Due parole piane e distinte, come nei visualizzatori d'immagini italiani; non «rifletti orizzontalmente/verticalmente», che confonde |
| Crop, Cut to w × h of W × H | Ritaglia, Ritagliata a w × h di W × H | il taglio dell'immagine, al femminile |
| Brightness, Contrast, Saturation | Luminosità, Contrasto, Saturazione | tre cursori da 0 a 200%, 100% com'è |
| As it was, Start again | Com'era, Ricomincia | un cursore riportato a 100%; tutto annullato |
| Keep as a new file, Kept as | Conserva come nuovo file, Conservata come | «conservare» come già di ciò che si dice di un'immagine (`figures-picture-not-kept`); l'immagine modificata è un nuovo file accanto al vecchio |
| Leave without keeping?, Leave | Uscire senza conservare?, Esci | della modifica |
| (edited), (edited 2); (smaller) | (modificata), (modificata 2); (ridotta) | messe nel nome del file prima dell'estensione: «tavola (modificata).jpg», «tavola (ridotta).jpg»; `core-pictures-edited` e `core-pictures-smaller` sono le parole sole, minuscole, senza parentesi, che aggiunge il programma; al femminile perché sono un'immagine, una copia |
| a smaller copy, Make a smaller copy | una copia più piccola, Fai una copia più piccola | di un'immagine troppo grande per essere modificata |
| a version (of a figure's image), Versions | una versione, Versioni | nel menu di una figura: l'originale e le copie ricavate da esso, ciascuna con la sua dimensione in pixel |
| SVG, a drawing | SVG, un disegno | il tipo di una figura che è un disegno; «un disegno non ha pixel da modificare» |
| pixels, Pixels | pixel, Pixel | invariabile; «1600 × 1200 pixel» |
| Files (the view of the library): View, List, Thumbnails | Vista, Elenco, Miniature | «Miniature» come in tutto il software italiano; «Piccole», «Medie», «Grandi» |
| Include subfolders | Includi le sottocartelle | |
| Used in; A figure in {project}; Not used yet | Usato in; Una figura in {project}; Non ancora usato | la colonna di un file senza riferimento: dove è figura. Al maschile, del file |
| What it shows, in words | Che cosa mostra, a parole | le parole date a chi non può vedere l'immagine, come `figures-shows-placeholder` |
| Made from; Copies made from it | Ricavato da; Copie ricavate da questo file | una copia dice da quale file è stata ricavata, modificandolo, riducendolo o per farne una figura; non «fatto da», che in italiano dice chi lo ha fatto |
| No preview for this kind of file | Nessuna anteprima per questo tipo di file | |
| not shown small | non si mostra in piccolo | `core-library-no-small`: un tipo di file che non ha miniatura |
| Read (a file in the library) | Leggi | il file mostrato grande al posto dell'elenco; «Torna ai file» |
| People, Year, Title, Publisher | Persone, Anno, Titolo, Editore | le colonne dei file mostrati dal loro riferimento; «Per anno», «Per titolo», «Per editore» |
| tr. { $names } | trad. { $names } | i traduttori dopo gli autori, in breve: «Lord; trad. Smith», come «trad.» già in `style.ftl` |
| Name by the reference, Name by their references | Rinomina secondo il riferimento, Rinomina secondo i loro riferimenti | i file sul disco prendono il nome dei loro riferimenti, come li chiamerebbe un'esportazione |
| Add to a project's tabs…, Show | Aggiungi alle schede di un progetto…, Mostra | il menu dei progetti chiede quale; «Aggiunto alle schede di { $project }», «Già nelle schede di { $project }» |
| Open in another program | Apri in un altro programma | un tipo di file che qui non si può mostrare |
| The document of the other side | Il documento dell'altro lato | sopra il riquadro del documento mentre il lato in uso mostra un file |
| Images (the folder) | Immagini | la cartella della biblioteca in cui sono andate le immagini del vecchio deposito |
| mind map | mappa mentale | un file di Freeplane, FreeMind o XMind: «Apri una mappa mentale…», «Salva come mappa mentale…»; OPML solo in uscita |
| left out | lasciato fuori | ciò che non ha posto dall'altra parte, come già `core-import.ftl`: «…ed è stata lasciata fuori:» |
| images; pictures in texts | immagini; immagini dentro un testo | i file d'immagine; le immagini messe nel testo di un elemento, di cui si conserva la didascalia |
| clouds, summaries, boundaries | nuvole, riepiloghi, confini | le cose di Freeplane e di XMind, come le dicono le loro interfacce italiane: la nuvola di Freeplane, il riepilogo e il confine di XMind |
| hyperlinks | collegamenti a pagine web o a file | |
| icons, markers | icone, marcatori | le icone di Freeplane, i marcatori di XMind |
| attributes; Kind, Time, Left out | attributi; Kind, Time, Left out | gli attributi di Freeplane; i tre che Glaukopis legge e scrive si chiamano così in ogni lingua |
| labels | etichette | le etichette di XMind; la prima diventa il tipo |
| associations, topic | associazioni, argomento | come già «associare» nel diagramma; il nodo di XMind è l'«argomento», come la sua interfaccia italiana |
| times that could not be read | datazioni che non si sono potute leggere | la datazione di un elemento (vedi *Time stamp*) |
| references to figures or parts | rimandi a figure o a parti | come *pointer* |
| Save the diagram as SVG…, as an image… | Salva il diagramma come SVG…, come immagine… | dal menu dello sfondo del diagramma; «Immagine PNG» il tipo di file; «{ $width } × { $height } pixel» |
| Print…, Print | Stampa…, Stampa | nella testa del riquadro della composizione e nella barra di un file; il tasto Ctrl+P |
| Pages to print; The one page; All n pages; From … to … | Pagine da stampare; L'unica pagina; Tutte le n pagine; Da … a … | la domanda prima di stampare un PDF; due campi fra «Da» e «a» |
| Preparing n pages for printing…; Drawing n pages for printing… | Preparazione di n pagine per la stampa…; Disegno di n pagine per la stampa… | come «Esportazione di n file…» |
| Numbers from the text, Annotations from the text | Distanza dei numeri dal testo, Distanza delle annotazioni dal testo | le due lunghezze sotto *Numera le righe* in Aspetto, in centimetri; «dal testo» da solo in italiano direbbe da dove vengono |
| too large (a file read) | più grande di n MB, il massimo che si legge | `io-too-large` |
| not a zip archive | non è un archivio zip | `io-not-an-archive`; «archivio» per gli archivi veri, come dice la voce *the store* |

## Nuovo dopo la 0.2.10 (2026-11-13)

| inglese | italiano | note |
| --- | --- | --- |
| chat, Chat | chat, Chat | la scheda del riquadro del documento in cui chi condivide un progetto si scrive; «chat» è la parola comune del software italiano (femminile, invariabile: «la chat del progetto») |
| message | messaggio | uno di quelli scritti nella chat; «Scrivi un messaggio», «Il messaggio è stato eliminato» |
| the conversation | la conversazione | tutti i messaggi della chat di un progetto: «Elimina la conversazione» |
| arrow (of an association), None, To “…”, Both ways | freccia, Nessuna, Verso «…», Nei due sensi | la punta alla fine della linea tratteggiata; «Nessuna» al femminile, accordato con *freccia* |
| colour (of an association), None | colore, Nessuno | i colori dei tipi; «Nessuno» al maschile, accordato con *colore* |
| Print…, Export… (on the bar of a side) | Stampa…, Esporta… | come `preview-print` e `preview-export-run`; il tasto Ctrl+E è «Esporta» |
| Setting the pages… | Composizione delle pagine… | mentre Typst compone le pagine prima della stampa; «composizione» come il riquadro della composizione |

## Nuovo dopo la 0.2.11 (2026-11-14)

| inglese | italiano | note |
| --- | --- | --- |
| Close view | Chiudi la vista | la × di un lato della finestra di un progetto, e i pulsanti che chiudono un lato che non si è potuto aprire; fino al 2026-11-14 «Chiudi questo lato». «Lato» resta nelle altre voci (`project-switch-sides`, `project-document-of-other`) |
| Cited, Used, All | Citati, Usate, Tutto | le due scelte dell'elenco dei riferimenti («Citati» come i riferimenti che il progetto cita) e dell'elenco delle immagini («Usate» come le immagini che le figure mostrano); «Tutto» serve a entrambi, al neutro, perché «Tutti» e «Tutte» non stanno bene accanto a due nomi di genere diverso |
| What is searched | Dove si cerca | il menu della lente nel campo dell'elenco dei progetti; «Che cosa si cerca» direbbe invece ciò che si va cercando |
| Download page | Pagina di download | il pulsante che apre la pagina da cui si scaricano gli installatori; «download» è la parola comune del software italiano |
| Tell me when a new version is out | Avvisami quando esce una nuova versione | l'impostazione sotto Informazioni; Acceso, Spento come `settings-page-chips-on/off` |

## Nuovo dopo la 0.2.12 (2026-11-17)

| inglese | italiano | note |
| --- | --- | --- |
| Snippets, the place | Ritagli | il luogo nella biblioteca, fra Riferimenti e File, dove si raccoglie ciò che capita fuori da tutti i progetti; si chiama con ciò che contiene, come «Riferimenti» e «File», con la maiuscola. «Aggiunto a Ritagli», «In Ritagli», «A Ritagli», «per Ritagli»: come nome, senza articolo, come l'italiano dice «Salva in File», «Aggiungi a Foto». Fino al 2026-11-24 era «il taccuino» (Taccuino); nessuna parola per il tutto. Non «Appunti» (la zona di copia), non «Frammenti» (in filologia sono i frammenti di un'opera perduta) |
| snippet | ritaglio | una cosa raccolta: un pezzo di testo o un'immagine, con un nome e ciò che si sa di dove viene. Con la minuscola e con l'articolo: «i tuoi ritagli», «Nuovo ritaglio»; maschile, «un ritaglio, i ritagli». Come un ritaglio di giornale, che porta con sé da dove è stato preso. «Nota» è la nota a piè di pagina e la nota di un riferimento (`editor-note`, `library-notes`), mai un ritaglio; solo le note di altri programmi, che si importano, restano «note» (`notebook-import-…`, `core-notes.ftl`). Ritaglia (il taglio di un'immagine, «Ritagliata a w × h») è un'altra parola della stessa famiglia; il contesto le tiene distinte, e «le immagini ritagliate» (`settings-snippets-images`) le avvicina a ragione |
| box → folder (of Snippets) | cartella | dal 2026-12-03 (0.3.1) l'inglese dice *folder* dove diceva *box*, e l'italiano «cartella» dove diceva «scatola»: «Nuova cartella», «Nome della cartella», «Nessun ritaglio in questa cartella», «Nessuna pila in questa cartella». Le cartelle di Ritagli stanno nell'elenco a sinistra, come quelle dei progetti e dei file. Non più «scatola» |
| Unsorted | Da ordinare | il nome della prima cartella |
| tag | tag | invariabile; non «etichetta», che è già delle citazioni, delle associazioni e di XMind |
| surface | tavolo | un piano su cui stanno dei cartellini che si spostano. Non «superficie», troppo geometrico; non «lavagna», che fa pensare al disegno |
| taken in (words) | prese da altrove | parole venute da fuori (incollate, da una pagina web, da un file), contro «parole mie»; per i file resta «aggiungere» |
| passage (of the notebook) | passo | un pezzo preso; «Passi presi da qui» sotto una fonte |
| source | fonte | da dove viene: una pagina web, un riferimento della biblioteca, un file, Altro |
| My own words | Parole mie | una fonte «Altro» che non è presa da nessuno |
| Not looked at | Non ancora guardato | un ritaglio arrivato e non ancora aperto; la stessa parola nel filtro e nel punto prima del nome |
| Join, Divide | Unisci, Dividi | tanti ritagli di testo uno solo; un ritaglio due. «Dividi» è anche il verbo di «Vista divisa» |
| Starting texts | Testi di partenza | testi con cui un nuovo ritaglio può cominciare |
| To Snippets | A Ritagli | il pulsante che manda qualcosa a Ritagli (un PDF, un'immagine, la finestra di un ritaglio) |
| Snippets from outside come here | I ritagli dall'esterno arrivano qui | la spunta nel menu di una cartella; nelle impostazioni «I ritagli dall'esterno arrivano in» |
| the plugin for Firefox | l'estensione per Firefox | come la chiama Firefox in italiano; «Configura» dice a Firefox dov'è Glaukopis |
| the window of a snippet | la finestra di un ritaglio | la finestra piccola in cui si scrive un ritaglio (`glaukopis --note`) |
| To do (kind of paragraph) | Da fare | un punto da spuntare |
| emoji | emoji | invariabile; i gruppi del selettore hanno i nomi che usano Windows e Unicode in italiano: Faccine, Persone, Animali e natura, Cibo e bevande, Viaggi e luoghi, Attività, Oggetti, Simboli |
| Help (the guide) | Guida | la guida dell'utente in una finestra; «Indice», «Cerca nella guida» |

## Nuovo nella 0.2.14 (2026-11-19)

| inglese | italiano | note |
| --- | --- | --- |
| As the document | Come il documento | ciò che toglie un font, una dimensione o un colore impostati a mano |
| Several | Diversi | al posto di un font, di una dimensione o di un colore quando le parole selezionate ne hanno più d'uno; al maschile plurale, forma neutra |
| Another… (menu of colours) | Altri colori… | apre la finestra del sistema per scegliere un colore qualunque, come in Word |
| Clear formatting | Cancella la formattazione | come nei programmi di videoscrittura italiani |
| Clear the snippet | Svuota il ritaglio | il pulsante della finestra di un ritaglio che lo lascia vuoto; «Azzera» resta di ricerche e filtri |
| highlight: None; Highlight colour | Nessun colore; Colore di evidenziazione | il menu dei colori dell'evidenziazione; il nome dello strumento resta «Evidenziato» |
| Later (version) | più recente | «una versione più recente di Glaukopis», come in `core-projectfile-later`: un progetto o i ritagli scritti da una versione più nuova di quella in uso, che perciò non lo apre |

## Nuovo nella 0.2.15 (2026-11-23)

| inglese | italiano | note |
| --- | --- | --- |
| document type | tipo di documento | l'unica parola per ciò che un documento è (una lettera, un articolo, una tesi), con le parti che porta e il suo aspetto; se ne fa uno proprio da Aspetto («Salva come tipo di documento…») o dalla scelta («Nuovo tipo di documento…»). Dalla parola del proprietario del 2026-11-22 non si dice più «modello» né «impaginazione»: dove l'inglese dice *Look*, l'italiano dice «Aspetto» (le voci di `checklist.ftl`, `chooser.ftl`, `editor.ftl`, `look.ftl` sono state riportate a questa regola; «Parti» è il nome della sezione che era «Parti del tipo di documento»). Le righe *template* e *layout* più su sono la storia, non la regola |
| synchronize, synchronization | sincronizzare, sincronizzazione | la parola comune di telefoni e programmi di posta; «Sincronizza ora», «Smetti di sincronizzare» |
| device | dispositivo | un computer o un telefono di chi scrive, sincronizzati fra loro; mai «computer» nelle parole della sincronizzazione, perché un telefono è un dispositivo (dove l'inglese dice ancora *this computer*, come in `chooser-of-project`, l'italiano dice «computer»). L'interfaccia non dice mai *home*: il core dice «la sincronizzazione» o «i tuoi dispositivi» |
| code (to join) | codice | breve, fatto su un dispositivo e scritto su un altro: «Entra con un codice», «Aggiungi un dispositivo…»; il tempo di scadenza segue dopo «Scadenza:», per non dipendere dall'ora («alle 1:30», «alle 14:30») |
| Update is needed for synchronization | Serve un aggiornamento per la sincronizzazione | detto dove un altro dispositivo ha una versione più nuova |
| written in on two devices while they were apart | scritto su due dispositivi che non erano in contatto fra loro | e il momento «quando i dispositivi si sono incontrati», da cui la revisione parte («Da «quando i dispositivi si sono incontrati»») |
| Last synchronized, Last seen | Ultima sincronizzazione, Ultimo collegamento | seguiti da due punti e dal quando («proprio ora», «3 minuti fa», «12 marzo»), perché «ultima sincronizzazione proprio ora» non regge e «12 marzo» non ha preposizione |
| Photograph, Picture or file | Scatta una foto, Immagine o file | i due pulsanti della riga sopra la tastiera sul telefono fino al 2026-11-24; vedi sotto «Photograph, Picture» |
| Breaks and whitespace, Enter key | Interruzioni e spazi, Tasto Invio | il pulsante dei segni di interruzione di riga e di paragrafo e degli spazi; la scelta di ciò che Invio fa: Interruzione di paragrafo, Interruzione di riga |
| what another app shared (`core-notebook-shared-…`) | non è stato condiviso niente; { $name } non si è potuto leggere | parole e file passati a Glaukopis da un'altra app sul telefono; cominciano con la minuscola perché stanno dopo altre parole |
| export, import (a project as a file, as Org, as a mind map) | esportare, importare | un progetto si *esporta* come file, come Org o come mappa mentale («Esporta come file…», ««{ $name }» è stato esportato come Org»): ciò che si scrive esce dal programma e non è più il progetto; un file di progetto, un file Org o una mappa mentale si *importano* («Importa un file Org…») e ne nasce un nuovo progetto. Mai «salva come» né «apri», che direbbero che nel file si lavora (parola del proprietario, 2026-11-21) |
| this device (where a file or the settings are not) | questo dispositivo | `figures-picture-absent`, `notebook-file-not-here`, `settings-set-aside-person`, `network-tls`: dove l'inglese ora dice *this device*; «computer» resta dove dice ancora *this computer* (`settings-error-fonts`, `chooser-of-project`) |
| Look (as a place, in a sentence) | Aspetto | «Come in Aspetto», «Aspetto mette le figure a sinistra», «come lo chiama Aspetto», «Quanto profondo lo decide Aspetto»; mai «impaginazione» né «modello»; `format-kind-text-note`: «stabilito sotto Caratteri e Paragrafi» |
| Reset (a change in Look) | Ripristina | toglie una modifica e riporta ciò che il tipo di documento dà; «Azzera» resta di ricerche e filtri |

## Nuovo con Ritagli (2026-11-25)

Da `docs/plans/snippets-and-stacks.md`: il taccuino diventa **Ritagli**, una nota diventa **un ritaglio**, i ritagli stanno in **scatole** e si raccolgono in **pile**. Le righe sul taccuino più su sono corrette qui dentro; questa è la regola.

| inglese | italiano | note |
| --- | --- | --- |
| stack | pila | ritagli in ordine, con altre pile dentro: la forma di un ramo di una mappa e nient'altro di una mappa; va in una mappa come elementi. Come le «pile» del Desktop di macOS. Non «raccolta», che è della biblioteca; non «gruppo», troppo vago. Un ritaglio sta in un posto solo: sciolto nella sua scatola o in una pila |
| Stack, Take apart (commands) | Impila, Disfa | «Impila» fa una pila di ciò che è selezionato (`keys-notebook-stack`: «Impila ciò che è selezionato»); «Disfa» la scioglie e i ritagli restano sciolti dove era (`keys-notebook-take-apart`: «Disfa la pila selezionata»). Non «Separa», troppo vicino a «Dividi» |
| Fold, Unfold (a stack) | Ripiega, Dispiega | come per gli elementi (`diagram-fold-sub`) |
| From, About (lists under a snippet) | Da, Informazioni | «Da» elenca le fonti; «Informazioni» il resto che si sa, ciascuno un nome e un valore: «Raccolto», «Arrivato», «Dispositivo», «Raccolto da» (chi scrive); le parole di `notebook-way-…` sono i valori di «Arrivato»; sul telefono «Come» (`phone-about-way`) e «Raccolto da» anche per `phone-about-writer`, perché «scrittore» o «autore» direbbero un'altra cosa (`notebook-about-author` è l'autore della pagina). I nomi di ciò che dice una pagina sono nomi (Autore, Pubblicazione, Sito, Lingua), quelli di una fonte concordano con la fonte («Letta», «Scattata») |
| Without its details | Senza i suoi dettagli | la copia di un'immagine che non dice nulla di sé (dove e quando è stata fatta, con che cosa, da chi): «dettagli» come «Dettagli» del documento (`about-section-details`); nel nome del file, minuscolo e al femminile come «modificata» e «ridotta»: «tavola (senza dettagli).jpg» (`core-pictures-without-details`) |
| Make text of it, Make a PDF (from a stack) | Ricava il testo, Crea un PDF | le parole lette nelle immagini diventano ritagli di testo; le immagini diventano le pagine di un PDF, con le parole sotto. «Leggi il testo» resta il leggere |
| Kind (filter: text or image) | Tipo | di un ritaglio: Testo o Immagine; la stessa parola degli altri tipi |
| Newest first, By name | Prima i più recenti, Per nome | l'ordine dell'elenco dei ritagli |
| Put in Files | Messo in File | un file che non è né testo né immagine finisce fra i file della biblioteca; «File» è il nome del luogo, con la maiuscola |
| Photograph, Picture | Scatta una foto, Immagine | i pulsanti della riga sopra la tastiera sul telefono (dal 2026-11-25 «Immagine», non più «Immagine o file»: un ritaglio è un testo o un'immagine); «foto» è la parola del telefono (`phone-camera-count`: «1 foto», «3 foto»), «immagine» il file; «Foto» è anche il titolo delle impostazioni delle foto (`phone-photographs`) |

## Nuovo nella 0.3.1 (2026-12-03)

| inglese | italiano | note |
| --- | --- | --- |
| arrangement (of a page) | suddivisione della pagina | come una pagina è divisa in cornici: «Suddivisione della pagina», «Due colonne», «Titolo sopra due». Mai «impaginazione» né «modello» (parola del proprietario, 2026-11-22). Il norvegese dice *Sideinndeling* |
| frame (of an arrangement) | cornice | la parte di una pagina che prende una parte di ciò che la pagina contiene: «Distanza tra le cornici», «Più di quanto sta in una cornice»; «cornice di testo» come nei programmi di impaginazione. Non «riquadro», che è il *pane* (riquadro della composizione) |
| Split across, Split down (a frame) | Dividi in orizzontale, Dividi in verticale | la linea del taglio è orizzontale (le due cornici una sopra l'altra) o verticale (una accanto all'altra) |
| pile (what has no place on the surface) | Non collocati | non c'è una parola a sé: l'interfaccia dice solo «Non collocati», come già l'inglese *Not placed*. «Pila» è soltanto lo *stack* |
| Spread out (the pile on the surface) | Disponi | mette ciò che non ha posto sul tavolo: «Disponi», «Disponi sul tavolo» (`home-spread-out`) |
| Remove from surface | Togli dal tavolo | toglie ciò che sta sul tavolo senza eliminarlo; «Sul tavolo» il segno di ciò che vi sta (`surface-lies-on`) |
| card (on the surface) | cartellino | come in `keys-notebook-go`: «Trascina su un altro cartellino per associarli» |
| Take out of the stack | Togli dalla pila | dall'app per telefono e dal tavolo |
| make smaller (a PDF, by its images) | ridurre, riduzione, ridotto | le immagini di un PDF si fanno meno dense e il file diventa più piccolo: «Riduci…», «Riduzione di «{ $name }»…», «Ridotto: 12 MB → 4 MB»; la copia di un'immagine più piccola resta «ridotta» (`core-pictures-smaller`), «Fai una copia più piccola» il comando dell'immagine |
| Unclutter file | Ripulisci il file | una copia di un PDF senza ciò che porta con sé oltre le pagine (commenti, collegamenti, segnalibri, moduli, script, miniature…): «Una copia di «…» senza…» |
| proposal (of a reference found for a file) | proposta | ciò che si trova ai servizi per un file, che chi scrive prende o lascia: «Proposte», «Un nuovo riferimento · da { $source }, in base al titolo» |
| find its reference | trova il suo riferimento | «Trova il suo riferimento…», «Il riferimento di «…»»; la ricerca per titolo: «Cerca per titolo dove non si trova nessun numero» |
| resolution (of a picture or a scan) | risoluzione | in punti per pollice per le pagine di un PDF; l'etichetta di un'immagine nei file (`files-pixels-label`) |
| File type, Type | Tipo di file, Tipo | `files-kind` dice «Tipo di file» nei dettagli; «Tipo» in un filtro o in una colonna; mai *kind* |
| File details, File size, Description | Dettagli del file, Dimensione del file, Descrizione | i dettagli di un file e la descrizione dell'immagine per chi non la vede |
| fold (of a double page) | piega | dove una pagina doppia di una scansione si piega: «Ricerca delle pieghe in «…»», «Non si sa con certezza dove sia la piega» |
| split (an image in two) | dividere, Dividi | «Dividi le pagine…», «L'immagine è stata divisa in due»; le due metà «(sinistra)» e «(destra)» nel nome del file |
| Cut away (at the fold) | Taglia via | quanto si toglie lungo la piega: Niente, Poco, Di più; non «Ritaglia», che è il taglio dell'immagine |
| straighten (a crooked scan) | raddrizzare, Raddrizza | «Raddrizza ogni pagina» |
| a part of the screen cut | una parte dello schermo ritagliata | «Ritagliato dallo schermo» (`notebook-way-screen`): «ritagliare» è la parola italiana per ritagliare una parte dello schermo e fa un *ritaglio* |
| the app that collects | l'app che raccoglie | *Glaukopis snippets* sul telefono; il nome non compare nei file di `locales`. «Raccolti» ciò che ha raccolto, «Non mandato» ciò che non è ancora partito |
| Include where things came from | Includi la provenienza delle cose | `home-whence`, `sharing-whence`: da dove viene ogni elemento e che cosa se ne sa; «Tralascia» il contrario. Il titolo di un elemento «Da dove viene…» |
| Title page | Frontespizio | come già `parts-title-page`: dalla 0.3.1 anche dove l'inglese diceva *front page* (`format-title-anonymize`, `preview-what-front`, `checklist-anonymous`) |
| As the document says | Come dice il documento | il nome stampato come titolo, la suddivisione, il numero di una figura o di una tabella («Come dice il documento: numerata»); «numerata» al femminile, figure e tabelle |

## Nomi che non si traducono

Glaukopis; Pandoc, Typst, Tesseract, Hunspell, LaTeX, LuaLaTeX, BibLaTeX,
Zotero, CSL, Markdown, Org; Freeplane, FreeMind, XMind, OPML; i formati di
file (DOCX, ODT, PDF, EPUB, RTF, HTML, SVG, PNG); i nomi dei font; gli stili
(APA, Chicago, MLA); DOI, ISBN, ISSN, arXiv, URL, ORCID; i nomi degli
attributi Kind, Time e Left out di una mappa mentale.
