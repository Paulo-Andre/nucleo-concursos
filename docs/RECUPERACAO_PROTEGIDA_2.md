# Recuperação e regularização do Núcleo 2.0

## Cópia externa

1. Em estação restrita, validar por canal independente os fingerprints completos das chaves de assinatura e recuperação. Manter a chave privada de recuperação fora do servidor e testar seu acesso. Usar um diretório GPG dedicado. A seleção explícita do destinatário pressupõe essa conferência.
2. Conferir com `findmnt -T "$MIDIA"` a identidade, montagem, permissões e espaço do volume aprovado. Usar sistema com suporte a hard links e um nome inédito. O script aceita também destino local para ensaio. Não gravar em caminho desmontado.
3. Com o snapshot privado imutável, executar os comandos abaixo. Guardar o hash em inventário separado. Desmontar com segurança e reler a mídia em outra máquina autorizada com a chave de recuperação e chave pública do assinante.

```bash
python3 scripts/protected-backup.py pack "$SNAPSHOT" "$MIDIA/$NOME.gpg" "$ASSINANTE" --recipient "$RECUPERACAO"
sync -f "$MIDIA/$NOME.gpg"
sha256sum "$MIDIA/$NOME.gpg"
# Após remontar e comparar o hash, usar destino novo em volume privado criptografado
python3 scripts/protected-backup.py restore "$MIDIA/$NOME.gpg" "$PRIVADO/$NOME" "$ASSINANTE"
QA_CANDIDATE_DIST="${BUILD_QA:?}/dist" QA_CANDIDATE_MODULES="$BUILD_QA/node_modules" \
  bash scripts/rehearse-history.sh "$PRIVADO/$NOME"
```

Preparar BUILD_QA com a compilação e as dependências travadas do SHA em análise. Para gerar o snapshot durante a janela autorizada, reservar diretório privado vazio com umask 077. Gerar db.sql.gz com mysqldump de uma única base, sem --databases, CREATE DATABASE ou USE. Usar --single-transaction --quick --routines --triggers --events --no-tablespaces --set-gtid-purged=OFF com gravações suspensas e conferir os códigos de saída do pipeline. Arquivar os uploads em files.tar.gz e a fonte do SHA de retorno em source.tar.gz. Gravar em image o ID sha256 completo da imagem local de retorno. Dentro do diretório, gerar o manifesto com `sha256sum image db.sql.gz files.tar.gz source.tar.gz > SHA256SUMS`. Conferir o conteúdo e as permissões antes de empacotar. Os backups antigos do deploy têm formato diferente. O procedimento de 24/12 usa o manifesto acima e inclui configurações privadas no arquivo de dados. Restringir o acesso e proteger os volumes locais.

Preservar separadamente as imagens Docker exatas e segredos de implantação em cofre. O ensaio exige essas imagens locais. Registrar horários, checksums e responsável, restringir a retenção dos dados decifrados. Não publicar as cópias.

## Critérios do banco ativo na janela autorizada

Usar o [procedimento automatizado](NUCLEO_2_PUBLICACAO.md) uma única vez. Os passos seguintes explicam a transição. Não executar também uma segunda migração manual.

1. Bloquear gravações e tarefas do Núcleo, manter os demais serviços intactos. Capturar snapshot consistente novo e recuperar da mídia externa. Registrar imagem, configuração, uploads e ponto de retorno. Repetir o ensaio isolado acima e comparar o banco congelado à cópia. Abortar se houver divergência de dados, DDL, invariantes ou sequência de hashes e datas.
2. Exigir revisão independente do manifesto Drizzle no SHA aprovado. O caso ensaiado tem 15 entradas exatas de 0000 a 0014 e esquema equivalente ao de 0030. Não executar novamente 0015 a 0030. Sob conexão exclusiva, repetir apenas a transação de metadados de scripts/rehearse-history.mjs, conferindo o histórico antes e dentro da transação. Inserir os 16 pares de data e hash do manifesto em ordem. Exigir 31 pares exatos, senão ROLLBACK. Registrar IDs gerados e só então confirmar.
3. Conferir novamente os dados originais. Aplicar separadamente apenas 0031_platform_favicon pelo migrador revisado. DDL pode confirmar implicitamente. Em falha parcial interromper, sem reaplicar. Exigir 32 pares, esquema idêntico à referência, faviconUrl nulo e mesmos hashes das colunas originais. Validar leitura pelas duas imagens antes de liberar gravações.
4. Para retorno antes do commit usar ROLLBACK. Depois, manter bloqueio de escrita, usar imagem anterior compatível ou restaurar snapshot em instância nova e conferir registros, uploads e permissões antes de redirecionar apenas o Núcleo. Conservar a instância divergente para diagnóstico. Após novas escritas exigir reconciliação dessas alterações antes de qualquer troca. Nunca truncar o histórico ou remover coluna para forçar retorno.

## Evidência de 21/12

Ensaio em tmpfs com chave GPG efêmera, assinatura e AES256. Recuperação idêntica byte a byte, rejeição de truncamento e de assinante diferente. A cópia recuperada passou pelo roteiro isolado, incluindo rollback para 15, avanço para 31 e 32, 39 CHECK TABLE, 38 tabelas de aplicação e 2.971 registros preservados. Ambas as imagens responderam à raiz e configurações em leitura. Falta a prova em mídia externa sob custódia definitiva. Nenhuma conexão ao banco ativo foi usada.

## Evidência de 22/12

Com mysql2 3.27.0, duas chaves efêmeras distintas e armazenamento em memória, a restauração após remover a chave privada de assinatura foi idêntica ao original. Truncamento e indicação de assinante incorreto foram recusados. A mídia externa e a custódia final ainda precisam ser verificadas.

O teste ampliado compara a resposta com a linha de id 1 quando presente. Compara nome e cor nas duas versões e favicon na candidata. Exige prontidão da candidata e usa somente SELECT para as aplicações. Três execuções passaram em rede isolada com verificação de 39 tabelas antes e depois e conferência independente de hashes e datas do histórico.

| Origem | Tratamento da cópia | Resultado |
| --- | --- | --- |
| Snapshot de 21/12 com 15 entradas | Rollback para 15, inserção transacional de 16 metadados, migração 0031 | 32 entradas, 38 tabelas de aplicação, 2.971 registros sem mudança nos campos originais |
| Sintética com 31 e identidade de teste | Somente 0031 | 32 entradas, registro preservado e favicon nulo |
| Sintética com 32 e favicon preenchido | Apenas conferência da base restaurada | Identidade e favicon preservados |

As origens sintéticas vieram de uma base criada com as 32 migrações. Para o caso de 31, a definição da coluna e o último registro do histórico foram omitidos no arquivo SQL de teste antes da carga. Os servidores temporários foram encerrados.

## SQL de implantação

Com QA_RELEASE_TRANSITION=1, scripts/rehearse-history.sh restaura outra base no servidor isolado e executa scripts/release-transition.sh com o cliente MySQL em lote. O gerador valida o prefixo e fixa o SHA-256 da única DDL permitida. Na sessão, exige trava consultiva, verifica o histórico antes de gravar e antes de cada commit e interrompe no primeiro erro. Manter o bloqueio de gravações da aplicação durante todo o procedimento. A trava coordena somente clientes que a respeitam.

O teste em duas restaurações do snapshot de 21/12 passou. Na primeira execução do SQL de implantação, 32 hashes e datas exatos e igualdade das assinaturas de todas as linhas originais das 38 tabelas. No ensaio independente com Drizzle, 2.971 registros preservados, rollback de metadados e duas versões em leitura. Os três testes em scripts/test-release.py cobrem prefixos, destinos e comandos permitidos. A DDL pode confirmar implicitamente. Se houver falha depois dela, preservar a base e revisar o estado antes de prosseguir.
