# Núcleo Concursos 2.0 • continuidade

## 15/12/2026 • fase 1 em andamento

Base local e origem de integração em cc8041c. O GitHub indica repositório público, main em 23e1843 e 22 branches. A branch local feat/nucleo-concursos-2 ainda não está no remoto. A diferença para main abrange 161 arquivos. Preservar o importador universal, a reconciliação dos vínculos e os cinco itens locais não rastreados.

O domínio raiz respondeu via Cloudflare com o mesmo index-Wfq5o6A1.js de nucleo-app na porta local 3000. O build de cc8041c reproduziu os hashes SHA-256 do servidor e do HTML da imagem em execução. O endereço com www retornou 404. A homologação antiga na porta 3001 está em b8a1b03 e difere em 141 arquivos. O serviço Render continua cadastrado na branch codex/prepare-render-deploy. Confirmar a configuração de origem no Cloudflare antes de qualquer troca. Nenhuma publicação efetuada.

Backup privado no diretório Git local, prefixo nucleo-backup-20261215, com dump MySQL, arquivos locais, fonte, referência da imagem, contagens por tabela e manifesto SHA-256. Manter fora do contexto Docker e do Git. Cópia local no mesmo disco. Verificar cópia externa protegida antes de uma publicação crítica.

Inventário do snapshot com 39 tabelas InnoDB. Uma conta administrativa, zero contas de aluno, uma matrícula, um curso, duas disciplinas, 328 conteúdos publicados com 59 URLs distintas de material, nenhum vídeo vinculado, 394 questões publicadas, 456 vínculos de questões, 30 respostas de estudo, três simulados, duas rodadas e sete respostas competitivas. As demais contagens estão no prod.tsv privado. Não inferir quantidade de PDFs físicos a partir das URLs.

Próximo passo inicial é separar falhas da suíte por ausência de ambiente de teste e por defeitos de produto. Usar somente bases descartáveis. Não usar o .env do projeto para testes.
