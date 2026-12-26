# Núcleo Concursos 2.0 • homologação de 21/12/2026

## Decisão de 26/12/2026

**NO-GO para a próxima publicação.** Na [matriz vigente](#aceite-26), 4 seções estão concluídas, 18 parciais e uma bloqueada. A autorização citada abaixo valeu apenas para a versão anterior. Consultar o [procedimento de publicação, cópia externa e retorno](NUCLEO_2_PUBLICACAO.md).

## Histórico

**Publicação autorizada e realizada em 24/12 às 15h28.** [Registro da execução](NUCLEO_2_STATUS.md). A decisão técnica e as condições da matriz abaixo retratam o momento anterior à autorização. O histórico ativo agora contém as 32 entradas. A homologação integral permanece pendente.

**Referência histórica.** A revisão inicial de referência foi 820df26. Consulte também a [validação complementar](NUCLEO_2_RETORNO_FINAL.md) na branch local `feat/nucleo-concursos-2`. O trabalho de desenvolvimento, as capturas e os testes usam cópias descartáveis. Nenhuma troca de serviço, alteração de dados ativos, envio remoto ou cobrança foi executada.

## Decisão de 24/12/2026

**NO-GO.** A matriz registra evidência parcial nas 23 seções. Pelo critério de exigir todas as condições encerradas, 0 de 23 têm homologação integral. A seção 22 tem retomada demonstrada após a pausa e aguarda o registro dos resultados externos. O total mede aceite integral, sem indicar percentual de desenvolvimento.

A [galeria](evidencias/2026-12-21/index.html) e o [relatório visual](NUCLEO_2_REDESIGN.md) documentam mudanças nas áreas pública, educacional e administrativa. As 47 capturas da rodada e os sete pares de comparação não cobrem todos os estados, painéis legados, conteúdos e equipamentos. O aceite visual completo segue aberto.

A autenticação com chave pública deixou de bloquear o ensaio. A imagem de QA e a anterior leram as configurações. O SQL de transição e o Drizzle foram exercitados em cópias independentes do snapshot de 21/12. A regularização do banco ativo depende de equivalência atual, autorização e interrupção das gravações. Não houve consulta ou escrita na base ativa na retomada de 24/12. Nenhuma mídia externa apropriada estava montada e nenhum pacote GPG foi localizado na pasta local de backups. Uma cópia fora do servidor permanece sem comprovação.

Ver [integrações e testes](NUCLEO_2_RETORNO_FINAL.md), [recuperação](RECUPERACAO_PROTEGIDA_2.md) e [procedimento automatizado](NUCLEO_2_PUBLICACAO.md).

## Atualização de 22/12/2026

A entrega permanece bloqueada. As tabelas de resultados de 21/12 abaixo são a referência histórica. A [regressão incremental](NUCLEO_2_RETORNO_FINAL.md) registrou 339 testes aprovados e dois externos omitidos após atualizar as dependências. A rodada específica do ajuste de autenticação passou no teste de chave pública, TypeScript, build e migração de uma base vazia. O erro de primeira conexão com mysql2 3.27.0 foi corrigido em be3e719. O passo comum de CI de fd3898a foi validado localmente nos quatro arquivos de fluxo.

O [ensaio f60b1d8](RECUPERACAO_PROTEGIDA_2.md) confirmou o acesso de leitura com as duas versões em três estados de origem. O caso de 15 entradas preservou 2.971 registros. A referência ao banco ativo abaixo corresponde à consulta anterior de 21/12. Em 22/12 a validação usou somente cópias. O [procedimento de liberação](NUCLEO_2_PUBLICACAO.md) inclui os requisitos de autenticação, retorno e janela autorizada.

## Uso da versão

- No painel, meta, data de prova e tempo de estudo acompanham a conta e o curso depois de uma edição. Preferências locais anteriores permanecem disponíveis. A contagem de foco em curso permanece local. O histórico concluído é sincronizado ao abrir o painel ou treinador, até 100 sessões em 30 dias. Ele mede o tempo do cronômetro e continua em outras telas, inclusive em segundo plano.
- Na aula em texto, use o sumário, anotações, destaques, tamanho da letra, espaçamento, papel de leitura e modo de concentração. O leitor automático da apostila local guarda a página durante a rolagem e oferece o texto extraível por página. Abra o índice pessoal para guardar uma referência e um trecho. Esse índice fica no dispositivo. O visualizador nativo ainda não fornece a posição da rolagem interna nem o texto selecionado ao aplicativo.
- No banco de questões, use a busca e os filtros recolhíveis. Favoritas, itens inéditos e erros recentes ajudam a montar um caderno ou iniciar a prática adaptativa. Ao selecionar duas provas, o histórico compara versões equivalentes e deixa explícitos os tempos ausentes. Nas provas novas, a estimativa por questão considera a aba visível. O servidor calcula acertos e XP.
- O Radar permite guardar uma edição da fonte no navegador e enviar a versão escolhida ao arquivo da conta. A recuperação adiciona uma versão local e preserva as anteriores. O arquivo permite percorrer páginas de dez versões. Busca, paginação e escolha de aula ajudam a revisar correspondências. A correção de vínculo é sincronizada com a conta ao editar. Ao fixar a semana, marque os blocos realizados. Os demais são redistribuídos nos dias disponíveis antes da prova.
- A gestão permite conferir uma fila de até dez planilhas, revisar o mapeamento, obter relatório e confirmar cada arquivo separadamente. Para retomar após fechar a aba, selecione os arquivos novamente no mesmo navegador. A conta e o tipo de importação delimitam os últimos cem comprovantes locais. O progresso conta arquivos confirmados. O inventário da biblioteca exporta os itens filtrados. A anulação de uma questão publicada exige justificativa e deixa o cadastro inativo. O histórico de tentativas permanece intacto.
- A vitrine carrega a área de estudos após autenticação. Escolher um plano em /cursos abre o cadastro e mantém a seleção. A validação não concluiu uma compra real.

Consulte a [galeria de evidências](evidencias/2026-12-21/index.html), as [comparações](evidencias/2026-12-21/index.html#comparar), o [relatório visual anterior](NUCLEO_2_REDESIGN.md) e o [Design System](NUCLEO_DESIGN_SYSTEM_2.md). A galeria reúne capturas de diferentes incrementos da mesma rodada, incluindo as versões corrigidas do edital e inventário. As cenas de referência anteriores estão preservadas em 2026-12-16. As contas e dados de exercício pertencem ao QA.

## Matriz de aceite das 23 seções

A coluna de evidência reúne o que foi observado no histórico do projeto e nos incrementos desta rodada. O aceite de uma parte não equivale à homologação integral. O [plano](NUCLEO_2_PLANO.md) mantém a divisão nas dez fases e os registros datados.

| Seção | Fase | Evidência disponível | Condição ainda aberta |
| --- | --- | --- | --- |
| 1 · Origem | 1 | Branch isolada. main remota em 23e1843, ancestral local na conferência | Conferir destino e SHA autorizados no momento da liberação |
| 2 · Inventário | 1 | Snapshot assinado, cifrado, recuperado e testado com chaves distintas | Destino externo e custódia definitiva das chaves |
| 3 · Sistema visual | 3 | Temas, marca, foco, contraste e fontes locais | Legenda da demonstração ajustada para herdar o contraste do tema. Falta aceite da paleta institucional definitiva |
| 4 · Painel | 4 | Foco concluído sincronizado e deduplicado por curso, inclusive em gravações concorrentes | Prática adaptativa trata identificadores equivalentes e ordena datas por instante. Falta uso longitudinal em dispositivos reais |
| 5 · Navegação | 3 | Login, atalho, navegação e busca por teclado nos três motores. Foco restaurado após Escape | Avaliação humana da fala e percursos restantes |
| 6 · Leitor | 4 | Aula extensa, retomada, destaques, vídeo opcional, índice pessoal de PDF e fórmulas sob demanda | Rolagem automática validada no leitor integrado. Lista de exercícios limitada e memorizada. Conferir mídias reais autorizadas |
| 7 · Questões | 2 e 6 | Anulação auditada, preservação das tentativas concluídas e opção de recuperar itens vigentes de rascunhos comuns | Curadoria histórica e definição editorial para provas de domínio alteradas |
| 8 · Diagnóstico | 5 | Dificuldade, recência, erros e duração observada por questão | Calibração de critérios com resultados educacionais reais |
| 9 · Edital | 5 | Arquivo paginado, versões, pesos e vínculos manuais sincronizados por curso e titular | Conferência das fontes oficiais |
| 10 · Revisões | 2 e 6 | Preservação do agendamento, avaliações e últimas 60 revisões por item | Verificar retenção em uso prolongado. Avaliações anteriores ao novo registro não foram reconstruídas |
| 11 · Simulados | 2 e 6 | Histórico paginado com totais globais, dez versões pessoais de pesos, data e fonte HTTPS opcional | Verificação editorial de regras oficiais por concurso |
| 12 · Domínio | 5 | Mapa por evidências, prova por assunto e devolutiva | Validação longitudinal dos limiares |
| 13 · Competição | 6 | Meta principal e duas medalhas mensais adicionais configuráveis, restritas à administração | Aceite das regras e dos limites pedagógicos |
| 14 · Agenda | 5 | Agenda com detecção de escrita sobre versão desatualizada, dias disponíveis e reagendamento | Validação longitudinal |
| 15 · Administração | 7 | Paginação de usuários e auditoria no servidor, busca por ação, indicador de publicação e exportação CSV em lote entre páginas | Detalhes em lotes validados com 2.100 registros de cada tipo. Conferir acervo real autorizado |
| 16 · Importação | 7 | Retomada após fechamento da aba com hashes locais, relatórios, revalidação e substituição de arquivos | Seleção por linha com prévia obrigatória validada em QA. Conferir arquivos legados autorizados |
| 17 · Comércio | 7 | Fluxos locais de pagamento e e-mail, erros do Resend sem dados pessoais, consulta de domínios HTTP 401 | Validar conta sandbox, assinatura no endpoint de homologação, meios habilitados e domínio verificado de teste no Resend |
| 18 · Segurança | 8 | Permissões, isolamento entre titulares, transações e auditoria | Revisão independente do histórico completo e das integrações |
| 19 · Desempenho | 8 | Fórmulas sob demanda e 12 registros por consulta de histórico com agregados globais | Ampliar a amostra de duas contas de QA para o perfil real de demanda |
| 20 · Banco e cópias | 1 e 8 | Cópia cifrada restaurada, ensaio até 32 migrações, 2.971 registros preservados, rollback e leituras pelas duas versões | Ensaios com 15, 31 e 32 aprovados. Ativo com 15 na última leitura. Exige TLS ou chave pública confiável, nova cópia externa e janela autorizada |
| 21 · QA | 9 | Testes incrementais de teclado, árvore de acessibilidade, axe, integração e regressão em navegadores | Orca e AT-SPI com três focos confirmados. Faltam avaliação humana, dispositivos físicos, sandbox externo e revisão do artefato final |
| 22 · Retomada | 10 | Commits locais por incremento, testes e evidências nesta pasta | Atualizar os registros ao executar os itens externos |
| 23 · Publicação | 10 | Automação em duas etapas, duas restaurações e cinco cenários de troca com adaptadores locais | Bloqueada até saneamento, janela autorizada e aceite final |

## Recuperação e próxima liberação

O banco em uso foi consultado em transação de leitura. A conferência de publicação terminou com código 1 por encontrar 15 dos 32 registros. O ensaio de cópia validou o DDL, o histórico e os dados antes e depois. A transação dos 16 registros ausentes foi revertida, verificada, repetida e confirmada somente na cópia. A migração 0031, que acrescenta a coluna opcional de favicon, foi aplicada separadamente nessa cópia. Não executar migração automática sobre o histórico divergente.

Seguir o [procedimento de publicação e retorno](NUCLEO_2_PUBLICACAO.md). Antes de intervir, obter autorização explícita para a manutenção, suspender escritas, gerar e conferir nova cópia externa e repetir a verificação de equivalência. Parar se qualquer assinatura, dado ou estrutura divergir. A troca depende da verificação de publicação sem falhas e do aceite funcional. Em regressão, usar a imagem anterior identificada no backup, conferir serviço e dados, e investigar qualquer necessidade de recuperação em servidor separado.

## Resultados registrados em 21/12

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

## Reavaliação individual em 25/12/2026 (histórico)

O quadro de 21/12 é o registro histórico. Esta atualização incorpora `e111934`, `87ab767`, `ce1af39` e os testes desta retomada. **0 de 23 seções têm aceite integral para publicação.** Os itens classificados como parciais têm evidência útil, mas ainda não satisfazem todos os critérios registrados.

| Seção | Estado | Evidência e pendência objetiva |
| ---: | --- | --- |
| 1 | Parcial | A versão publicada permanece em `0607e49`; a branch de trabalho existe no remoto. O CI do SHA candidato ainda falha nas integrações externas; não houve merge nem publicação. |
| 2 | Pendente | O dump de 22/12 restaura 39 tabelas e 2.986 registros, mas fica no mesmo disco, não está cifrado e antecede a publicação de 24/12. Falta cópia externa protegida da versão corrente e teste dessa cópia. |
| 3 | Parcial | Loja, leitura, painel, temas e navegação têm melhorias e capturas atuais. Faltam auditoria completa de todas as telas administrativas e variações de marca. |
| 4 | Parcial | Recomendações, leitura, revisões e foco usam dados sincronizados. Histórico longitudinal e consistência de todos os indicadores por conta ainda precisam de validação abrangente. |
| 5 | Parcial | Testes Chromium de teclado, axe e foco do Firefox/AT-SPI anterior estão documentados. Pronúncia, braille, leitor de tela e todos os fluxos ainda não passaram por avaliação completa. |
| 6 | Parcial | Leitura de texto e retomada de vídeo sincronizam com a conta. Índice e destaques de PDF ainda têm limites locais do leitor nativo e precisam de uma rodada com arquivos reais autorizados. |
| 7 | Parcial | Busca, filtros, favoritas e diagnóstico ROOT foram testados. Todo estado de anulação, análise semântica e operações de acervo ainda precisa de homologação completa. |
| 8 | Parcial | Timer, mapa de respostas e alternativas riscadas recuperáveis passaram. O rascunho da tentativa continua restrito ao armazenamento de sessão do navegador. |
| 9 | Parcial | Arquivo de edições sincroniza e preserva versões. A origem do edital e os vínculos ainda dependem de confirmação editorial humana. |
| 10 | Parcial | A contagem distingue estados de leitura e corrige a divergência de fontes na interface. Dados individuais de produção não foram inspecionados e os limiares de domínio ainda exigem acompanhamento prolongado. |
| 11 | Parcial | Flashcards e histórico de foco sincronizam; revisão é calculada pelo agendamento existente. Falta validar a evolução individual real sem ler dados privados de produção. |
| 12 | Parcial | Progresso, preferências, foco, Radar, leitura e vídeo têm persistência de conta. Posição de PDF, rascunho de prova e algumas preferências de dispositivo permanecem locais. |
| 13 | Parcial | A vitrine mostra estado vazio sem ofertas inventadas e o teste comercial isolado passou. Produção segue com um curso, sem plano e sem capa. |
| 14 | Parcial | A matriz Chromium cobriu 320 a 1920 px, menu, rolagem, foco e axe. Não houve teste em aparelho físico. |
| 15 | Parcial | Gestão ROOT tem navegação dedicada, diagnóstico de questões e evidências. Filtros, paginação, relatórios e ações em massa ainda não abrangem todas as categorias. |
| 16 | Parcial | Prévia, duplicidade, vínculos e importações Excel/PDF têm testes. Retomada de lote após interrupção, progresso percentual real e reprocessamento parcial continuam abertos. |
| 17 | Parcial | Os cinco secrets QA existem. O CI externo rejeitou o token/ID do Mercado Pago antes de confirmar o vendedor e o Resend respondeu HTTP 401 ao GET de domínios. Nenhuma oferta foi criada, cobrança feita ou mensagem enviada. |
| 18 | Parcial | 351 testes da suíte e os dois testes locais da validação externa passaram. No CI remoto, Mercado Pago ainda falha no formato do token/ID e Resend retorna 401. A auditoria pnpm não encontrou vulnerabilidades conhecidas; faltam homologação dos provedores e pentest independente. |
| 19 | Parcial | Teste sintético com 2.100 conteúdos e 2.100 questões passou. Uma consulta N+1 na autorização de PDF foi removida e testada. Falta medir a rota alterada sob concorrência e limites do Mini PC. |
| 20 | Parcial | O banco ativo tem 39 tabelas e 32 hashes de migração únicos, correspondentes a 32/32 entradas do journal desta branch, em consulta somente leitura. O SQL extra `0002_persistent_courses.sql` não está no journal e produz a mesma estrutura inicial de cursos que `0002_wise_landau.sql` em MySQL 8.4 isolado. Não deve ser registrado ou aplicado de novo. A cópia externa continua pendente. |
| 21 | Parcial | 351 testes passaram em 135 arquivos, com dois casos de credenciais externas omitidos. Chromium, Firefox desktop e WebKit móvel foram exercitados em QA. A rodada final Chromium verificou 10 telas em desktop e celular, sem violações Axe nos critérios WCAG 2.2 AA; faltam leitor de tela manual e aparelhos físicos. |
| 22 | Parcial | Commits intermediários e documentação estão registrados. Falta fechar os bloqueios de homologação externos e de recuperação protegida. |
| 23 | Pendente | O roteiro exige backup externo protegido e SHA validado no CI. A branch está remota, mas o CI externo ainda falha. A cópia externa e a janela autorizada não existem. Decisão atual NO-GO. |

O dump local de 22/12 passou `gzip -t`, hash SHA-256 `4eb3cf108218efa372b231a26c9f3875c7c243ced669a87969a727bb75452f2a` e restauração sem dados exibidos em MySQL 8.4 descartável. O ponto `/srv/backups/nucleo-concursos` está no mesmo sistema de arquivos ext4 raiz. Não foi encontrada cópia cifrada nem segundo disco removível. O dump não substitui uma cópia da versão corrente.

Resultados e capturas desta rodada ficam em [NUCLEO_2_STATUS.md](NUCLEO_2_STATUS.md) e [evidências visuais de 25/12](evidencias/redesign-2026-12-25/comparacoes.html). Os testes externos usam `QA_MP_SANDBOX_ACCESS_TOKEN`, `QA_MP_ACCOUNT_ID`, `QA_MP_SANDBOX_WEBHOOK_SECRET`, `QA_RESEND_API_KEY` e `QA_RESEND_DOMAIN`, somente em secrets do ambiente `qa`. Para Checkout Pro, `APP_USR-` é prefixo tanto de teste quanto de produção. A conta é aprovada somente se `GET /users/me` corresponder ao ID numérico do vendedor de teste configurado.


## Revisão após o CI de integrações de 25/12/2026 (Brasília)

Esta tabela retoma a numeração da matriz de aceite original e substitui o estado anterior para a próxima retomada. [Tentativa 4](https://github.com/Paulo-Andre/nucleo-concursos/actions/runs/51877547148/attempts/4) aprovada em `733a7e18de277747b429e689f99fc4c481026460`. Seis testes de Mercado Pago e um de Resend. A API devolveu o nome exato do domínio configurado com status `verified`. O teste de identidade comparou o ID autenticado com o secret de QA. As assinaturas foram exercitadas com eventos simulados. Nenhum pagamento ou e-mail foi criado.

<a id="aceite-26"></a>

## Matriz vigente em 26/12/2026

A rodada anterior em `d6a9bd782199a25824e48edb6b22a1236290b100` passou na [regressão completa](https://github.com/Paulo-Andre/nucleo-concursos/actions/runs/51883107848) e nas [integrações de QA](https://github.com/Paulo-Andre/nucleo-concursos/actions/runs/51883107733). Revalidar os dois fluxos para qualquer novo SHA antes de publicar.

- TypeScript, migrações limpas, restauração de SQL sintético e compilação passaram. Vitest aprovou 354 testes em 135 arquivos. Os dois casos de credenciais omitidos nessa suíte passaram no fluxo separado com seis testes de Mercado Pago e um de Resend. Sem cobrança ou envio.
- Chromium aprovou 42 casos. As duas omissões móveis são verificações únicas de PDF privado e da matriz de nove larguras entre 320 e 1920 px, ambas executadas no perfil desktop.
- Em MySQL descartável, Firefox desktop e WebKit móvel passaram nos percursos de sincronização do foco e de prova, retomada e gestão. No WebKit foi necessário configurar o Mesa. Houve dois fechamentos inesperados da página em pontos diferentes. O percurso longo passou com renderização por software, duas threads de renderização, JIT concorrente desativado e limite local ampliado de 80 para 180 segundos. A causa dos fechamentos não foi isolada. [Captura da revisão ROOT em WebKit](evidencias/2026-12-26/webkit-mobile-diagnostico.png).
- O preflight confirmou 32 arquivos SQL. A cópia cifrada local anterior foi restaurada com 39 tabelas verificadas. A política atual consta abaixo.

### Atualização de 26/12 após a opção por cópia local

O proprietário dispensou a mídia externa nesta etapa. A criptografia e a restauração local não evitam perda simultânea do servidor e dos backups. Consultar os riscos e comandos no [procedimento de publicação](NUCLEO_2_PUBLICACAO.md). O aceite de inventário e recuperação local não autoriza a troca de versão.

A revisão técnica inclui d5daee7, 4fb3232 e ad29417. Confirmar os dois resultados em [Actions para a branch](https://github.com/Paulo-Andre/nucleo-concursos/actions?query=branch%3Afeat%2Fnucleo-concursos-2) no SHA exato. Nenhuma publicação ou migração ativa nesta etapa.

| Seção | Estado | Evidência ou pendência |
| --- | --- | --- |
| 1 · Origem | Concluída | SHA local e remoto iguais em d6a9bd7, dois fluxos aprovados e main preservada em 23e1843. |
| 2 · Inventário | Concluída | Pacote local GPG assinado, com banco, dados, configurações, override, PEM público, fonte anterior e referência da imagem. Cópias anteriores preservadas. |
| 3 · Sistema visual | Parcial | Legenda da demonstração ajustada para herdar o contraste do tema. Falta aceite da paleta institucional definitiva |
| 4 · Painel | Parcial | Prática adaptativa trata identificadores equivalentes e ordena datas por instante. Falta uso longitudinal em dispositivos reais |
| 5 · Navegação | Parcial | Avaliação humana da fala e percursos restantes |
| 6 · Leitor | Parcial | Rolagem automática validada no leitor integrado. Lista de exercícios limitada e memorizada. Conferir mídias reais autorizadas |
| 7 · Questões | Parcial | Curadoria histórica e definição editorial para provas de domínio alteradas |
| 8 · Diagnóstico | Parcial | Respostas futuras não substituem erros anteriores no diagnóstico. Falta calibrar dificuldade e recência com histórico autorizado. |
| 9 · Edital | Parcial | Conferência das fontes oficiais |
| 10 · Revisões | Parcial | Testes nas fronteiras de 2, 7 e 14 dias aprovados. Falta medir retenção em uso prolongado. |
| 11 · Simulados | Parcial | Conferir regras oficiais por concurso. Salvamento opcional na conta com controle de versão, retomada por até sete dias e conferência do conteúdo vigente. |
| 12 · Domínio | Parcial | Validar os limiares do mapa e da prova de domínio em uso longitudinal. |
| 13 · Competição | Parcial | Obter aceite das regras de competição e limites pedagógicos. |
| 14 · Agenda | Parcial | Validar agenda e reagendamento em uso longitudinal. |
| 15 · Administração | Parcial | Conferir o acervo autorizado e a cobertura dos controles por categoria administrativa. |
| 16 · Importação | Parcial | Fila com percentual por arquivo confirmado, retomada por hash e seleção parcial de linhas. Retomada dos lotes confirmados no mesmo navegador testada em celular e desktop. Falta conferir arquivos legados autorizados. |
| 17 · Comércio | Parcial | Webhook HTTP local assinado e repetido, assinatura inválida, ausente e vencida testados. Falta entrega do provedor em URL pública de QA e aceite dos meios comerciais. |
| 18 · Segurança | Parcial | Recusas simultâneas serializadas com aprovação. Rejeição de IDs inválidos antes de consulta. Debug removido da compilação. Falta revisão independente. |
| 19 · Desempenho | Parcial | 30 leituras HTTP em dez trios locais, p95 de 19,4 ms para saúde, prontidão e configurações em conjunto. HTML do build de QA de 367.983 para 761 bytes. Falta perfil representativo de demanda. |
| 20 · Banco e cópias | Concluída | Cópia local atual restaurada em MySQL 8.4 isolado. 39 tabelas verificadas, 2.971 registros preservados, 32 hashes conferidos, leitura pelas duas versões. Nova captura com escrita suspensa na janela. |
| 21 · QA | Parcial | Seis varreduras axe sem violações reportadas nos critérios selecionados até WCAG 2.2 AA. WebKit local passou os dois percursos e depois fechou uma página no Radar na segunda rodada. Conferir execução limpa no CI. Faltam fala humana e aparelhos físicos. |
| 22 · Retomada | Concluída | Execução externa, alterações e limitações registradas para retomada. |
| 23 · Publicação | Bloqueada | Exige aceite das pendências, CI no SHA exato, autorização de janela e captura local final. Mídia externa dispensada pelo proprietário. |
