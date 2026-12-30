# Cuvintele lui Glaukopis în română

Alegerile făcute pentru traducerea în română, de păstrat la fel în fiecare
fișier. Înțelesul fiecărui cuvânt este în `locales/GLOSSARY.md`.

## Cum ne adresăm celui care scrie

- **Stilul impersonal** ori de câte ori se poate („Documentul nu s-a putut
  deschide”, „Nu există încă niciun comentariu”), iar unde trebuie să ne
  adresăm celui care scrie, **persoana a doua plural de politețe**, ca în
  softul românesc de azi (Microsoft, Mozilla, LibreOffice): „Selectați un
  text și apăsați Ctrl+Alt+C”. Pronumele „dumneavoastră” se scrie rar;
  verbul la plural ajunge. Niciodată „tu”, niciodată „Dvs.”.
- **Comenzile** (butoane, articole de meniu, articole ale paletei) sunt la
  imperativ, persoana a doua singular, ca o poruncă dată programului, cum
  fac Mozilla, LibreOffice și GNOME în română: „Salvează”, „Anulează”,
  „Închide”, „Șterge”, „Adu…”. Nu substantivul verbal („Salvare”).
- **Setările** și câmpurile sunt nume: „Interliniere”, „Aliniere”,
  „Mărime”, „Despărțire în silabe”.
- **Indicațiile** (`.hint`) și mesajele sunt propoziții simple, fără punct
  la sfârșit când sunt o singură propoziție, ca în engleză.
- **`.also`** sunt cuvinte după care se găsește o setare, niciodată arătate:
  cuvintele la care s-ar gândi un român, și cele englezești pe care le știe.
- **Ce pune programul** (un nume, un nivel, un stil) stă la nominativ: între
  ghilimele, după două puncte sau după numele lucrului („documentului
  { $name }”): „Peste tot: { $style }”, „La fiecare „{ $level }””.
- **Ghilimelele**: „…” (99 jos, 99 sus) pentru citate și pentru numele puse
  între ghilimele („{ $name }”); «…» numai înăuntrul unui text deja între
  ghilimele.
- **Diacriticele**: ș și ț cu virgulă dedesubt (U+0219, U+021B), niciodată
  cu sedilă; â în interiorul cuvintelor, î la început și la sfârșit, „sunt”.
- **Tastele**: Ctrl, Shift, Alt, Enter, Esc, Tab, Spațiu, Backspace, Delete,
  Home, End, Page Up, Page Down, săgețile (așa scrie tastatura românească;
  Cmd pe Mac).
- **Pluralul**: `[one]`, `[few]` și `*[other]`. Numerele întregi iau `one`
  pentru 1, `few` pentru 0 și 2–19 (și 101–119 ș.a.m.d.), `other` de la 20
  în sus, cu „de”: „o pagină”, „2 pagini”, „20 de pagini”. Orice mesaj care
  pune `{ $count }` lângă un substantiv are toate trei formele, chiar unde
  engleza nu alege deloc.
- **Punctele de suspensie**: caracterul `…`, nu trei puncte.
- **Linia de pauză**: „–” între numere (pp. 12–14) și în propoziție.

## Lucrul

| engleză | română | note |
| --- | --- | --- |
| document | document | o singură lucrare: o carte, un articol, o scrisoare; până în 2026-12 „proiect”; niciodată despre un fișier |
| Documents | Documente | lista documentelor |
| mind map | hartă mentală | numai fișierul altui program (Freeplane, XMind); în Glaukopis nu există „hărți” |
| tree | arbore | arborele unui document; „în ordinea arborelui” |
| go up, up to | a urca, sus la | la elementul de deasupra; „elementul de deasupra” (the one above) |
| the top (of a tree) | vârful | „elementul din vârf” |
| element | element | orice element se poate pagina de sine stătător |
| the element in view | elementul afișat | „textul afișat” (the text in view) |
| Enter (an element) | Intră | face din element cel afișat |
| child, sub-element; sibling | element copil, subelement; element frate | |
| the centre | centrul | |
| the diagram | diagrama | vederea cu casete și linii |
| the text | textul | vederea *Text* |
| Pages | Pagini | a treia vedere |
| view | vedere | *Diagramă*, *Text*, *Pagini* |
| passage | pasaj | un paragraf sau un șir de paragrafe, ca un întreg |
| kind | tip de paragraf, tip de cuvinte | un înțeles, niciodată o înfățișare; niciodată al unui element. Spus întreg unde s-ar putea confunda; „tip” singur numai lângă paragraful sau cuvintele despre care este vorba. Nu „fel”: „Un fel nou”, „Șterge felul” duc cu gândul la bucătărie |
| type | tip | al unui fișier sau al unei referințe: *Tip de fișier* |
| document type | tip de document | niciodată „șablon”; spus întreg, ca să nu se confunde cu tipul de paragraf |
| part | parte | ce este un element în document: capitol, rezumat, copertă |
| other part | altă parte | o parte din afara nivelurilor: *Prefață* |
| level | nivel | |
| label | etichetă | nume și culoare proprii pentru elemente; nu schimbă nimic din ce se tipărește |
| title block | blocul de titlu | titlul, subtitlul, autorii, data; nu „pagina de titlu” |
| half title | avantitlu | |
| look | aspect | cum arată pe pagini un tip de paragraf, un nivel sau tot documentul |
| style | stil | stilul de citare; lângă pagini, și *stil de text* |
| contributors | contributori | autori, editori, traducători, ilustratori |
| choice, option | alegere, opțiune | ce dă de ales un tip de document, și ce poate fi |
| Document properties, Properties | Proprietățile documentului, Proprietăți | |
| details | detalii | titlu, autori, dată, cuvinte-cheie, identificatori |
| checklist | listă de verificare | |
| typeset, set the pages | a pagina | „ce se paginează”; „Se paginează…” |
| Typeset from here | Paginează de aici | |
| printed, not printed | se tipărește, nu se tipărește | |
| the manuscript | manuscrisul | |
| export | a exporta, export | |
| import | a importa | un fișier de document, Org, o hartă mentală, referințele din Zotero |
| bring in | a aduce | un *fișier* se aduce și devine document sau elemente |
| bring back | a readuce | din coș, din istoric |
| convert | a converti | ce a scris o versiune anterioară |
| text file | fișier text | Word, OpenDocument, Markdown, LaTeX… |
| leave out, left out | a omite, omis | nu „a lăsa afară” |
| take in (files) | a prelua | fișierele puse printre *Fișiere* |
| fetch | a descărca | de pe un server |
| locked | blocat | un PDF cu parolă, o bază de date în folosință; nu „încuiat” |
| duplicate | a duplica; dublură | comanda; referința care este de două ori |
| make (a file, a copy) | a face; crearea | „Se face fișierul…”, „Crearea copiei a fost oprită”; niciodată „facerea” |
| remove for good | a șterge definitiv | din coș |
| trash | coș | |
| folder | dosar | |
| file | fișier | |
| heading; title | titlu | |
| name | nume | |
| language | limbă | |
| server | server | |
| numbering | numerotare | se *pornește* și se *oprește*; un număr este *arătat* sau nu |
| saved numberings | numerotări salvate | |

## Referințe și citări

| engleză | română | note |
| --- | --- | --- |
| the library | biblioteca | mai mult se spune „referințele dumneavoastră” |
| reference | referință | o lucrare |
| work | lucrare | |
| collection | colecție | |
| attachment, attach | atașament, a atașa | |
| assign (a file) | a atribui | un fișier unei referințe |
| note | notă | nota scrisă pe o referință; și nota de subsol |
| citation | citare | referința citată în text; „citat” e paragraful citat |
| citation key | cheie de citare | |
| quotation | citat | felul de paragraf |
| locator | loc | „locul citat”: pagina, capitolul, versul |
| lookup, look up | căutare pe internet, a căuta pe internet | după DOI, ISBN sau cuvinte din titlu |
| loose citations | citări nelegate | recunoscute într-un text adus, dar nelegate încă de o referință; *făcute citări* când sunt legate |
| match | a potrivi, potrivire | |
| cross-reference | trimitere | la o imagine, un tabel, un element, o pagină |
| target | țintă | cuvinte marcate, la care poate arăta o trimitere |
| link | link | o adresă de pe web |
| bibliography | bibliografie | |
| footnote, endnote | notă de subsol, notă de final | |
| reference manager | gestionar de referințe | |

## Ce vine din afară

| engleză | română | note |
| --- | --- | --- |
| Inbox | Primite | dosarul dintre documente; cu majusculă: „în Primite”, „La Primite”; un dosar *primește* |
| surface | suprafață | pe ea se așază copii ale elementelor și imaginilor; *Suprafețe* |
| card | fișă | |
| sources and metadata | surse și metadate | de unde a venit un element |
| Snippets, snippet, stack | Fragmente, fragment, teanc | numai despre ce era în versiunile anterioare |
| Quick document | Document rapid | |

## Pe pagini

| engleză | română | note |
| --- | --- | --- |
| box | casetă | un loc pe pagină: *casetă de text*, *casetă de imagine*, *casetă de element* |
| contains | cuprinde | |
| Only in boxes | Numai în casete | |
| running text | textul curgător | textul care merge din pagină în pagină |
| Loose elements | Elemente libere | |
| design | machetă | după care e făcută o pagină: casetele, locurile și aspectul lor |
| adjust, adjustment | a ajusta, ajustare | *Mai mic*, *Mai larg* |
| fix; reset | a fixa; a reseta | |
| applies to | unde se aplică | *Numai aici*, *Tot documentul* |
| tie | legătură, a lega | două cuvinte din două texte care stau pe aceeași pagină |
| in step with | în pas cu | două texte care merg alături |
| margins | margini | *marginea interioară*, *pe margine* |
| header, footer | antet, subsol | |
| running head | colontitlu | |
| facing pages | pagini față în față | |
| bleed | bleed | așa îi spun toate tipografiile românești |
| crop marks, fold marks | semne de tăiere, semne de pliere | |
| fold | pliu | |
| panel (of a leaflet) | volet | |
| spine | cotor | |
| baseline grid | grila liniilor de bază | |
| hyphenation | despărțire în silabe | |
| kerning | kerning | |
| letter spacing, word spacing | spațiere între litere, între cuvinte | |
| line spacing | interliniere | |
| indent; first-line indent; hanging indent | retragere; retragerea primului rând; alineat agățat | |
| justified | aliniat la ambele margini | scurt: *Stânga-dreapta* |
| drop cap | letrină | |
| ligatures | ligaturi | |
| lining, old-style figures | cifre aliniate, cifre de stil vechi | |
| widow, orphan | văduvă, orfană | |
| stanza | strofă | |
| stage direction | indicație scenică | |
| line | rând (de text); linie (trasă) | |
| border | bordură | |
| background | fundal | |
| shape | formă | |
| booklet | broșură | |
| printing press | tipografie | *imprimantă* e numai aparatul |
| output profile | profil de ieșire | |
| spot colour | culoare spot | |
| overprint, knockout | supratipărire, decupare | |

## Cuvinte și marcaje

| engleză | română | note |
| --- | --- | --- |
| foreign words | cuvinte străine | |
| title of a work | titlu de lucrare | |
| term | termen | |
| mention | mențiune | cuvântul ca atare |
| highlight | evidențiere, a evidenția | o culoare în spatele cuvintelor |
| marks | marcaje | cursiv, aldin, capităluțe, subliniat, exponent, indice, tăiat, cod |
| italics, bold | cursiv, aldin | |
| small capitals | capităluțe | |
| underline | subliniat | |
| superscript, subscript | exponent, indice | |
| struck through | tăiat | |
| code | cod | |
| to do | de făcut | |
| annotation | adnotare | cuvinte pe margine, lângă un rând |

## Imagini, tabele și formule

| engleză | română | note |
| --- | --- | --- |
| image | imagine | și fișierul, și cea din text; în numele mesajelor, `picture` și `figure` |
| figure | figură | numai o imagine numită așa în legenda ei: *Figura 1* |
| caption, table caption | legendă, legendă de tabel | |
| description | descriere | ce arată o imagine, în cuvinte |
| field | câmp | în text: *Numărul paginii*, *Numele capitolului* |
| count | număr de ordine | a câta oară stau aceleași cuvinte înainte: *Figura 3* |
| table | tabel | |
| formula; equation | formulă; ecuație | |
| placing, position | așezare, poziție | |
| width, height, thickness | lățime, înălțime, grosime | |
| size | mărime | |

## Timp, comentarii, istoric

| engleză | română | note |
| --- | --- | --- |
| timeline, lane | cronologie, bandă | |
| when, time stamp | când, marcaj de timp | timpul unui element |
| association | asociere | între două elemente |
| comment | comentariu | |
| thread | fir | |
| answer, reply | răspuns, a răspunde | |
| resolve, resolved | a rezolva, rezolvat | un fir încheiat |
| chat | discuție | |
| history, earlier versions | istoric, versiuni anterioare | |
| changes | modificări | |
| review | revizuire | modificările altora, acceptate sau respinse una câte una |
| accept, reject | a accepta, a respinge | nu „a primi”, care aici se spune despre *Primite* și despre servere |
| sharing | partajare | |
| working together | lucrul împreună | |
| join | a se alătura | unui document partajat |
| synchronize, device | a sincroniza, dispozitiv | |

## Citire și verificare

| engleză | română | note |
| --- | --- | --- |
| spelling | ortografie | verificarea ortografiei |
| dictionary | dicționar | |
| own words | cuvintele proprii | adăugate la dicționar |
| reading text, OCR | citirea textului, OCR | cu Tesseract |
| made searchable | cu text căutabil | textul așezat sub imaginea paginilor |
| search, replace | căutare, înlocuire | |
| found | găsite | ce scoate la iveală o căutare |

## Interfața

| engleză | română | note |
| --- | --- | --- |
| the row at the top | rândul de sus | |
| start screen | ecranul de început | |
| side | panou | una din jumătățile ferestrei împărțite: *Vedere împărțită* |
| the document pane | panoul documentului | referințe, imagini, comentarii, modificări, istoric |
| the palette | paleta | cutia de comenzi, deschisă cu o tastă |
| the writing tools | uneltele de scris | rândul de unelte de deasupra textului |
| outline | schița | |
| fold, fold away | a strânge | a ascunde ce e sub un element |
| unfold | a desface | |
| settings | setări | |
| data folder | dosarul de date | |
| file manager, package manager | gestionar de fișiere, gestionar de pachete | |
| menu | meniu | |
| button | buton | |
| window; tab | fereastră; filă | *tabulator* e cel din text |
| shortcut | scurtătură | |
| select, selection | a selecta, selecție | |
| press | a apăsa | pe o tastă sau pe un buton |
| drag | a trage | |
| credits | mulțumiri | cei ale căror lucrări le folosește Glaukopis, cu licențele lor |

## Nume care nu se traduc

Glaukopis; Pandoc, Typst, Tesseract, Hunspell, LaTeX, LuaLaTeX, BibLaTeX,
Zotero, CSL, Markdown; numele formatelor de fișier (DOCX, ODT, PDF, EPUB,
RTF, HTML, SVG, PNG); numele fonturilor; numele stilurilor de citare (APA,
Chicago, MLA); DOI, ISBN, ISSN, arXiv, URL; tastele, scrise cum le scrie
tastatura românească.
