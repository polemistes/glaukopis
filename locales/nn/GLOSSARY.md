# Orda i Glaukopis på nynorsk

Vala her gjeld i alle filene under `locales/nn/`. Engelsk er kjelda;
bokmålsomsetjinga (`locales/nb/`) er gjord av forfattaren av programmet, og
vala hennar er tekne med der dei er god nynorsk. Norma er Språkrådet si
nynorsknorm frå 2012.

Vala vart gjorde 2026-10-06 og utvida 2026-10-18, då grensesnittet hadde
fått oppsett, malar, dokumentinnstillingar, delar, panelet Utsjånad,
sjekklista, filene i biblioteket, språkpakkar og uglekartet, og eit
prosjekt hadde vorte eitt tre.

## Tiltaleform og språkdrag

- **Tiltale**: *du* (deg, din/di/ditt/dine), som programvare på norsk
  gjer i dag. Programmet sjølv er *vi* der det må seie noko om seg sjølv
  («ber oss vente»). Knappar og menyval står i imperativ: *Lagre*,
  *Slett*, *Gi nytt namn*.
- **Infinitiv**: e-infinitiv (å skrive, å lagre, å hente), gjennomført.
- **Pronomen for ting**: *den* og *det* etter kjønn, ikkje *han/ho*, som
  norma tillèt og som er lettast å lese på skjerm.
- **Fortid av bli**: *vart* (blir – vart – blitt). *Gi – gir – gav – gitt.*
  *Søkje – søkjer – søkte – søkt.* *Byrje* heller enn *begynne*.
- **Typografi**: «…» som hermeteikn, ellipse-teiknet … med mellomrom
  framfor, som i bokmålsfilene («Vel …»), tankestrek –.
- **Fleirtalsformer** i Fluent: `one` og `other`. Hokjønnsord får -er/-ene,
  hankjønnsord -ar/-ane, inkjekjønnsord -/-a.

## Arbeidet

- **project** — prosjekt (eit prosjekt, prosjektet, prosjekt, prosjekta):
  eitt tre av element, der det øvste elementet ber namnet på prosjektet
- **tree** — tre (eit tre, treet, tre, trea)
- **map** — kart (eit kart, kartet, kart, karta). Kva element som helst
  kan **opnast som kart** («Opne som kart»), og ein går **opp til**
  elementet over («Opp til «…»»)
- **the owl map** — **uglekartet**: alle prosjekta teikna som eit kart
  rundt ugla (ei ugle, ugla), med mappene som merkelappar; òg «kartet over
  prosjekta». Som i bokmål («Uglekartet»)
- **element** — element (eit element, elementet, element, elementa); kva
  element som helst kan skrivast ut som eit dokument
- **the centre** — midten (elementet i midten); der engelsk no seier *the
  element in view*: **elementet du står i**, som i bokmål
- **the diagram** — diagrammet
- **the text** — teksten; «tekstvising» for text mode der det trengst
- **passage** — stykke (eit stykke av teksten, det merkte stykket)
- **kind** — som i bokmål to ord etter kva det er slag av: **type** for
  element (ein type, typen, typar, typane: person, stad, hending) og
  **slag** for avsnitt og ord (eit slag, slaget, slag, slaga: sitat, vers,
  liste). Begge er tydingar, aldri utsjånad. Bokmål skriv «slag elementer»
  nokre stader i `template.ftl` og `document-window.ftl`, men «type» i
  `kinds.ftl` og `parts.ftl`; nynorsk held seg til **type** for element
  overalt: «typar av element», «typemenyen»
- **look** — utsjånad (utsjånaden); «korleis eit slag blir sett» der det
  les betre. Utsjånaden høyrer til oppsettet, ikkje til teksten
- **the Look panel** — **Utsjånad**: panelet ved sida av
  førehandsvisinga, der alt som avgjer korleis sidene ser ut, blir stilt
  inn; «Opne Utsjånad». Same ordet som for *Appearance* i innstillingane,
  som i bokmål («Utseende»)
- **layout** — **oppsett** (eit oppsett, oppsettet, oppsett, oppsetta):
  korleis sida i eit dokument ser ut — margar, skrifter, overskrifter,
  notar, utsjånaden til slaga. «Manuskript» er eit oppsett. Filene og
  koden kallar det *format*. Som i bokmål
- **format** — no berre om filformat (Word, PDF): eit format, formatet,
  format, formata. Der grensesnittet før sa *format* om korleis sida ser
  ut, seier det no **oppsett**. Meldingane frå kjernen som framleis seier
  *format* på engelsk (`core-export.ftl`), har «dokumentformat» som før,
  som i bokmål
- **template** — **mal** (ein mal, malen, malar, malane): kva eit
  dokument av eit slag består av — kva delar det har og i kva rekkjefølgje,
  kva typar og slag det legg i handa, kva oppsett og referansestil det tek
  med seg, kva det krev, og kva filer det lagar. Ein mal blir vald i
  dokumentinnstillingane til eit element, og går i arv nedover treet. Som
  i bokmål
- **document settings** — **dokumentinnstillingar**: vindauget med
  dokumentet til eit element — malen, opplysningane, delane, utsjånaden,
  språket og sjekklista; i menyen «Dokumentinnstillingar …». Som i bokmål
- **details** — opplysningar (tittel, forfattarar, dato, nøkkelord,
  identifikatorar)
- **part** — **del** (ein del, delen, delar, delane): ein type element som
  har ein plass i dokumentet — samandrag, tileigning, vedlegg, omslag.
  Plassane er **forstoff**, **etterstoff** og **omslaget** (eit omslag).
  Som i bokmål
- **checklist** — **sjekkliste** (ei sjekkliste, sjekklista): det malen
  krev, mot teksten og treet; **requirement** — krav
- **style** — stil, referansestil (berre om tilvisingar og litteraturlista)
- **document** — dokument
- **the manuscript** — manuskriptet
- **the preview** — førehandsvisinga
- **export** — eksportere, eksport
- **bring in** — hente inn (hentar inn, henta inn); frå Zotero blir
  referansar *importerte*, som i bokmål. Der engelsk no sjølv seier
  *import* (språkpakkar, ordbøker, «Import the text as a map»), står
  **importere**, som i bokmål

## Nytt 2026-10-20: kva du skriv, sidene i førehandsvisinga, lesinga

- **what you are writing** — **kva du skriv**: knappen over
  førehandsvisinga som seier kva dokumentet er («Kva du skriv: vel …»), og
  **veljaren** (ein veljar, veljaren) av malane han opnar; «Kva skriv du?».
  Som i bokmål («Hva du skriver», «velgeren»)
- **About this document** — **Om dette dokumentet**: vindauget med
  opplysningane, språket og sjekklista til eit dokument; før heitte det
  *Dokumentinnstillingar*. Som i bokmål
- **front page** — **framside** (framsida); **title page** — tittelside
- **chip** — **brikke** (ei brikke, brikka, brikker, brikkene): den vesle
  merkelappen ved kanten av sida som seier kva ei linje i
  førehandsvisinga er, og opnar Utsjånad ved den. Som i bokmål
- **running head**, **header** — **topptekst** (toppteksten); **footer**
  — **botntekst** (botnteksten), som nynorskfilene alt seier; plassane i
  dei er *venstre*, *midten* og *høgre*
- **the summary** (av ei lesing) — **oversikta** (ei oversikt): det
  dialogen opnar med; «Tilbake til oversikta»
- **the pages** (av ei lesing) — **sidene**: stripa med små sider øvst,
  sida du ser på i tre ruter, og innstillingane ved sida av
- **try**, **tried** — **prøve**, **prøvd**: ei side blir lesen éin gong
  med innstillingane som gjeld for den; **trial** — **prøving** (ei
  prøving, prøvinga, prøvingar, prøvingane); «Prøvd med»
- **confidence** — **sikkerheit** (kor sikker Tesseract var): **Låg
  sikkerheit (73 %)**, **God sikkerheit**, **Høg sikkerheit**. Som i
  bokmål («sikkerhet»)
- **unsure words** — **usikre ord**
- **stretch** (av sider) — **bolk** (ein bolk, bolken, bolkar, bolkane):
  sider som blir lesne likt, viste som band over stripa. Som i bokmål
- **read poorly** — **lesen dårleg** (under 80 %)
- **Gothic type** — **gotisk skrift**; **the Fraktur model** —
  **frakturmodellen**; som namn på modellen «Fraktur (gotisk skrift)»
- **percentages** — med mellomrom: «73 %»

## Nytt 2026-10-24: vindauget, færre ord, bidragsytarane, linjene

- **the list** — **lista** (ei liste, lista): treet over alle prosjekta og
  mappene, til venstre i vindauget; «lista over prosjekt til venstre». Som
  i bokmål
- **the start screen** — **startsida** (ei startside): det som står når
  ikkje noko prosjekt er ope
- **side** (av vindauget) — **side** (ei side, sida, sider, sidene): kvar
  side held eit prosjekt for seg, med stien øvst og ein rad med ikon;
  «Lukk denne sida»; *Switch sides* — «Byt om sidene», ikkje «Byt side»,
  som kan lesast som å bla om. Som i bokmål elles. Der *sidene* kan lesast som
  sidene i eit dokument, står «sidene i vindauget». *Rute* var ordet for
  ei side før 2026-10-23, og står att berre i biblioteket
- **the path** — **stien** (ein sti, stien, stiar): kvar du er i treet,
  øvst på kvar side; «Meir av stien». Som i bokmål
- **Split view** — **Delt vising**: to sider i vindauget. På knappen, kort:
  **Todelt**, ikkje «Del», som er å dele med andre
- **the typesetting pane** — **ombrekkinga** (ei ombrekking, ombrekkinga),
  **ombrekkingspanelet**: sidene i dokumentet, brotne om, med Utsjånad ved
  sida av; «Skjul ombrekkinga». Som i bokmål
- **the document pane** — **dokumentpanelet**: panelet til sida du er i;
  «Kva dokumentpanelet viser»
- **pane** — **panel** (eit panel, panelet, panel, panela), som i bokmål
- **zoom** — **forstørring** (ei forstørring); «Tilpass breidda», «Større
  sider», «Mindre sider»
- **the marks of whitespace** — **teikn for mellomrom og avsnitt** (¶, ↵
  og ringen for eit hardt mellomrom). Menyen **Merke** er framleis den med
  kursiv, feit og dei andre merka
- **hard space** — **hardt mellomrom** (eit hardt mellomrom), der linja
  ikkje blir broten
- **clone** — **klon** (ein klon, klonen, klonar, klonane), **klone** (å
  klone): eit element som står ein annan stad med eige namn og teksten og
  underelementa til originalen; «Klon av «…»», «Gå til originalen»
- **sub-element** — **underelement** (eit underelement, underelementa);
  *Add child element* — «Legg til underelement»; *Add sibling element* —
  «Legg til element på same nivå». Som i bokmål
- **fold**, **unfold** — som før: **brette saman**, **brette ut**; «Brett
  saman», «Brett ut»
- **Enter** (eit element) — **Gå inn**; før «Opne som kart»
- **Time stamp…** — **Tidsstempel …** (eit tidsstempel): når eit element er
- **image** — **bilete**, som for *picture* før: engelsk har skifta ord,
  nynorsk har eitt ord for begge; *Among the images* — «Blant bileta»
- **look chip** — **brikke for utsjånaden** (sjå *chip* ovanfor): «Vis
  brikker for utsjånaden i førehandsvisinga»
- **Document properties** — **Dokumenteigenskapar**: vindauget som før
  heitte *Om dette dokumentet*
- **document type** — **dokumenttype** (ein dokumenttype, dokumenttypen,
  dokumenttypar): det engelsk no seier i nye meldingar om det som er ein
  mal; eldre meldingar som seier *mal*, står som dei er. Som i bokmål
- **contributor** — **bidragsytar** (ein bidragsytar, bidragsytaren,
  bidragsytarar, bidragsytarane), kvar med ei **rolle** (ei rolle, rolla):
  **Forfattar**, **Redaktør**, **Omsetjar** (ein omsetjar, omsetjarar)
- **Edited by …**, **Translated by …**, **Edited and translated by …** —
  på tittelsida, i `document.ftl`: **Redigert av …**, **Omsett av …**,
  **Redigert og omsett av …**; brytaren på framsida i Utsjånad er
  **Redaktørar og omsetjarar**
- **Line numbering from here** — **Linjenummerering herifrå**: vindauget for
  korleis linjene frå markøren og vidare blir nummererte
- **Numbering of this line** — **Nummereringa av denne linja**
- **Counted** — **Blir talt** (telje – tel – talde – talt); *Count the
  lines of* — «Tel linjene av»; *Its number is shown* — «Nummeret blir
  vist»: «Som dei andre», «Alltid», «Aldri»
- **annotation** — **merknad** (ein merknad, merknaden, merknader,
  merknadene) i margen: «Merknad i høgremargen»; *Annotations on the* —
  «Merknadene på»
- **indentation step** — **innrykkstrinn** (eit trinn): kor langt eitt
  trykk på Tab set eit avsnitt inn; «eitt trinn inn». Som i bokmål
- **Begins where the line before ended** — **Byrjar der linja før slutta**
- **inline number** — **tal i linja**; før *referansemerke*. Som i bokmål
- **paragraph kind**, **words kind** — framleis **slag avsnitt**, **slag
  ord**, ikkje *ordslag*, som er ein term i grammatikken. Bokmål har gått
  over til «Avsnittstype», «Ordtype»; nynorsk held seg til *slag*, som
  filene elles seier
- **key** (for eit slag) — **tast** (ein tast, tasten, tastar):
  Ctrl+Alt+0–9
- **Default …** — **Standard …**: «Standard dokumenttype», «Standard
  utsjånad», «Standard referansestil», «Ingen: som dokumenttypen har det»

## Nytt 2026-10-31: ei fil i ei vising, fanene, bokmerke, biletredigeringa, tankekart, utskrift

- **a file in a view** — **ei fil i ei vising**: ei side av vindauget kan
  vise ei fil frå biblioteket, ein PDF eller eit bilete, i staden for eit
  kart; «Vis fila». **the viewer** — **filvisinga** (ei filvising,
  filvisinga): sidene i fila med lina over dei. I meldingane oftast berre
  **visinga**: «Så brei som visinga», «Heile biletet i visinga». Som i
  bokmål («visningen»)
- **the bar** (over fila) — **lina** (ei line, lina): «knappen i lina»
- **tab** — **fane** (ei fane, fana, faner, fanene), som nettlesarane seier;
  **the tabs of a project** — **fanene til prosjektet**: filene som er
  lagde til prosjektet frå biblioteket, kvar på sin eigen stad; «Legg til i
  fanene til eit prosjekt …», «Fanene til «…»», «Lukk fana», «Lukk dei
  andre fanene», «Opne att i ei ny fane». Som i bokmål
- **bookmark** — **bokmerke** (eit bokmerke, bokmerket, bokmerke, bokmerka):
  ein stad, ei side, i ei fil, teke vare på med fila i biblioteket; «Merk
  denne staden», «Gi nytt namn», «Fjern». Som i bokmål
- **the contents** (of a file) — **innhaldet**, **innhaldslista** til fila
  sjølv: «Bokmerke og innhald», «Fila har inga eiga innhaldsliste». Som
  `document-contents` («Innhald»)
- **drawn** (pages) — **teikna**: sidene blir teikna, «Denne sida kunne
  ikkje teiknast», «Teiknar { $count } sider for utskrift …»
- **locked** — fila **ber om eit passord**
- **zoom** — **forstørring**, som før: «Forstørring», «Forstørring i
  prosent», «Vel ei forstørring»; **As wide as the view** — **Så brei som
  visinga**; **The whole image in the view** — **Heile biletet i visinga**
- **Files of the library** (menyen i lina) — **Filene i biblioteket**;
  «Finn ei fil»
- **the image editor** — **biletredigeringa**; knappen **Rediger**. Dei seks
  handlingane: **Turn left/right** — **Drei til venstre / Drei til høgre**;
  **Flip sideways** — **Spegelvend**; **Flip upside down** — **Snu opp
  ned**; **Crop** — **Skjer til** (skjere – skar – skore): «Skore til 800 ×
  600 av 1600 × 1200»; **Brightness** — **Lysstyrke**; **Contrast** —
  **Kontrast**; **Saturation** — **Metting** (fargemetting). **As it was**
  — **Som det var**; **Start again** — **Byrj på nytt**; **Keep as a new
  file** — **Ta vare på som ny fil** (nynorsk har ikkje *behalde*);
  «Teke vare på som …»
- **edited**, **smaller** (i filnamn) — **redigert**, **mindre**: «plate
  (redigert).jpg», «plate (redigert 2).jpg», «plate (mindre).jpg»
- **version** (av biletet i ein figur) — **versjon** (ein versjon, versjonen,
  versjonar): originalen og kopiane som er laga av den; menyen **Versjonar**
- **a smaller copy** — **ein mindre kopi**: «Lag ein mindre kopi»
- **a drawing** (SVG) — **ei teikning**: «SVG, ei teikning»; ei teikning har
  ingen pikslar å redigere. **pixels** — **pikslar** (ein piksel, pikslane)
- **the Files view** — **Vising**: **Liste** eller **Miniatyrar** (ein
  miniatyr, miniatyren, miniatyrar, miniatyrane), **Små**, **Middels**,
  **Store**; «Ta med undermappene»; «Etter type». Som i bokmål
- **Used in** — **Brukt i**: «Ein figur i «…»», «Ein figur i { $count }
  prosjekt», «Ikkje brukt enno»
- **What it shows, in words** — **Kva det viser, med ord**, som
  `figures-shows-placeholder` («Med ord, for dei som ikkje kan sjå det»)
- **Made from** — **Laga av**, framfor namnet på fila ein kopi er laga av;
  **Copies made from it** — **Kopiar laga av den**. Som i bokmål
- **Read** (ei fil i biblioteket) — **Les**
- **tr.** — **oms.**, som `style.ftl` alt seier («red.», «oms.»): «Lord;
  oms. Smith». Bokmål: «overs.»
- **Name by the reference** — **Gi namn etter referansen**, **Gi namn etter
  referansane**
- **mind map** — **tankekart** (eit tankekart, tankekartet, tankekart,
  tankekarta): ei fil frå **Freeplane**, **FreeMind** eller **XMind**, namna
  som dei er; **OPML** likeins
- **left out** — **utelate** (utelaten, utelate, utelatne), som
  `core-import.ftl` alt seier: «… vart utelate:». Det som ikkje har nokon
  plass: **images** — **bilete**; **pictures in texts** — **bilete i
  tekstar** (biletteksten vart teken vare på); **clouds** — **skyer** (ei
  sky); **summaries** — **samandrag**; **boundaries** — **avgrensingar** (ei
  avgrensing); **hyperlinks** — **lenkjer til nettsider eller filer**;
  **icons** — **ikon** (eit ikon, ikona); **attributes** — **attributt**
  (eit attributt, attributta); **labels** — **etikettar** (ein etikett), for
  å skilje dei frå merkelappane på mapper og slag; **times** —
  **tidspunkt**; **associations** — **assosiasjonar**, som `text.ftl`;
  **references to figures or parts** — **kryssreferansar til figurar eller
  delar**
- **the diagram as a picture** — **diagrammet som bilete**: «Lagre
  diagrammet som SVG …», «Lagre diagrammet som bilete …»; «PNG-bilete»;
  **the fonts** — **skriftene**
- **print** — **skrive ut** (skriv ut, skreiv ut, skrive ut); knappen og
  menyvalet **Skriv ut …**; **printing** — **utskrift** (ei utskrift,
  utskrifta); **Pages to print** — **Sider som skal skrivast ut**; «Den eine
  sida», «Alle { $count } sidene»; «Frå [3] til [10]»; «Førebur { $count }
  sider for utskrift …»
- **Numbers from the text**, **Annotations from the text** (to lengder i
  Utsjånad, i centimeter) — **Numra frå teksten**, **Merknadene frå
  teksten**
- **the store** (of pictures) — biletlageret er gått inn i biblioteket:
  bilete er filer i biblioteket som alle andre, og dei frå det gamle lageret
  ligg i mappa **Bilete** (`core-library-images-folder`). Meldingane som
  nemner *lageret* frå før, står som dei er
- **Open in another program** — **Opne i eit anna program**

## Nytt 2026-11-13: samtalen, pilene og fargane til assosiasjonane, utskrift frå lina

- **chat** — **samtale** (ein samtale, samtalen, samtalar, samtalane): fana
  i dokumentpanelet der dei som deler eit prosjekt, skriv til kvarandre;
  «Mellom kartet og samtalen». Det norske ordet, ikkje lånordet, som i
  bokmål. **the conversation** (alt som er skrive) er same ordet:
  «Slett samtalen»
- **message** — **melding** (ei melding, meldinga, meldingar, meldingane):
  «Skriv ei melding», «Meldinga vart sletta», «Ei ny melding i …»
- **arrow** (av ein assosiasjon) — **pil** (ei pil, pila, piler, pilene):
  «Pil», «Til «…»», «Begge vegar». Dei to *None* følgjer kjønnet: **Inga**
  (pil) og **Ingen** (farge)
- **Setting the pages…** — **Bryt om sidene …**, med ordet for
  ombrekkinga (bryte – bryt – braut – brote)

## Nytt 2026-11-17: notatblokka, samtalen svart, element av eit avsnitt

- **notebook** — var **notatblokk** (ei notatblokk, notatblokka) til
  2026-11-24; heiter no **Snuttar**, sjå *Nytt 2026-11-25* nedanfor. Ikkje
  «Jupyter-notatbok» (`core-import-document-notebook`)
- **note** (i notatblokka) — var **notat**; det som var eit notat i
  notatblokka, er no ein **snutt**. **Notat** står berre for eit notat på ein
  referanse i biblioteket og for notata i andre program som blir importerte
  (`notebook-import-*`, `core-notes-*`); **ein note** er framleis ein note
  nedst på sida (`keys-writing-note`, `text-holds-footnote`)
- **box** — **boks** (ein boks, boksen, boksar, boksane); den første heiter
  **Usortert**
- **tag** — **merkelapp** (ein merkelapp, merkelappen, merkelappar,
  merkelappane), som i bokmål og som merkelappane på mapper, slag og
  assosiasjonar. **Etikett** står framleis berre for *labels* i tankekart
- **surface** — **flate** (ei flate, flata, flater, flatene): ein boks vist
  som ei flate med snuttane som **kort** (eit kort, kortet, kort, korta) som
  blir flytte rundt; den andre visinga er **Liste**; **Not yet placed** —
  **Ikkje plassert enno**
- **taken in** — **teke inn** (ta – tek – tok – teke; «takast inn»): ord som
  kom frå ein annan stad, mot dei eigne orda; skilt frå **hente inn** (om
  dokument og referansar). **passage** står som **stykke** der det trengst.
  **source** — **kjelde** (ei kjelde, kjelda, kjelder, kjeldene): **Nettside**,
  **Referanse**, **Fil** eller **Anna**; **No source** — **Inga kjelde**
- **Not looked at** — **Ikkje sett på**
- **Join** — **Slå saman**; **Divide** — **Del opp**, ikkje berre «Del», som
  er å dele med andre
- **Starting texts** — **starttekstar** (ein starttekst, starttekstar,
  starttekstane)
- **To Snippets** — **Til Snuttar**; **Snippets from outside come here** —
  **Snuttar utanfrå kjem hit**; **the window of a snippet** — **vindauget til
  ein snutt** (før 2026-11-25: «Til notatblokka», «Notat utanfrå kjem hit»,
  «vindauget til eit notat»)
- **set up** (Firefox) — **setje opp** («Firefox er sett opp», knappen
  **Set opp**); **the plugin for Firefox** står berre i kommentarar
- **Emoji** — **emoji**, uendra; gruppene har namn som i Unicode:
  **Smilefjes**, **Menneske**, **Dyr og natur**, **Mat og drikke**,
  **Reise og stader**, **Aktivitetar**, **Gjenstandar**, **Symbol**
- **Help** — **Hjelp**; **the guide** — **rettleiinga**
- **to do** (eit punkt som kan krysse av) — **gjeremål**

## Nytt 2026-11-19: formatert tekst, uthevingsfargar, ei nyare versjon

- **rich text** — **formatert tekst** (`byhand-name`): eit stykke av ein
  tekst der utsjånaden blir stilt for hand, som i eit tekstbehandlingsprogram,
  vist som eit kvitt ark med verktøy øvst. Aldri eit ord for «boks». Som i
  bokmål («Formatert tekst»)
- **Text**, **Heading**, **Subheading** (i formatert tekst) — **Tekst**,
  **Overskrift**, **Mellomtittel**; ein overskrift her ser berre ut som ein
  overskrift. *Undertittel* er *subtitle* i opplysningane til eit dokument
- **As the document** — **Som dokumentet**: vala som tek ein font, ein
  storleik eller ein farge sett for hand bort att
- **Several** — **Fleire**; **More tools** — **Fleire verktøy**; **More**
  (menyen med tre prikkar) — **Meir**
- **set by hand** — **sett for hand**; **Clear formatting** — **Fjern
  formatering**
- **colours** (i fargemenyar) — **Svart**, **Grå**, **Raud**, **Oransje**,
  **Grøn**, **Blå**, **Lilla**, **Brun**; for markørpenn **Gul**, **Grøn**,
  **Blå**, **Rosa**, **Oransje**, **Lilla**, **Grå**; **None** — **Ingen**;
  **Another…** — **Ein annan …**
- **Highlight colour** — **Uthevingsfarge**; sjølve ordet er som før
  **utheving** (`editor-highlight`)
- **Clear the note** — **Tøm notatet**, som **Tøm søket**
- **written by a later version** — **skriven av ein nyare versjon**
  (`project-later`, `notebook-later`); i eit delt prosjekt **Skrive i med ein
  nyare versjon**. **Update** — **Oppdater**

## Nytt 2026-11-23: synkronisering, telefonen, dokumenttypen, skift

- **device** — **eining** (ei eining, eininga, einingar, einingane): ei
  datamaskin eller ein telefon som høyrer til den som skriv, og som blir
  synkroniserte med kvarandre. Orda om synkroniseringa seier *eining*, aldri
  *datamaskin*, for ein telefon er òg ei eining; berre den eine setninga om
  kva som er likt på kvar av datamaskinene dine seier datamaskin. Bokmål:
  «enhet»; nynorsk har ikkje det ordet
- **synchronization** — **synkronisering** (ei synkronisering, synkroniseringa);
  **synchronize** — **synkronisere** (synkroniserer, synkroniserte, synkronisert;
  «blir synkroniserte» om mange ting). **Stop synchronizing** — **Slutt å
  synkronisere**; at synkroniseringa har stansa (stanse – stansar – stansa –
  stansa), ikkje «stoppa»
- **the home** (kjernen sitt ord for det tenaren held for eininga til ein
  skribent) — blir ikkje sagt til den som skriv: **synkroniseringa** eller
  **einingane dine**, som i bokmål
- **code** (til å bli med frå ei anna eining) — **kode** (ein kode, koden,
  kodar, kodane): **Bruk ein kode** (*Join with a code*, som bokmål «Bruk en
  kode»), knappen **Bli med**, **Byrj her** (*Start here*), **Start
  synkronisering**
- **Update is needed for synchronization** — **Oppdatering trengst for
  synkronisering**: orda til eigaren, same setning i innstillingane, på telefonen
  og i kjernen
- **Written in on two devices while they were apart** — **skrive i på to
  einingar medan dei var utan kontakt med kvarandre**; **the devices met** —
  **einingane møttest**
- **Photograph** (knappen som opnar kameraet) — **Ta bilete**; **Picture or
  file** — **Bilete eller fil**
- **shared** (om ord og filer ei anna app gir frå seg på ein telefon) —
  **delt**: «ingenting vart delt»
- **Breaks and whitespace** — **Skift og mellomrom** (knappen som viser
  teikna for linjeskift, avsnittsskift og mellomrom); **Enter key** —
  **Enter-tasten**: **Avsnittsskift** eller **Linjeskift**
- **Reset** (tek ei endring bort att) — **Tilbakestill**; **Description**
  (av ein dokumenttype) — **Skildring**; **Look taken from** — **Utsjånad
  henta frå**. *Ein dokumenttype* seier aldri *mal* eller *oppsett* i dei nye
  meldingane
- **template**, **layout** — blir ikkje sagde til den som skriv (2026-11-22):
  der engelsk seier *document type* står **dokumenttype** (ein dokumenttype,
  dokumenttypen, dokumenttypar, dokumenttypane), ikkje *mal*; der engelsk seier
  *Look* står **Utsjånad** (utan artikkel, som namnet på panelet: «Frå
  Utsjånad», «Utsjånad avgjer kor djupt»), ikkje *oppsettet*. *Oppsett* står
  berre for noko anna: korleis ei side blir lesen (OCR) og å setje opp Firefox.
  Heile nynorskfila er gått gjennom for dette 2026-11-23; *Parts* i Utsjånad er
  **Delar**
- **Export** / **Import** (eit prosjekt som fil, Org eller tankekart) —
  **Eksporter** / **Importer**, ikkje *Lagre som* og *Opne*: «Eksporter som
  fil …», «Importer ei Org-fil …», «vart eksportert som tankekart»
- **this computer** → **this device** (der engelsk no seier *device*:
  `network-tls`, `figures-picture-absent`, `notebook-file-not-here`,
  `settings-set-aside-person`) — **denne eininga**; elles står *datamaskina*
  som før, òg der engelsk seier *computer*

## Nytt 2026-11-25: Snuttar, snutt, bunke

Notatblokka vart Snuttar (engelsk *Snippets*) 2026-11-24, og eit notat i den
ein snutt. Bokmål har *Snutter*, *en snutt*, *bunke* og *boks*; nynorsk har
dei same orda i nynorsk form, valde 2026-11-25.

- **Snippets** (staden i biblioteket, mellom Referansar og Filer) —
  **Snuttar**, med stor bokstav og utan artikkel, som **Referansar** og
  **Filer**: «Til Snuttar», «Opne Snuttar», «Lagt i Snuttar», «I Snuttar».
  Ingen ord for heilskapen blir vist. Der engelsk seier *the snippets* med
  liten bokstav (ikkje namnet på staden), står **snuttane**: «Snuttane
  kunne ikkje lesast», «Berre snuttane blir synkroniserte»
- **snippet** — **snutt** (ein snutt, snutten, snuttar, snuttane): éin ting
  samla, eit stykke tekst eller eit bilete, med eit namn og så mykje som er
  kjent om kvar det kom frå. Eit element er det ikkje, og eit sitat er det
  ikkje før den som skriv gjer det til eitt. Ikkje «notat»: *notat* er eit
  notat på ein referanse eller i eit anna program. **text snippet** — **tekstsnutt**
  (ein tekstsnutt, tekstsnuttar); eit **image snippet** blir ikkje sagt med
  eit samansett ord: «ein snutt med eit bilete», «eit bilete»
- **stack** — **bunke** (ein bunke, bunken, bunkar, bunkane): snuttar i
  rekkjefølgje, med bunkar i seg, som blir til element i eit kart. Ikkje
  **samling** (ei samling i biblioteket, ei mappe med referansar) og ikkje
  «stabel». **Stack** (kommandoen) — **Lag bunke**; **Take apart** —
  **Løys opp** (løyse – løyser – løyste – løyst; imperativ *løys*);
  **Fold**, **Unfold** — **Brett saman**, **Brett ut**, som elles; **Make a
  stack of what is selected** — **Lag ein bunke av det som er valt**
- **box** — **boks** (ein boks, boksen, boksar, boksane), som før: der
  snuttar ligg, ei flate eller ei liste. Ikkje boksen i diagrammet, som er
  korleis eit element blir teikna
- **From**, **About** (listene under ein snutt) — **Frå**, **Om**, kvar
  med eit namn og ein verdi; **Collected** — **Samla**; **Collected by** —
  **Samla av**; **Came** — **Kom**; verdiane for korleis ein snutt kom er
  i nøytrum eller utan kjønn: **Skrive her**, **Lima inn**, **Delt**,
  **Lese i ei fil**, **Importert**
- **photograph** — **bilete**, som *picture* og *image*: nynorsk har eitt
  ord for alle tre (sjå *image* ovanfor). Berre i `credits-what-kamadak-exif`
  står **fotografi**, som før. Knappen **Photograph** — **Ta bilete**
- **Kind** (av ein snutt: tekst eller bilete) — **Type**
- **app** — **app** (ein app, appen, appar, appane)
- **Without its details** — **Utan opplysningane i fila**: ein kopi av eit
  bilete som viser det same og ikkje seier noko om seg sjølv (Exif og
  liknande); i filnamn **utan opplysningar**
- **the web view** — **nettvisinga** (til systemet); *Software Update* i
  macOS står som macOS sjølv skriv det på norsk: **Programvareoppdatering**

## Nytt 2026-12-03: filene i biblioteket, sideinndelinga, flata, PDF-ar, appen som samlar

Orda for 0.3.1, valde av omsetjaren (nynorsk); bokmålsorda stod ved sida av.

- **file type** — **filtype** (ei filtype, filtypa): *File type* i opplysningane
  til ei fil, **Type** i filter og kolonnar, **Etter type**; **Alle typar**,
  «denne typen fil». Aldri *slag*, som er til avsnitt og ord. Typane er **PDF**,
  **Bilete**, **Dokument** og **Anna fil**. **File details** — **Filopplysningar**,
  **File size** — **Filstorleik**, **Resolution** (av eit bilete, i pikslar) —
  **Oppløysing**, **Description** (av eit bilete, for dei som ikkje kan sjå det)
  — **Skildring**
- **made smaller** (ein PDF gjort mindre ved bileta sine) — **gjort mindre**
  (gjere – gjer – gjorde – gjort): **Gjer mindre …**, «Gjer «…» mindre»,
  «Gjort mindre: 12 MB → 4 MB». Etter agreement: «ei fil gjord mindre», «filer
  gjorde mindre»; elles **gjort**. *Kunne ikkje gjerast mindre*. Ikkje «mindre
  utgåve» eller «komprimere»
- **proposal** — **framlegg** (eit framlegg, framlegget, framlegg, framlegga):
  referansen som blir funnen for ei fil, tilbydd den som skriv, som tek han eller
  lèt han liggje; verbet er **føreslå** (føreslått), som `found.ftl` alt seier.
  **Find its reference** — **Finn referansen …**; mens det går føre seg
  **Leitar etter referansen …**
- **unclutter** (ei PDF-fil) — **Rydd opp i fila …**: eit vindauge viser kva fila
  har utanom sidene sine (kommentarar, lenkjer, bokmerke, skript …), og ein kopi
  blir laga utan det som er valt
- **arrangement** — **sideinndeling** (ei sideinndeling, sideinndelinga,
  sideinndelingar): korleis ei side er delt i **rammer**. Same ord som i
  bokmål («Sideinndeling»). Aldri *oppsett* eller *mal*
- **frame** — **ramme** (ei ramme, ramma, rammer, rammene): eit felt på ei side
  som tek ein del av det sida held; «Del på tvers», «Del nedover», «Slå saman»,
  «Meir enn det er plass til». **Gap between frames** — «Avstand mellom rammene»
- **the pile** (det som ikkje har nokon plass på flata) — har ikkje noko eige
  ord i grensesnittet: **Ikkje plassert**. Ikkje «haug» eller «stabel»
- **Spread out** — **Sprei utover** (spreie – spreier – spreidde – spreidd;
  imperativ *sprei*); **Spread out on the surface** — **Sprei utover flata**;
  **Remove from surface** — **Fjern frå flata**; **Take out of the stack** —
  **Ta ut av bunken**. **the surface** er framleis **flata** (ei flate, flata)
- **a part of the screen** — **ein del av skjermen**: klipt ut som eit bilete og
  gjort til ein snutt (`core-cut.ftl`); **Cut from the screen** — **Klipt ut frå
  skjermen**; **a window** (som synte i det klipte) — **vindauge**
- **fold** (i ei dobbeltside) — **fals** (ein fals, falsen, falsar, falsane):
  **Usikker på kvar falsen er**. Ikkje «brett», som nynorsk ikkje har slik
- **split** (eit bilete eller sidene i ei skanning) — **del** (**Del i to**,
  **Del sidene …**, **Del dette biletet**); sidene er **venstre** og **høgre**;
  **Cut away** — **Skjer bort**; **Straighten** — **Rett opp** («Rett opp kvar
  side»)
- **a stack made of the pages of a PDF** — **ein bunke av sidene** («Sider til
  Snuttar …», «Lag bunken»); sidene blir **teikna** («kunne ikkje teiknast»)
- **Glaukopis snippets** (appen som samlar, på ein telefon) — **Glaukopis
  snuttar**; **Collected** — **Samla**, **Not sent** — **Ikkje sendt**,
  **Keep what was collected** — **Ta vare på det som er samla**
  (nynorsk har ikkje *behalde*)
- **the errors of a child process** (`core-pdf.ftl`, `core-pictures.ftl`, feil frå
  ein eigen prosess): ein prosess som **vart stoppa**, ei fil som **er låst**, som **tok
  lengre tid enn den får**, som **tok meir minne enn den får**; **no process
  could be started** — «ingen prosess kunne startast»
- **Projects updated** (`project-shaped`) — «vart oppdatert»; kvar ligg mellom
  **dei tidlegare versjonane** sine, som `sync-apart-earlier` seier
- **title page** — **tittelside** (tittelsida), ikkje *framside*, i
  Utsjånad og i førehandsvisinga (*Anonymiser tittelsida*, *Tittelside*)

## Referansar og tilvisingar

- **the library** — biblioteket
- **reference** — referanse (ein referanse, referansen, referansar, referansane)
- **work** — verk
- **collection** — samling (ei samling, samlinga, samlingar, samlingane)
- **attachment** — vedlegg
- **note** (i biblioteket) — notat (eit notat, notatet, notat, notata); ein
  merknad i ein kommentartråd er **merknad**
- **citation** — kjeldetilvising (ei kjeldetilvising, kjeldetilvisinga,
  kjeldetilvisingar, kjeldetilvisingane); å sitere eit verk er «å vise til»
- **locator** — stad i verket (side, kapittel, vers, linje)
- **lookup** — oppslag; å slå opp
- **loose citations** — **lause kjeldetilvisingar** (ei laus
  kjeldetilvising, dei lause kjeldetilvisingane): kjeldetilvisingar i ein
  tekst som er henta inn utanfrå, kjende att, men enno ikkje knytte til
  ein referanse i biblioteket; på fana «Lause tilvisingar». Før 2026-10-18
  heitte dei *funne kjeldetilvisingar*. Bokmål: «Løse kildehenvisninger»
- **citation key** — nøkkel
- **the files of the library** — **filene i biblioteket**: eit eige lager
  ved sida av bileta, i eigne mapper; ei fil høyrer til ingen, éin eller
  fleire referansar. **assign** — gi til ein referanse; **unassigned** —
  utan referanse; **going-through** — gjennomgangen, å gå gjennom filene

## Ord og merke

- **foreign words** — anna språk; ord på eit anna språk
- **title of a work** — tittel på eit verk
- **term** — term
- **mention** — omtala ord
- **highlight** — utheving
- **marks** — merke (eit merke, merket, merke, merka): kursiv, feit,
  kapitelar, understreking, heva, senka, gjennomstreka, kode

## Bilete, figurar, tabellar og formlar

- **picture** — bilete (eit bilete, biletet, bilete, bileta)
- **the store** — biletlageret
- **figure** — figur (ein figur, figuren, figurar, figurane)
- **caption** — bilettekst under ein figur; tabelltekst over ein tabell;
  «teksten under/over» der begge er meinte
- **pointer** — kryssreferanse; å vise til
- **table** — tabell (ein tabell, tabellen, tabellar, tabellane)
- **formula** — formel (ein formel, formelen, formlar, formlane);
  **equation** — likning
- **placing** — plassering

## Tid, kommentarar, historikk

- **timeline** — tidslinje (ei tidslinje, tidslinja)
- **when** — når; tida eit element har
- **comment** — kommentar (ein kommentar, kommentaren, kommentarar,
  kommentarane); ein tråd blir **avgjord** (settled) og **opna att**
- **history** — historikk (historikken); eit **augneblink** i historikken
- **changes** / **review** — endringar / gjennomgang; å gå gjennom endringar
- **sharing**, **working together** — deling, å dele; samarbeid; ein
  **blir med i** eit delt prosjekt

## Lesing og kontroll

- **spelling** — staving, stavekontroll; **dictionary** — ordbok (ei
  ordbok, ordboka, ordbøker, ordbøkene); **own words** — eigne ord
- **reading text** / **OCR** — å lese teksten (i ein PDF eller eit
  bilete); ein PDF blir **gjord søkbar**
- **language package** — **språkpakke** (ein språkpakke, språkpakken,
  språkpakkar, språkpakkane): ordbøker for staving og språkfiler for OCR,
  importerte frå ein tenar; «tenaren for språkpakkar»
- **search** / **replace** / **found** — søk / byt ut / funne

## Grensesnittet

- **the rail** — skinna til venstre
- **the panel at the side** — sidepanelet
- **pane** — rute (ei rute, ruta), når to kart står side om side
- **the palette** — paletten (kommandopaletten)
- **the writing tools** — skriveverktøya
- **fold**, **fold away** — brette saman, brette bort; **unfold** — brette ut
- **settings** — innstillingar
- **data directory** — datamappa
- **folder** — mappe (ei mappe, mappa, mapper, mappene)
- **file** — fil (ei fil, fila, filer, filene)
- **window** — vindauge (eit vindauge, vindauget)
- **server** — tenar
- **credits** — bidrag og lisensar (som i bokmål)

## Namn som ikkje blir omsette

Som i `locales/GLOSSARY.md`: Glaukopis; Pandoc, Typst, Tesseract, Hunspell,
LaTeX, LuaLaTeX, BibLaTeX, Zotero, CSL, Markdown; filformat (DOCX, ODT,
PDF, EPUB, RTF, HTML, SVG, PNG); skrifter; referansestilar (APA, Chicago,
MLA); DOI, ISBN, ISSN, arXiv, URL; tastane som eit norsk tastatur skriv
dei (Ctrl, Shift, Alt, Enter, Escape).
