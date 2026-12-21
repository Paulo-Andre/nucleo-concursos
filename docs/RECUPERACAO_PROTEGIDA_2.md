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
bash scripts/rehearse-history.sh "$PRIVADO/$NOME"
```

O pacote contém dump, arquivos, fonte, identificador da imagem e manifesto. Preservar separadamente as imagens Docker exatas e segredos de implantação em cofre. O ensaio exige essas imagens locais. Registrar horários, checksums e responsável, restringir a retenção dos dados decifrados. Não publicar as cópias.

## Banco ativo, somente em janela futura autorizada

1. Bloquear gravações e tarefas do Núcleo, manter os demais serviços intactos. Capturar snapshot consistente novo e recuperar da mídia externa. Registrar imagem, configuração, uploads e ponto de retorno. Repetir o ensaio isolado acima e comparar o banco congelado à cópia. Abortar se houver divergência de dados, DDL, invariantes ou sequência de hashes e datas.
2. Exigir revisão independente do manifesto Drizzle no SHA aprovado. O caso ensaiado tem 15 entradas exatas de 0000 a 0014 e esquema equivalente ao de 0030. Não executar novamente 0015 a 0030. Sob conexão exclusiva, repetir apenas a transação de metadados de scripts/rehearse-history.mjs, conferindo o histórico antes e dentro da transação. Inserir os 16 pares de data e hash do manifesto em ordem. Exigir 31 pares exatos, senão ROLLBACK. Registrar IDs gerados e só então confirmar.
3. Conferir novamente os dados originais. Aplicar separadamente apenas 0031_platform_favicon pelo migrador revisado. DDL pode confirmar implicitamente. Em falha parcial interromper, sem reaplicar. Exigir 32 pares, esquema idêntico à referência, faviconUrl nulo e mesmos hashes das colunas originais. Validar leitura pelas duas imagens antes de liberar gravações.
4. Para retorno antes do commit usar ROLLBACK. Depois, manter bloqueio de escrita, usar imagem anterior compatível ou restaurar snapshot em instância nova e conferir registros, uploads e permissões antes de redirecionar apenas o Núcleo. Conservar a instância divergente para diagnóstico. Após novas escritas exigir reconciliação dessas alterações antes de qualquer troca. Nunca truncar o histórico ou remover coluna para forçar retorno.

## Evidência de 21/12

Ensaio em tmpfs com chave GPG efêmera, assinatura e AES256. Recuperação idêntica byte a byte, rejeição de truncamento e de assinante diferente. A cópia recuperada passou pelo roteiro isolado, incluindo rollback para 15, avanço para 31 e 32, 39 CHECK TABLE, 38 tabelas de aplicação e 2.971 registros preservados. Ambas as imagens responderam à raiz e configurações em leitura. Falta a prova em mídia externa sob custódia definitiva. Nenhuma conexão ao banco ativo foi usada.
