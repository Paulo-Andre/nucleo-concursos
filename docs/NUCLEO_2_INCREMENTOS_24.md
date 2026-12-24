# Incrementos após a publicação de 24/12

Trabalho local na branch feat/nucleo-concursos-2. A versão publicada continua em 0607e49.

## Progresso e catálogo

A leitura agregada mostrou 328 conteúdos, 2 registros concluídos e 4 iniciados. Os números são registros agregados, sem inferir a atividade individual de um estudante. A revisão consultava módulos antigos e tratava lista vazia como conclusão integral. O painel e o catálogo agora usam a conclusão explícita por conteúdo publicado. A revisão distingue fila agendada de pendências de hoje e procura os erros no banco do curso ativo. O histórico legado fica preservado.

Os títulos são separados para exibição, mantendo a fonte, o ID e a pesquisa. A biblioteca oferece sugestões filtradas e páginas com 12 aulas. Os quatro testes do catálogo passaram após reproduzir as falhas com 328 itens, lista vazia, títulos comerciais e busca por termos em campos diferentes. O TypeScript passou na primeira rodada.

## Leitura, diagnóstico e provas

A posição, o ponto máximo, os marcadores, os destaques ancorados e o estado do PDF usam registros privados por aluno, curso e conteúdo. A conta é conferida pelo servidor e a gravação verifica a versão anterior em transação. A posição local permanece disponível após falha. Conflitos exigem escolha ao reabrir a aula. Atingir 80% do texto indica estudo estimado, sem confirmar conclusão. O tamanho, a entrelinha e o papel usam as preferências do curso. Não foi necessário alterar o esquema.

No MySQL isolado, os testes de leitura e preferências passaram. No Chromium, quatro cenários passaram em duas larguras, com duas sessões independentes para retomada de texto e marcador, conferência da revisão e uma aula longa com falha de gravação de nota e recuperação. O teste aguarda a resposta da gravação que contém o marcador.

O diagnóstico ROOT busca duplicatas exatas, indícios de semelhança, problemas de comentário, gabarito e vínculo. A semelhança exige dez termos, mesmo contexto e prefixo e compara um conjunto limitado de candidatos. Não valida a correspondência semântica com uma aula. A mudança de status exige confirmação individual.

O simulado retoma também alternativas riscadas válidas, com navegação entre pendências e marcadas. O horário usa São Paulo e as datas civis não sofrem conversão de fuso. Oito testes de tentativa e data e a verificação de tipos passaram.
