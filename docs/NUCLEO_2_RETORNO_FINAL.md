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
