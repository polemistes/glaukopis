## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = as páginas do documento
core-pages-stopped = As páginas deixaram de ser feitas.
core-pages-time = As páginas demoraram a fazer-se mais do que podem, e foram interrompidas.
core-pages-memory = As páginas ocuparam mais memória do que podem, e foram interrompidas.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Não foi possível fazer as páginas: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Não foi possível fazer as páginas: não se conseguiu iniciar o processo que as faz.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = Não foi possível ler o design, e usa-se o predefinido: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = Não foi possível ler uma alteração ao aspeto do documento, que fica de fora: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] Uma remissão do texto para uma página é para algo que não está em nenhuma. Fica como ?.
    [many] { $count } remissões do texto para páginas são para algo que não está em nenhuma. Ficam como ?.
   *[other] { $count } remissões do texto para páginas são para algo que não está em nenhuma. Ficam como ?.
}
# Where a PDF was asked for.
core-pages-none = O documento não tem páginas.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Não foi possível ler o perfil de impressão «{ $name }»: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = «{ $name }» não é um perfil de impressão.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = O perfil de impressão «{ $name }» é da versão { $version }, mais recente do que um PDF para impressão pode ter: 4.2 no máximo.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Sem título
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] Não se pode fazer um PDF/A: as letras «{ $letters }» não estão em nenhuma das fontes que há.
   *[other] Não se pode fazer um PDF/A: as letras «{ $letters }» da página { $page } não estão em nenhuma das fontes que há.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = Não se pode fazer um PDF/A: a licença da fonte «{ $font }» não permite que ela seja posta num ficheiro.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] Não se pode fazer um PDF/A: uma imagem tem um gradiente que se repete ou dá a volta, o que um ficheiro desses não pode ter.
   *[other] Não se pode fazer um PDF/A: uma imagem da página { $page } tem um gradiente que se repete ou dá a volta, o que um ficheiro desses não pode ter.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = Não se pode fazer um PDF/A: a cor direta «{ $name }» está definida de duas maneiras.
core-pages-archive-too-large = Não se pode fazer um PDF/A: o documento é maior do que um ficheiro desses pode ser.
core-pages-archive-not-made = Não foi possível fazer um PDF/A deste documento.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = «{ $name }» é demasiado grande para ser um perfil de impressão.
