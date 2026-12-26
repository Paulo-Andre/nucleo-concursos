# Núcleo 2.0 • validação complementar

Branch feat/nucleo-concursos-2. Publicação suspensa. Evidências complementares à [matriz das 23 seções](NUCLEO_2_HOMOLOGACAO_2026-12-21.md).

- 1fa399f • [Restauração protegida e reconciliação](RECUPERACAO_PROTEGIDA_2.md) realizadas em cópia isolada, com rejeição de arquivo truncado e assinatura divergente.
- 6a34749 • 334 testes aprovados, dois externos omitidos. Chromium com 29 jornadas aprovadas e uma repetição de largura omitida. Teclado, Escape, foco e árvore de acessibilidade conferidos. Capturas do [painel móvel](evidencias/2026-12-21/final/painel-mobile.png), [desktop](evidencias/2026-12-21/final/painel-desktop.png), [busca móvel](evidencias/2026-12-21/final/teclado-mobile.png) e [desktop](evidencias/2026-12-21/final/teclado-desktop.png).
- Leitor com carregamento separado de fórmulas. O pacote do leitor caiu de 357,66 para 277,78 kB gzip. A revisão em mosaico das 47 imagens e dos sete pares motivou a compactação do aviso de sessão e o agrupamento dos botões de paginação móvel no inventário.
- Competição com duas medalhas mensais opcionais além da meta principal. A administração escolhe os limites de pontos e rodadas, título e descrição. O aluno vê o progresso no período. A validação em MySQL de teste confirmou isolamento da meta principal, rejeição de acesso comum, recusa de posição inválida e desativação. TypeScript e build passaram.
- Integrações com testes locais de compra, matrícula, assinatura de webhook e e-mails interceptados. A consulta de domínios do Resend retornou HTTP 401. Não houve envio ou cobrança. Faltam credenciais de teste do Mercado Pago e acesso de teste válido do Resend.

## Incrementos após a retomada

- a5a9b7c • cinco testes focados de pesos, preferências e e-mail. Sete testes de rascunho e auditoria. Seis percursos Chromium de regressão com teclado, gestão, pesos e exportação, incluindo axe sem violações detectadas nos recortes público, painel e tema escuro dos dois perfis. Mais dois percursos de auditoria, medalhas e recuperação de nove itens de um rascunho de dez, com uma versão intencionalmente alterada no navegador de QA. As rodadas se sobrepõem aos testes anteriores.
- Firefox desktop e WebKit móvel passaram no percurso de teclado em 24,9 s após usar Shift+Tab do conteúdo ao menu desktop e indicar o driver Mesa de QA ao WebKit. A árvore AX foi inspecionada no Chromium. Nenhum leitor de tela interativo instalado foi identificado.
- [Inventário móvel](evidencias/2026-12-21/final/inventario-mobile.png) e [desktop](evidencias/2026-12-21/final/inventario-desktop.png) com seleção em lote. O teste baixou CSV de 21 itens em duas páginas e conferiu 22 linhas com cabeçalho.
- Ensaio adicional com chaves distintas em área volátil. Após retirar a chave privada de assinatura, a chave de recuperação restaurou o pacote com a assinatura pública verificada. Nova execução com o candidato a5a9b7c e a imagem anterior confirmou a leitura sobre a cópia reconciliada.
- Reprocessamento por linhas explícitas de CSV ou XLSX. Informe números da prévia separados por vírgulas. A troca da seleção invalida a prévia. A confirmação exige o resumo da seleção e grava em transação. O arquivo permanece pendente na fila quando apenas parte foi processada. O teste de integração gravou apenas a linha escolhida. Dois testes Chromium conferiram prévia, duplicatas e troca para linha inválida sem confirmação. Build e verificação de tipos passaram.

## Medição autenticada

O script scripts/measure-study-qa.mjs usou duas contas sintéticas em MySQL isolado, servidor local na porta 3102, 50 consultas por rota e cinco requisições concorrentes. Os dois alunos receberam HTTP 403 ao consultar a auditoria. Não extrapolar os tempos para produção.

| Rota | p50 em ms | p95 em ms |
|---|---:|---:|
| study.state | 16,8 | 66,5 |
| study.questions.list | 49,3 | 83,9 |
| study.preferences.list | 13,2 | 16,3 |

## Biblioteca administrativa

Os filtros e a exportação usam índices sem corpos de aula, respostas ou enunciados. A edição recebe os registros completos sob autorização administrativa. As consultas do inventário trazem até 20 questões ou 12 aulas por página, com limite de 20 IDs por chamada. Os vínculos de disciplina são consultados em lotes de mil, eliminando uma consulta por conteúdo. A visão específica de questões por conteúdo ainda requer a coleção para agrupamento e só carrega ao ser escolhida.

Três testes de integração passaram, incluindo projeção de campos, autorização, anulação e pesquisa de vínculos. TypeScript e build passaram. Dois percursos Chromium em computador e celular verificaram segunda página, seleção entre páginas, filtro de anuladas e edição da aula completa.

## Dependências e acesso às apostilas

A auditoria pnpm encontrou alertas altos para mysql2 3.23.3 e parse5 7.3.0, além de um alerta moderado para semver 6.3.1 na árvore de desenvolvimento. A versão candidata usa mysql2 3.27.0, parse5 8.1.1 e semver 6.3.2. O lockfile inclui PDF.js 6.5.438 para leitura local. Instalação offline com lockfile congelado e scripts desativados passou. A auditoria pnpm do novo conjunto reportou zero alertas. Persistiu o aviso de compatibilidade declarada do plugin de localização JSX com Vite 7.

Regressão serial após trocar o driver de banco em MySQL descartável com 339 testes aprovados em 129 arquivos e dois casos externos omitidos em 83,34 s. O teste HTTP usou PDF gerado em memória e armazenamento temporário autorizado no contêiner. Leitura anônima, leitura por aluno sem vínculo com o material e envio por aluno retornaram 403. A administração recebeu 206 com o intervalo solicitado, cache no-store e enquadramento restrito à mesma origem.

## Tecnologia assistiva

No Firefox com janela gráfica em Xvfb, o processo Orca foi verificado antes e depois do percurso. O ouvinte Python observou os três eventos de foco esperados via AT-SPI no barramento privado, em ordem.

1. Pular para o conteúdo principal
2. Banco de questões
3. Pesquisar questões

A primeira tentativa de percorrer recursivamente toda a árvore atingiu o limite de tempo. O teste final recebe eventos do serviço de acessibilidade. O resultado comprova exposição de foco e nome ao barramento, sem avaliação humana da pronúncia, do contexto falado ou da navegação em braille. O contêiner e a imagem auxiliar foram descartados.

Para reproduzir, usar sessão Debian de QA com Xvfb, D-Bus, AT-SPI, Orca, python3-pyatspi e Firefox do Playwright. Executar o servidor de teste em 127.0.0.1 na porta 3000 e disponibilizar os dois arquivos assistive na mesma pasta do Playwright. Manter NODE_ENV=test para o cliente, DATABASE_URL local terminada em @127.0.0.1:3306/nucleo_qa e senha sintética em ROOT_INITIAL_PASSWORD. Iniciar sessão gráfica isolada com xvfb-run e dbus-run-session, habilitar acessibilidade do toolkit, iniciar Orca e executar node assistive.mjs na sessão. Conferir o processo do leitor ao encerrar.

## Apostila local

A versão comum do PDF.js exigiu um método de Map indisponível no Chromium de teste. A distribuição de compatibilidade passou na abertura, leitura de texto, rolagem até a segunda página, reabertura na posição salva, troca para leitor nativo e recuperação do índice pessoal. O documento de duas páginas foi gerado pelo Chromium. Na segunda rodada, o upload e a leitura passaram pelo servidor de QA e o vínculo da aula foi fornecido por interceptação local. No desktop, o texto da reabertura surgiu no limite de cinco segundos. O teste passou ao aplicar a mesma espera de doze segundos usada na primeira abertura. Capturas em [computador](evidencias/2026-12-21/final/pdf-desktop.png) e [celular](evidencias/2026-12-21/final/pdf-mobile.png).

O leitor carrega sob demanda 156,93 kB gzip de módulo e um worker de 1.327,59 kB antes de compressão. Mantém no máximo quatro páginas na janela de renderização e limita a resolução de cada tela. Imagens digitalizadas sem texto exigem OCR externo. A retomada automática por página pertence ao leitor integrado. A opção nativa preserva seleção manual de página. Índice e posição continuam locais. Arquivos externos abrem pelos links originais.

## Cores configuráveis e inventário ampliado

A inspeção automatizada de cores identificou 3, 18 e 3 elementos reprovados na vitrine desktop com três conjuntos de cores conflitantes. Após calcular o texto no fundo de cada componente, os três cenários públicos e o painel passaram em desktop e celular. O teste intercepta a configuração durante a navegação de QA, sem salvar identidade visual na plataforma. Resultado específico da regra de contraste do axe, sem certificação global.

O ensaio scripts/measure-inventory-qa.ts, habilitado apenas na base sintética com QA_DISPOSABLE=1, acrescentou temporariamente 2.100 aulas e 2.100 questões e validou páginas após os primeiros mil registros. Tempos de uma execução com MySQL isolado. Índice de aulas em 27,7 ms e 289.913 bytes para os itens gerados. Índice de questões em 27,6 ms e 217.611 bytes. A página de 12 aulas ocupou 101.329 bytes e a de 20 questões, 41.401 bytes antes da compressão. A limpeza removeu apenas os dados com o identificador aleatório do ensaio.

## Autenticação nas verificações contínuas

Os quatro fluxos de CI com MySQL 8.4 obtêm a chave pública diretamente do serviço descartável antes da migração. A validação local conferiu o YAML, executou o passo comum e verificou a chave com OpenSSL. A execução remota permanece vinculada à revisão do commit de entrega.

## Integrações na preparação final

O fluxo qa-external-integrations usa segredos somente na etapa de cada provedor. Checkout Pro pode emitir token de teste `APP_USR-`, prefixo que também aparece em produção. O teste aceita `APP_USR-` e `TEST-`, exige `QA_MP_ACCOUNT_ID` numérico e valida a igualdade com o ID retornado por `GET /users/me`. Assim, somente o vendedor de teste configurado é aceito. A identidade real ainda depende do proprietário ter copiado o ID do painel de contas de teste para o secret `QA_MP_ACCOUNT_ID`. Nenhum pagamento é criado. O webhook é exercitado localmente com HMAC e chamada de pagamento interceptada. A entrega do evento de teste no endereço público de homologação ainda precisa de comprovação.

Resend mapeia `QA_RESEND_API_KEY` para `RESEND_API_KEY` e `QA_RESEND_DOMAIN` para a variável usada pelo teste. `GET /domains` exige uma chave `Full access`; uma chave `Sending access` recebe HTTP 401. O job usa o endpoint somente para leitura e não envia mensagens. O teste não comprova o remetente da aplicação.

Dois testes com HTTP interceptado passaram incluindo 401, domínio pendente, conta divergente e recusa de token de produção. Os cinco testes locais de assinatura e contrato passaram com credenciais sintéticas e rede desabilitada. A primeira execução isolada sem token sintético falhou na inicialização do cliente e foi corrigida no ambiente de teste. TypeScript passou. Nenhum dos dois provedores foi consultado nesta etapa.
