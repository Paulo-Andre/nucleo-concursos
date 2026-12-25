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

## Loja, filtros, edital e localização

A página pública ganhou demonstração interativa real de aula, recuperação, simulado e mapa. A resposta é apresentada como demonstração e não usa aprovação, depoimento ou indicador comercial inventado. Quando não há pacotes ativos, a loja mostra sua mensagem de disponibilidade configurada. O teste de navegador substitui apenas a resposta de pacotes por um conjunto vazio.

O banco de questões ganhou pesquisa normalizada de assuntos com seleção múltipla, paginação incremental e lista dependente da disciplina. Assuntos anteriores saem ao trocar a disciplina. O Radar agora envia cada versão ao arquivo privado da conta ao salvar, conserva histórico local, permite tornar outra versão atual e avisa para conferir o domínio e a data da fonte. A conta e o painel não declaram uma URL como oficial sem essa conferência.

Os indicadores de data e horário agora usam America/Sao_Paulo e formato brasileiro consistente, incluindo a virada do dia. A sessão ativa do foco também é salva por curso, com validação e controle de versão no servidor. Histórico de sessões concluídas permanece agregado pela chave própria de foco.

No dia 25/12, uma rodada de Chromium passou em 13 cenários, com um teste repetido de matriz de larguras omitido no projeto móvel. Em seguida, dois cenários adicionais do treinador passaram nas duas configurações de viewport, incluindo retomada do cronômetro em outro contexto de navegador. O desktop percorreu 320, 360, 390, 414, 768, 1024, 1280, 1440 e 1920 px. Foram verificados teclado, simulados, domínio, loja sem pacotes, biblioteca, leitura e gestão. Axe reportou zero violações nas telas pública, painel e tema escuro. Os testes de API no MySQL temporário passaram em 5 arquivos e 11 testes. O typecheck completo e oito testes pontuais de datas e recuperação de provas também passaram. A suíte de posição de leitura passou em mobile e desktop.

As capturas registradas são do ambiente isolado de homologação com dados sintéticos. Consulte a pasta evidencias/redesign-2026-12-25. A produção e os demais projetos não foram alterados nesta etapa.

## Continuação de videoaulas

O ponto de reprodução de fontes de vídeo diretas agora usa uma chave derivada da fonte e é armazenado na conta com o vínculo da aula. A posição é atualizada em intervalos, retomada após carregar a mídia e mantida no navegador como cópia local. URLs assinadas não são incluídas na chave persistida. O servidor valida os segundos e aplica o mesmo controle de versão por dispositivo usado pelo leitor. A integração em MySQL isolado confirmou gravação, consulta e rejeição de valores fora do limite. O bundle e o typecheck passaram. O teste de cronômetro foi realizado no Chromium móvel e desktop, cada qual com dois contextos de conta.
