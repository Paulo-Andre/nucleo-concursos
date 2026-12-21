# Núcleo Concursos 2.0 • plano de execução

Manter React, tRPC, Drizzle, MySQL e os contratos de acesso atuais. Alterar incrementalmente com testes de regressão e commits locais. Cada fase exige registrar resultados e pendências em NUCLEO_2_TESTES e NUCLEO_2_STATUS. Uma entrega parcial não libera produção.

| Fase | Seções | Escopo e critério de saída |
| --- | --- | --- |
| 1 | 1, 2, 20 | Comparar versões e fluxos, verificar backup e restaurar em isolamento com as mesmas contagens |
| 2 | 7, 10, 11 | Reproduzir e corrigir revisão, disponibilidade de questões e tentativas sem perder vínculos |
| 3 | 3, 5 | Unificar tokens em client/src/index.css, temas, navegação por teclado e busca em Home.tsx e validar telas responsivas |
| 4 | 4, 6 | Dashboard com dados reais, continuidade, leitura, vídeo, notas e progresso persistente |
| 5 | 8, 9, 12, 14 | Recomendações explicáveis, fontes de edital, domínio por evidência e planejamento por tempo disponível |
| 6 | 7, 10, 11, 13 | Exercícios, filtros, correção, revisão espaçada, simulado recuperável, competição e conquistas |
| 7 | 15–17 | Administração, importação idempotente, permissões, vitrine e pagamentos em teste isolado |
| 8 | 18–20 | Revisar autorização, dados, logs e restauração, medir consultas e pacotes, testar saúde do serviço |
| 9 | 21 | Validar aluno e administrador em homologação, navegadores, regressão, acessibilidade, TypeScript e build |
| 10 | 22, 23 | Reconciliar inventário, documentar rollback, critérios e lacunas antes de publicação autorizada |

Priorizar composição de componentes sobre substituição do aplicativo. Usar azul-marinho para orientação, azul elétrico para ação, esmeralda para progresso e dourado para conquistas. Manter personalização administrativa, foco visível, leitura confortável e movimento reduzido. Entradas vazias, duplicadas ou inválidas, falta de acesso e falha de rede precisam de estados explícitos. Não estimar aprovação.

## Cobertura das 23 seções em 15/12/2026

Usar junto com o status e as evidências de testes. A execução de uma fase não significa que todos os requisitos dessa fase estejam homologados.

| Seção | Implementação ou evidência | Falta verificar ou desenvolver |
| --- | --- | --- |
| 1 | Branch independente, comparação com o código publicado, QA em Docker sem acesso aos demais projetos | Revisão do SHA remoto antes da publicação |
| 2 | Inventário de dados, arquivos, serviços e restauração real da cópia atual | Segunda mídia protegida |
| 3 | Paleta, menu responsivo, componentes de estudo, tema e foco | Uniformização dos painéis legados, temas personalizados e modais |
| 4 | Painel com recomendações, próxima aula, metas, dias, posição e revisões | Preferências entre dispositivos e tempo fora de simulados |
| 5 | Grupos de navegação, recolhimento, atalhos e busca | Verificar navegação integral por teclado e leitor de tela |
| 6 | PDF local protegido, tela cheia, zoom, histórico e marcadores locais, vídeo, anotações e revisão | Destaques sobre o PDF, índice interno, acompanhamento da rolagem e teste com mídias reais autorizadas |
| 7 | Filtros, busca, cadernos por conta, favoritos, dois formatos e retomada | Estado explícito de questão anulada e sincronização dos favoritos |
| 8 | Última tentativa por questão, dificuldade, erros e recência orientam sessões | Tempo por questão e calibração pedagógica |
| 9 | Fonte indicada pelo usuário, comparação de edições, relação de aulas, questões, pendências e desempenho | Curadoria de fontes oficiais, histórico integral de revisões, sincronização e revisão dos vínculos sugeridos |
| 10 | Revisão manual, texto-base, erros, cartões e intervalos, fluxo de aluno verificado | Série histórica da evolução após cada revisão |
| 11 | Folha, timer, marcação, retomada na aba, adaptativo, prova repetível, nota confirmada e calculadora por banca | O peso é uma simulação pessoal local. Falta persistir e versionar regras oficiais e comparar as mesmas provas lado a lado |
| 12 | Sete níveis de domínio por evidências distintas e prática direta | Validar limiares em uso prolongado |
| 13 | Missões, progresso, recompensas visuais, XP, selos e competição | Ampliar medalhas e desafios configuráveis |
| 14 | Sugestão semanal com dias restantes, tempo, pesos, acertos e revisões | Reagendamento automático persistente de tarefas perdidas e calendário por dia da semana |
| 15 | Gestão ROOT sob demanda, busca e indicadores, proteção administrativa | Completar gráficos, relatórios, paginação e operações em lote em todas as áreas |
| 16 | Prévia, mapeamento, nova validação, transação por arquivo, duplicidades e relatório | Fila recuperável de múltiplos arquivos, reprocessamento parcial e progresso percentual real |
| 17 | Comparação de planos, vitrine, checkout e testes locais de matrícula e cobrança | Integrações externas de teste e conferência de todos os meios de pagamento |
| 18 | Restrições de acesso, logs, reenvios, dependências e revisão limitada do histórico Git | Auditoria independente de todo o histórico, permissões e integrações |
| 19 | Carregamento sob demanda, health e ready, medições locais | Pacotes grandes, paginação das consultas de histórico e carga simultânea |
| 20 | Cópia atual restaurada, ensaio do histórico, controle de publicação e restauração de QA | Alinhamento autorizado em produção e teste individual dos backups históricos |
| 21 | Testes unitários, integração, Chromium em dois tamanhos, axe, TypeScript e build | Outros navegadores, dispositivos físicos, serviços externos e homologação da versão de publicação |
| 22 | Commits, testes por incremento e documentação de retomada | Continuar pelos itens desta coluna |
| 23 | Procedimento de retorno em NUCLEO_2_PUBLICACAO.md e validação local | Aceite final pendente. Não houve publicação |

## Atualização da matriz em 16/12

| Seções | Avanço | Limite atual |
| --- | --- | --- |
| 3 a 5 | Sistema visual em NUCLEO_DESIGN_SYSTEM_2.md, paleta com verificação de contraste, favicon, navegação adaptativa, próxima atividade e meta diária. | Auditoria manual de todas as variações de marca, conteúdos e dispositivos. |
| 6 | Sumário e navegação na aula em texto, papel confortável, tamanho e espaçamento, destaques e retomada local. | A posição relativa não garante a mesma linha após alterar fonte ou conteúdo. Mantêm-se as limitações do PDF nativo. |
| 8, 10 e 11 | Atalhos no treinador, checagem integrada ao painel e comparação de tentativas com detalhe por bloco. | A comparação usa percentuais gerais. Faltam equivalência por conjunto de questões e histórico completo de intervalos. |
| 15 e 16 | Paginação por conta, busca corrigida, filtros por perfil e bloqueio, CSV de indicadores, prévia e ajustes de apresentação. | Operações em massa, filtros e paginação ainda não abrangem todos os registros administrativos. |
| 19 a 21 | Conteúdo rico carregado sob demanda. Instalação isolada com 32 migrações e restauração das 39 tabelas. Capturas e medições em NUCLEO_2_TESTES.md. | Homologação com tráfego real, navegadores adicionais, testes dos serviços externos e atualização do ensaio de cópia real para a 0031. |
| 22 e 23 | Procedimento de publicação atualizado com a etapa da coluna opcional de favicon. | Publicação bloqueada, sem alteração da aplicação ativa. |

As demais pendências da tabela de 15/12 continuam válidas.

## Fechamento da rodada de 21/12

A [matriz atualizada das 23 seções e dez fases](NUCLEO_2_HOMOLOGACAO_2026-12-21.md) registra entregas, testes, correções e condições abertas por seção. O aceite de produção continua bloqueado.
