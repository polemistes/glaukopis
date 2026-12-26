# Feltene som innstillingene for sidene angis med, i panelet ved siden av dem:
# en farge, en skrift, et mål, hvilke sider en ramme har. Hva hver innstilling
# heter, står i adjust.ftl. Få ord, og de en typograf bruker.
# Se locales/README.md.

## Det som kan bli mindre og mer: et lite minus og et pluss ved siden av.

# Knappene, for den som ikke kan se dem; $of er det som blir mindre: «Størrelse, mindre».
dials-less = { $of }, mindre
dials-more = { $of }, mer
dials-percent = { $percent } %
# Retningen på en fargeovergang.
dials-degrees = { $degrees }°

## Navnene som et dokument har fargene og skriftene sine ved.

# Fargen eller skriften i brødteksten.
dials-name-text = Tekst
dials-name-heading = Overskrifter
# Skriften til det som er skrevet av programmerere.
dials-name-code = Kode
dials-name-formula = Formler
# Fargen som skiller seg ut fra den teksten har.
dials-name-accent = Aksent
# En lys farge, til å stå bak ord.
dials-name-pale = Lys
# Et felt der den som skriver, gir en farge, en skrift eller et nivå et navn.
dials-name = Navn
# En liten knapp i enden av en linje: det som står der, tas ut av listen.
dials-remove = Fjern { $name }

## En farge. De enkle har navnene sine i ui.ftl.

dials-white = Hvit
# Foran et felt med nummeret til en farge, «#3f7174».
dials-colour-number = Hex
# Åpner datamaskinens egen fargevelger.
dials-colour-other = En annen farge …
# Fire små felter, C, M, Y og K: fargen slik den blandes av trykkfarger, i prosent. For den som ikke kan se dem.
dials-inks = Trykkfarger
dials-ink-cyan = Cyan
dials-ink-magenta = Magenta
dials-ink-yellow = Gul
dials-ink-black = Svart
# Hvor mye fargen dekker av det som er bak den, i prosent.
dials-shows = Dekkevne
dials-colour-add = Legg til en farge
# En spesialfarge: en egen trykkfarge som trykkeriet blander, som en Pantone-farge eller gull, skrevet med navnet trykkeriet bruker («PANTONE 185 C»). Ellers vises den som fargen som er valgt over.
dials-special = Spesialfarge
# I feltet for navnet på en spesialfarge, når fargen ikke er det.
dials-special-none = Ingen
# Hvor mye av spesialfargen som legges på, i prosent: mindre ser lysere ut.
dials-special-amount = Mengde
# Hvordan fargen trykkes der den møter det som er under. Tre å velge mellom:
dials-printed = Overtrykk
dials-printed-usual = Som vanlig
# trykt oppå det som er under, så begge ses der de møtes;
dials-printed-over = Overtrykk
# eller det som er under, trykkes ikke der den står.
dials-printed-out = Utsparing
# Vises når pekeren hviler på «Overtrykk».
dials-printed-about = Overtrykk: oppå det som er under, så begge ses der de møtes. Utsparing: det som er under, trykkes ikke der den står. Som vanlig trykkes svart over og alt annet spares ut.
# Tre å velge mellom: én farge alene, en overgang som går rett fra én farge til en annen,
dials-shade-none = Én farge
dials-shade-linear = Lineær
# og en som går fra midten og utover.
dials-shade-round = Radiell
# En bakgrunn kan være et bilde også, som en blir spurt om når dette velges.
dials-image = Bilde…
# Et som filen ikke har noe navn på.
dials-image-unnamed = Bilde
# Hvordan det passer til det som det er bak: det fyller det og beskjæres, eller vises helt.
dials-image-fit = Tilpasning
dials-image-fill = Fyll
dials-image-whole = Hele bildet
# Fargene i en fargeovergang, på rad.
dials-shade-colours = Overgangsfarger
dials-shade-add = Legg en farge til overgangen
dials-shade-remove = Ta fargen ut av overgangen
# Hvilken vei en fargeovergang går, i grader.
dials-shade-angle = Retning
# Hvor i overgangen en av fargene står, i prosent av veien.
dials-shade-place = Plassering
# Fargene i overgangen står like langt fra hverandre.
dials-shade-place-none = Jevnt

## En skrift.

# Et felt der en del av navnet på en skrift skrives.
dials-font-find = Finn en skrift
dials-font-not-found = Ingen slik skrift
dials-font-add = Legg til en skrift
dials-font-gone = Skriften finnes ikke på denne datamaskinen
# Det samme, med skriften $font som sidene har i stedet.
dials-font-instead = Skriften finnes ikke på denne datamaskinen: { $font } brukes i stedet
# Overskriftene i listen over skrifter: de som følger med programmet, de som dokumentet har med seg filene til, og de andre.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Dette dokumentet
dials-fonts-computer = Denne datamaskinen

# Hvor kraftige bokstavene i en skrift er, fra den letteste.
dials-weight-100 = Tynn
dials-weight-200 = Ekstra mager
dials-weight-300 = Mager
dials-weight-400 = Normal
dials-weight-500 = Medium
dials-weight-600 = Halvfet
dials-weight-700 = Fet
dials-weight-800 = Ekstra fet
dials-weight-900 = Svart

## De andre formene en skrift har av bokstavene sine, hver med en rute å krysse av.

dials-forms-none = Denne skriften har ingen andre former
# Et sett med former som skriften ikke har noe navn på, ved nummeret.
dials-form-set = Sett { $number }
# En annen form av én bokstav, eller av noen få, som skriften ikke har noe navn på.
dials-form-letter = Bokstavvariant { $number }
dials-form-swsh = Svungne bokstaver
# Svungne former der bokstavene ved siden av har plass til dem.
dials-form-cswh = Kontekstuelle svungne bokstaver
dials-form-salt = Alternative bokstaver
# Versaler tegnet for titler i store grader.
dials-form-titl = Tittelversaler
# Som lang s.
dials-form-hist = Historiske bokstaver
# Slik at null ikke tas for bokstaven O.
dials-form-zero = Null med strek
dials-form-frac = Brøker
# Med vannrett strek mellom tallene, og ikke skrå.
dials-form-afrc = Brøker med vannrett strek
# De hevede bokstavene i 1st og 2nd på engelsk.
dials-form-ordn = Ordenstall
dials-form-sups = Hevet skrift
dials-form-subs = Senket skrift
# De senkede sifrene i H2O.
dials-form-sinf = Vitenskapelig senket skrift
# Bindestreker, parenteser og lignende i høyde med versalene.
dials-form-case = Tegn tilpasset versaler
dials-form-cpsp = Mer luft mellom versaler
dials-form-c2sc = Versaler som kapiteler
# Mindre enn kapiteler.
dials-form-pcap = Små kapiteler
dials-form-c2pc = Versaler som små kapiteler
# Bokstaver av én høyde, store og små om hverandre.
dials-form-unic = Store og små bokstaver i én høyde
dials-form-ornm = Ornamenter
# Bokstaver og sifre i sirkler og lignende.
dials-form-nalt = Bokstaver og sifre i ramme

## Hvilke linjer det er.

# Sidene av en ramme. De to siste er der en tekstlinje begynner og der den slutter.
dials-side-top = Øverst
dials-side-bottom = Nederst
dials-side-start = Venstre
dials-side-end = Høyre
# Linjene i en tabell: øverst,
dials-line-top = Øverst
# under radene i hodet,
dials-line-head = Hode
# nederst,
dials-line-foot = Nederst
# mellom radene og mellom kolonnene,
dials-line-rows = Rader
dials-line-columns = Kolonner
# og langs venstre og høyre side.
dials-line-sides = Sider

# Hvordan en linje ser ut.
dials-dash-whole = Heltrukket
dials-dash-dashed = Stiplet
dials-dash-dotted = Prikket
# En linje med andre streker og mellomrom enn de som tilbys.
dials-dash-own = Egendefinert
# Foran et felt med hvor lange strekene i en linje er, og mellomrommene, i punkter: «3 2».
dials-dash-lengths = Strekmønster

## Tabulatorer: steder på linjen, et stykke fra begynnelsen, som tabulatortasten går til.

dials-tab = Tabulator
dials-tab-add = Legg til en tabulator
dials-tab-remove = Fjern tabulatoren
# Hvor langt fra begynnelsen av linjen en tabulator står.
dials-tab-at = Plassering
# I stedet for et mål: tabulatoren står der linjen slutter.
dials-tab-end = Linjeslutt
dials-tab-align = Justering
# Det som følger, begynner ved tabulatoren, har midten der eller slutter der.
dials-tab-start = Venstre
dials-tab-middle = Midtstilt
dials-tab-align-end = Høyre
# Foran et lite felt: hva veien til tabulatoren fylles med, som prikkene i en innholdsfortegnelse.
dials-tab-fill = Fyll
# En rute å krysse av: tabulatoren bryr seg ikke om innrykket i slutten av linjene og kan stå utenfor det.
dials-tab-past = Ignorer høyre innrykk

## Et tegn foran et avsnitt, eller hvordan noe er nummerert: «•», «1.», «Kapittel I».

# Foran et felt der et hvilket som helst skrives.
dials-sign-own = Egendefinert

## Spaltene på en side, som deler av hverandre.

dials-column = Spalte { $number }
dials-widths-alike = Like brede

## Hva en boks eller et bilde er skåret til.

dials-shape-square = Rektangel
dials-shape-round = Ellipse
dials-shape-diamond = Rute
dials-shape-triangle = Trekant
dials-shape-slant-start = Skrå til venstre
dials-shape-slant-end = Skrå til høyre
# Den går gjennom egne punkter.
dials-shape-own = Egen form

## Hvilke utforminger sidene har, den ene etter den andre.

dials-page = Side { $number }
# Den siste i listen, for siden med dette nummeret og alle etter den.
dials-pages-from = Fra side { $number }
# En side som kommer etter alle som gjentas, hvilket nummer den nå får.
dials-page-after = Etter dem
dials-page-add = Legg til en side
