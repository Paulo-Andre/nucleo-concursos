# Núcleo Concursos 2.0 • homologação de 21/12/2026

**Decisão de publicação bloqueada.** A revisão funcional de referência é 820df26 na branch local `feat/nucleo-concursos-2`. O trabalho de desenvolvimento, as capturas e os testes usam cópias descartáveis. Nenhuma troca de serviço, alteração de dados ativos, envio remoto ou cobrança foi executada.

## Uso da versão

- No painel, meta, data de prova e tempo de estudo acompanham a conta e o curso depois de uma edição. Preferências locais anteriores permanecem disponíveis. O relógio de concentração guarda no navegador a contagem e o total de sessões concluídas no dia de Brasília. Ele mede o tempo do cronômetro e continua em outras telas, inclusive em segundo plano.
- Na aula em texto, use o sumário, anotações, destaques, tamanho da letra, espaçamento, papel de leitura e modo de concentração. No leitor de PDF, indique a página e abra o índice pessoal para guardar uma referência e um trecho. Esse índice fica no dispositivo. O visualizador nativo ainda não fornece a posição da rolagem interna nem o texto selecionado ao aplicativo.
- No banco de questões, use a busca e os filtros recolhíveis. Favoritas, itens inéditos e erros recentes ajudam a montar um caderno ou iniciar a prática adaptativa. Ao selecionar duas provas, o histórico compara versões equivalentes e deixa explícitos os tempos ausentes. Nas provas novas, a estimativa por questão considera a aba visível. O servidor calcula acertos e XP.
- O Radar permite guardar uma edição da fonte no navegador e enviar a versão escolhida ao arquivo da conta. A recuperação adiciona uma versão local e preserva as anteriores. O arquivo exibe as dez mais recentes. Busca, paginação e escolha de aula ajudam a revisar correspondências. O ajuste da aula é local. Ao fixar a semana, marque os blocos realizados. Os demais são redistribuídos nos dias disponíveis antes da prova.
- A gestão permite conferir uma fila de até dez planilhas, revisar o mapeamento, obter relatório e confirmar cada arquivo separadamente. A retomada na mesma aba requer selecionar os arquivos outra vez. O progresso conta arquivos confirmados. O inventário da biblioteca exporta os itens filtrados. A anulação de uma questão publicada exige justificativa e deixa o cadastro inativo. O histórico de tentativas permanece intacto.
- A vitrine carrega a área de estudos após autenticação. Escolher um plano em /cursos abre o cadastro e mantém a seleção. A validação não concluiu uma compra real.

Consulte a [galeria de evidências](evidencias/2026-12-21/index.html), as [comparações](evidencias/2026-12-21/index.html#comparar), o [relatório visual anterior](NUCLEO_2_REDESIGN.md) e o [Design System](NUCLEO_DESIGN_SYSTEM_2.md). A galeria reúne capturas de diferentes incrementos da mesma rodada, incluindo as versões corrigidas do edital e inventário. As cenas de referência anteriores estão preservadas em 2026-12-16. As contas e dados de exercício pertencem ao QA.

## Matriz de aceite das 23 seções

A coluna de evidência reúne o que foi observado no histórico do projeto e nos incrementos desta rodada. O aceite de uma parte não equivale à homologação integral. O [plano](NUCLEO_2_PLANO.md) mantém a divisão nas dez fases e os registros datados.

| Seção | Fase | Evidência disponível | Condição ainda aberta |
| --- | --- | --- | --- |
| 1 · Origem | 1 | Branch isolada. main remota em 23e1843, ancestral local na conferência | Conferir destino e SHA autorizados no momento da liberação |
| 2 · Inventário | 1 | Duas cópias privadas com assinaturas e restaurações locais verificadas | Cópia externa protegida e recuperação da mídia externa |
| 3 · Sistema visual | 3 | Temas, marca, foco, contraste e fontes locais | Auditoria manual de todas as variações configuráveis |
| 4 · Painel | 4 | Preferências por aluno e curso, próxima atividade, meta, revisões e tempo de foco | Tempo de foco entre dispositivos e validação longitudinal |
| 5 · Navegação | 3 | Atalhos, busca, gaveta, teclado e matriz de larguras | Leitor de tela real e percurso completo sem mouse |
| 6 · Leitor | 4 | Aula longa, tabela, índice, destaques, retomada e recuperação de falha de gravação | Automação do PDF nativo e verificação das mídias reais autorizadas |
| 7 · Questões | 2 e 6 | Favoritas sincronizadas, cadernos, filtros e anulação auditada sem exclusão | Validar tratamento editorial de acervos anteriores e provas em curso |
| 8 · Diagnóstico | 5 | Dificuldade, recência, erros e duração observada por questão | Calibração de critérios com resultados educacionais reais |
| 9 · Edital | 5 | Arquivo da conta, versões, pesos e revisão dos vínculos | Curadoria oficial, sincronização das escolhas manuais e consulta remota além das dez versões mais recentes |
| 10 · Revisões | 2 e 6 | Preservação do agendamento, avaliações e últimas 60 revisões por item | Verificar retenção em uso prolongado. Avaliações anteriores ao novo registro não foram reconstruídas |
| 11 · Simulados | 2 e 6 | Modo prova, retomada, comparação por conteúdo, reenvio sem XP duplo | Regras oficiais versionadas. Os pesos do aluno seguem locais |
| 12 · Domínio | 5 | Mapa por evidências, prova por assunto e devolutiva | Validação longitudinal dos limiares |
| 13 · Competição | 6 | XP, missões, classificação e restrição de acesso | Ampliar desafios e medalhas configuráveis |
| 14 · Agenda | 5 | Dias disponíveis, semana fixada, blocos concluídos e reagendamento | Uso prolongado e conflitos simultâneos entre dispositivos |
| 15 · Administração | 7 | Usuários, filtros, inventário CSV, anulação, paginação e indicadores | Expandir ações coletivas, gráficos e paginação no servidor para as demais listas |
| 16 · Importação | 7 | Fila, revalidação, relatórios, troca de arquivo e repetição corrigida | Recuperação após perda da aba. Reprocessamento permanece por arquivo completo |
| 17 · Comércio | 7 | Cadastro por plano, matrícula e testes locais de cobrança | Credenciais de teste e verificação dos meios de pagamento e e-mails externos |
| 18 · Segurança | 8 | Permissões, isolamento entre titulares, transações e auditoria | Revisão independente do histórico completo e das integrações |
| 19 · Desempenho | 8 | Fontes locais, entrada separada, consultas em lotes e medições de cinco clientes | Reduzir custo do leitor, paginar histórico no servidor e testar carga representativa |
| 20 · Banco e cópias | 1 e 8 | 32 migrações confirmadas nas cópias, rollback transacional e 2.971 registros preservados | Produção com 15 registros. Intervenção crítica ainda sem autorização específica |
| 21 · QA | 9 | Chromium, Firefox e WebKit em Linux isolado, axe, integração, build e tipos | Aparelhos físicos, tecnologia assistiva, serviços externos e aceite do artefato de publicação |
| 22 · Retomada | 10 | Commits locais por incremento, testes e evidências nesta pasta | Atualizar os registros ao executar os itens externos |
| 23 · Publicação | 10 | Procedimento de retorno e ensaios em cópia | Bloqueada até saneamento, janela autorizada e aceite final |

## Recuperação e próxima liberação

O banco em uso foi consultado em transação de leitura. A conferência de publicação terminou com código 1 por encontrar 15 dos 32 registros. O ensaio de cópia validou o DDL, o histórico e os dados antes e depois. A transação dos 16 registros ausentes foi revertida, verificada, repetida e confirmada somente na cópia. A migração 0031, que acrescenta a coluna opcional de favicon, foi aplicada separadamente nessa cópia. Não executar migração automática sobre o histórico divergente.

Seguir o [procedimento de publicação e retorno](NUCLEO_2_PUBLICACAO.md). Antes de intervir, obter autorização explícita para a manutenção, suspender escritas, gerar e conferir nova cópia externa e repetir a verificação de equivalência. Parar se qualquer assinatura, dado ou estrutura divergir. A troca depende da verificação de publicação sem falhas e do aceite funcional. Em regressão, usar a imagem anterior identificada no backup, conferir serviço e dados, e investigar qualquer necessidade de recuperação em servidor separado.

## Resultados registrados

Consulte o [extrato dos testes e das medições](evidencias/2026-12-21/resultados.txt). A regressão foi incremental. As quantidades de rodadas sobrepostas não devem ser somadas como casos distintos.

| Verificação | Resultado observado |
| --- | --- |
| Caixa branca e integração | 333 aprovações em 125 arquivos em 70,91 s no build de referência. As duas verificações de credenciais de Resend e Mercado Pago foram omitidas |
| Caixa cinza | Playwright com respostas de teste para aula longa, PDF, histórico e falha 503. Reenvio de anotação na API de QA e comparação de posição após recarga |
| Caixa preta e regressão | Chromium com 27 jornadas aprovadas em 5 min. A repetição móvel do teste de larguras foi omitida porque a execução desktop percorreu todos os tamanhos |
| Firefox desktop | Primeira rodada com 11 aprovações e duas falhas. A seleção de seis casos após correções passou, incluindo cadastro e a matriz de larguras |
| WebKit móvel | Após ajustar as fontes, 11 aprovações, uma repetição ignorada e uma falha. A aula extensa e o cronômetro passaram na nova execução específica |
| Arquivo de editais | Envio e consulta passaram em Chromium móvel e desktop após a atualização da API. A recuperação sem a cópia local passou nos três perfis |
| Acessibilidade automatizada | Três jornadas com dez telas cada no Chromium. Nenhuma violação detectada pelo axe nas etiquetas wcag2a, wcag2aa, wcag21aa e wcag22aa. Edital e inventário corrigidos e auditados novamente nos três perfis. Na vitrine, painel e tema escuro também houve inspeções nos três motores |
| Responsividade | 320, 360, 390, 414, 768, 1024, 1280, 1440 e 1920 px no painel e banco. A galeria inclui 47 capturas e sete pares de comparação. Os 61 elementos de imagem e seus links foram validados no Chromium, sem transbordamento da galeria em 320, 390, 768 e 1440 px |
| Segurança funcional | Restrições por perfil, autorização por curso, rejeição de entradas inválidas e idempotência de gravações. Sem auditoria independente de infraestrutura |
| TypeScript e build | Passaram. O Vite ainda alerta sobre arquivos grandes, inclusive leitor e dependências de conteúdo rico |
| Retorno | Novo ensaio com o build 820df26, backup de 21/12, comparação de registros e inicialização de cada versão com permissão de leitura na cópia. A raiz e a consulta de configurações responderam em ambas |

Os navegadores foram executados com Playwright no Linux em ambiente isolado. Os perfis de celular e tablet usam emulação. O WebKit não certifica o Safari de um aparelho físico. Para executar Firefox e WebKit, as bibliotecas de sistema foram extraídas em área privativa do QA. A checagem de dependências do lançador Playwright foi desativada nesse ambiente porque as bibliotecas estavam fora dos caminhos padrão. Cada motor foi aberto e exercitado. As medições não incluem uma auditoria manual de leitor de tela nem garantem conformidade WCAG integral.

## Desempenho local

O build final gerou 163,63 kB com gzip no JavaScript inicial, 193,94 kB na área autenticada e 357,65 kB no leitor sob demanda. A entrada anterior à divisão media 354,55 kB com gzip. A redução de cerca de 54% corresponde apenas à entrada. Os arquivos latinos de DM Sans e Sora somam cerca de 70 kB e são servidos localmente.

Foram medidas 240 respostas HTTP locais, além do aquecimento. O servidor Node foi iniciado em modo de produção com MySQL de QA. Cada rota recebeu 30 solicitações sequenciais e 50 em grupos de cinco. As latências em milissegundos incluem leitura do corpo da resposta. A carga do Mini PC variou durante a execução. Os valores são de laboratório e não medem tempo de renderização ou capacidade de produção.

| Rota | Mediana sequencial | p95 sequencial | Mediana com cinco | p95 com cinco |
| --- | ---: | ---: | ---: | ---: |
| / | 3,4 | 30,0 | 7,2 | 46,9 |
| /api/ready | 1,1 | 1,2 | 3,3 | 18,5 |
| /api/trpc/platform.settings | 2,6 | 15,4 | 6,9 | 11,4 |

O processo registrou pico de 493.704 kB em VmHWM e 410.232 kB em VmRSS ao final da medição. Essas leituras de /proc incluem a inicialização do processo. O script de medição é scripts/measure-local-qa.mjs e exige base descartável local nucleo_qa, ambiente de teste e servidor isolado na porta 3102.
