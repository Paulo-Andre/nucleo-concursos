# Núcleo Concursos 2.0 • continuidade

## 15/12/2026 • fase 1 em andamento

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
