# The settings.

settings-title = Definições
settings-error-system = Não foi possível ler algo sobre a aplicação
settings-error-read = Não foi possível ler as definições
settings-error-save = Não foi possível guardar as definições
settings-error-fonts = Não foi possível enumerar as fontes deste computador
settings-error-templates = Não foi possível enumerar os tipos de documento
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = Não foi possível ler as definições, e foram postas de lado como { $path }; usam-se as de origem
settings-set-aside-person = Não foi possível ler as definições, e foram postas de lado como { $path }; usam-se as de origem, e este dispositivo é uma nova pessoa no histórico dos documentos

## Appearance

settings-appearance = Aparência
settings-theme = Cores
settings-theme-system = Como o sistema
settings-theme-light = Claro
settings-theme-dark = Escuro
# A theme of pastel colours, warm and soft.
settings-theme-mellow = Suave
settings-theme-own = Próprias
settings-own = Cores próprias
settings-own-paper = Papel
settings-own-ink = Tinta
settings-own-accent = Destaque
settings-own-gold = Segundo destaque
settings-own-begin = Começar de
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = Difícil de ler: a tinta está a { $ink } para 1 sobre o papel e o destaque a { $accent } para 1; 4,5 e 3 ou mais leem-se bem.
settings-text-size = Tamanho do texto no editor
settings-editor-font = Fonte do editor
settings-editor-font-default = Como a interface (Literata)
# How the text of a document shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = Estrutura do documento
settings-text-depth-numbers = Números
settings-text-depth-dots = Pontos
settings-text-depth-indent = Avanço
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = Números dos títulos
settings-heading-numbers-printed = Como o documento os imprime
# Every box of the diagram numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = De todos os elementos
settings-heading-numbers-hidden = Escondidos
settings-heading-numbers-text = Na vista de texto
settings-heading-numbers-diagram = No diagrama
settings-interface-size = Tamanho da interface
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = Luís argüia à Júlia que «brações, fé, chá, óxido, pôr, zângão» eram palavras do português.
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = Título
settings-sample-subheading = Subtítulo
settings-sample-third = Um terceiro nível

## New documents

settings-new-documents = Novos documentos

## You

settings-you = Os seus dados
settings-first-name = Nome próprio
settings-last-name = Apelido
settings-organization = Organização
settings-email = E-mail
settings-orcid = ORCID
settings-orcid-problem = Um ORCID iD são quatro grupos de quatro algarismos: 0000-0002-1825-0097.
settings-contact-problem = Isso não parece um endereço.
# Whether one's mark of how far one has read in the chat of a shared document is shown to the others.
settings-chat-read = Mostrar aos outros o que já li na conversa
settings-chat-read-on = Sim
settings-chat-read-off = Não

## Programs: Pandoc and Typst

settings-programs = Programas
settings-pandoc-need = Preciso para as citações e as fórmulas, e para toda a exportação que não a de PDF.
settings-looking = A procurar…
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = Não encontrado. { $need } Instale-o com o gestor de pacotes do sistema, ou diga abaixo onde está.
settings-program-old = Mais antigo do que o Glaukopis precisa: { $least } ou mais recente.
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = O { $program } encontrado precisa do macOS { $least } ou mais recente.
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = Localização do { $program }
settings-program-found-by-itself = Encontrado automaticamente
settings-look-again = Procurar de novo
settings-error-programs = Não foi possível procurar os programas

## About

settings-about = Sobre
settings-licence = Software livre sob a GNU General Public License, versão 3 ou posterior. Vem sem garantia.
settings-data = Pasta de dados
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = Avisar quando sair uma nova versão
settings-new-versions-on = Sim
settings-new-versions-off = Não
# $version is the newer version, such as 0.2.12.
settings-new-version-out = Saiu o Glaukopis { $version }.
# The button that opens the web page of the installers.
settings-download-page = Página de transferência

## Language

settings-language = Língua
settings-language-interface = A interface
settings-language-system = Como o sistema ({ $language })
settings-language-texts = Língua dos novos textos
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = Não foi possível carregar as palavras de { $language }

## The log of the runs.

settings-logs = O registo

## The settings in plain words, stage 1: the defaults of new documents, and the look chips.

# Whether a new document opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = Vista predefinida dos novos documentos
settings-default-type = Tipo de documento predefinido

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = Mudar…
settings-data-move = Mover tudo para «{ $path }»
settings-data-use = Usar o que está em «{ $path }»
settings-data-use-note = O que está agora em «{ $path }» fica lá, sem uso.
settings-data-not-empty = A pasta não está vazia.
settings-data-restart = O Glaukopis fecha-se e começa de novo.
settings-data-move-button = Mover
settings-data-use-button = Usar
settings-data-copying = A copiar… { $done } de { $count } ficheiros
settings-data-failed = Não foi possível mudar a pasta

# The Inbox: what the names of documents made of what comes without a name begin with, what the images cut out are kept as, and Firefox told of the helper of the plugin (record 0102).
settings-inbox = Caixa de entrada
settings-inbox-prefix = Os nomes começam por
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-inbox-images = Formato das imagens
settings-inbox-quality = Qualidade

settings-firefox-set-up = O Firefox está configurado
settings-firefox-not-set-up = O Firefox não está configurado
settings-firefox-other = O Firefox está configurado para outra instalação do Glaukopis
settings-firefox-set-up-button = Configurar
settings-firefox-remove = Remover
settings-firefox-unread = Não foi possível saber se o Firefox está configurado
settings-firefox-not-set-up-error = Não foi possível configurar o Firefox
settings-firefox-not-removed = Não foi possível remover a configuração do Firefox
