# Núcleo Concursos 2.0 • continuidade

## 26/12/2026 • preparação local sem publicação

A decisão vigente dispensa a mídia externa e mantém a restauração obrigatória. [Matriz atual](NUCLEO_2_HOMOLOGACAO_2026-12-21.md#aceite-26) com 4 seções encerradas, 18 parciais e publicação bloqueada. [Procedimento local e retorno](NUCLEO_2_PUBLICACAO.md). O pacote local criado às 12h00 de Brasília teve assinatura, manifesto e restauração SQL conferidos. A rotina não congelou escritas. O identificador e os hashes ficam no armazenamento privado.

No WebKit foi identificado envio do coletor de depuração para uma rota ausente no build com NODE_ENV=test. O coletor e as ferramentas de desenvolvimento ficaram restritos ao servidor de desenvolvimento. Outra falha intermitente de fechamento da página não teve causa comprovada. Incluídos percursos sem repetição automática de WebKit e Firefox no CI. As seis avaliações locais axe, o webhook HTTP sintético e 13 testes de aprendizagem passaram.

## 26/12/2026 • regressão anterior (histórico)

A [matriz vigente](NUCLEO_2_HOMOLOGACAO_2026-12-21.md#aceite-26) registra o SHA, as execuções do GitHub e os ensaios locais. 2 de 23 seções encerradas. A publicação segue bloqueada. Conferir a cópia externa independente, os aceites pendentes e a autorização específica antes de executar o [procedimento de publicação](NUCLEO_2_PUBLICACAO.md).

## 25/12/2026 • candidato para regressão

Revisadas as [23 seções](NUCLEO_2_HOMOLOGACAO_2026-12-21.md) e o [procedimento de publicação e retorno](NUCLEO_2_PUBLICACAO.md). Os registros abaixo são históricos. A publicação continua bloqueada. Consultar os dois resultados do [GitHub Actions da branch](https://github.com/Paulo-Andre/nucleo-concursos/actions?query=branch%3Afeat%2Fnucleo-concursos-2) pelo SHA exato antes de aceitar um candidato.

A execução 51882159851 aprovou integrações. A 51882159767 encontrou falhas em navegador após passar pela restauração SQL. Correções em 0137b35, 819eb5d, 9b504fe e 47c3b0c abrangem prática adaptativa, isolamento físico da cópia, rascunho na conta, contraste, foco e cobertura do PDF. No ensaio local anterior ao rascunho remoto passaram seis percursos Chromium, incluindo retomada de lotes. Os dois casos de PDF privado foram pulados nesse ensaio. A restauração isolada da cópia local cifrada verificou 39 tabelas. Ainda falta a cópia externa do novo pacote e seu ensaio independente.

## 15/12/2026 • inventário inicial da fase 1

Base local e origem de integração em cc8041c. O GitHub indica repositório público, main em 23e1843 e 22 branches. A branch local feat/nucleo-concursos-2 ainda não está no remoto. A diferença para main abrange 161 arquivos. Preservar o importador universal, a reconciliação dos vínculos e os cinco itens locais não rastreados.

O domínio raiz respondeu via Cloudflare com o mesmo index-Wfq5o6A1.js de nucleo-app na porta local 3000. O build de cc8041c reproduziu os hashes SHA-256 do servidor e do HTML da imagem em execução. O endereço com www retornou 404. A homologação antiga na porta 3001 está em b8a1b03 e difere em 141 arquivos. O serviço Render continua cadastrado na branch codex/prepare-render-deploy. Confirmar a configuração de origem no Cloudflare antes de qualquer troca. Nenhuma publicação efetuada.

Backup privado no diretório Git local, prefixo nucleo-backup-20261215, com dump MySQL, arquivos locais, fonte, referência da imagem, contagens por tabela e manifesto SHA-256. Manter fora do contexto Docker e do Git. Cópia local no mesmo disco. Verificar cópia externa protegida antes de uma publicação crítica.

Inventário do snapshot com 39 tabelas InnoDB. Uma conta administrativa, zero contas de aluno, uma matrícula, um curso, duas disciplinas, 328 conteúdos publicados com 59 URLs distintas de material, nenhum vídeo vinculado, 394 questões publicadas, 456 vínculos de questões, 30 respostas de estudo, três simulados, duas rodadas e sete respostas competitivas. As demais contagens estão no prod.tsv privado. Não inferir quantidade de PDFs físicos a partir das URLs.

Próximo passo inicial é separar falhas da suíte por ausência de ambiente de teste e por defeitos de produto. Usar somente bases descartáveis. Não usar o .env do projeto para testes.

## Fase 2 • correções verificadas

Commit 870c8ad. O schema declarava questions.passage, ausente nas 30 migrações do repositório. A migração 0030 adiciona a coluna se necessário. A revisão agora preserva o texto-base, aceita assuntos de várias aulas, trata comentários vazios e notifica falhas. Corrigida a numeração das primeiras tentativas no gráfico. Produção permaneceu intacta. Validar o histórico de migrações da instalação existente antes de qualquer deploy.

Próxima etapa em andamento inclui navegação, diagnóstico e continuidade. Para repetir os testes usar migrações e scripts/seed-qa.ts em base sintética, com apenas credenciais de teste. A varredura local limitada de nomes de arquivos e padrões de chaves no histórico não indicou segredos nesses padrões. Ainda falta auditoria abrangente.

## Fases 3 a 6 • entregas parciais

- Menu em cinco grupos, recolhimento no desktop, tema persistente, atualização da paleta e do acesso. O código da gestão ROOT é carregado sob demanda. Preservar as cores cadastradas pelo administrador.
- Indicadores do curso, progresso do catálogo publicado, meta de questões, prova, classificação, tempo de simulados e revisões. Preferências de prova e metas limitadas ao navegador. Leitor interno para PDFs locais autorizados e retomada de arquivos de vídeo diretos na sessão.
- Mapa de domínio por assunto e recomendações baseadas em respostas distintas, erros e tempo. Blocos de estudo de 15 a 90 minutos. O motor não mede probabilidade de aprovação.
- Banco com busca, filtros e favoritos locais. Modo prova com marcação, folha de respostas, cronômetro, eliminação visual, retomada na aba e gabarito ao final. O rascunho usa referências aos itens e exige disponibilidade no curso. Em QA, a API confirmou a prova mas a tela acessava blocos inexistentes. A correção omite blocos vazios.
- Pendentes a comparação de versões de edital com fontes, planejamento ponderado por edital, calendário adaptativo persistente, sincronização de preferências e cadernos, marcações nos PDFs, novas missões e validação abrangente dos fluxos.

## Fases 7 e 8 • em validação

Painel de gestão com busca de áreas e contagens reais. Novos controles de acesso na competição, gravação transacional de simulados, revisão da contagem de tentativas, redução de informações em logs de pagamento e armazenamento, rotas de saúde e prontidão. Ainda não publicar.

## Retomada em 15/12 • fases 3 a 9

As pendências acima são históricas. Os commits d5a8839 e 9e04b71 acrescentaram comparação de planos, progresso e arquivo de erros do importador, comparação de editais com fonte HTTPS informada pelo estudante, semana ponderada por progresso e peso, missões, próxima aula real e cadernos gravados por conta. A API confere curso e questões disponíveis tanto na criação quanto na abertura. A agenda sugerida não sobrescreve atividades manuais. O Radar compara dados informados pelo aluno e não certifica autenticidade da fonte.

O banco novo tem 31 migrações, a instalação existente registra 15. As diferenças no DDL normalizado são de posição de colunas. Não executar db:push no banco instalado. Ensaiada em cópia descartável a reconciliação do histórico, sem alterar dados de negócio. A instalação real permanece com os 15 registros. Não liberar publicação automática.

Em andamento a validação das dependências corrigidas, dos marcadores de leitura, da compatibilidade da implantação e dos critérios de publicação. A homologação nesta rodada é local, isolada, distinta da instância antiga.

## Ponto de retomada • versão de aplicação 76d96d2

As dez fases tiveram execução local. A aprovação final permanece em aberto. A tabela de NUCLEO_2_PLANO.md separa o que foi implementado e as pendências de cada uma das 23 seções. Consultar NUCLEO_2_TESTES.md para evidências e NUCLEO_2_PUBLICACAO.md para a janela autorizada e o retorno por imagem.

- Leitor com histórico e marcadores por conta, curso e arquivo. O leitor nativo não informa a posição da rolagem interna ao aplicativo. O vídeo direto usa a sessão da aba. Nenhum arquivo de aluno foi enviado para terceiros.
- O simulado adaptativo alterna assuntos, ajusta dificuldade e favorece erros. A retomada rejeita conteúdo ou alternativas editados. O resultado permite repetir a prova e testar pesos de acerto e erro por banca. A pontuação de referência do servidor, XP e classificação continuam independentes dessa calculadora.
- O Radar mostra tópicos, evidências e revisões. O orçamento diário é salvo no navegador e as revisões pendentes influenciam a próxima distribuição. Cadernos no servidor continuam separados por titular.
- O importador permite mapear cabeçalhos de Excel e CSV após a leitura inicial. Modificar o mapeamento invalida a prévia. A interface envia um resumo SHA-256 dos dados preparados para detectar mudanças na confirmação. A API ainda aceita clientes legados sem esse campo. A operação permanece transacional por arquivo. Um arquivo inválido exige correção e nova validação.
- A prévia de publicação detecta o histórico incompleto. A rotina de implantação usa uma imagem candidata do SHA homologado, preserva a imagem antiga e não executa reset do Git. A verificação de restauração de QA usa o ID explícito do serviço isolado.
- O GitHub público e as hospedagens permaneceram sem alterações. A homologação antiga do Mini PC continua com outra revisão. Nenhuma operação de cobrança ou envio de e-mail foi realizada.

Na próxima sessão conferir branch e estado do Git, preservar os cinco itens locais fora do controle de versão e usar a matriz de pendências. Priorizar a cobertura da biblioteca com arquivos autorizados, histórico e sincronização do estudo, testes completos da gestão e validação independente das integrações. Manter a reconciliação do histórico real separada do desenvolvimento.

## 16/12 • redesign e experiência pedagógica

Base b4747ad. Auditoria visual em Chromium com conta e biblioteca sintéticas, cópia do build anterior e MySQL sem rede externa. Encontrados dois leitores diferentes, botão sem nome acessível, textos de baixo contraste nas telas de aula, simulado e painel sem histórico, campos de configuração acima das recomendações e excesso de espaço para identificação do curso. A migração aditiva 0031 cria o campo de favicon opcional. Não executar na instalação ativa. O ensaio anterior de equivalência cobre até 0030.

### Entregas locais de 16/12

- 97f28b2 adicionou auditoria e campo de ícone. 38794c2 reorganizou a jornada do aluno e o cabeçalho, criou atalhos móveis e uma visão imediata das metas e atividades. O gráfico de histórico agora contém todos os percentuais no HTML.
- f677a13 unificou a leitura de aulas publicadas e de módulos com material editorial. A anotação preserva a chave antiga no servidor. A posição, as preferências e os intervalos destacados ficam no navegador. A correção de destaque compara uma impressão do trecho, sem copiar o texto para o armazenamento.
- O gerenciamento de usuários passou a paginar no servidor. A busca alfabética não consulta CPF vazio. Os indicadores agregados podem ser exportados em CSV pelo ROOT, sem identificação das contas. O painel permanece com os nove grupos administrativos anteriores. Nenhuma mutação de permissões ou pagamentos foi adicionada.

### Verificação adicional de 16/12

No banco descartável, o gerador não encontrou mudança pendente e o Drizzle aplicou as 32 migrações desde zero. A restauração conferiu o histórico com os 32 SQL e reproduziu as contagens das 39 tabelas, incluindo o histórico. A 0031 está documentada em NUCLEO_2_PUBLICACAO.md como alteração separada. Registro da instalação ativa mantido. Em teste a comparação de dois simulados, a navegação em 32 capítulos e o retorno a uma anotação após fechar o leitor.

### Retomada após f1c0a35

- Corrigida a sobreposição da barra de atalhos na checagem diária. O histórico aceita seleção de duas tentativas, limpeza, detalhamento por bloco e disciplina e carregamento de grupos de 12 tentativas. O texto explica a limitação da comparação de provas diferentes.
- A revisão ampliada por navegador cobre 26 estados em cada tamanho, incluindo as nove áreas de gestão. Na primeira passagem ocorreram problemas de contraste em textos repetidos e faltou nome no filtro de situação e foco na prévia. Corrigidos no código. Repetir a revisão com o build final antes de registrar o resultado.
- TypeScript passou e o pacote principal do novo build tem 1.191,94 kB e 350,05 kB com gzip. Usar somente os bancos sintéticos na regressão. A galeria em docs/evidencias/2026-12-16 ainda requer a conferência das capturas finais. Manter o bloqueio de publicação.

### Retomada em 21/12

Retomada na revisão 86c07d6, na branch feat/nucleo-concursos-2. Os logs de 16/12 registram 26 estados sem violações automáticas nos perfis móvel e desktop e uma falha de navegação na aula longa em celular. As capturas válidas foram recuperadas. A execução funcional esperou o botão Biblioteca enquanto o documento era recarregado. Um teste adicional confirmou duas consultas auth.me logo após enviar as credenciais. O AccessGate atualizava a conta em cache, invalidava a consulta e recarregava a página. A correção deixa que o documento definitivo carregue a conta, preservando o aviso de troca de sessão e o plano de compra escolhido. Em QA isolado as 32 migrações, TypeScript e compilação passaram. O teste inicial de consulta duplicada falhou conforme esperado. Aguardar o resultado da regressão antes de concluir a galeria.

### 21/12 • continuação após reinício

5f8f05d passou em 320 testes com duas verificações externas omitidas. Playwright registrou 21 aprovações, uma repetição deliberadamente omitida da matriz móvel e nenhuma falha, em 3,7 minutos. As duas aulas extensas passaram, inclusive a recuperação do texto após falha de gravação. As nove larguras estão em docs/evidencias/2026-12-16/larguras.

No mapa faltava uma avaliação sem mostrar a solução antes da entrega. O desenvolvimento seguinte inclui seleção por assunto, prova curta com até cinco questões únicas, retomada, correção e orientação de revisão no gabarito. O limite de cinco é uma escolha para diagnóstico breve. Mantidos os critérios de consolidação e o cálculo do servidor. Três testes falharam antes da implementação e os 13 testes dos dois arquivos passaram após a alteração. Em avaliação a suíte completa e as capturas do mapa.

O teste de seleção mostrou que o nome do assunto ficava truncado no seletor em algumas larguras. O diagnóstico agora apresenta também o assunto completo e uma orientação para o primeiro uso. A prova passou no celular e computador após a correção, com retomada, envio, recomendação e verificação axe do mapa nos temas claro e escuro. A galeria final passou com 28 telas e recortes, 80 imagens e nove capturas de largura. A suíte de integração e unidade teve 323 aprovações e duas omissões de serviços externos.

### Ponto de retomada • aplicação bf29d4c

Ver relatório em [NUCLEO_2_REDESIGN.md](NUCLEO_2_REDESIGN.md) e galeria em [evidencias/2026-12-16/index.html](evidencias/2026-12-16/index.html). A regressão com a prova de domínio passou em 23 jornadas e a matriz de larguras foi executada uma vez. A alteração final no texto do seletor foi revalidada em ambas as jornadas afetadas. Persistem os bloqueios de publicação do histórico de migrações e as lacunas na matriz de 23 seções. Preservar os cinco itens locais originais. Não usar as bases descartáveis como fonte de dados reais.

### Segunda rodada de 21/12 • controle de migrações

Revisão de partida 2c50587. O novo backup privado de 21/12 fica no diretório Git, fora do controle de versão. A consulta de leitura manteve 15 registros. O ensaio scripts/rehearse-history.sh confirmou as assinaturas de origem, a equivalência lógica até 0030, os vínculos e a ausência de duplicações. Reverteu a transação experimental antes de recuperar os 16 registros ausentes na cópia. Aplicou somente a coluna opcional de 0031 em seguida. CHECK TABLE retornou OK nas 39 tabelas antes e depois. A comparação dos valores originais conferiu 2.971 linhas de 38 tabelas de aplicação. Execução ativa sem escrita. A próxima etapa é validar as duas versões da aplicação sobre essa estrutura.

### 21/12 • continuidade entre dispositivos e revisões

Metas, data de prova, tempo disponível e favoritas passam a ser gravados por conta e curso ao editar. Chaves antigas continuam como alternativa local. O histórico conserva até 60 avaliações por cartão ou questão a partir desta versão. Salvar de novo a mesma questão preserva o agendamento. Sem alteração estrutural no banco.

No QA isolado, 324 testes passaram e dois externos foram ignorados. Três jornadas no Chromium restauraram meta e favoritas após apagar o armazenamento local do perfil efêmero. As 24 inspeções automáticas nessas jornadas não detectaram violações nos critérios selecionados. Próxima etapa em teste com duas falhas reproduzidas antes da implementação, para tempo por questão e comparação entre tentativas.

Comparação por versão entregue no histórico. As provas novas medem tempo visível por questão no modo prova e na prova de domínio. Registros legados sem detalhes suficientes não recebem equivalência presumida. Próximo incremento em validação para agenda semanal.

### 21/12 • agenda e banco de questões

Semana fixada na conta, dias selecionáveis e blocos com conclusão explícita. As pendências aparecem no próximo dia elegível até a véspera da prova, sem ocupar duas vezes um mesmo dia. A agenda manual permanece independente. O radar permite reabrir os tópicos de cada versão cadastrada localmente. O banco de questões oferece filtros recolhíveis, estado por questão e recuperação da busca vazia. Conferido o remoto main em 23e1843, ancestral do trabalho atual. A branch de desenvolvimento continua local.

### 21/12 • importações e vitrine

Fila de até dez arquivos com limite de 3 MB cada, confirmação separada, retomada na aba por assinatura e porcentagem de arquivos confirmados. A aplicação guarda até 100 comprovantes por administrador e tipo, sem armazenar o conteúdo ou o nome do arquivo em sessionStorage. Uma nova confirmação sempre depende de prévia atual e da revalidação pelo servidor. A retomada entre recargas depende de contexto seguro e armazenamento disponível.

O catálogo /cursos mantinha a lista ao escolher um plano sem estar autenticado. A transição para o cadastro agora mantém o plano escolhido. A área autenticada é carregada sob demanda. Os pacotes de JavaScript da vitrine e da área de estudos são separados.

### 21/12 • retomada às 18h27

Estado inicial 9b502dc. Reaproveitados os dois ambientes descartáveis anteriores depois de confirmar seus identificadores e o isolamento de rede. A suíte desse ponto passou em 328 testes, dois serviços externos omitidos. Recuperados os registros com 23 jornadas e uma repetição omitida de Chromium, duas jornadas de catálogo e três perfis de dispositivo.

Adicionada anulação editorial com justificativa, transação, histórico e bloqueio de envio repetido. Uma questão anulada mantém o cadastro inativo. Listagem por lotes de até 1.000 identificadores, paginação visual de 20 e inventário por filtro. O ensaio de concorrência, permissões e preservação passou em MySQL sintético após reproduzir a falta da rotina.

O primeiro Firefox revelou falta de fontes na rede isolada e falha em 320 px. O primeiro WebKit encontrou cinco falhas de visibilidade ou interação. Integradas as fontes locais variáveis e uma fonte de reserva no QA. Nova rodada em andamento. Em desenvolvimento o índice pessoal de PDF e a continuidade do cronômetro.

### 21/12 • 18h38

Os backups privados de 15 e 21 foram restaurados separadamente. Ambos com 2.971 registros preservados, histórico reconciliado na cópia e testes de leitura das duas versões. O ensaio do WebKit mediu os mesmos 9.704 px antes e depois da reabertura da aula com 32 capítulos. O teste espera a remontagem das tabelas e mede o deslocamento. Ele e a retomada do cronômetro passaram. Os testes de índice pessoal da apostila e horário de Brasília passaram. O índice não altera o PDF original. Próxima etapa de sincronização de editais com teste falhando pela ausência da rota.

### 21/12 • arquivo pessoal de editais

A revisão 5bad18b contém o leitor, o cronômetro e a retomada. O incremento seguinte oferece envio explícito da edição atual para a mesma conta e curso. O navegador mantém o histórico anterior e recebe uma cópia local ao escolher uma versão do arquivo. Até dez versões recentes são apresentadas de cada vez. O servidor confirma a matrícula, valida fonte HTTPS e estrutura de tópicos e não acessa a URL informada. A validação de formato não atesta a origem oficial. O registro transacional por versão usa o espaço reservado nas notas privadas e mantém versões maiores que uma coluna TEXT divididas em partes.

### 21/12 • vínculos do Radar e revisão do inventário

A jornada de recuperação do edital e a abertura do inventário passaram nos três perfis do Chromium, com dez telas em cada. O teste separado de envio pelo formulário passou em desktop e celular. A leitura das capturas revelou erros de plural nos resultados do edital e texto pequeno nas ações de questões. Ajustados os rótulos e o cartão de gestão. A busca do Radar e a escolha local da aula agora aceitam uma correção manual ou nenhum vínculo. A escolha é restrita aos itens ativos do curso. Os sete testes de vínculo, arquivo e agenda passaram. Um erro de importação detectado no TypeScript foi corrigido antes do build. A verificação final dessas telas está em andamento.

### Ponto de retomada • 820df26

Código de referência da rodada de 21/12. Testes, build, galeria, matriz, desempenho e condições de publicação em [NUCLEO_2_HOMOLOGACAO_2026-12-21.md](NUCLEO_2_HOMOLOGACAO_2026-12-21.md). As duas telas ajustadas passaram nos três perfis. As alterações seguintes nesta rodada são documentais. O comando de conferência de implantação recusou a divergência 15/32. Nenhuma autorização de intervenção crítica foi presumida. O ambiente de teste é descartável e os backups privados ficam fora dos arquivos versionados.

## Retomada de 24/12/2026

Branch feat/nucleo-concursos-2. SQL restrito em 6a2d97c, verificações externas em 79fb118, automação e instruções em 25e3c4a. O log recuperado após a pausa confirma as duas versões em leitura e 2.971 registros preservados. Dois testes de captura passaram. Em MySQL 8.4 descartável, duas capturas idênticas, mudança detectada após nova linha sintética, leitura UTF-8 e chave confirmadas. A montagem Compose foi conferida como somente leitura. Os testes de troca rejeitaram também HTTP 200 com configuração divergente. Os contêineres de ensaio foram encerrados.

Preservados fora do Git os arquivos locais .dockerignore, Dockerfile, compose.yaml, conteudos_nucleo.txt e data/. A configuração .env continua privada. Não enviar esses arquivos. Consultar a [decisão e matriz](NUCLEO_2_HOMOLOGACAO_2026-12-21.md) e o [procedimento](NUCLEO_2_PUBLICACAO.md) antes de qualquer intervenção. O próximo passo depende de credenciais de QA, comprovação da mídia, aceites e autorização da janela.

### Conferência de publicação em 24/12

O proprietário autorizou a publicação e dispensou nova cópia. Nenhum backup foi criado nesta conferência. A primeira comparação falhou ao decodificar a saída do cliente MySQL. Com utf8mb4 explícito, a leitura do banco ativo confirmou a equivalência estrutural das 39 tabelas com uma referência vazia migrada até 0030, as 15 datas e hashes iniciais e as três verificações de sessões e itens do roteiro. A coluna faviconUrl ainda não existe. A base de referência foi encerrada. Não reaplicar 0015 a 0030.

A verificação de liberação retornou 1 pelo histórico incompleto. A branch de entrega ainda não foi encontrada em origin e não há evidência de CI do SHA final. A dispensa da cópia não conclui os testes essenciais nem suspende as escritas. Nenhuma alteração foi aplicada ao banco ativo ou ao serviço.

## Publicação autorizada de 24/12/2026

Às 15h28 de Brasília o Mini PC passou a servir o código 0607e493f54b8e1cb0feeb87404ae84ae6c88415. A autorização reiterada dispensou novo backup. A publicação direta usou o Git local, sem push, sem CI remoto e sem comprovação de mídia externa. A homologação integral continua aberta. A imagem anterior segue disponível com a etiqueta nucleo-concursos-app:rollback-0607e493f54b. Uma imagem de retorno não recupera o banco.

O build foi gerado do arquivo Git da revisão, com Dockerfile e .dockerignore locais. A imagem final corrige permissões de leitura do usuário node e inicia node dist/index.js. A chave pública copiada do MySQL foi comparada com a anunciada pela instância via socket administrativo. Com a conta ROOT existente validada, a configuração complementar local desabilita a inicialização de contas e catálogo e monta a chave somente para leitura. Preservar compose.override.yaml, a pasta local .git/nucleo-release e as demais configurações privadas. Para manter a candidata em uma recriação, usar o Compose com o override e a imagem validada. O uso isolado de -f compose.yaml ignora o override.

O ensaio na cópia de 21/12 confirmou as duas imagens e 2.971 registros. Na janela real, somente o app foi interrompido. Foram verificadas a ausência de outras sessões de aplicação, de transações InnoDB e de eventos habilitados, a equivalência das 39 tabelas, as 15 entradas iniciais e três invariantes. A transação acrescentou 16 metadados e a migração 0031 adicionou faviconUrl. Os 32 pares de data e hash e o esquema final conferiram. A comparação de todas as colunas originais das 38 tabelas da aplicação passou na transição e novamente após ativação. O contêiner do banco permaneceu em execução.

O primeiro acesso durante a inicialização recebeu conexão reiniciada. As verificações seguintes passaram, sem reinício do contêiner nem rollback. O domínio principal serviu a mesma entrada index-CEuEgwI-.js da origem com SHA-256 coincidente. Raiz, /cursos, /api/ready e configurações públicas responderam com sucesso via HTTPS. O endereço www permanece com 404, registrado desde 15/12. Não houve alteração de DNS. Mercado Pago continua sem credenciais na configuração ativa. O envio pelo Resend continua sem validação externa. Nenhuma cobrança ou mensagem de teste foi feita.

No Chromium contra a porta da aplicação publicada, apenas com GET e sem autenticação, não ocorreram erros de página, HTTP 5xx ou transbordamento horizontal nos quatro recortes. Capturas da página inicial em [390 px](evidencias/2026-12-24/inicio-390.png) e [1440 px](evidencias/2026-12-24/inicio-1440.png) e de cursos em [390 px](evidencias/2026-12-24/cursos-390.png) e [1440 px](evidencias/2026-12-24/cursos-1440.png).

### Verificação após publicação • 24/12 às 15h36

Em produção, HTTP 200 para /, /cursos, /api/health, /api/ready e /api/trpc/platform.settings. CSS e JavaScript públicos idênticos aos da origem. Firefox externo em 390 e 1440 px abriu vitrine, login, cadastro e cursos sem envio de formulários, falha de página ou transbordamento. O domínio com www respondeu 404. O aplicativo não reiniciou e o banco está saudável. Histórico de 32 migrações, esquema das 39 tabelas e três invariantes conferidos em leitura. O contêiner tem acesso ao diretório de uploads.

A mesma imagem de produção, com MySQL 8.4 descartável e dados sintéticos em rede isolada, passou nos 12 testes Chromium em dois minutos. Seis casos por perfil, incluindo revisão persistente, teclado, mapa, prova, retomada, gestão, CPF e flashcards. A preparação inicial exigiu incluir arquivos de texto de QA e corrigir as montagens de bibliotecas do navegador. O teste HTTPS externo usou Firefox após falha local do NSS no Chromium. Ambientes temporários encerrados. Sem uso de contas reais, cobranças ou envios. Mercado Pago sem credenciais e Resend sem validação externa.

## Auditoria complementar de 25/12/2026

### Código e produção

A branch `feat/nucleo-concursos-2` contém commits locais posteriores ao registro de produção `0607e49`. A imagem ativa continuou identificada pelo registro anterior. `/api/health` e `/api/ready` responderam `ok` e `ready`. Núcleo, EMECA e WA-AKG permaneceram em estado `running`. Nenhum serviço ou dado ativo foi alterado.

A consulta somente leitura ao MySQL ativo encontrou 39 tabelas e 32 entradas de migração com 32 hashes distintos. Os 32 hashes correspondem, um a um, às 32 entradas do `drizzle/meta/_journal.json` desta branch. Nenhum arquivo de migração difere de `0607e49`. Há 33 arquivos SQL no repositório porque `0002_persistent_courses.sql` é um arquivo antigo fora do journal. Em MySQL 8.4 isolado, a sua tabela `courses`, colunas e índices equivalem aos de `0002_wise_landau.sql`. A entrada extra não deve ser registrada no histórico.

### Cópias

`/srv/backups/nucleo-concursos/backup-2026-12-22-030001.sql.gz` passou validação gzip e foi restaurado em MySQL 8.4 descartável, gerando 39 tabelas e 2.986 registros. SHA-256 `4eb3cf108218efa372b231a26c9f3875c7c243ced669a87969a727bb75452f2a`. O caminho usa o mesmo ext4 da raiz. Não foi localizada mídia externa cifrada. Esta cópia é anterior à publicação de 24/12 e não contém o pacote de fonte, configuração, uploads e referência de imagem exigido pelo procedimento de liberação.

### Testes, interface e desempenho

Na suíte completa final com MySQL descartável passaram 351 testes em 135 arquivos; dois casos foram omitidos por dependerem de autenticação de QA no Mercado Pago e Resend. A análise `pnpm audit --prod --audit-level=high` não encontrou vulnerabilidades conhecidas. Chromium, Firefox desktop e WebKit móvel foram exercitados. A rodada Chromium verificou mais 10 telas por perfil, em desktop e celular, incluindo os fluxos de conta, preferências, Radar, aula, revisão, simulados, domínio e administração. Axe com WCAG 2.2 AA registrou zero violações nessas telas. A matriz de larguras percorreu 320, 360, 390, 414, 768, 1024, 1280, 1440 e 1920 px. O typecheck e o build também passaram. A evidência de browser permanece em `.git/nucleo-qa/devices-final.log`, fora do produto.

O teste sintético com 2.100 aulas e 2.100 questões mediu 25,8 ms para índice de aulas e 42,8 ms para índice de questões. A página de 12 aulas ocupou 101.329 bytes e a de 20 questões 41.401 bytes antes da compressão. Uma consulta repetida por matrícula na autorização de PDFs foi substituída por uma busca agrupada e passou teste de integração. Não fiz nova medição concorrente dessa rota.

[Galeria de comparações antes/depois](evidencias/redesign-2026-12-25/comparacoes.html) · [Capturas desktop e celular](evidencias/redesign-2026-12-25/) · [Matriz individual das 23 seções](NUCLEO_2_HOMOLOGACAO_2026-12-21.md#reavaliação-individual-em-25122026)

### Pré-checagem do procedimento

`scripts/deploy-once-selfhost.sh --check` terminou com código 0 e informou que o histórico confere com os 32 arquivos SQL. O modo não fez downloads, não gerou backup e não reiniciou containers. A referência remota `refs/heads/feat/nucleo-concursos-2` está ausente ou inacessível em `git ls-remote`.

`--prepare` exige SHA de origem verificado, escrita congelada e mídia externa, chave e destinatário de recuperação. O script cria snapshot, cifra e assina, e pede uma restauração independente antes da etapa seguinte. `--apply` exige outra confirmação, confere o snapshot, ensaia a transição, aplica somente o SQL calculado da diferença e verifica os valores das colunas existentes. O retorno automático troca e valida somente a imagem anterior. Mantém as escritas congeladas. Se uma DDL já tiver ocorrido, a equipe deve preservar o histórico e os valores e avaliar a cópia protegida antes de liberar escrita. Não há rollback automático de dados.

`--prepare` e `--apply` não foram executados porque não há mídia externa validada nem referência remota disponível, as integrações de QA estão bloqueadas por credenciais e esta etapa não inclui autorização de publicação.

## Preparação solicitada em 25/12/2026

A suíte atual passou com 351 testes e dois casos externos omitidos. A branch tem commits locais além de `0607e49`. O `git push origin HEAD:refs/heads/feat/nucleo-concursos-2` não iniciou porque este ambiente não tem credencial HTTPS do GitHub; `origin/main` ficou intacta em `23e1843`. O GitHub não registra workflow para o SHA candidato, pois ele ainda não chegou ao remoto. `qa-external-integrations.yml` foi ajustado para disparar no push desta branch e associar o job ao ambiente `qa`; a sintaxe e o escopo foram validados localmente. Depois de configurar os secrets nesse ambiente, o push permitirá validar a execução sem alterar `main`.

`scripts/deploy-once-selfhost.sh --check` passou novamente. Conferiu as 32 entradas SQL e não baixou arquivos, gravou backup, executou SQL nem reiniciou serviços.

Foi criado `/srv/backups/nucleo-concursos/release-prep-20261225-121910`, permissão 0700. O pacote `current.gpg` mede 43.347.776 bytes, usa AES-256, foi assinado pela chave GPG `1E8C1D77372C204E3DD0C34FF43BDAA8A9C4DE19` e cifrado para `041EE323E431E85F2AC1C34EAD1AD2999E9EB9FD`. SHA-256 do pacote `0134abe3b83ec79305d0822ae02d191278042b8e3ba2a85f36590b39ea45024e`. A restauração do pacote em tmpfs confirmou a assinatura e os cinco hashes internos, além de validar gzip e os dois arquivos tar. O conjunto de chaves de recuperação também está cifrado em `recovery-keyset.gpg`, SHA-256 `5fee975322c42384d934bde56a16e6593ce88f3a9e9705d466d7d706da4c293d`. A frase de recuperação fica em `/home/paulo/.config/nucleo-concursos-backup/gpg-passphrase`, modo 0600. Não copiar essa frase junto com os arquivos. Transferi-la para um cofre independente antes de depender da recuperação.

O backup inclui dump transacional do banco ativo, configurações e `data/` do Núcleo, fonte correspondente ao commit publicado e referência da imagem. Não houve congelamento de escrita. Por isso é cópia atual restaurável e verificada, mas não substitui o snapshot final de publicação que `--prepare` deve gerar após congelar todos os gravadores. O arquivo permanece no mesmo disco do servidor. Nenhum arquivo de backup ou chave foi adicionado ao Git.

Para instalar a cópia externa, o proprietário deve montar mídia em dispositivo distinto, conferir o UUID e usar o destino retornado por `findmnt`. Os manifestos usam nomes relativos e passaram nova validação. Com a mídia montada em `MEDIA`, copiar assim:

```bash
backup=/srv/backups/nucleo-concursos/release-prep-20261225-121910
dest="$MEDIA/nucleo-concursos/release-prep-20261225-121910"
install -d -m 700 "$dest"
cp --preserve=mode,timestamps "$backup/current.gpg" "$backup/current.gpg.sha256" \
  "$backup/recovery-keyset.gpg" "$backup/recovery-keyset.gpg.sha256" "$dest/"
(cd "$dest" && sha256sum --check current.gpg.sha256 && \
  sha256sum --check recovery-keyset.gpg.sha256)
findmnt -T "$dest" -o SOURCE,UUID,FSTYPE,TARGET
```

Confirmar que `SOURCE` corresponde a outro dispositivo, não à raiz. Guardar o valor de `/home/paulo/.config/nucleo-concursos-backup/gpg-passphrase` em cofre de senhas independente, sem colocá-lo na mídia. O conjunto de chaves cifrado está atualmente junto do pacote no diretório local e precisa ser transferido para armazenamento externo protegido. Registrar os dois fingerprints acima por canal confiável. Só depois de confirmar leitura, hash e recuperação da frase em uma estação isolada a cópia externa poderá contar como protegida. A mídia e esse ensaio ainda não existem neste servidor.

No GitHub, abrir Settings → Environments → criar `qa`. Em Deployment branches and tags, permitir somente `feat/nucleo-concursos-2`. Em Environment secrets, cadastrar `QA_MP_SANDBOX_ACCESS_TOKEN`, `QA_MP_SANDBOX_WEBHOOK_SECRET`, `QA_MP_ACCOUNT_ID`, `QA_RESEND_API_KEY` e `QA_RESEND_DOMAIN`. Para Checkout Pro, tokens de teste podem começar com `APP_USR-`, assim como os de produção. O prefixo não prova o ambiente. O teste exige o ID numérico do vendedor de teste em `QA_MP_ACCOUNT_ID` e confere esse ID via `GET /users/me`. A conta de teste deve ser selecionada no painel de credenciais de teste do Mercado Pago. Para Resend, `GET /domains` requer uma chave `Full access`; `Sending access` não pode ler recursos e responde 401. O workflow só envia GET e não envia mensagens. Manter a chave de QA apenas no environment protegido `qa`, nunca em secrets de produção nem no `.env`.

### Causa raiz do CI externo e correção em 26/12/2026

A validação anterior aceitava somente `TEST-`, mas a [documentação oficial de contas de teste do Checkout Pro](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-preferences/test-accounts) informa que o Access Token do vendedor de teste também pode começar com `APP_USR`, prefixo compartilhado com produção. A regra agora aceita `APP_USR-` e `TEST-`, exige um ID de conta numérico e falha se o retorno de `/users/me` não corresponder exatamente ao ID configurado para o vendedor de teste. O prefixo isolado nunca libera a identidade.

O mapeamento do workflow está correto: `QA_RESEND_API_KEY` vira `RESEND_API_KEY` e `QA_RESEND_DOMAIN` vira `QA_RESEND_DOMAIN`. A resposta 401 de `GET /domains` é compatível com chave inválida ou do tipo `Sending access`. A [documentação de permissões do Resend](https://resend.com/docs/dashboard/api-keys/permissions) confirma que esse tipo não pode ler outros recursos; apenas `Full access` pode consultar domínios. O diagnóstico 401 agora explica essa exigência. Não se faz chamada ao endpoint de envio.

O teste local isolado de `server/externalCredentials.test.ts` passou, 2/2, e `tsc --noEmit` passou. No CI remoto mais recente, todos os cinco nomes de secrets estão presentes, mas o teste Mercado Pago ainda rejeitou formato de token/ID e o Resend respondeu 401. Enviar esta correção e repetir as verificações antes de marcar as integrações como homologadas.
