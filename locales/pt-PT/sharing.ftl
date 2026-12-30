# Sharing a document through a server, and joining one that is shared.

## Before the document is shared

sharing-share-title = Partilhar este documento
sharing-lead = Outros podem então trabalhar no documento consigo, ao mesmo tempo, através de um servidor. Fica também no seu computador, e pode trabalhar-se nele sem o servidor.
sharing-server = Servidor
sharing-unreachable = Não foi possível chegar ao servidor.
sharing-unencrypted = O que se envia a este servidor não vai cifrado pelo caminho. Use-o numa rede de confiança.
sharing-password = Palavra-passe do servidor
sharing-password-hint = Pedida a quem partilha documentos através dele. Os convidados não precisam de nenhuma.
sharing-your-name = O seu nome
sharing-your-name-hint = Mostrado àqueles com quem partilha o documento.
sharing-share = Partilhar
sharing-sharing = A partilhar…
sharing-share-failed = Não foi possível partilhar o documento.

## While it is shared

sharing-shared-title = Documento partilhado
# Under the title: the server the document is shared through.
sharing-through = Através de { $server }
sharing-connected = Ligado. O que se escreve fica logo com os outros.
sharing-connecting = A ligar…
sharing-offline = Não é possível chegar ao servidor. O que escrever fica guardado aqui, e segue quando for possível.
sharing-too-large = O servidor não aceita as últimas alterações: com elas o documento ficaria maior do que ele guarda. Ficam guardadas aqui. Quem gere o servidor pode deixar os documentos ser maiores.
# Said in the sharing window, and once in a dialog when it is found, where someone else has written in a shared document with a later version of Glaukopis than this one, in a form of the texts this one does not know. "Then" is when Glaukopis has been updated.
sharing-later = Uma versão posterior do Glaukopis escreveu neste documento. Atualize o Glaukopis para trabalhar nele com os outros. O que escrever fica guardado aqui, e segue então com o resto.
# The title of the dialog that says sharing-later.
sharing-later-title = Escrito por uma versão posterior
# Whether the sources of the elements, what is known of them and what the pictures say of themselves go to the others (record 0148).
sharing-whence = Incluir origens e metadados
sharing-whence-on-title = Incluir origens e metadados?
sharing-whence-on = Os outros vão ver de onde veio cada elemento e o que se sabe dele.
sharing-whence-on-confirm = Incluir
sharing-whence-off-title = Deixar de fora origens e metadados?
sharing-whence-off = São tirados do documento e guardados neste computador. O que os outros já receberam não é retirado.
sharing-whence-off-confirm = Deixar de fora

## Invitations

sharing-invite = Convidar
sharing-code-label = Código de convite
sharing-copy = Copiar o convite
sharing-copied-button = Copiado
# "join" is the name of the button that joins a shared document, in italics;
# "expires" says for whom and how long the code is good: sharing-for-one and those below it.
sharing-invite-hint = Envie-o a quem convida, que escolhe { $join } e escreve o servidor e o código. É { $expires }.
sharing-make-code = Criar um código de convite
sharing-make-another = Criar outro código
sharing-options = Opções
sharing-fewer-options = Menos opções
sharing-for = Para
sharing-one-person = Uma pessoa
sharing-several-people = Várias pessoas
sharing-good-for = Válido por
sharing-a-day = Um dia
sharing-a-week = Uma semana
sharing-a-month = Um mês
sharing-until-withdrawn = Até ser retirado
sharing-withdraw = Retirar
# What is said of a code that was made before, in a list with a dot between:
# "made yesterday · for one person · 6 days left · used once". $when: as `ago` writes it.
sharing-made = criado { $when }
sharing-codes-once = Um código mostra-se uma vez, quando é criado: o servidor não guarda dele mais do que precisa para o reconhecer. Para enviar um de novo, crie outro.
sharing-for-several = para vários
sharing-for-one = para uma pessoa
sharing-for-more = para mais { $count }
sharing-hours-left = faltam { $count } h
sharing-days-left = { $count ->
    [one] falta { $count } dia
    [many] faltam { $count } dias
   *[other] faltam { $count } dias
}
sharing-used = { $count ->
    [one] usado uma vez
    [many] usado { $count } vezes
   *[other] usado { $count } vezes
}
# The invitation that is copied, to be sent to the one invited: three lines,
# of which this is the first. "join" is the name of the button that joins a shared document.
sharing-invitation = Junte-se a «{ $project }» no Glaukopis: escolha «{ $join }» e escreva
sharing-invitation-server = Servidor: { $server }
sharing-invitation-code = Código: { $code }
sharing-copied = O convite foi copiado
sharing-copied-detail = Cole-o numa mensagem para quem convida.
sharing-invite-failed = Não foi possível criar o convite
sharing-copy-failed = Não foi possível copiar o convite
sharing-withdraw-failed = Não foi possível retirar o convite

## Who has the document

sharing-who = Membros
sharing-list-unreachable = A lista está no servidor, a que não é possível chegar.
# The owner, when it is not you; only the first letter is shown, in a circle.
sharing-owner = Proprietário
sharing-the-owner = Proprietário
sharing-you = { $name } (eu)
sharing-here = Presente
sharing-not-here = Ausente
# "ago" is how long ago it was: "3 hours ago", "yesterday".
sharing-last-here = Última vez aqui { $ago }
sharing-remove-member = Remover { $name }
sharing-none-joined = Ainda ninguém se juntou.
sharing-remove-title = Remover { $name }?
sharing-remove-message = { $name } fica com o documento como está agora, e deixa de receber o que se escrever depois disto.
sharing-remove-failed = Não foi possível remover { $name }
# What the others see you called, when you have not given a name.
sharing-name-owner = O proprietário
sharing-name-member = Um colaborador
# The others who have the document open, shown by their initials.
sharing-present = Presentes: { $names }
sharing-is-here = { $name } está aqui

## Ending the sharing

sharing-stop = Deixar de partilhar
sharing-stop-title = Deixar de partilhar este documento?
sharing-stop-message = O documento é tirado do servidor. Fica consigo e com todos com quem o partilhou, como está agora, cada um por si.
sharing-stopped = O documento já não está partilhado
sharing-leave = Sair
sharing-leave-project = Sair do documento
sharing-leave-title = Sair deste documento?
sharing-leave-message = Fica com o documento como está agora. Deixa de receber o que os outros escrevem, e eles o que escreve.
sharing-left = Saiu do documento
sharing-untold-title = Não foi possível avisar o servidor
# "error" is what went wrong, as it was told.
sharing-untold-message = Pode mesmo assim terminar a partilha neste computador; o documento fica então no servidor até ser possível avisá-lo. { $error }
sharing-end-here = Terminar aqui
sharing-keep = Continuar a partilhar
sharing-end-failed = Não foi possível terminar a partilha

## Joining a shared document

sharing-join-title = Juntar-se a um documento partilhado
sharing-join-about = Com o servidor e o código que lhe enviaram
sharing-code = Código
sharing-your-name-join-hint = Mostrado aos outros no documento.
sharing-join = Juntar-se
sharing-joining = A juntar-se…
sharing-failed = Isso não resultou.
