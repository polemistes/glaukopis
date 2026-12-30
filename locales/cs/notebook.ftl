# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Výstřižky
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = Co přišlo, nelze přečíst
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = Rychlý dokument obsahuje něco, co tato verze Glaukopis neumí přečíst. Je uchován a nic se v něm nemění.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Výstřižky byly zapsány novější verzí Glaukopis. Chcete-li je otevřít, aktualizujte Glaukopis.
notebook-redo = Znovu
notebook-name = Název
notebook-write = Pište, nebo vložte, co jste našli
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Přidáno do Příchozích
notebook-arrived-from = Přidáno do Příchozích: { $title }
notebook-arrived-many = { $count ->
    [one] Jedna položka přidána do Příchozích
    [few] { $count } položky přidány do Příchozích
   *[other] { $count } položek přidáno do Příchozích
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Otevřít { $name }
notebook-file-not-here = Soubor není na tomto zařízení

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Některé soubory nelze přidat

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = Nelze přidat do Příchozích

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° s. š.
notebook-source-south = { $degrees }° j. š.
notebook-source-east = { $degrees }° v. d.
notebook-source-west = { $degrees }° z. d.

notebook-source-reference = Záznam
notebook-source-url = Adresa
notebook-source-page-title = Název
notebook-source-place = Místo
notebook-source-words = Zdroj
notebook-source-file-name = Název
notebook-source-file-changed = Naposledy změněno
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Pořízeno
notebook-source-file-where = Kde
notebook-source-element-project = Dokument
notebook-source-element = Prvek
notebook-source-copied = Zkopírováno

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Odkud
notebook-about = Informace
# Of a web page: the day it was read.
notebook-source-read = Čteno
# The way a snippet came: one of notebook-way-….
notebook-about-way = Způsob
# Of a snippet imported from another program: the program.
notebook-about-program = Program
notebook-about-device = Zařízení
notebook-about-writer = Shromáždil(a)
# Of a thing shared on a phone: the app it came from.
notebook-about-app = Aplikace
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Okno
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Fotoaparát
# Of an image: its width and height in pixels.
notebook-about-pixels = Velikost
# Of a photograph: which way the camera was held.
notebook-about-turned = Otočeno
notebook-about-caption = Popisek
notebook-way-written = Napsáno zde
notebook-way-pasted = Vloženo
notebook-way-file = Soubor
notebook-way-selection = Výběr ve Firefoxu
notebook-way-area = Část stránky ve Firefoxu
notebook-way-image = Obrázek ve Firefoxu
notebook-way-page = Stránka ve Firefoxu
notebook-way-window = Rychlý dokument
notebook-way-shared = Sdíleno v telefonu
notebook-way-camera = Fotoaparát telefonu
notebook-way-screen = Výřez obrazovky
notebook-way-read = Čteno v souboru
notebook-way-import = Importováno

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = Číst text
notebook-reading = { $count ->
    [one] Čte se { $name }…
    [few] Čte se { $name } ({ $done } ze { $count })…
   *[other] Čte se { $name } ({ $done } z { $count })…
}
notebook-reading-stop = Zastavit
notebook-read-done = { $count ->
    [one] Text obrázku je přečten
    [few] Text { $count } obrázků je přečten
   *[other] Text { $count } obrázků je přečten
}
notebook-read-failed = Text z { $name } nelze přečíst
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Převést na text
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (text)
notebook-made-text-none = V těchto obrázcích nebyla přečtena žádná slova
notebook-make-pdf = Vytvořit PDF
notebook-making-pdf = { $count ->
    [one] Vytváří se PDF z { $name }…
    [few] Vytváří se PDF z { $name } ({ $done } ze { $count })…
   *[other] Vytváří se PDF z { $name } ({ $done } z { $count })…
}
notebook-pdf-made = { $count ->
    [one] Bylo vytvořeno PDF s jednou stránkou
    [few] Bylo vytvořeno PDF se { $count } stránkami
   *[other] Bylo vytvořeno PDF s { $count } stránkami
}
notebook-pdf-without-words = Pod svými stránkami nemá žádná slova: Tesseract, který je čte, není nainstalován.
notebook-pdf-failed-pages = { $count ->
    [one] Slova na jedné stránce nelze přečíst.
    [few] Slova na { $count } stránkách nelze přečíst.
   *[other] Slova na { $count } stránkách nelze přečíst.
}
notebook-pdf-failed = Z { $name } nelze vytvořit PDF

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Odstranit metadata
notebook-without-details-nothing = Žádná metadata k odstranění
notebook-without-details-failed = Metadata nelze odstranit

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
notebook-import-title = Importovat poznámky
notebook-import-folder = Složka…
notebook-import-file = Soubor…
notebook-import-programs = Složka z Obsidianu, Joplinu, Notionu, Bearu, Google Keepu nebo OneNotu, nebo složka s Markdownem a textem; soubor z Evernotu (.enex) nebo OneNotu (.one), nebo jeden soubor Markdown.
notebook-import-choose-folder = Vyberte složku s poznámkami
notebook-import-choose-file = Vyberte soubor s poznámkami
notebook-import-filter = Poznámky
notebook-import-kind = { $kind ->
    [obsidian] Poznámky z Obsidianu
    [joplin] Poznámky z Joplinu
    [notion] Poznámky z Notionu
    [bear] Poznámky z Bearu
    [evernote] Poznámky z Evernotu
    [keep] Poznámky z Google Keepu
    [onenote] Poznámky z OneNotu
   *[markdown] Soubory Markdown a textové soubory
}
notebook-import-count = { $count ->
    [one] Jedna poznámka
    [few] { $count } poznámky
   *[other] { $count } poznámek
}
notebook-import-files = { $count ->
    [0] žádné obrázky ani soubory
    [one] jeden obrázek nebo soubor
    [few] { $count } obrázky a soubory
   *[other] { $count } obrázků a souborů
}
notebook-import-none = Zde nebyly nalezeny žádné poznámky.
notebook-import-to-know = Poznámky
notebook-import-unread = Toto nelze přečíst jako poznámky.
notebook-import-do = Importovat
notebook-import-reading = Čte se { $done } z { $count }: { $name }
# While a document is made of each note that was read.
notebook-import-making = Vytvářejí se dokumenty…
notebook-import-stop = Zastavit
notebook-import-done = { $count ->
    [one] Jeden dokument importován do složky „{ $folder }“
    [few] { $count } dokumenty importovány do složky „{ $folder }“
   *[other] { $count } dokumentů importováno do složky „{ $folder }“
}
notebook-import-nothing = Nebylo nalezeno nic k importu
notebook-import-problems = { $count ->
    [one] Jednu položku nelze přečíst: { $first }
    [few] { $count } položky nelze přečíst: { $first }
   *[other] { $count } položek nelze přečíst: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = { $name } nelze zařadit mezi soubory

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Rychlý dokument
notebook-note-window-placeholder = Napište rychlý dokument
notebook-note-window-send = Do Příchozích
notebook-note-window-add-file = Přidat soubor…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Vymazat
notebook-note-window-not-sent = Nelze to dát do Příchozích
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Odesláno do Příchozích

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Zařazeno do Souborů
    [few] { $count } soubory zařazeny do Souborů
   *[other] { $count } souborů zařazeno do Souborů
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = { $name } nelze zařadit do Souborů

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Autor
# When the page was published, as the page wrote it.
notebook-about-published = Publikováno
# The name of the website.
notebook-about-site = Web
notebook-about-language = Jazyk
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Adresa slov
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Adresa obrázku

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-inbox = Stránky do Příchozích…
notebook-pages-title = Stránky „{ $name }“ do Příchozích
# Under the title of the dialog.
notebook-pages-beside = Vytvoří se dokument s prvkem pro každou stránku.
notebook-pages-range = Stránky
notebook-pages-counting = Počítají se stránky…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Vše, jedna stránka
    [few] Všechny { $count } stránky
   *[other] Všech { $count } stránek
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = Od
notebook-pages-to = do
notebook-pages-resolution = Rozlišení (dpi)
# Under the resolution.
notebook-pages-scans = Naskenované stránky si ponechají svůj původní obrázek.
notebook-pages-go = Vytvořit dokument
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Vytvářejí se obrázky stránek „{ $name }“…
notebook-pages-progress = Vytvářejí se obrázky stránek „{ $name }“, stránka { $done } z { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Stránka { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] Byl vytvořen dokument s jednou stránkou
    [few] Byl vytvořen dokument se { $count } stránkami
   *[other] Byl vytvořen dokument s { $count } stránkami
}
notebook-pages-left-out = { $count ->
    [one] Jednu stránku nelze vykreslit.
    [few] { $count } stránky nelze vykreslit.
   *[other] { $count } stránek nelze vykreslit.
}
notebook-pages-failed = Ze stránek „{ $name }“ nelze vytvořit dokument

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Upravit
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = Obrázek je upraven

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = Obrázek je rozdělen na dva

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Rozdělit stránky…
notebook-split-pages-title = Rozdělit stránky „{ $name }“
notebook-split-pages-title-selected = Rozdělit stránky vybraných obrázků
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = vybrané obrázky
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = K rozdělení { $split } z { $count }
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] Jeden nejistý
    [few] { $count } nejisté
   *[other] { $count } nejistých
}
notebook-split-pages-not-sure = Není jisté, kde je ohyb
notebook-split-pages-alike = U všech stejné místo
notebook-split-pages-order = Pořadí stránek
notebook-split-pages-left-first = Nejprve levá stránka
notebook-split-pages-right-first = Nejprve pravá stránka
notebook-split-pages-cut-away = Odříznout
notebook-split-pages-cut-none = Nic
notebook-split-pages-cut-little = Trochu
notebook-split-pages-cut-more = Více
notebook-split-pages-go = Rozdělit
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Rozdělit tento obrázek
notebook-split-pages-large = Zobrazit velký
notebook-split-pages-back = Zpět na všechny obrázky
notebook-split-pages-previous = Předchozí obrázek
notebook-split-pages-next = Další obrázek
notebook-split-pages-images = Obrázky
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Hledají se ohyby v „{ $name }“, obrázek { $done } z { $count }
notebook-split-working = Rozdělují se stránky „{ $name }“, obrázek { $done } z { $count }
notebook-split-failed = Stránky „{ $name }“ nelze rozdělit
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (stránky)
notebook-split-pages-stack = Stránky
notebook-split-left-whole = { $count ->
    [one] Jeden obrázek nelze rozdělit a zůstal celý.
    [few] { $count } obrázky nelze rozdělit a zůstaly celé.
   *[other] { $count } obrázků nelze rozdělit a zůstaly celé.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Vyrovnat každou stránku

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Upravují se obrázky „{ $name }“, obrázek { $done } z { $count }
notebook-edit-all-failed = Obrázky „{ $name }“ nelze upravit
notebook-edit-all-done = { $count ->
    [one] Jeden obrázek je upraven
    [few] { $count } obrázky jsou upraveny
   *[other] { $count } obrázků je upraveno
}
notebook-edit-all-left = { $count ->
    [one] Jeden obrázek nelze upravit a zůstal, jak byl.
    [few] { $count } obrázky nelze upravit a zůstaly, jak byly.
   *[other] { $count } obrázků nelze upravit a zůstaly, jak byly.
}

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Z Výstřižků se stávají Příchozí
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] Co přichází zvenčí, je teď dokument ve složce Příchozí. Z jediné položky ve Výstřižcích se tam stane dokument.
    [few] Co přichází zvenčí, je teď dokument ve složce Příchozí. Z { $count } výstřižků a hromádek ve Výstřižcích se tam stanou dokumenty: z výstřižku dokument, z hromádky dokument s jejími výstřižky jako prvky.
   *[other] Co přichází zvenčí, je teď dokument ve složce Příchozí. Z { $count } výstřižků a hromádek ve Výstřižcích se tam stanou dokumenty: z výstřižku dokument, z hromádky dokument s jejími výstřižky jako prvky.
}
notebook-converting-not-kept = Jejich štítky, počáteční texty, spojení mezi výstřižky a místa, kde ležely na nástěnce, se neuchovají. Všechny texty, obrázky a zdroje ano.
notebook-converting-looking = Čtou se Výstřižky
notebook-converting-waiting = Čeká se na vaše ostatní počítače, aby se nic nepřevedlo dvakrát
notebook-converting-go-on = Převést bez čekání
notebook-converting-going = Převádějí se Výstřižky: { $done } z { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] Jednu položku ve Výstřižcích nelze převést
    [few] { $count } položky ve Výstřižcích nelze převést
   *[other] { $count } položek ve Výstřižcích nelze převést
}
notebook-converting-failed-message = Výstřižky zůstanou v tomto počítači, jak byly.
