# Glaukopis ord på svenska

Här står det svenska ord som valts för programmets egna ord, så som de
förklaras i `locales/GLOSSARY.md`. Samma ord används i varje fil.

## Tilltal

Programmet säger **du** till skribenten, som svensk programvara gör, och
tilltalar bara där det behövs. Kommandon står i imperativ (*Spara*,
*Ta bort*, *Gå med i projektet*), rubriker och tillstånd i substantiv
eller particip (*Sparat*, *Ändrad { $ago }*). Programmet själv säger inte
”jag”.

Citationstecken: ”…” (båda U+201D); inuti dem ’…’. Tankstreck: – (med
mellanrum runt). Tre punkter: tecknet … utan mellanrum före (*Välj…*).
Tangenter som ett svenskt tangentbord nämner dem: Ctrl, Skift, Alt,
Retur, Esc, Tabb, Backsteg, Delete, Mellanslag, Home, End, Page Up,
Page Down, piltangenterna. Pluralformer: one, other.

## Arbetet

- **project** — projekt (projektet, projekten); ett projekt är ett enda
  träd av element, och det översta elementet bär projektets namn
- **tree** — träd (trädet): ett projekts element, det ena under det andra
- **map** — karta (kartan); kartan är också dokumentet som växer fram.
  Varje element kan *öppnas som karta* (*Öppna som karta*), och man *går
  upp* till elementet ovanför (*Upp till ”…”*).
- **the owl map**, **the map of the projects** — ugglekartan; kartan över
  projekten (startsidan med alla projekt ritade runt ugglan, mapparna som
  etiketter). Knappen heter *Karta*. Ugglekartan är borttagen; *A project
  of all the projects* = Ett projekt av alla projekt.
- **element** — element (elementet, elementen); varje element kan skrivas
  ut som ett dokument
- **the centre** — mitten (kartans mitt)
- **the diagram** — diagrammet
- **the text** — texten; *text mode* = textläget
- **passage** — passage (passagen); oftast ”det markerade”
- **kind** — slag (slaget, slagen): ett slag av element, ett slags
  stycke, ett slag av ord. Aldrig ”typ”, aldrig ”stil”.
- **look** — utseende (utseendet): hur ett dokuments sidor ser ut, med
  marginaler, typsnitt, rubriker, noter och slagens utseenden; också
  panelen *Utseende*. Engelskan säger *Look* som ett namn utan artikel
  (*From Look*, *Look decides how deep*), och det gör svenskan också:
  *Från Utseende*, *Utseende avgör hur djupt*, *under Delar i Utseende*.
- **layout** — sägs inte längre i gränssnittet (sedan 0.3.0): det som hette
  layout heter *utseende*, och det som en layout bestod av hör till
  *dokumenttypen*. Kvar finns bara textigenkänningens *sidans layout*
  (*Layout of the page*, hur Tesseract delar upp en sida) och kärnans
  *layout* i core-export-format-… (engelskans *format*), som väntar på ett
  beslut.
- **format** — format, bara om filformat (Word, PDF, LaTeX): *filformat*.
  Till 2026-10-18 stod ”format” här också för layouten; det är rättat
  där engelskan har ändrats.
- **template** — sägs inte längre (sedan 0.3.0): det som hette mall heter
  *dokumenttyp* (se nedan): vad ett dokument av ett slag består av, vilka
  delar det har och i vilken ordning, vilka slag det har till hands, vilket
  utseende och vilken referensstil det har med sig, vad det kräver och
  vilka filer det blir. ”Tidskriftsartikel” är en dokumenttyp. En
  dokumenttyp väljs i ett elements dokumentegenskaper och ärvs nedåt i
  trädet. *To put in hand* = ha till hands, ta fram.
- **document settings** — dokumentinställningar (fönstret
  *Dokumentinställningar*; i elementets meny *Dokumentinställningar…*):
  dokumenttypen, uppgifterna, delarna, utseendet, språket och checklistan
- **details** — uppgifter (dokumentets uppgifter: titel, författare,
  datum, nyckelord, identifierare)
- **part** — del (delen, delar, delarna): ett slag av element som har en
  plats i dokumentet, som sammanfattningen, en dedikation, ett appendix,
  omslaget. Platserna: **front matter** — inledande delar; **back
  matter** — avslutande delar; **the cover** — omslaget. *Appendix*
  heter appendix, inte bilaga (som är det som bifogas en referens);
  *glossary* heter ordförklaringar, inte ordlista (som är stavningens).
  *Preface* (författarens eget) heter förord, *foreword* (av någon annan)
  företal, så att de två slagen hålls isär.
- **the Look panel** — Utseende: panelen bredvid förhandsvisningen där
  dokumentets utseende ställs in (*Öppna Utseende*). Den följer sidan
  uppifrån och ner.
- **what you are writing** — vad du skriver (*Vad skriver du?*): knappen
  över förhandsvisningen som säger vad dokumentet är (ett vanligt
  dokument, en tidskriftsartikel, en avhandling…), alltså elementets dokumenttyp;
  **the chooser** — väljaren (väljaren av vad du skriver)
- **About this document** — Om det här dokumentet: fönstret med ett
  elements dokumentinställningar (uppgifterna, språket, checklistan);
  sedan 2026-10-24 *Dokumentegenskaper* (se nedan)
- **chip** — etikett (etiketten): den lilla lappen vid sidans kant som
  säger vad en rad i förhandsvisningen är och öppnar Utseende vid den.
  *Name the lines of the page* = visa vad sidans rader är.
- **running head** — kolumntitel (kolumntiteln), som i svensk typografi;
  **header** / **footer** — sidhuvud / sidfot, med platserna vänster,
  mitten och höger, på första sidan och på de övriga
- **checklist** — checklista (checklistan): vad dokumenttypen kräver, mot det
  texten och trädet har
- **style** — stil, bara om referensstilen (referensstil). De stilar som
  hittas i en PDF:s text (ocr.ftl) heter *textstilar*, för att inte blandas
  ihop med referensstilen.
- **document** — dokument (dokumentet)
- **the manuscript** — manuskriptet
- **the preview** — förhandsvisningen
- **export** — exportera, export: också ett projekt *exporteras*, som en
  fil, som Org eller som en tankekarta (*Exportera som en fil…*, ”…”
  *exporterades som Org*); aldrig *spara som*, som säger att det är
  projektet.
- **import** — importera: en projektfil, en Org-fil eller en tankekarta
  *importeras* och blir ett nytt projekt (*Importera en projektfil…*,
  *Projektfilen kunde inte importeras*); aldrig *öppna*, som säger att
  man arbetar i filen.
- **bring in** — hämta in (ett dokument hämtas in och blir en karta);
  referenser *importeras* från Zotero

## Referenser och källhänvisningar

- **the library** — biblioteket
- **reference** — referens (referensen); också *verk* (verket)
- **collection** — samling (samlingen)
- **attachment** — bilaga (bilagan); verbet: bifoga
- **the files of the library** — bibliotekets filer (vyn *Bibliotekets
  filer*): filer i bibliotekets eget förråd, i egna mappar; en fil hör
  till ingen, en eller flera referenser. *Assign to a reference* = koppla
  till en referens; *unassigned* = utan referens; *the going-through* =
  genomgången (*gå igenom filerna*)
- **note** (i biblioteket) — anteckning; **note** i en text (fotnot,
  slutnot) — not (noten, noterna)
- **citation** — källhänvisning (källhänvisningen); kort: hänvisning,
  där det är tydligt; verbet *cite* = hänvisa
- **locator** — ställe (stället i verket): sida, kapitel, vers, rad
- **lookup** — slå upp; uppslagning
- **loose citations** — lösa källhänvisningar (fliken: *Lösa
  hänvisningar*): källhänvisningar i en text som kommit in utifrån, som
  ännu inte är knutna till en referens i biblioteket; de *görs till
  källhänvisningar* när de knyts till en. Till 2026-10-12 hette de
  hittade källhänvisningar.

## Ord och märkning

- **foreign words** — främmande ord (ord på ett annat språk än kartans)
- **title of a work** — verktitel
- **term** — term
- **mention** — omnämnande (ett ord talat om som ord, inom
  citationstecken)
- **highlight** — överstrykning (för ögat på skärmen; skrivs inte ut)
- **marks** — märkning: kursiv, fet, kapitäler, understruken, upphöjd,
  nedsänkt, genomstruken, kod. Inte ”markering”, som är det markerade.

## Bilder, figurer, tabeller och formler

- **picture** — bild (bilden)
- **the store** — bildförrådet (förrådet); vyn i listen heter *Bilder*
- **figure** — figur (figuren): en bild som står i en text, med bildtext
  och nummer
- **caption** — bildtext (till en figur), tabelltext (till en tabell)
- **pointer** — korshänvisning (”se figur 2”)
- **table** — tabell (tabellen)
- **formula** — formel (formeln); *equation* = ekvation
- **placing** — placering (var en figur eller tabell står på sidan)

## Tid, kommentarer, historik

- **timeline** — tidslinje (tidslinjen)
- **when** — när (när ett element är; dess tid)
- **comment** — kommentar (kommentaren); en tråd *avgörs* (settled)
- **history** — historik (historiken)
- **changes** / **review** — ändringar / granska, granskning
- **sharing**, **working together** — delning, dela; samarbete; man
  *går med i* ett delat projekt

## Läsning och kontroll

- **spelling** — stavning; stavningskontroll
- **dictionary** — ordlista (ordlistan); **own words** — egna ord
- **reading text** / **OCR** — läsa texten; textigenkänning; en PDF
  *görs sökbar*
- **the summary of a reading** — översikten (dialogens första vy: vad
  filen är, *vad sidorna får*, *hur Tesseract läser*); *Tillbaka till
  översikten*. Inte ”sammanfattning”, som är dokumentets abstract.
- **the pages of a reading** — sidorna (*Titta på sidorna och pröva
  dem…*): remsan med små sidor överst, sidan som visas i tre rutor och
  inställningarna bredvid; **the strip** — remsan
- **try a page** — pröva en sida (*Pröva sida 40*); **a page tried** — en
  prövad sida; **trial** — försök (försöket, försöken): en läsning av en
  sida med vissa inställningar, som sparas och listas (*Prövad med*)
- **confidence** — säkerhet: hur säker Tesseract var, *Låg säkerhet
  (73 %)*, *God säkerhet*, *Hög säkerhet*; **unsure words** — osäkra ord
- **stretch** — sträcka (sträckan, sträckor): sidor i följd som läses med
  egna inställningar, ritade som band över remsan
- **read poorly** — dåligt läst (under 80 %)
- **Gothic type** — gotisk skrift (bruten skrift, som i äldre tyska och
  nordiska tryck); typen heter **fraktur**, och Tesseracts modell
  *frakturmodellen*; *Fraktur (gotisk skrift)*
- Procent skrivs med mellanrum: *73 %*.
- **language package** — språkpaket (språkpaketet): ordlistor för
  stavning och språkfiler för textigenkänning, som importeras från en
  server
- **search** / **replace** — sök / ersätt; **found** — träffar (det en
  sökning hittar)

## Gränssnittet

- **the rail** — listen (listen till vänster, med vyerna Projekt,
  Bibliotek, Bilder, Inställningar)
- **the panel at the side** — sidopanelen; sedan 2026-10-24 heter den
  *dokumentpanelen* (se nedan)
- **pane** — till 2026-10-24: rutan (den ena halvan när två kartor står
  sida vid sida); den halvan heter nu en *sida* av fönstret, och *pane*
  är en panel (se nedan)
- **the palette** — paletten (kommandopaletten, Ctrl+K)
- **the writing tools** — skrivverktygen
- **fold**, **fold away** — fälla ihop; **unfold** — fälla ut
- **settings** — inställningar (inställningarna)
- **data directory** — datamappen

## Fönstret och det nya i 0.2.5 (2026-10-24)

- **the list** — projektlistan (*listan* där det är tydligt): trädet till
  vänster över alla projekt och mappar. Inte ”listen”, som är listen med
  vyerna; *the list at the left* = projektlistan till vänster.
- **the start screen** — startskärmen: det som visas bredvid projektlistan
  när inget projekt är öppet; *Last opened* = Senast öppnade
- **side** — sida (sidan, sidorna): fönstrets ena sida, med ett eget
  projekt, sin sökväg överst och sin rad med ikoner (*Stäng den här
  sidan*, *Byt plats på sidorna*). Där ordet kan läsas som dokumentets
  sidor, säg *fönstrets sidor*.
- **the path** — sökvägen: raden överst på en sida, med mapparna,
  projektet och elementen ner till det som visas (*Mer av sökvägen*)
- **Split view** — Delad vy; knappen själv: *Dela upp*; *One at a time* =
  En i taget; *beside* = bredvid (*Öppna bredvid*, *Gå in bredvid*)
- **enter** (ett element) — gå in (*Gå in*, *Gå in bredvid*), motsatsen
  till *gå upp*
- **pane** — panel (panelen): **the typesetting pane** —
  ombrytningspanelen; den och dess knapp heter *Ombrytning* (som
  typografins ombrytning: texten satt i sidor); **the document pane** —
  dokumentpanelen, knappen *Dokument*
- **zoom** — zoom (*Anpassa till bredden*, *{ $percent } %*); *larger
  pages* = större sidor
- **Document properties** — Dokumentegenskaper (fönstret, och
  *Dokumentegenskaper…* i elementets meny); ersätter *Om det här
  dokumentet*
- **document type** — dokumenttyp (dokumenttypen): det som förut hette mall,
  vad dokumentet är (*Dokumenttyp…*, *Dokumenttypens
  delar*, *Förvald dokumenttyp*). Engelskan säger *document type* överallt
  nu, och svenskan *dokumenttyp*; *mall* sägs inte.
- **default** (i inställningarna) — förvald, förvalt (*Förvalt utseende*,
  *Förvald referensstil*); **From the document type** — Från
  dokumenttypen
- **Paragraph kind** / **Words kind** — Slag av stycke / Slag av ord (inte
  ”ordslag”, som är grammatikens ordklass); i plural *Slag av stycken*,
  *Slag av ord*
- **Marks** (menyn) — Märkning; **the marks of whitespace** — osynliga
  tecken (¶, ↵ och ringen över ett hårt mellanslag; *Visa eller dölj
  osynliga tecken*), som i svensk ordbehandling
- **hard space** — hårt mellanslag (där raden inte bryts)
- **Inline number** — nummer i raden (*Nummer i raden…*): ett nummer som
  327a eller 3:16 i prosan; till 2026-10-24 *referensmärke*
- **clone** — klon (klonen, kloner); verbet *klona*: *Klon av ”…”*,
  *Klona ett annat element…*, *Gå till originalet*, *Inte längre en klon*
- **sub-element** — underelement (underelementet, underelementen); *fold* /
  *unfold* = fälla ihop / fälla ut (*Fäll ut underelementen*); **Add child
  element** — Lägg till underelement; **Add sibling element** — Lägg till
  element på samma nivå; *promote* = flytta upp
- **Time stamp** — tidsstämpel (*Tidsstämpel…*): när ett element är
- **image** — bild, som *picture* förut; engelskans byte från *picture*
  till *image* ändrar inget på svenska. *Among the images* = Bland bilderna.
- **look chip** — utseendeetikett (*etikett* där det är tydligt; se
  *chip* ovan): *Visa utseendeetiketter i förhandsvisningen*
- **contributor** — medverkande (en medverkande, de medverkande), som i
  bibliotekskatalogerna; **role** — roll; rollerna **Author** —
  Författare, **Editor** — Redaktör, **Translator** — Översättare
- **Edited by …**, **Translated by …**, **Edited and translated by …**
  (på titelsidan, document.ftl) — Redigerad av …, Översatt av …,
  Redigerad och översatt av …; *Editors and translators* (Utseende) =
  Redaktörer och översättare
- **Anonymize the front page** — Anonymisera framsidan
- **Line numbering from here** — Radnumrering härifrån (fönstret och
  *Radnumrering härifrån…* i högerklicksmenyn); *Line numbering…* =
  Radnumrering…; **Count the lines of** — Räkna raderna i: *Varje slag*
  eller ett slag (*Vers*)
- **Numbering of this line** — Numrering av den här raden; **Counted** —
  Räknas; **Its number is shown** — Dess nummer visas: *Som de andras*,
  *Alltid*, *Aldrig*
- **annotation** (vid en rad) — anmärkning (anmärkningen, anmärkningar):
  *Anmärkning i högermarginalen*, *i vänstermarginalen*; i Utseende
  *Anmärkningarna till* *Sidan mitt emot numren*, *Vänster*, *Höger*
  (som *Numren till*)
- **Begins where the line before ended** — Börjar där föregående rad
  slutade; *the line before* = föregående rad
- **indentation step** — indragssteg (ett steg av Tabb); **Indent first
  line** — Indrag av första raden
- **long inline quotation** — långt citat i löptexten (en *varning* i
  checklistan)
- **Key** (ett slags tangent, Ctrl+Alt+0–9) — Tangent; *Keys* = Tangenter

## En fil i en vy och det nya efter 0.2.5 (2026-10-31)

- **a file in a view**, **the viewer** — en fil i en vy; filvisningen:
  fönstrets ena sida visar en fil ur biblioteket, en PDF eller en bild, i
  stället för en karta (*Visa filen*, *Visa ”…”*). Raden över filen säger
  *Sida 3 av 271*, med sidans tryckta nummer efter i parentes där det
  skiljer sig, *Gå till sida*, zoomen och knapparna. Messages talar om
  *filen*, aldrig om ”visaren”.
- **drawn** (om sidor) — ritas: en sida *ritas* (*Den här sidan kunde inte
  ritas*, *Ritar 12 sidor för utskrift…*), som i textigenkänningen
- **locked** — låst med ett lösenord (*Filen är låst med ett lösenord och
  kan inte visas*)
- **zoom** — zoom, som förut: *Anpassa till bredden* (= *As wide as the
  view*, samma ord som i ombrytningspanelen), *Hela bilden i vyn*,
  *{ $percent } %* med mellanrum, *Zoom, i procent*, *Välj zoom*
- **tab**, **the tabs of a project** — flik (fliken, flikar, flikarna);
  projektets flikar: filer ur biblioteket som ett projekt har uppslagna,
  var och en på sitt ställe (*Flikar*, *Flikarna i { $name }*, *Flikens
  meny*, *Stäng fliken*, *Stäng de andra flikarna*, *Öppna igen i en ny
  flik*, *Inte längre i biblioteket*). *Add to a project's tabs…* = Lägg
  till i ett projekts flikar…; *The project's tabs* (Delad vy) =
  Projektets flikar; *Added to the tabs of X* = Lades till bland flikarna
  i X. Samma ord som fliken *Lösa hänvisningar*.
- **bookmark** — bokmärke (bokmärket, bokmärken): ett ställe i en fil, en
  sida, som sparas med filen i biblioteket. *Mark this place* = Sätt ett
  bokmärke här (inte ”märk”, som kan läsas som *lägg märke till*, och inte
  ”markera”, som är det markerade); *Bookmarks and contents* = Bokmärken
  och innehåll
- **the contents of a file** — innehåll (filens egen innehållsförteckning,
  där en PDF har en): *Innehåll*, *Filen har ingen egen
  innehållsförteckning*
- **the image editor** — bildredigeringen (*Redigera* i filens rad): **turn
  left / right** — vrid åt vänster / åt höger; **flip sideways** —
  spegelvänd; **flip upside down** — vänd upp och ner; **crop** — beskär
  (*Beskär till 800 × 600 av 1600 × 1200*); **brightness** — ljusstyrka;
  **contrast** — kontrast; **saturation** — mättnad; *As it was* = Som den
  var (en regel tillbaka till 100 %); *Start again* = Börja om; *Keep as a
  new file* = Spara som en ny fil; *Leave without keeping?* = Lämna utan
  att spara?
- **a version of an image** — version (*Versioner* i figurens meny:
  originalet och kopiorna gjorda av det, var och en med sin storlek i
  pixlar)
- **a copy made smaller** — en mindre kopia (*Gör en mindre kopia*); i
  filnamnet *(mindre)*; en redigerad kopia heter *(redigerad)*,
  *(redigerad 2)*. core-pictures-edited = redigerad, core-pictures-smaller
  = mindre: ett ord vart, gement, utan parentes
- **drawing** (SVG) — ritning, som i textigenkänningen (*SVG, en ritning*;
  *en ritning har inga pixlar att redigera*)
- **pixels** — pixlar (*Pixlar*: 1600 × 1200)
- **thumbnails** — miniatyrer (*Vy*: *Lista* eller *Miniatyrer*, *Små*,
  *Medelstora*, *Stora*); *this kind of file is not shown small* = det här
  slaget av fil visas inte i miniatyr; *Include subfolders* = Ta med
  undermappar; *By kind* = Efter slag
- **Used in** — Används i (*En figur i { $project }*, *En figur i { $count }
  projekt*, *Används inte än*)
- **Made from** — Kopia av: står före namnet på filen en kopia gjordes av
  (redigerad, förminskad eller gjord för att bli figur). Inte ”Gjord av”,
  som i found.ftl betyder *gjord av Zotero*, upphovet. **Copies made from
  it** = Kopior av den
- **What it shows, in words** — Vad den visar, i ord (orden en läsare som
  inte kan se bilden får)
- **the columns of a reference** (bland filerna) — Personer, År, Titel,
  Förlag (som fields.ftl); **tr.** — övers. (*Lord; övers. Smith*), som i
  svenska litteraturförteckningar och i style.ftl; *Name by the reference*
  = Namnge efter referensen, *Name by their references* = Namnge efter
  referenserna
- **the folder Images** — mappen *Bilder* (dit det gamla bildförrådets
  bilder lades); det tredje valet bland bilderna vid ett projekt heter
  *Bibliotek*
- **mind map** — tankekarta (tankekartan, tankekartor): en fil från
  **Freeplane**, **FreeMind** eller **XMind**, som öppnas som ett projekt
  (*Öppna en tankekarta…*) eller som ett projekt sparas som (*Spara som
  en tankekarta…*; Freeplane och FreeMind, XMind eller **OPML**).
  Programmens namn översätts inte. Programmets egna kartor heter *karta*
  som förut.
- **left out** — utelämnad; *was left out* = utelämnades (*En del av det
  tankekartan rymmer har ingen plats i ett projekt, och utelämnades:*).
  Det som utelämnas: **images** — bilder (bildfiler); **pictures in
  texts** — bilder i texter (bildtexten behölls); **clouds** — moln;
  **summaries** — sammanfattningar (Freeplanes och XMinds egna; inte
  dokumentets sammanfattning, men här kan det inte blandas ihop);
  **boundaries** — avgränsningar; **hyperlinks** — länkar till webbsidor
  eller filer; **icons / markers** — ikoner eller symboler; **attributes**
  — attribut (andra än Kind, Time och Left out, som är namnen på alla
  språk); **labels** — etiketter (efter den första, som blev slaget);
  **times that could not be read** — tidsangivelser som inte kunde läsas;
  **associations** — associationer till ämnen (XMinds *topic* = ämne);
  **references to figures or parts** — korshänvisningar till figurer
  eller delar, som inte pekar på något där
- **the diagram as a picture** — *Spara diagrammet som SVG…*, *Spara
  diagrammet som en bild…* (en PNG, *PNG-bild*); *Diagrammet sparades som
  ”…”, 2400 × 1600 pixlar*; typsnitten *läggs in i filen*
- **printing** — skriva ut, utskrift (*Skriv ut…*, Ctrl+P; *Förbereder 12
  sidor för utskrift…*); **the pages to print** — Sidor att skriva ut:
  *Den enda sidan* / *Alla 12 sidor*, *Från [3] till [10]*, *Ritar 8
  sidor för utskrift…*, *Stoppa*
- **the two lengths of Look** (under *Radnumrering*) — *Numrens avstånd
  från texten*, *Anmärkningarnas avstånd från texten*, i centimeter
- **too large** (core) — *{ $path } är större än { $most } MB, vilket är det
  mesta som läses*; **not a zip archive** — inte ett zip-arkiv

## Chatten, associationernas pilar och utskrift från raden (2026-11-13)

- **chat** — chatt (chatten): en flik i dokumentpanelen, bredvid
  Kommentarer, där de som delar ett projekt skriver korta meddelanden till
  varandra. *Chatt* är det vanliga svenska ordet (SAOL stavar det så) och
  det som svensk programvara använder; *samtal* låter som ett telefonsamtal.
- **message** — meddelande (meddelandet, meddelanden); *Skriv ett
  meddelande*, *Skicka*; den som skrev utan namn är *Någon*
- **the conversation** — konversationen: alla meddelanden i ett projekts
  chatt (*Radera konversationen*), som i svenska chattprogram
- **arrow** (av en association) — pil (pilen): *Pil* med *Ingen*,
  *Till ”…”* och *Åt båda hållen*; **colour** — färg (*Färg*, *Ingen*).
  Både *pil* och *färg* är en-ord, så båda *None* blir *Ingen*.
- **Setting the pages…** — Bryter om sidorna… (som ombrytningen, när
  ett dokument skrivs ut med ombrytningspanelen stängd)
- **Print…** / **Export…** på en sidas rad — Skriv ut… / Exportera…, som i
  ombrytningspanelen

## Sökning, listorna i dokumentpanelen och nya versioner (2026-11-14)

- **view** (för en sida av ett projektfönster) — vy (vyn): *Stäng vyn*
  (×:et på en sida, tidigare *Stäng den här sidan*), som *Delad vy*.
- **Cited** / **Used** / **All** (omkopplaren i listorna över referenser
  och bilder i dokumentpanelen) — *Hänvisade till* / *Använda* / *Alla*;
  *Alla* passar bredvid både referenser och bilder.
- **What is searched** — *Vad det söks i* (menyn bakom förstoringsglaset i
  projektlistans fält); *Search the last project* = *Sök i det senaste
  projektet*.
- **Download page** — *Nedladdningssidan* (webbsidan installationsfilerna
  hämtas från); *Tell me when a new version is out* = *Säg till när en ny
  version finns*; *is out* = *är ute*.

## Snuttar (2026-11-25; till dess Anteckningsboken, 2026-11-17)

Anteckningsboken heter sedan 2026-11-24 *Snippets* på engelska, och
svenskan följer: **Snuttar**. Ingen anteckningsbok och ingen anteckning
finns kvar i det som engelskan kallar Snippets; *anteckning* är bara en
anteckning på en referens i biblioteket, eller en anteckning i ett
program som hämtas in (*Importera anteckningar…*).

- **Snippets** (platsen) — **Snuttar**, med stor bokstav som *Referenser*
  och *Filer* bredvid, och utan artikel: *Till Snuttar*, *Lades till i
  Snuttar*, *Referenser, Snuttar eller Filer*. Det som sägs om
  det som finns där heter *snuttarna* (*Bara snuttarna synkroniseras*).
  Bokmål *Snutter*.
- **snippet** — **snutt** (snutten, snuttar, snuttarna): en sak som samlats,
  en text eller en bild, med ett namn och så mycket som är känt om var den
  kom ifrån. *Snutt* är ett vanligt ord för en liten bit (*en snutt text*,
  *en snutt film*). *Urklipp* sägs inte: det är Windows och macOS ord för
  det som kopierats eller klippts ut (*Kopiera till Urklipp*), och en
  plats som heter så skulle läsas som det. En snutt är inget element och
  inget citat tills skribenten gör den till ett.
  *Text snippet* = textsnutt, *image snippet* = bildsnutt.
- **note** i det som var anteckningsboken — sägs inte längre: det som var en
  anteckning är en snutt. Anteckning är anteckningen på en referens i
  biblioteket (*Dina anteckningar*), och en not vid sidans fot heter *not*
  som förut; de blandas inte ihop med en snutt.
- **box** — sägs inte längre (sedan 0.3.1): engelskan säger *folder*, och
  svenskan *mapp* (mappen, mappar): snuttarna ligger i mappar, som projekten i
  listan. Förut *låda*. Aldrig *ruta*, som är hur ett element ritas i
  diagrammet. **Unsorted** — Osorterat (den första mappen).
- **stack** — **bunt** (bunten, buntar, buntarna): snuttar i ordning, med
  buntar i sig, som går in i en karta som element. *Bunta ihop* gör en
  (*Stack*, kommandot), *Ta isär* löser upp den (*Take apart*), *Fäll
  ihop* och *Fäll ut* visar den tät eller öppen. Aldrig *samling*, som är
  bibliotekets *collection*, och aldrig *hög* (som också är *Hög
  säkerhet*) eller *stapel* (som också är staplarna i ett diagram); *bunt*
  är det som hålls samman, som en bunt papper. Bokmål *bunke*.
- **way** (*Came*, *How* — hur en snutt kom hit) — *Hur den kom* i
  datorns lista, *Hur* på telefonen, med värden som *Inklistrad*, *Skriven
  här*, *Importerad*; *Collected* = Samlad, *Collected by* = Samlad av (på
  telefonen *Writer* = Skribent).
- **Turned** (hur kameran hölls) — Vriden; **Size** (bildens bredd och
  höjd i pixlar) — Storlek; **Without its details** (en kopia av en bild
  utan det filen säger om sig själv) — Utan uppgifter.
- **tag** — tagg (taggen, taggar), som i *found.ftl*; *etikett* är kvar för
  utseendeetiketter och associationernas etiketter.
- **surface** — yta (ytan): en låda visad som en yta där snuttarna
  ligger som **kort** (*card*) som flyttas runt; det andra sättet är
  **Lista**. **Not yet placed** — Ännu inte placerade.
- **taken in** — *tas in* (togs in, tagits in), som filerna som tas in i
  biblioteket: *Ord som tagits in*. *Brought in* (dokument, tabeller,
  anteckningar från andra program) är *hämtas in*. **passage** — passage.
- **source** — källa (källan, källor): en webbsida, en referens, en fil
  eller *Annat*. **Not looked at** — Inte tittad på.
- **Join** — Slå ihop; **Divide** — Dela (som *Dela cellen* i tabeller;
  *Dela* betyder också att dela ett projekt med andra, men saxen i
  snuttens rad gör det tydligt). *Dela upp* är Delad vy.
- **Starting texts** — Starttexter. **To Snippets** — Till
  Snuttar. **Snippets from outside come here** — Snuttar utifrån kommer
  hit.
- **the plugin for Firefox** — tillägget för Firefox (Firefox säger själv
  *tillägg*); **Set up** — Ställ in; *Firefox är inställt*.
- **The window of a snippet** — ett eget fönster för en snutt.
- **emoji groups** — som Unicodes grupper heter på svenska: Smileys,
  Människor, Djur och natur, Mat och dryck, Resor och platser, Aktiviteter,
  Objekt, Symboler.

## Formaterad text, överstrykning och senare versioner (2026-11-19)

- **Rich text** — formaterad text (som Outlook och andra e-postprogram säger):
  ett stycke av en text där utseendet ställs in för hand, som i en
  ordbehandlare, visat som ett vitt ark med verktyg överst. Aldrig ett ord
  för ”ruta” eller ”låda”. *Make it ordinary text* = Gör till vanlig text.
- **Text**, **Heading**, **Subheading** (i formaterad text) — Text, Rubrik,
  Underrubrik, som formatmallarna i en ordbehandlare. Rubriken ser bara ut
  som en.
- **As the document** — Som dokumentet (det som tar bort ett typsnitt, en
  storlek eller en färg som ställts in för hand); **Several** — Flera;
  **Clear formatting** — Rensa formatering.
- **Highlight** — överstrykning, som förut; dess färger: Ingen, Gul, Grön,
  Blå, Rosa, Orange, Lila, Grå, *En annan…*; knappen: *Överstrykningsfärg*.
  Färgerna i formaterad text: Svart, Grå, Röd, Orange, Grön, Blå, Lila, Brun.
- **Clear the snippet** — Töm snutten (knappen i snuttens eget
  fönster).
- **Later** (en version av Glaukopis som skrev i ett projekt eller i
  Snuttar, som den som kör inte kan öppna) — *senare version*
  (*skrevs av en senare version av Glaukopis*, *Uppdatera Glaukopis för att
  öppna det*), som core-projectfile-later.
- **Snippets** (i bibliotekets omkopplare) — Snuttar (*Referenser, Snuttar
  eller Filer*).

## Synkronisering, telefonen och dokumenttyper (0.2.15, 2026-11-23)

- **synchronization** — synkronisering (synkroniseringen), verbet
  *synkronisera*, som telefoner och e-postprogram säger: *Synkronisera nu*,
  *Sluta synkronisera på den här enheten*, *Senast synkroniserat …*.
- **device** — enhet (enheten, enheter, enheterna): en dator eller en
  telefon som skribenten själv har, och som synkroniseras med de andra.
  Synkroniseringens ord säger *enhet*, aldrig *dator*, eftersom en telefon
  också är en. *This device* = den här enheten; *your other devices* = dina
  andra enheter. *Remove the device* = ta bort enheten; *Rename the device*
  = Byt namn på enheten.
- **home** (kärnans ord för det servern håller för en skribents enheter) —
  sägs aldrig; kärnans meddelanden säger *det som de här enheterna
  synkroniserar* eller *synkroniseringen*, och gränssnittet säger det aldrig.
- **code** (för att gå med) — kod (koden); *Join with a code* = *Gå med via
  en kod* (för att inte säga *med* två gånger); knappen *Join* = *Gå med*,
  som i delade projekt. Koden *återkallas* (*withdrawn*), som en inbjudan.
- **Update is needed for synchronization** — Uppdatering behövs för
  synkronisering.
- **written in on two devices while they were apart** — skrevs i på två
  enheter medan de inte var i kontakt med varandra (*skriva i* ett projekt,
  som i *skrevs av en senare version*); *the devices met* = enheterna
  möttes (stället i granskningen: *Sedan ”enheterna möttes”*).
- **the phone's page** (phone.ftl) — *Photograph* = Ta foto (som kamerans
  knapp på en svensk telefon); *Picture or file* = Bild eller fil; *Back* =
  Tillbaka; *More* = Mer; *Kept here, and sent when the server is reached* =
  Sparat här, och skickas när servern nås.
- **document type** — dokumenttyp (dokumenttypen, dokumenttyper): vad ett
  dokument är (ett brev, en artikel, en avhandling), med de delar det har
  och hur det ser ut. Skribenten kan göra egna dokumenttyper i Utseende
  (*Spara som dokumenttyp…*, *Dokumenttypens namn*, *Redigerar
  dokumenttypen ”…”*, *Radera den här dokumenttypen…*) och spara ett
  dokuments ändringar som en. Aldrig *mall* eller *layout* för det som
  engelskan kallar *document type*. *Start from* = Utgå från; *Nothing* =
  Ingenting.
- **Breaks and whitespace** — Brytningar och mellanrum (knappen som visar
  tecknen för radbrytning, styckebrytning och mellanslag); **Enter key** —
  Returtangenten, med valen *Styckebrytning* (*Paragraph break*) och
  *Radbrytning* (*Line break*).
- **what another app shared** (core-notebook-shared-…) — gement, eftersom de
  står efter andra ord: *ingenting delades*, *{ $name } kunde inte läsas*.

## Filerna, ytan, sidindelningen och det nya i 0.3.1 (2026-12-03)

- **type** (för en fil, en snutt, en referens) — typ (typen, typer): *Filtyp*,
  *Alla typer*, *Efter typ*, *Den här typen av fil*, *Typ* som filter bland
  referenserna, filerna och snuttarna. Aldrig *slag*, som bara är ett
  elements, ett styckes och ett ords (*kind*). *Document type* heter som
  förut dokumenttyp.
- **File details** — Filuppgifter (förut *Om filen*); **File size** —
  Filstorlek; **Resolution** (en bilds pixlar) — Upplösning; **Description**
  (vad en bild visar, i ord) — Beskrivning.
- **sort by …** — *Efter författare*, *Efter år*, *Efter titel*, *Efter datum
  tillagt*, *Efter datum ändrat*; riktningen *A till Ö*, *Ö till A*, *Nyast
  först*, *Äldst först*, *Störst först*, *Minst först*.
- **the files of Snippets** — *Filer i Snuttar*, med valen *Visas*,
  *Utelämnas*, *Bara de här*; Snuttar *har* en fil, som ligger kvar överst
  bland filerna tills ingen snutt har den.
- **proposal** — förslag (förslaget, förslag): det en fils referens hittas
  som, och som skribenten tar eller lämnar (*Förslag*, *Hitta dess
  referens…*, *Kopplad till …*).
- **made smaller** (en PDF vars bilder görs mindre täta) — *Gör mindre…*,
  *Gör ”…” mindre*, *Gjordes mindre*; **Unclutter file** — *Rensa upp
  filen…*: en kopia av en PDF utan det som väljs (*En kopia av ”…” utan…*).
- **frame** — ram (ramen, ramar, ramarna): en sida delad i ramar, där var och
  en tar en del av det sidan rymmer; **arrangement** (av en sida) —
  sidindelning (*Sidindelning* i Utseende, *Sidindelning* i elementets
  meny). Aldrig *mall* eller *layout*. *Split across* = Dela tvärs, *Split
  down* = Dela på längden, *Join* = Slå ihop, *Holds* = Rymmer.
- **title page** — titelsida (titelsidan), inte framsida (som sägs om
  omslaget): *Anonymisera titelsidan*, *Titelsida* bland delarna.
- **surface** — yta (ytan), som förut; **card** — kort; **the pile** (det som
  inte har någon plats på ytan) — högen, men gränssnittet säger bara *Inte
  placerade*; **Spread out** — Sprid ut (*Sprid ut på ytan*); **Remove from
  surface** — Ta bort från ytan (snutten raderas inte); **Take out of the
  stack** — Ta ut ur bunten; **On the surface** — På ytan.
- **fold** (i en bild av två sidor) — veck (vecket, vecken): *Osäker på var
  vecket är*, *Letar efter vecken i …*; **split** — dela (*Dela sidorna…*,
  *Vänstra sidan först*, *Högra sidan först*, *Skär bort*); **straighten** —
  räta upp (*Räta upp varje sida*).
- **a part of the screen** (core-cut) — en del av skärmen, som klipps ut och
  blir en snutt; *Cut from the screen* = Utklippt från skärmen.
- **Glaukopis snippets** (appen som samlar) — *Glaukopis snuttar*;
  **Collected** (platsen med det som samlats) — Insamlat, verbet *samla in*;
  **Not sent** — Inte skickat; **Keep what was collected** — Behåll det som
  samlats in.
- **typesetting in a window of its own** — *I ett eget fönster*,
  *Sätt tillbaka i fönstret*; fönstrets titel *Ombrytning · …*.
- **where things came from** — varifrån saker kom (*Ta med varifrån saker
  kom*), vad en källa och det som är känt om den säger; **Copied** (att ett
  element kopierats från ett annat projekt) — Kopierad.
- **earlier versions** (av ett projekt som en nyare version uppdaterat vid
  första starten) — tidigare versioner, som i historiken.

## Namn som inte översätts

Glaukopis; Pandoc, Typst, Tesseract, Hunspell, LaTeX, LuaLaTeX, BibLaTeX,
Zotero, CSL, Markdown; filformatens namn (DOCX, ODT, PDF, EPUB, RTF, HTML,
SVG, PNG); typsnittens namn; referensstilarnas namn (APA, Chicago, MLA);
DOI, ISBN, ISSN, arXiv, URL.
