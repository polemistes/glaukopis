# As palavras do Glaukopis em português europeu (pt-PT)

Escolhas feitas para a tradução da interface em português de Portugal.
Correspondem, termo a termo, a `locales/GLOSSARY.md`; leia-o primeiro.
Uma palavra escolhida aqui é usada sempre, em todos os ficheiros. Posto em
dia para a 0.4.0 (2026-12-30): o que era *projeto* é **documento**, já não há
*mapa*, e *modelo* e *paginação* deram lugar a **tipo de documento** e
**aspeto**.

## A forma de tratamento

- **Impessoal e formal**, como o software em português europeu: nunca
  «você», nunca «tu». O escritor é tratado o menos possível.
- **Comandos no infinitivo**: botões, itens de menu, separadores e
  comandos da paleta (Guardar, Fechar, Mudar o nome, Trazer um
  ficheiro…).
- **Instruções ao escritor no imperativo de terceira pessoa, sem
  pronome**: «Selecione algum texto e prima Ctrl+Alt+C», «Escolha um
  estilo». Nunca «Seleciona», nunca «você seleciona».
- **Possessivos evitados**: «as palavras próprias». Onde um possessivo é
  inevitável, «o seu / a sua»: «as suas referências», «os seus ficheiros».
- **O programa fala na terceira pessoa**: «O Glaukopis não encontrou…»,
  «O ficheiro não se lê».
- **O que está a decorrer** diz-se com *a* e o infinitivo: «A guardar…».
- **Pronomes átonos** à portuguesa: ênclise na frase afirmativa
  («Envia-o», «guardou-se»), próclise depois de preposição ou negação
  («para o mostrar», «não o encontra»).
- **Os nomes são nomes**, não descrições: Legenda, Ampliar, Sangria.

## Ortografia e tipografia

- Acordo Ortográfico, na norma de Portugal: projeto, aspeto, seleção,
  coleção, ação, direção, objeto, atual; mas facto, contacto, secção,
  carácter, receção, perspetiva.
- Léxico de Portugal: ficheiro, pasta, ecrã, rato, guardar, eliminar,
  anular, definições, partilhar, transferir (descarregar), carregar
  (enviar), registar, equipa, utilizador, pré-visualização, telemóvel.
- Aspas angulares «…» onde o inglês escreve “…” à volta de um nome; aspas
  curvas “…” só dentro de outras aspas.
- Reticências com o carácter «…». Travessão «—» para apartes; o hífen
  não o substitui.
- Espaço antes de `%` e das unidades, como no inglês.
- Números, datas e horas são escritos pelo programa; `{ $count }` fica
  onde está.
- Um nome que o programa mete na frase (`{ $style }`, `{ $level }`) pode ser
  masculino ou feminino: «Cada { $style }», «Tudo o que é { $style }»,
  «título de { $level }», nunca «Todos os».

## Teclas

Como o teclado português as escreve: Ctrl, Shift, Alt, AltGr, Enter, Esc,
Tab, Delete, Backspace, Home, End, Page Up, Page Down; a tecla de espaço
é «Espaço»; as setas são «seta para cima / para baixo / para a esquerda
/ para a direita». Em macOS: Cmd, Opção.

## Formas de plural

O português europeu tem, para `{ $count -> … }`, as formas `one`, `many`
e `other`; a verificação exige as três. `many` só vale para milhões
redondos e o programa escreve o número em algarismos, por isso a linha
`[many]` repete o texto de `*[other]`.

```ftl
kinds-elements = { $count ->
    [one] { $count } elemento
    [many] { $count } elementos
   *[other] { $count } elementos
}
```

`[0]` fica onde o inglês o tem, e acrescenta-se onde o português diz
melhor «nenhum» do que «0».

## O trabalho

| inglês | português |
| --- | --- |
| document | documento: uma obra, uma só árvore de elementos. Nunca se diz de um ficheiro: o que se traz e o que se exporta é um *ficheiro* |
| tree | árvore |
| mind map | mapa mental (um ficheiro de outro programa). No Glaukopis nada se chama *mapa* |
| element | elemento |
| sub-element, child element | subelemento |
| sibling element | elemento irmão |
| the element in view | o elemento à vista |
| the centre | o centro |
| enter (an element) | entrar |
| up to «X» | subir a «X» |
| the diagram | o diagrama; cada elemento é aí uma *caixa* |
| the text | o texto (a vista de texto) |
| the pages | as páginas |
| typeset, typesetting | compor, a composição |
| typeset from here | composto a partir daqui (no menu, com o visto, e como sinal) |
| printed / not printed | impresso / não impresso, também no menu de um elemento; «não se imprime» nas frases |
| passage | passagem |
| run (paragraphs of one kind together) | sequência |
| kind | tipo, dito por inteiro: **tipo de parágrafo**, **tipo de palavras**. «Tipo» só ao lado do parágrafo de que se fala. Nunca de um elemento |
| type | tipo, dito por inteiro: **tipo de ficheiro**, **tipo de documento**, tipo de uma referência |
| document type | tipo de documento (até à 0.3.3, *modelo*) |
| part | parte: o que um elemento é no documento (capítulo, resumo, capa) |
| level, Levels, Other parts | nível, Níveis, Outras partes |
| label (of an element) | etiqueta: um nome e uma cor próprios, que não mudam nada do que se imprime |
| look | aspeto |
| design (of a page) | design: as molduras de uma página, os seus lugares e o seu aspeto. Masculino: «Novo design» |
| format | formato: de ficheiro, de um número |
| style | estilo: o *estilo de citação*; junto às páginas também *estilo de texto*, «Novo estilo…» |
| choice, option | escolha, opção |
| Document properties | Propriedades do documento; de um elemento, Propriedades |
| details | dados |
| adjust, adjusted by hand | ajustar, ajustado à mão |
| fix, fixed | fixar, fixo |
| reset | repor |
| applies to | aplica-se a («Só aqui», «Cada Verso») |
| title block | bloco de título |
| half title | anterrosto |
| front matter / back matter | pré-textuais / pós-textuais |
| cover, back cover, spine, flap | capa, contracapa, lombada, badana |
| copyright page | ficha técnica |
| foreword, preface, afterword | prefácio, nota prévia, posfácio |
| cast, setting | personagens, cenário |
| standfirst | texto de entrada |
| checklist | lista de verificação |
| requirement | exigência |
| the manuscript | o manuscrito |
| export, import | exportar, importar |
| bring in | trazer (um ficheiro é trazido) |
| convert | converter |
| Org | Org (não se traduz) |

## Numerações

| inglês | português |
| --- | --- |
| numbering | numeração; ativa-se e desativa-se; um número *mostra-se*, uma linha *numera-se* |
| saved numberings | numerações guardadas |
| places (in the text) | lugares |
| begin again | recomeçar |
| step | intervalo |

## Nas páginas

| inglês | português |
| --- | --- |
| box | moldura: moldura de texto, de imagem, de elemento |
| Only in boxes | Só em molduras |
| Loose elements | Elementos soltos |
| running text / main text | texto corrido / texto principal |
| header / footer / running head | cabeçalho / rodapé / título corrente |
| facing pages, spread | páginas frente a frente, dupla página |
| right-hand page, left-hand page | página direita, página esquerda |
| tie | vínculo; vincular, desvincular |
| in step with | a par de |
| page size, portrait, landscape | tamanho da página, ao alto, ao baixo |
| bleed, crop marks, fold marks | sangria, marcas de corte, marcas de dobra |
| overprint, knockout | sobreimpressão, vazado (uma cor é *sobreimpressa* ou *vazada*) |
| spot colour | cor direta |
| printing press, output profile | gráfica, perfil de impressão |
| coated paper | papel couché |
| gradient, shading | gradiente |
| booklet, leaflet, panel (of a leaflet) | caderno, desdobrável, painel |
| baseline grid | grelha de base |
| line spacing | entrelinha |
| indent, hanging indent | avanço, avanço pendente |
| hyphenation | hifenização |
| kerning | kerning |
| drop cap | capitular |
| ligatures, swashes | ligaduras, floreados |
| figures (1, 2, 3) | algarismos: alinhados, antigos, tabulares |
| tab (in a line) | tabulação |
| run-in heading | título em linha |
| pull quote | citação em destaque |
| weight | peso: Fino, Extraleve, Leve, Normal, Médio, Seminegrito, Negrito, Extranegrito, Negro |
| fit, crop | encaixe, recorte |
| border, background | contorno, fundo |
| room, space | espaço |
| remark | observação |
| zoom in, zoom out | ampliar, reduzir |

## O que vem de fora

| inglês | português |
| --- | --- |
| Inbox | Caixa de entrada, com maiúscula; uma das suas pastas *recebe*: «Receber aqui» |
| surface | mural, murais: onde se dispõem cartões |
| card | cartão |
| gather | reunir |
| expand / collapse | expandir / contrair |
| Snippets, snippet, stack | Fragmentos, fragmento, pilha; só nas palavras da conversão e no telemóvel |
| quick document | documento rápido |

## Referências e citações

| inglês | português |
| --- | --- |
| the library | as suas referências, os seus ficheiros; onde ainda se nomeia, a biblioteca |
| reference | referência |
| work | obra |
| collection | coleção |
| attachment | anexo |
| note | nota |
| citation | citação |
| quotation (kind of paragraph) | citação em bloco, para não se confundir com a citação de uma obra |
| locator | localizador |
| lookup | consulta (consultar na rede, por DOI, ISBN ou procura) |
| loose citations | citações soltas; quando se ligam a uma referência, fazem-se citações |
| reference manager | gestor de referências |
| match | corresponder; a correspondência |
| metadata | metadados |
| source (where a thing came from) | origem, para não se confundir com *fonte*, que é a das letras |
| assign / unassigned | atribuir (a uma referência) / sem referência |
| go through (the files) | percorrer (os ficheiros) |

## Palavras e marcas

| inglês | português |
| --- | --- |
| foreign words | palavras estrangeiras |
| title of a work | título de obra |
| term | termo |
| mention | menção |
| highlight | realce; realçar |
| marks | marcas (itálico, negrito, versaletes, sublinhado, expoente, índice, rasurado, código) |
| formatting marks | marcas de formatação (¶ ↵) |
| italics | itálico |
| bold | negrito |
| small capitals | versaletes |
| underline | sublinhado |
| superscript | expoente |
| subscript | índice |
| struck through | rasurado |
| code | código |
| page break / column break | quebra de página / quebra de coluna |
| break (between parts) | pausa |
| speaker, stage direction | quem fala, didascália |
| stanza | estrofe |
| to do | por fazer |
| annotation, margin note | anotação, nota à margem |

## Imagens, tabelas e fórmulas

| inglês | português |
| --- | --- |
| image, picture | imagem, também a de um texto |
| figure | figura, só a que assim se chama na legenda e no índice de figuras |
| caption, table caption | legenda, legenda de tabela |
| field | campo |
| count (the field) | número de ordem |
| pointer, cross-reference | remissão (para uma imagem, tabela, elemento, página) |
| target | destino |
| table, header row | tabela, linha de cabeçalho |
| formula, equation | fórmula, equação |
| placing, position | colocação, posição |
| width | largura |
| text wrap | texto à volta |

## Tempo, comentários, histórico

| inglês | português |
| --- | --- |
| timeline, lane, span | linha cronológica, faixa, período |
| chronology | cronologia |
| time stamp | datação: quando é um elemento. *Data* é a do documento. O programa só lê por agora BC e os meses e os séculos em inglês, e os `hint` dizem-no |
| when | quando |
| comment | comentário; comentar |
| thread | fio |
| settled, resolved | resolvido |
| history, version | histórico, versão |
| changes | alterações |
| review | revisão; rever |
| accept / reject | aceitar / rejeitar |
| sharing | partilha; partilhar |
| working together | trabalhar em conjunto |
| join | juntar-se a (um documento partilhado) |
| owner, members | proprietário, membros |
| chat, reply, react | conversa, responder, reagir |
| server | servidor |
| synchronize | sincronizar |
| device | dispositivo; *computador* só onde o inglês diz *computer* |

## Leitura e verificação

| inglês | português |
| --- | --- |
| spelling | ortografia |
| dictionary | dicionário |
| own words | palavras próprias |
| reading text, OCR | ler o texto; OCR |
| Gothic type | letra gótica; Fraktur é o nome do modelo |
| dpi, dots to the inch | ppp, pontos por polegada |
| made searchable | tornado pesquisável |
| language package | pacote de língua |
| search | procurar; a procura |
| replace | substituir |
| found | encontrado; o que se encontrou |

## A interface

| inglês | português |
| --- | --- |
| the row at the top | a linha do topo |
| the panel at the side, the document pane | o painel lateral, o painel do documento |
| pane, side | painel, lado |
| split view, beside | vista dividida, ao lado |
| the path | o caminho |
| the palette | a paleta (de comandos) |
| the writing tools | as ferramentas de escrita |
| fold / unfold | recolher / desdobrar |
| settings | definições |
| data directory, data folder | a pasta de dados |
| the log | o registo |
| trash | lixo |
| tab | separador |
| bookmark | marcador |
| button | botão |
| keyboard shortcut | atalho de teclado |
| file, folder | ficheiro, pasta |
| font | fonte |
| page, margin | página, margem |
| heading | título (de secção); cabeçalho é o alto da página |
| footnote / endnote | nota de rodapé / nota final |
| press (a key) | premir («prima Enter») |
| press (on the screen) | clicar («clique em…») |
| drag | arrastar |
| screen | ecrã |
| phone | telemóvel |
| download / upload | transferir / carregar |
| credits and licences | créditos e licenças |

## Palavras dos documentos (`document.ftl`)

As palavras correntes da edição em Portugal: Resumo, Palavras-chave, Índice
(o sumário), Índice de figuras, Índice de tabelas, Figura, Tabela, Notas,
Bibliografia, Referências, Apêndice, Capítulo, Parte, Prefácio,
Agradecimentos, Glossário, Índice remissivo, Anterrosto, Ficha técnica.

## Porquê estas palavras

- **Moldura** para *box*: é a palavra dos programas de paginação e do Writer
  em português. «Caixa» fica para o diagrama e para a Caixa de entrada.
- **Mural** para *surface*: aquilo em que se afixam e mudam de lugar cartões.
  «Quadro» diria também uma tabela, e «superfície» é da geometria.
- **Fragmento** para *snippet*: «recorte» é o de uma imagem.
- **A par de** para *in step with*: diz ao mesmo tempo lado a lado e ao mesmo
  passo.
- **Ficha técnica** para *copyright page*: é como a edição portuguesa a chama.
- **Citações soltas** para *loose citations*: ainda não estão presas a uma
  referência.

## Nomes que não se traduzem

Glaukopis; Pandoc, Typst, Tesseract, Hunspell, LaTeX, LuaLaTeX, BibLaTeX,
Zotero, CSL, Markdown, Org, Fluent; os formatos de ficheiro (DOCX, ODT,
PDF, EPUB, RTF, HTML, SVG, PNG); os nomes das fontes; os estilos de
citação (APA, Chicago, MLA); DOI, ISBN, ISSN, ORCID, arXiv, URL; os nomes
dos projetos de que o Glaukopis se faz, e as suas licenças. Os atributos
Kind, Time e Left out de um mapa mental chamam-se assim em todas as línguas.
