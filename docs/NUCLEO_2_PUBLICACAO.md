# Núcleo Concursos 2.0 • publicação e retorno

## Política local decidida pelo proprietário em 26/12/2026

O proprietário dispensou a cópia externa por enquanto. O pacote, as chaves e o servidor compartilham um ponto de falha. Perda do disco, furto, incêndio ou comprometimento do host podem destruir simultaneamente o serviço e a recuperação ou permitir a leitura das cópias. A criptografia protege o arquivo isolado. A memória temporária pode usar swap. Não há garantia de recuperação em desastre. Reavaliar periodicamente a decisão.

A política vale para os novos pacotes do Núcleo. Não excluir cópias antigas nem alterar rotinas de outros sistemas. O script requer uma escolha explícita do modo local. Sem ela, permanece a validação original de mídia externa. Em sessão privada, exportar os fingerprints já validados, NUCLEO_PREVIOUS_SHA e NUCLEO_PREVIOUS_IMAGE (ID completo sha256 da imagem anterior conferida). Usar os caminhos locais abaixo. Não colocar a frase em comandos, histórico ou repositório.

```bash
export NUCLEO_BACKUP_MODE=local
export NUCLEO_LOCAL_DIR=/srv/backups/nucleo-concursos
export NUCLEO_GPG_FILE="$HOME/.config/nucleo-concursos-backup/gpg-passphrase"
bash scripts/backup-local.sh
```

O destino deve pertencer ao operador e ter modo 0700. Arquivo da frase em 0600 dentro de diretório privado. A captura cria arquivos novos com data UTC e identificador aleatório, sem sobrescrever os anteriores. Ela usa leitura transacional, inclui configurações, override, PEM público, documentos e fonte anterior. Confere o SHA-256, restaura a assinatura e o conteúdo em tmpfs e testa o banco sem rede externa. Só considerar recuperável após a mensagem final e saída zero. Repetir antes de mudanças relevantes e testar periodicamente. A rotina avulsa não instala agendador. A captura da janela exige escrita suspensa para garantir consistência entre banco e documentos.

## Publicação individual de cursos • 28/12/2026

O commit `0f28bbb` introduziu a migração 0032 para preço unitário por curso, validade e bloqueios de publicação/vendas com defaults neutros. A base ativa foi conferida em leitura com o prefixo exato de 32/33 registros; 0032 estava pendente. Nenhum DDL foi executado nessa conferência.

O guard `scripts/check-migration-history.py` e o ensaio `scripts/rehearse-history.mjs` agora reconhecem somente prefixos exatos de 15, 31, 32 ou 33 registros. Para 32, o procedimento aplica as seis instruções versionadas de 0032, valida o ledger de 33 entradas e compara os valores de todas as colunas anteriores antes/depois. A conversão de `courseEnrollments.expiresAt` é testada em MySQL 8.4 restaurado. O ensaio também confirma preço zero, nenhum preço promocional, validade vitalícia neutra e publicação/vendas desligadas em todos os cursos. Qualquer prefixo, hash, DDL ou valor inesperado interrompe a publicação.

**Os estados comerciais permanecem bloqueados por padrão.** Não criar ofertas nem alterar preços durante a migração. A publicação não libera vendas e não cria planos.

## Plano da janela autorizada

1. Executar `bash scripts/deploy-once-selfhost.sh --check` no diretório do projeto. Conferir a branch, igualdade do SHA local e remoto, sucesso de **QA segurança e regressão** e **QA integrações externas** nesse SHA, alterações locais e [matriz de aceite](NUCLEO_2_HOMOLOGACAO_2026-12-21.md). Registrar os links e o SHA em inventário privado.
2. Preservar a imagem anterior por ID com `docker image save` em armazenamento protegido e testar o carregamento em máquina isolada. O pacote do script guarda uma referência à imagem. Na recuperação em outro host, conservar o caminho do PEM definido no override e conferir o hash da chave pública com o servidor autorizado.
3. Usar a política local descrita abaixo. Validar espaço livre no destino e em /dev/shm. Conferir as chaves e a imagem anterior.
4. Bloquear externamente gravações somente no Núcleo e executar as etapas abaixo após autorização. O wrapper `scripts/compose-with-credentials.py` carrega o cofre local em memória em toda operação Compose e inclui `scripts/compose-secrets.yaml`. O Compose usa compose.yaml e compose.override.yaml no retorno e acrescenta scripts/compose-release.yaml no candidato. Conferir o espaço necessário para capturas, imagem e compilação antes de iniciar. Conservar a pasta local das capturas em volume privado cifrado.
5. Só liberar gravações após validar o ID da imagem, a raiz, readiness, configurações, autenticação, matrícula, PDF protegido, estudo e painel ROOT. Se houver falha, manter a janela aberta e seguir o retorno por imagem. Não restaurar dados sobre a base ativa.

## Procedimento de publicação em duas etapas

Toda a execução ocorre em /srv/projetos/nucleo-concursos na branch feat/nucleo-concursos-2. O script não altera DNS nem suspende gravações sozinho. Não usar o serviço migrate ou db:push.

### Antes de abrir a janela

1. Confirmar o destino do domínio e www, a origem Git pública, a política de implantação automática do Render e as permissões. Validar no CI o SHA exato, revisar seu histórico, testar o artefato em homologação e concluir os aceites da [matriz](NUCLEO_2_HOMOLOGACAO_2026-12-21.md). Executar o fluxo de [integrações](NUCLEO_2_RETORNO_FINAL.md) com segredos exclusivos de QA.
2. Reservar espaço para duas cópias locais, contexto de compilação e imagens. Manter o repositório, a pasta privada de backups e a restauração em armazenamento restrito e protegido. Preservar separadamente a imagem anterior e os segredos. O pacote externo inclui .env, configurações, arquivos locais, fonte de retorno, dump e referência à imagem. A referência sozinha não permite recriar uma imagem perdida.
3. Conferir as variáveis abaixo em sessão restrita e exportá-las. Não registrar segredos em comandos ou logs. Validar que o usuário do contêiner consegue ler o PEM e que o serviço autentica em uma conexão nova. O caminho automatizado requer o arquivo de chave pública mesmo se houver TLS.

| Variáveis | Requisito |
| --- | --- |
| NUCLEO_RELEASE_SHA e NUCLEO_PREVIOUS_SHA | SHA completo homologado coincidente com HEAD e origin, e SHA comprovado do código da imagem anterior |
| NUCLEO_MEDIA e NUCLEO_MEDIA_UUID | Apenas se a opção externa for reativada. Montagem e UUID de mídia em disco distinto |
| NUCLEO_SIGNER e NUCLEO_RECIPIENT | Fingerprints completos e distintos das chaves GPG já conferidas. Guardar a frase separada do pacote |
| NUCLEO_MYSQL_KEY_FILE e NUCLEO_MYSQL_KEY_SHA256 | Caminho absoluto persistente do PEM público RSA e SHA-256 do arquivo exato, incluindo eventual NUL final, conferido com o administrador |
| NUCLEO_WRITES_FROZEN | SIM somente depois de bloquear externamente acessos de escrita, webhooks, tarefas e demais gravadores do Núcleo. Confirmar que não há transações pendentes. Manter o bloqueio até o aceite |

### Preparação autorizada e recuperação isolada

Com a janela autorizada e o serviço em manutenção, executar uma vez.

```bash
NUCLEO_DEPLOY_CONFIRM=PREPARAR bash scripts/deploy-once-selfhost.sh --prepare
```

Guardar NUCLEO_RELEASE_ID impresso e o hash de $HOME/backups-nucleo/$NUCLEO_RELEASE_ID/encrypted.sha. Verificar o arquivo com o comando abaixo. No modo local, a aplicação restaura em tmpfs, valida a assinatura e o manifesto, confere o SHA cifrado e ensaia o SQL em MySQL isolado antes da troca. No modo externo, restaurar primeiro em estação autorizada com protected-backup.py e informar NUCLEO_RESTORED.

```bash
(cd "$NUCLEO_LOCAL_DIR" && sha256sum --check "$NUCLEO_RELEASE_ID.gpg.sha256")
```

### Aplicação com autorização específica para o banco e a publicação

```bash
NUCLEO_DEPLOY_CONFIRM=APLICAR NUCLEO_MIGRATE_CONFIRM=RECONCILIAR \
  bash scripts/deploy-once-selfhost.sh --apply
```

1. A rotina confere a mídia e a recuperação, etiqueta a imagem anterior, compila o SHA autorizado e ensaia a imagem candidata com a anterior em MySQL sem rede externa. Testa o SQL de transição e o migrador Drizzle em duas restaurações independentes. Uma nova captura precisa coincidir com a original antes da gravação. Diferença exige interromper, investigar e iniciar outra preparação.
2. Com 15 entradas exatas e DDL correspondente a 0030, o script adiciona metadados e aplica 0031/0032. Com 31, aplica 0031/0032; com 32, aplica somente 0032; com 33, apenas confere. Mantém `read_only=ON` para as contas comuns, desliga `super_read_only` somente durante a DDL administrativa e confirma por uma tentativa real que a conta da aplicação continua sem escrita. Reativa `super_read_only` após a transição. Valida datas, hashes e valores originais. Em falha de banco, mantém os dois bloqueios e inspeciona o ponto de interrupção. A DDL do MySQL pode confirmar implicitamente. Nunca repetir às cegas ou restaurar sobre a base ativa.
3. A troca recria somente app. Verifica o ID da imagem, HTML, configurações armazenadas e /api/ready. Em erro de troca ou saúde tenta voltar ao ID anterior e valida HTML e configurações. O retorno da imagem preserva os dados e o histórico já confirmados. Se falhar, seguir o retorno manual abaixo com BACKUP apontando para $HOME/backups-nucleo/$NUCLEO_RELEASE_ID.
4. Conferir o histórico com `bash scripts/deploy-once-selfhost.sh --check` após a transição. Esse comando de leitura recusa históricos incompletos. Conferir vitrine, acesso ROOT e aluno, aulas, questões, revisões, matrícula e uploads sem disparar cobrança ou envio. Liberar gravações e tráfego só com aceite registrado. Manter NUCLEO_MYSQL_KEY_FILE e usar `python3 scripts/compose-with-credentials.py -f compose.yaml -f compose.override.yaml -f scripts/compose-release.yaml` em futuras recriações da candidata. O wrapper usa ainda `scripts/compose-secrets.yaml`. Remover confirmações da sessão e aplicar a retenção aprovada às cópias locais.

### Limites dos ensaios

A imagem de QA foi montada com o build e as dependências sobre a imagem anterior. Passou a recuperação de 2.971 registros e leitura nas duas versões. A imagem final compilada pelo Dockerfile local ainda precisa passar pelo procedimento da janela. Os testes com MySQL 8.4 descartável confirmaram leitura UTF-8, chave pública e detecção de mudança entre dumps. Os cinco cenários de troca usaram adaptadores locais para Docker e HTTP. Cobriram sucesso, prontidão negativa, ID incorreto, falha de recriação e configurações divergentes. A troca em produção e o retorno real pelo Compose continuam sem execução.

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
python3 scripts/compose-with-credentials.py -f compose.yaml -f compose.override.yaml -f scripts/compose-release.yaml up -d --no-deps --no-build --force-recreate app
test "$(docker inspect --format '{{.Image}}' nucleo-app)" = "$previous"
curl --fail --silent --retry 8 --retry-connrefused http://127.0.0.1:3000/ >/dev/null
curl --fail --silent http://127.0.0.1:3000/api/trpc/platform.settings >/dev/null
```

- Conferir entrada do aluno e do ROOT, biblioteca, progresso, matrícula, vitrine e filas de pagamento. Reconciliar contagens com os eventos legítimos da janela. Não substituir banco, uploads, Git ou Compose durante o retorno por imagem. Qualquer restauração de dados requer autorização separada, nova cópia do estado atual, restauração isolada e plano de reconciliação das escritas posteriores.

A reversão real do contêiner de produção não foi acionada. Não houve alteração dos outros projetos.

## Ensaio de reconciliação de 21/12

O ensaio de reconciliação opera somente numa cópia privada íntegra. Usa MySQL 8.4 temporário, sem rede externa, e nunca aceita conexão parametrizada ao banco ativo. Prefixos aceitos: 15, 31, 32 e 33 entradas exatas. No estado atual, a cópia do prefixo 32 deve passar pela aplicação de 0032 e pelas comparações completas de valores. Qualquer outro cenário exige revisão.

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
