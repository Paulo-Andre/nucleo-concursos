# Núcleo Concursos 2.0 • verificações

## Fase 1 • 15/12/2026

- SHA-256 validou os seis itens do manifesto. gzip e listagem tar passaram. A restauração em MySQL 8.4 sem rede e com volume temporário reproduziu as 39 contagens exatas. CHECK TABLE retornou 39 resultados OK. Contêiner de restauração encerrado.
- Build base com Node 24.22.2, Vite e esbuild na imagem local. SHA-256 de dist/index.js e dist/public/index.html iguais aos da produção. Entrada JS de 3.074,29 kB e 865,68 kB gzip.
- Primeira suíte isolada sem variáveis de produção e sem banco teve 260 testes aprovados, 32 falhas, 2 ignorados e falha de escrita no cache. TypeScript acusou TS5033 no arquivo incremental. Repetir em ambiente de teste configurado com caches graváveis.

## Fase 2

- Em QA, 30 migrações aplicadas e falha na primeira inserção com passage. Após 0030, seed concluído. SQL reaplicado no banco sintético com a coluna presente, sem alteração. A execução direta pelo cliente mysql requer remover os separadores do Drizzle.
- A regressão de revisão falhou em explanation, subject e source antes da correção e passou depois, incluindo leitura do texto-base.
- TypeScript sem erros com --incremental false. Suíte serial com banco de QA teve 292 aprovados e 2 ignorados. O arquivo novo learning.test.ts ainda falhou na coleta por ausência do módulo na etapa inicial.

## Fases 3 a 6

- Primeira bateria no Chromium 141 falhou por ausência de configuração do Fontconfig. Com fontes configuradas na pasta privada, 8/8 jornadas preexistentes passaram no celular e desktop. O carregamento sob demanda reduziu o JS inicial intermediário de 3.074,29 para 2.741,52 kB.
- Cinco testes de diagnóstico e busca e dois de serialização e recuperação do simulado aprovados. Com revisão, privacidade e competição foram 10/10. Sete testes de material, vídeo e tutoriais passaram após a inclusão dos testes TSX.
- A nova jornada de prova falhou nos dois perfis por acesso a um bloco sem respostas. A API havia retornado 200. Após correção, 2/2 cenários de mapa, tema, filtros, prova, retomada, gabarito e gestão passaram.
- O banco da suíte é sintético, isolado por namespace sem rede externa. Nenhum checkout, e-mail ou webhook externo disparado.

## Fases 7 e 8

Reprodução inicial em ambiente sintético mostrou dois testes vermelhos, reenvio com violação de unicidade e abertura indevida de rodada geral sem acesso elegível. Acompanhar a suíte serial.

## Retomada • fases 3 a 9

- A suíte serial com banco sintético passou em 306 casos, com dois ignorados por credenciais externas. As regressões de competição e reenvio estão verdes. Os sete testes focados posteriores passaram com as missões e os cadernos, incluindo isolamento entre usuários e ocultação de questões desativadas.
- Chromium 141 com Playwright, 14 jornadas aprovadas em perfis móvel e desktop. Axe sem violações detectadas nas seis verificações de página pública, painel claro e painel escuro. As correções incluem contraste e o fluxo de checagem diária já respondida. Isso não comprova acessibilidade de todas as páginas.
- Rascunho de simulado aceitava alternativas reordenadas. Regressão reproduzida e corrigida com verificação do enunciado, texto-base e ordem. Três testes de rascunho passaram.
- Em cópia isolada com pnpm 10.34.10, Vitest 4 e Vite 7.3.8, TypeScript aprovado e 308 testes aprovados, dois ignorados. Drizzle generate sem mudanças. A auditoria de dependências de produção inicial reportou 86 avisos. Após a atualização, pnpm audit --prod e pnpm audit reportaram zero nos arquivos de resolução testados. Permanece aviso de compatibilidade declarada do plugin de localização JSX.
- Ensaio de migrações com snapshot restaurado em MySQL 8.4 sem rede. As 39 definições têm as mesmas colunas, tipos, índices e opções após remover os contadores e normalizar a ordem. Conferidos os hashes completos dos 15 registros existentes com os arquivos SQL. Nenhum vínculo de roteiro recuperável sem disciplina e nenhuma duplicata de sessão ou roteiro nos critérios das migrações. Inseridos apenas na cópia os 16 registros ausentes do histórico. Os 31 registros bateram com o manifesto e as contagens das outras 38 tabelas ficaram idênticas. Cópia descartada.

## Verificação da versão 76d96d2 • fases 4 a 10

| Fase | Caso | Resultado |
| --- | --- | --- |
| 4 | Posição, marcadores, histórico, zoom e chaves separadas por conta, curso e URL | Novo módulo ausente no teste inicial. Oito casos de leitura, material e vídeo aprovados após o ajuste |
| 5 | Simulado adaptativo e agenda com revisões pendentes | Inicialmente não havia função para o treino. A agenda escolhia A quando B tinha três revisões. Depois passaram sete testes de orientação e quatro do Radar |
| 6 | Duas provas com mesmo ID e mesmo total, mas questões distintas | A API aceitava a segunda prova como repetição da primeira. Depois passou a conferir sequência e acerto das questões persistentes. Três casos de reenvio, competição e pontuação passaram |
| 7 | Mapeamento de colunas, validação duplicada e reprocessamento de arquivo corrigido | Dois testes reproduziram ausência de mapeamento e aceitação de destinos incorretos. Os 32 casos de planilhas passaram. O ensaio adicional de alteração da linha entre prévia e confirmação recusou a gravação e aceitou o arquivo correto |
| 8 | Dependências, TypeScript, prontidão e backup | Instalação offline com lockfile congelado passou. O pnpm ignora scripts de pós-instalação de esbuild e oxide por padrão. Binários e build funcionaram. Seis hashes do backup, 39 contagens, comparação tar e ID da imagem de produção conferidos novamente |
| 9 | Regressão e build | Node 24.22.2, pnpm 10.34.10, Vitest 4.1.12 serial em MySQL 8.4 isolado. TypeScript sem erros, 316 testes passaram em 119 arquivos e dois testes de credenciais foram ignorados. Build de produção aprovado |
| 10 | Verificação do histórico de migrações e recuperação | Histórico completo aceito, hash adulterado rejeitado, prévia da instalação bloqueada com 15 de 31 registros. Simulação de falha HTTP com Git, Docker e HTTP substituídos por comandos de teste confirmou o retorno à imagem anterior. Nenhum deploy real |

### Reprodução em QA descartável

- Replicar as etapas de .github/workflows/qa-hardening.yml com segredos sintéticos e sem .env da instalação. Banco vazio exclusivo nucleo_qa no loopback do ambiente isolado. Testes de integração criam e removem dados. O seed inicial não deve ser apontado para desenvolvimento compartilhado ou produção.
- Executar TypeScript sem cache incremental e Vitest com um trabalhador e sem paralelismo de arquivos. A execução limpa do Drizzle confirmou ausência de novas mudanças e instalou as 31 migrações. Na restauração de CI a primeira versão do laço perdeu a entrada após uma tabela porque o Docker consumiu stdin. A versão corrigida usa uma lista em memória. Novo ensaio restaurou e conferiu 39 de 39 tabelas.
- Na primeira compilação após a atualização, o V8 atingiu o limite automático perto de 1,1 GB ao gerar os pacotes. Em QA foi usado NODE_OPTIONS=--max-old-space-size=1680 dentro do limite de 2250 MiB e 1,6 CPU. Compilação em 26,33 s. O JS de entrada passou de 3.074,29 para 2.769,59 kB, ou de 865,68 para 815,95 kB gzip. Ainda há pacotes acima de 500 kB.
- A verificação de espaços do diff desde a base sinaliza uma linha vazia ao fim de 0030_question_passage.sql. A migração ensaiada foi mantida byte a byte para conservar o SHA-256. Demais arquivos passaram em git diff --check.

### Última execução de navegador e medições

As 14 jornadas de Chromium passaram em 1,5 minuto, incluindo o mapeamento pelo ROOT, a invalidação da prévia e o bloqueio da planilha com vínculo inexistente nos dois perfis. As seis inspeções axe em página pública, painel e mapa escuro voltaram a passar. Guardadas capturas, registros da suíte e auditorias no diretório privado de QA da revisão 76d96d2. O banco sintético foi encerrado.

Medição com o servidor de produção em QA sem rede externa, 30 requisições sequenciais por rota, após uma de aquecimento. Página inicial com mediana de 3,2 ms e p95 de 8,4 ms. Prontidão com mediana de 1,2 ms e p95 de 1,7 ms. Configurações públicas com mediana de 3,2 ms e p95 de 17,3 ms. Memória residente do processo ao final de 390.964 KiB, pico de 475.448 KiB. Os tempos medem HTTP local sem renderização, acesso externo ou concorrência.

## Redesign de 16/12 • primeira rodada

Em b4747ad, QA capturou 12 telas por perfil. Foram reproduzidos botão de fechamento sem nome e falhas de contraste no painel sem simulados, no leitor e em simulados. O teste de omissão de vídeo e PDF ausentes falhou antes da mudança. Após a correção passaram os 14 casos focados em Markdown, recursos, marca, posição de leitura e anotação privada. A matriz de painel, navegação e filtros passou em 320, 360, 390, 414, 768, 1024, 1280, 1440 e 1920 px. A captura de 320 mostrou uma quebra excessiva no cartão da meta, corrigida empilhando seu conteúdo.

### 16/12 • histórico, aula extensa e migrações

- A compilação de f1c0a35 concluiu em 26,27 s e o TypeScript passou sem cache incremental. A entrada de 1.191,95 kB, ou 350,04 kB com gzip, substitui os 2.769,59 kB, ou 815,95 kB com gzip, de b4747ad. O leitor ficou em pacote separado de 1.171,43 kB, ou 357,01 kB com gzip. O aviso do Vite de pacotes acima de 500 kB persiste.
- Em instalação nova o gerador do Drizzle não encontrou alteração adicional, as 32 migrações foram executadas e a restauração reproduziu 39 contagens e os hashes do histórico. O ensaio com o dump da instalação real realizado em 15/12 termina na migração anterior.
- O teste do leitor extenso precisou substituir as duas referências da mesma aula na resposta SuperJSON, uma em contents e outra em continueItem. O navegador vê uma aula sintética com 32 capítulos e 32 tabelas. As notas usam a conta exclusiva de QA. No primeiro ciclo completo passaram as duas variantes de aula e de histórico. O cenário de 13 simulados testa ver mais, bloqueio após duas seleções, limpeza, variação de 60 pontos percentuais e detalhes por disciplina.
- A primeira execução de 22 cenários teve 20 aprovações, uma falha e uma duplicação omitida. No celular o controle do rodapé recebia o clique de CERTO porque cobria a checagem diária. O commit f1c0a35 inseriu o exercício no fluxo da página. O botão de resposta não precisa mais disputar a mesma área com os atalhos.

### Retomada em 21/12 • auditoria e correção de entrada

- Em 16/12, a auditoria de 26 estados por perfil em 86c07d6 passou nos dois perfis. As 52 amostras têm largura excedente zero e nenhuma violação nas regras axe selecionadas. Os JSON por perfil ficam junto às capturas recentes. A execução funcional de 16/12 registrou 20 aprovações, um cenário omitido e uma falha no cenário de aula extensa em celular.
- Na reprodução em 21/12 o teste mediu dois GET de auth.me depois de enviar o formulário. O navegador podia montar o painel entre a atualização do cache e a recarga, descartando a interação com a gaveta. O teste passou a esperar a carga do documento autenticado e conferir o número de consultas antes de abrir a biblioteca.
- Após a alteração a entrada JavaScript tem 1.191,79 kB ou 349,99 kB gzip. O pacote do leitor tem 1.171,43 kB ou 357,00 kB gzip. O build do Vite levou 25,27 s. O bundle do servidor tem 645,2 kB. Em 30 amostras por rota, descartando uma requisição de aquecimento, as medianas e p95 foram de 2,9 e 12,8 ms na raiz, 1,5 e 1,7 ms em /api/ready e 3,3 e 15,7 ms em /api/trpc/platform.settings. Pico de memória residente de 474.928 KiB no processo de QA. Rede local isolada, sem simular concorrência ou latência externa.

### Prova de domínio e regressão final em 21/12

As três regressões novas falharam no código anterior. As 13 verificações de learning e attempt passaram com a seleção de questões e a retomada implementadas. Uma nova suíte Vitest em base isolada passou em 323 testes, 121 arquivos, 66,22 s, com dois testes externos omitidos por dependerem de credenciais de Mercado Pago e Resend. A verificação do TypeScript terminou sem erro. A compilação de produção com o ajuste do estado inicial do diagnóstico levou 27,16 s. A medição local foi feita durante a execução da outra suíte em contêiner separado.

| Medição final | Resultado |
| --- | --- |
| Entrada JS minificada e gzip | 1.195,84 kB e 351,08 kB |
| Leitor carregado sob demanda e gzip | 1.171,43 kB e 357,01 kB |
| Página inicial, mediana e p95 | 3,3 e 8,1 ms |
| Prontidão, mediana e p95 | 1,7 e 4,4 ms |
| Configurações públicas, mediana e p95 | 4,7 e 15,5 ms |
| Pico de memória residente do servidor de QA | 475.256 KiB |

Em 5f8f05d a execução funcional completa passou em 21 jornadas em 3,7 minutos. A execução duplicada da matriz de larguras foi omitida no segundo perfil. O HTML local da galeria abriu em Chromium. As verificações selecionaram as 27 telas nos dois perfis, alternaram a comparação e decodificaram os 78 PNG e os nove painéis adicionais. A matriz verificou painel, menu e banco de questões em 320, 360, 390, 414, 768, 1024, 1280, 1440 e 1920 px. Não é uma cobertura de todas as combinações de páginas e larguras.

Para repetir, preparar uma base descartável como na etapa de QA do workflow, com contas sintéticas, variáveis de teste, build de produção e Playwright com Chromium e axe instalados no ambiente. Não executar com o banco da instalação. Os perfis devem ser executados em série porque a conta de teste admite uma única sessão. A porta do servidor deve estar livre no ambiente isolado.

```bash
pnpm exec playwright test --config=playwright.config.mjs
VISUAL_DIR=test-results/design pnpm exec playwright test --config=playwright.visual.config.mjs
```

O segundo comando usa a mesma configuração dos testes funcionais e executa apenas a auditoria de 26 telas por perfil, com captura e relatório JSON. Nos contêineres sem rede deste ensaio, o executável do Chromium e os módulos de QA foram montados separadamente. A aplicação foi iniciada pelo arquivo compilado dist/index.js.

A regressão com a prova de domínio concluiu com 23 jornadas aprovadas em 4,0 minutos, sem falhas. Um caso foi omitido por duplicar a matriz de larguras. Antes do último ajuste de apresentação, o teste adicional de exibição do nome completo do assunto falhou. Com a correção foram repetidos o build, o TypeScript e os dois cenários da prova em Chromium, incluindo o mapa em modo claro e escuro, a retomada e o gabarito. Ambos passaram em 33,7 segundos. O último ajuste de apresentação não teve uma segunda execução das demais jornadas.

A galeria final de 28 telas e recortes passou na verificação de abertura, seleção, modos de comparação e decodificação de 89 PNG, incluindo nove larguras. Os 24 pares antes e depois têm dimensões correspondentes e arquivos distintos. Conferidos os 21 links locais do relatório. Os relatórios JSON registram a rodada de 16/12. As capturas atualizadas do mapa e a prova de domínio são da rodada de 21/12.

### 21/12 • preferências, revisão e prova

- Primeira suíte com sincronização e histórico de revisão, 324 aprovações e dois testes externos ignorados. As três jornadas com oito estados cada foram aprovadas no Chromium com axe e dados de QA.
- Dois testes novos reproduziram a ausência da comparação e da retomada do tempo. Após o ajuste, sete testes dos dois arquivos passaram, inclusive a recusa para outro titular. TypeScript e build passaram. A jornada de uma questão com recarga, nova tentativa e tabela de comparação passou nas duas larguras. Durações são estimativas da aba visível e não alteram XP ou nota.

### 21/12 • plano e banco de questões

O teste novo de remarcação reproduziu a falta da função antes do desenvolvimento. Seis testes de planejamento e persistência passaram após a entrega. TypeScript e build passaram. A jornada de três dispositivos passou em 2,6 min, incluindo busca vazia, recomposição da lista e conclusão de bloco preservada após recarga. Cada jornada verifica a largura do documento e executa axe em oito telas.

### 21/12 • importador e vitrine

Fila verificada por dois testes unitários de assinatura, reenvio corrigido e limites. Em duas jornadas Chromium, a troca para a segunda planilha inválida limpou a prévia anterior e exigiu nova validação. Nenhuma confirmação desses arquivos foi feita. Na vitrine, criado um plano exclusivamente em nucleo_qa. Antes da correção o botão de aquisição não mostrava o formulário em /cursos. Depois o cadastro abriu em celular e desktop, com o plano selecionado e zero POST em tRPC. TypeScript e build passaram.

### 21/12 • Firefox e WebKit

Retomada às 18h27. O primeiro Firefox teve 11 aprovações, uma espera pelo carregamento e um desvio visual no painel a 320 px. Na rede isolada não havia fonte utilizável nesse navegador. Após incluir DM Sans e Sora locais e disponibilizar DejaVu Sans como reserva no QA, a nova seleção passou em seis jornadas, inclusive as duas que falharam e a paginação, inventário e validação das planilhas.

No WebKit móvel, a primeira passagem teve sete aprovações, cinco falhas e a repetição da matriz omitida. Após o ajuste das fontes, 11 aprovações, uma falha ao reabrir a aula longa e a repetição omitida. As três inspeções axe em cada motor voltaram sem violações nos critérios selecionados. As fontes variáveis latinas vêm de @fontsource-variable/dm-sans e @fontsource-variable/sora 5.3.1, com licenças OFL incluídas em client/public/fonts. Os pacotes foram verificados com os valores de integridade do registro antes da extração.

### 21/12 • retomada, tempo e arquivo do edital

- Uma execução de diagnóstico em WebKit móvel mostrou a reabertura da aula extensa na mesma posição. Com o teste sincronizado com a montagem das tabelas e a resposta de gravação, a reabertura e a retomada do modo foco passaram em 51,3 segundos na rodada de dois casos. A jornada de aula longa substitui o corpo no navegador e devolve intencionalmente erro 503 ao primeiro envio. O segundo envio usa a API local.
- Seis testes de cronômetro e leitura aprovados. O teste do índice usa um PDF de duas páginas impresso pelo Chromium e disponibilizado por interceptação local, sem modificar arquivos do servidor.
- Seis testes de arquivo e planejamento passaram após a implementação da rota que faltava. O caso de integração usa 800 tópicos acentuados, nega o acesso sem matrícula, rejeita formato e protocolo inválidos, confirma que o texto recuperado é idêntico e verifica isolamento por curso e idempotência em dois envios concorrentes.

### Resultado consolidado do código 820df26

TypeScript, Vite e esbuild passaram. 333 testes aprovados e dois externos omitidos. Chromium com 27 jornadas aprovadas na regressão e uma repetição ignorada. Depois da inclusão do arquivo do Radar, o envio passou nos dois perfis. Dez telas em cada um dos três perfis passaram nas verificações de largura e axe. A seleção de edital e inventário após o último ajuste passou em todos os perfis, incluindo troca e remoção de vínculo. Consulte [resultados e limites da rodada](NUCLEO_2_HOMOLOGACAO_2026-12-21.md) e [extratos](evidencias/2026-12-21/resultados.txt).
