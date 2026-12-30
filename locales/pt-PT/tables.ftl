# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Tabela
tables-size = { $rows ->
        [one] { $rows } linha
        [many] { $rows } linhas
       *[other] { $rows } linhas
    }, { $columns ->
        [one] { $columns } coluna
        [many] { $columns } colunas
       *[other] { $columns } colunas
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. Mostram-se as primeiras { $shown }.

## The bar over a table, and the menu on its cells.

tables-row = Linha
tables-row-above = Uma linha acima
tables-row-below = Uma linha abaixo
tables-row-remove = Remover a linha
tables-column = Coluna
tables-column-before = Uma coluna antes
tables-column-after = Uma coluna depois
tables-column-remove = Remover a coluna
tables-join = Juntar as células
tables-split = Dividir a célula
tables-headings = Cabeçalhos
tables-first-row-headings = Linha de cabeçalho
tables-first-column-headings = Coluna de cabeçalho
tables-cell-stands = Alinhamento
tables-left = Esquerda
tables-middle = Centro
tables-right = Direita
tables-the-table = Propriedades da tabela…
tables-remove = Remover a tabela

## The panel of what can be said of a table as a whole.

tables-width = Largura
tables-width-needed = Automática
tables-width-half = Metade
tables-width-three-quarters = Três quartos
tables-width-whole = Inteira

## A table asked for by its size.

tables-ask = Inserir uma tabela
tables-ask-heading = Uma tabela
tables-ask-grid = Tamanho da tabela
tables-ask-by = { $rows } por { $columns }
tables-ask-rows = Linhas
tables-ask-columns = Colunas
tables-ask-put = Inserir

## A table from a file.

tables-from-file = Uma tabela de um ficheiro
tables-sheet = Folha
# A sheet of a file that has no name of its own.
tables-sheet-number = Folha { $number }
tables-first-rows = Pré-visualização
tables-caption = Legenda
tables-caption-placeholder = Legenda
tables-header-row = Linha de cabeçalho
tables-header-column = Coluna de cabeçalho
tables-numbers-right = As colunas com números alinham-se à direita.
tables-put = Inserir
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Escolher uma tabela
# What the files that can be chosen there are called.
tables-files = Tabelas
tables-unreadable = Não foi possível ler { $file } como tabela
tables-paste-rows = O texto tem { $rows } linhas. Uma tabela num texto pode ter { $most } no máximo: não é uma folha de cálculo. Nada foi colado.
tables-paste-columns = O texto tem { $columns } colunas. Uma tabela num texto pode ter { $most } no máximo: não é uma folha de cálculo. Nada foi colado.
tables-cannot-stand = Uma tabela não pode ficar aqui
tables-drop-on-text = Largue uma tabela sobre o texto a que pertence

## Shown by the stylesheet, where the page has no element for the words.
