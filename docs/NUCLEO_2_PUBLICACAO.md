# Núcleo Concursos 2.0 • publicação e retorno

## Decisão atual

Manter o serviço atual. A branch de trabalho está apenas no Mini PC. O banco instalado não passou na conferência do histórico. O serviço Render aponta para outra branch. Não iniciar o serviço de migração do Compose, rodar db:push, restaurar o dump sobre a base ativa ou mudar DNS durante a validação.

## Pré-requisitos da publicação

1. Revisar as pendências funcionais no arquivo de status. Verificar se a origem do domínio e do endereço com www realmente corresponde ao Mini PC. Confirmar a branch e a política de publicação automática no Render antes de qualquer envio ao GitHub público. Conferir o diff e excluir dados e configurações locais.
2. Homologar o mesmo SHA em ambiente separado com MySQL 8.4, Node 24 e pnpm travado. Instalar com --frozen-lockfile. Usar somente segredos de teste e uma base nova de QA. Executar migrações, seed, TypeScript, Vitest serial, backup e restauração, build e Playwright conforme qa-hardening.yml. Guardar evidências. Validar integração de pagamento no sandbox e entrega de e-mail de teste quando autorizadas.
3. Garantir cópia externa protegida, com verificação SHA-256 e restauração ensaiada. Atualizar o backup imediatamente antes da janela autorizada. Conferir a imagem em execução pelo ID do contêiner e manter uma referência local de retorno.
4. Repetir na cópia isolada do dump atual a comparação do DDL, tipos, índices, opções, vínculos e contagens das 39 tabelas. Conferir os 15 registros do histórico pelo SHA-256 completo dos respectivos arquivos e datas do manifesto. Verificar duplicações de sessão por conta, de roteiro por aluno, curso e disciplina, e vínculos com disciplina recuperável. Há DELETE nas migrações antigas, portanto o número de registros ausentes não indica quais comandos executar.
5. Somente com evidência de equivalência, revisão técnica e autorização específica, reconciliar os registros ausentes do histórico numa transação com escrita da aplicação suspensa. Validar hashes e contagens antes de confirmar. Qualquer divergência exige interromper e reavaliar a alteração. Não registrar como aplicada uma mudança ainda ausente do banco. O ensaio local inseriu os metadados apenas na cópia.
6. A primeira conferência de equivalência para o histórico de 15 entradas termina na 0030, com 31 registros. Tratar a 0031_platform_favicon.sql separadamente. A coluna opcional platformGeneralSettings.faviconUrl é uma mudança nova, exigida pela nova versão. Numa cópia isolada com o histórico conferido até a 0030, confirmar que o campo está ausente e que a única migração pendente é a 0031, verificar o hash com sha256sum e executar pnpm exec drizzle-kit migrate. Conferir a coluna varchar(1000) anulável, os valores antigos, a contagem de 32 registros e o carregamento das configurações em ambas as versões. O hash SHA-256 esperado do SQL é 298bfcd1e584682b9d07f83a9b4285e679b0bcfb244682151b021f1f19fe4772. Repetir a etapa na base ativa somente em janela autorizada com backup validado e escrita suspensa. DDL do MySQL pode confirmar transações implicitamente. Não incluir o ALTER na transação de reconciliação e não remover a coluna no retorno por imagem.
7. Executar bash scripts/deploy-once-selfhost.sh --check. O comando é somente de leitura e rejeita histórico divergente. A conferência dos hashes não garante equivalência do DDL. O modo de aplicação depende da autorização da janela, árvore versionada limpa, branch local e remota de mesma revisão homologada e variáveis explícitas de confirmação e SHA. O código não altera DNS nem aciona o serviço de migração.

## Retorno por imagem

- Antes da troca, guardar o ID de origem no arquivo imagem-anterior.sha do backup privado e a etiqueta em imagem-rollback. Comparar a imagem etiquetada com esse ID. O backup de implantação também guarda o SQL e o tar local. Não disponibilizar esses arquivos na web ou no Git.
- Em falha de inicialização, prontidão ou carregamento inicial, o script tenta recolocar a etiqueta da imagem anterior e recriar exclusivamente o serviço app. Conferir o ID resultante, a página inicial e a rota /api/trpc/platform.settings. A versão antiga pode não expor /api/ready.
- Se o retorno automático falhar ou ocorrer regressão depois da troca, na janela autorizada, validar a etiqueta e sua correspondência ao ID salvo e executar os comandos abaixo no diretório deste projeto, com BACKUP apontando para o diretório de implantação verificado. Não executar no diretório do snapshot inicial, que tem outro formato.

```bash
set -eu
test "$PWD" = /srv/projetos/nucleo-concursos
previous="$(cat "$BACKUP/imagem-anterior.sha")"
tag="$(cat "$BACKUP/imagem-rollback")"
test "$(docker image inspect --format '{{.Id}}' "$tag")" = "$previous"
docker image tag "$tag" nucleo-concursos-app:latest
docker compose up -d --no-deps --no-build --force-recreate app
test "$(docker inspect --format '{{.Image}}' nucleo-app)" = "$previous"
curl --fail --silent --retry 8 --retry-connrefused http://127.0.0.1:3000/ >/dev/null
curl --fail --silent http://127.0.0.1:3000/api/trpc/platform.settings >/dev/null
```

- Conferir entrada do aluno e do ROOT, biblioteca, progresso, matrícula, vitrine e filas de pagamento. Reconciliar contagens com os eventos legítimos da janela. Não substituir banco, uploads, Git ou Compose durante o retorno por imagem. Qualquer restauração de dados requer autorização separada, nova cópia do estado atual, restauração isolada e plano de reconciliação das escritas posteriores.

A reversão real do contêiner de produção não foi acionada. Não houve alteração dos outros projetos.

## Ensaio de reconciliação de 21/12

O ensaio novo substitui o limite anterior de verificação até a 0030 apenas para a cópia. O histórico da instalação continua divergente. Usar no diretório do projeto um snapshot privado e íntegro gerado no mesmo formato de 21/12, com banco, arquivos locais, fonte e ID da imagem. O script usa a imagem local Node do Núcleo, MySQL 8.4 em memória temporária sem rede externa e o manifesto versionado. Não aceita conexão parametrizada ao banco ativo. O ensaio aceita somente prefixos exatos do manifesto com 15, 31 ou 32 entradas e DDL correspondente. Com 15, exige estrutura equivalente à 0030 e ensaia recompor os metadados. Com 31, aplica somente a 0031. Com 32, confere a cópia sem reaplicar migrações. Qualquer outro cenário exige revisão.

```bash
bash scripts/rehearse-history.sh "$SNAPSHOT"
QA_CANDIDATE_DIST="$BUILD_QA/dist" QA_CANDIDATE_MODULES="$BUILD_QA/node_modules" \
  bash scripts/rehearse-history.sh "$SNAPSHOT"
```

O segundo comando também inicia o build candidato e a imagem antiga em sequência, com permissão SELECT na cópia, bootstrap desligado e sem portas externas. Em 21/12 os dois responderam na raiz e na consulta pública de configurações. Essa passagem entre versões não substitui o ensaio de tráfego e do Compose da produção. O snapshot restaurado é descartado ao fim do ensaio. Não transplantar seu banco ou seu histórico para a instalação.

### Verificação das cópias e limites em 21/12, à noite

As cópias privadas de 15/12 e 21/12 foram testadas individualmente com o build do leitor e do cronômetro. Em cada servidor temporário, 39 tabelas verificadas, incluindo o controle do Drizzle. Os 2.971 registros das 38 tabelas da aplicação mantiveram os valores dos campos originais. As somas de arquivos foram verificadas e o arquivo de uploads pôde ser lido. Isso não comprova a recuperação de cada mídia pelo navegador.

A conferência apenas de leitura em produção identificou 15 registros, diante dos 32 exigidos. O comando de verificação recusou a implantação com código 1. Preservar esse bloqueio. Antes de autorizar qualquer escrita, verificar o estado do banco novamente, pois o serviço continuou recebendo acessos. Não utilizar a cópia da manhã para substituir uma instalação em uso. A janela de manutenção, a suspensão de escritas, a cópia externa protegida e a autorização para o histórico e a 0031 permanecem pendentes.

Para voltar após eventual publicação, aplicar o procedimento por imagem acima e conferir a raiz, prontidão e configurações. Não desfazer automaticamente colunas, dados novos ou histórico já confirmado. Se dados precisarem de recuperação, restaurar primeiro em servidor separado e definir como incorporar as escritas posteriores com o responsável pela operação.

## Conexão MySQL do candidato • 22/12/2026

A atualização para mysql2 3.27.0 exige validar uma primeira autenticação com a conta de serviço antes da janela de troca. Uma sessão já autenticada pode ocultar falha na primeira conexão. Na cópia descartável a conta de leitura nova recebeu PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED. O ensaio passou com a chave pública conhecida do servidor.

1. Preferir conexão TLS validada com a identidade correta do servidor. Quando a rede privada depender da chave de autenticação do MySQL, obter o arquivo público RSA em formato PEM de origem administrativa confiável, conferir com o responsável e montar somente para leitura. A chave de autenticação por si só não cifra todo o tráfego da sessão.
2. No processo do app e do migrador definir MYSQL_SERVER_PUBLIC_KEY_FILE com o caminho interno do arquivo conferido. Não usar a chave da cópia, chaves privadas ou recuperação automática de chaves pela rede. A aplicação e drizzle.config.ts utilizam o mesmo carregador. Um terminador NUL do arquivo gerado pelo MySQL 8.4 é removido ao ler, sem alterar o arquivo. Arquivo ausente ou inválido com variável definida bloqueia a conexão.
3. No ambiente isolado testar com usuário de leitura novo, a raiz, /api/ready e /api/trpc/platform.settings. Conferir os valores armazenados, o histórico e o resultado das consultas antes de aceitar o artefato. Em rotação de chave, validar a nova montagem no candidato e o acesso da imagem de retorno antes da troca.
4. Guardar no cofre as referências da configuração anterior. Se a versão candidata falhar, manter a versão anterior e suas configurações. Nunca desabilitar a verificação da conexão para contornar falha de homologação.

Seguir o [procedimento da cópia protegida](RECUPERACAO_PROTEGIDA_2.md) para congelamento, cópia, ensaio isolado e retorno. A recuperação de metadados não é executada na inicialização da aplicação.
