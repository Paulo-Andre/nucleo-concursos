# Núcleo Concursos 2.0 • revisão da experiência de estudo

Branch local `feat/nucleo-concursos-2`. Referência visual b4747ad, revisão visual 86c07d6, correção de entrada 5f8f05d e rodada de domínio de 21/12. Não publicado.

[Abrir galeria local](evidencias/2026-12-16/index.html) · [Sistema visual](NUCLEO_DESIGN_SYSTEM_2.md) · [Testes por fase](NUCLEO_2_TESTES.md) · [Matriz das 23 seções](NUCLEO_2_PLANO.md) · [Publicação e retorno](NUCLEO_2_PUBLICACAO.md)

## O que mudou para o aluno

| Área | Problema observado | Alteração |
| --- | --- | --- |
| Painel, trilha e metas | Configurações e apresentação disputavam espaço com a atividade seguinte. | A próxima aula, o objetivo diário, a prática e as revisões aparecem primeiro. O histórico de sete dias mostra a frequência de respostas. |
| Biblioteca, disciplinas e aulas | Havia ambientes de leitura diferentes e o material longo exigia muita rolagem para reencontrar um trecho. | Leitor com sumário, anotações, marcadores, destaques, papel, fonte, entrelinha, concentração e troca de aula. O material disponível determina os recursos e exercícios exibidos. |
| Revisão, flashcards e treinador | Um painel flutuante podia deixar os botões inacessíveis no celular. | Checagem no fluxo do painel, prática escolhida em destaque, atalhos no treinador e contraste corrigido na lista de disciplinas. |
| Simulados, estatísticas e histórico | Tabela larga e sem comparação direta. | Seleção de duas tentativas, percentuais e diferença em pontos percentuais, detalhe por bloco e disciplina, carregamento em grupos de 12. O resultado oficial e a pontuação permanecem separados da simulação de pesos por banca. |
| Mapa e prova de domínio | O mapa oferecia somente prática com correção durante a atividade. | Escolha de assunto, rodada de até cinco questões, marcações e gabarito no final. Diagnóstico parcial para assuntos com menos de dez itens. |
| Perfil e acesso | O painel podia aparecer durante a transição de login e perder o primeiro clique. | Uma consulta da conta após a recarga. A configuração de perfil recebeu controles de fechamento e foco. |
| Navegação | O menu tinha pouco espaço no celular. | Gaveta móvel e atalhos inferiores, barra recolhível no computador, foco visível e identificação da área ativa. |

O banco de questões, modo prova, Radar, planejamento semanal, competição, assinaturas, cursos, apostila e vídeo compartilham a navegação e os estilos. Alguns usam os componentes especializados anteriores. A profundidade das alterações varia por fluxo. A leitura do texto tem recursos próprios que não se aplicam ao interior do PDF nativo. Módulos antigos sem corpo editorial mantêm a apresentação compatível.

## O que mudou para a administração

A gestão preserva negócios, usuários, catálogo de cursos, conteúdos, alertas, competição, contatos, configurações e backup. O cabeçalho sintetiza os indicadores e permite ao ROOT obter CSV agregado. O filtro de contas combina busca, perfil e situação com paginação no servidor. A pesquisa alfabética antes podia tratar a ausência de algarismos como correspondência para qualquer CPF. A lista usa o espaço da coluna para escolher entre tabela e cartões.

As configurações reúnem a marca, o logotipo, o ícone da aba e as cores. O administrador pode conferir o contraste de pares da paleta e a prévia da vitrine. O campo de favicon exige a migração 0031. Os filtros de questões e a área rolável da prévia receberam identificação acessível.

## Comparações

| Interface | Antes | Depois | Celular atual |
| --- | --- | --- | --- |
| Painel | [PNG](evidencias/2026-12-16/antes/desktop/painel.png) | [PNG](evidencias/2026-12-16/depois/desktop/painel.png) | [PNG](evidencias/2026-12-16/depois/mobile/painel.png) |
| Leitor | [PNG](evidencias/2026-12-16/antes/desktop/aula.png) | [PNG](evidencias/2026-12-16/depois/desktop/aula.png) | [PNG](evidencias/2026-12-16/depois/mobile/aula.png) |
| Histórico | [PNG](evidencias/2026-12-16/antes/desktop/historico.png) | [PNG](evidencias/2026-12-16/depois/desktop/historico.png) | [PNG](evidencias/2026-12-16/depois/mobile/historico.png) |
| Administração | [PNG](evidencias/2026-12-16/antes/desktop/gestao.png) | [PNG](evidencias/2026-12-16/depois/desktop/gestao.png) | [PNG](evidencias/2026-12-16/depois/mobile/gestao.png) |

A galeria inclui 28 telas e recortes em dois perfis, com 12 comparações antes e depois. Cada PNG abre em tamanho original. Consulte a [seleção de assunto no celular](evidencias/2026-12-16/depois/mobile/dominio-selecao.png) e a [aula longa no computador](evidencias/2026-12-16/depois/desktop/aula-extensa.png). As imagens dos fluxos de estudo e gestão foram obtidas em 16/12. A aula sintética de 32 capítulos, o mapa em dois temas, o seletor da prova de domínio e a matriz de nove larguras foram registrados em 21/12. Dados, data e tentativas dos usuários de QA podem variar entre execuções. A comparação usa capturas e verificações de geometria e de comportamento. Não houve aprovação automática por igualdade de pixels.

## Acessibilidade e desempenho

Na referência visual, axe encontrou em cada perfil um botão sem nome e quatro ocorrências de contraste insuficiente no painel, na aula e em simulados. Na auditoria ampliada, a revisão, a competição e a gestão também revelaram textos pouco legíveis, um filtro sem nome e uma prévia sem foco. Após as correções, as 26 telas de cada perfil passaram sem violações automáticas nas regras selecionadas. [Resultados no celular](evidencias/2026-12-16/depois/mobile/audit.json) e [no computador](evidencias/2026-12-16/depois/desktop/audit.json). A análise automática não certifica conformidade WCAG 2.2 AA.

A entrada JavaScript com gzip passou de 815,95 para 351,08 kB, redução de 57,0%. O leitor carrega mais 357,01 kB com gzip ao abrir. O gráfico do painel usa HTML e os valores continuam disponíveis em texto. Algumas consultas periódicas passaram de 30 para 60 segundos, mantendo a atualização ao retornar à janela. Em QA local, as medianas de resposta foram 3,3 ms na página inicial, 1,7 ms na prontidão e 4,7 ms nas configurações. Essas medidas não estimam tempos de renderização, Core Web Vitals ou desempenho com alunos simultâneos.

## Limites e publicação

- Restam homologação com leitores de tela e dispositivos físicos, outros navegadores, variações de marca e arquivos autorizados de vídeo e PDF. As posições, destaques e preferências ficam no navegador. As notas salvas ficam na conta.
- Há pendências de sincronização entre dispositivos, calendário persistente, curadoria de editais, equivalência entre provas, processamento de importações e ações em lote em todas as áreas. A matriz por seção mantém os detalhes.
- A instalação ativa tinha 15 registros no levantamento anterior. A instalação limpa de QA validou 32 migrações e a restauração de 39 tabelas. O ensaio da cópia real cobre até 0030. Conferir o histórico antes da nova coluna. Pagamento e envio externo continuam sem homologação.
- Manter a publicação bloqueada. Na janela autorizada, repetir a restauração isolada e as verificações, preservar a imagem atual, conferir a equivalência do banco e aplicar a 0031 separadamente. Seguir o procedimento completo de publicação. Em regressão, voltar à imagem verificada do serviço app sem sobrescrever dados ou remover colunas.

## Validação da entrega local

A versão de aplicação bf29d4c inclui a prova de domínio. A suíte unitária e de integração teve 323 aprovações e duas omissões de serviços externos. No Chromium, 23 jornadas passaram e uma repetição da matriz de larguras foi omitida. Após o último ajuste de apresentação do assunto, o TypeScript, o build e as duas jornadas afetadas passaram novamente. Os registros detalham as versões testadas e os limites de cobertura. A galeria final abriu 89 imagens, incluindo as nove larguras.

## Rodada de 21/12 à noite

[Galeria atual com 47 capturas e sete comparações](evidencias/2026-12-21/index.html) · [Resultados e pendências](NUCLEO_2_HOMOLOGACAO_2026-12-21.md)

O banco de questões separa a escolha de filtros do início da prova e sinaliza a última resposta. A ficha do inventário ganhou botões maiores e paginação. O Radar agora permite procurar e revisar vínculos. O índice da apostila aceita trechos registrados pelo aluno. O modo foco recupera uma sessão interrompida. As fontes variáveis passaram a ser locais para manter a leitura mesmo quando o navegador não alcança os serviços de fontes externas.
