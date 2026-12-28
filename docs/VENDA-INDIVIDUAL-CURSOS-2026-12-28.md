# Venda individual de cursos — 28/12/2026

## Modelo

- A vitrine agora deriva os produtos dos próprios cursos. Cada curso tem preço em centavos, preço promocional opcional, validade em dias ou vitalícia (`NULL`), publicação na vitrine e vendas habilitadas, cada qual configurados explicitamente pelo ROOT.
- O preço é sempre informado manualmente. O novo registro de curso recebe `priceCents = 0`, `isStorePublished = false` e `salesEnabled = false`; portanto, a migração não cria ofertas visíveis ou vendáveis.
- Planos e assinaturas antigos permanecem no banco para preservar histórico e vínculos. Não há mais rotas administrativas de criação/edição de planos, nem aparecem na vitrine pública. Não foi criada cobrança recorrente.
- Pedidos guardam snapshot de curso, preço e validade. A confirmação assinada consultada no Mercado Pago libera a matrícula; o retorno do navegador não aprova pagamento.
- Curso gratuito e cupom integral são registrados e matriculados na mesma transação. A concessão gratuita serializa por conta e bloqueia nova concessão enquanto houver acesso ativo.
- O histórico de compras do aluno apresenta pedido, valor e estado, incluindo reembolso. ROOT mantém a lista operacional de pedidos.
- Estorno integral e contestação confirmados atualizam pedido/transação e auditoria. Estorno parcial é enviado para conciliação. Nenhum fluxo envia uma ordem de estorno ao Mercado Pago ou revoga automaticamente matrícula, pois o acesso pode somar períodos anteriores ou concessões manuais.

## Migração

`drizzle/0032_individual_course_commerce.sql` foi gerada pelo Drizzle Kit a partir do schema e acompanhada por `drizzle/meta/0032_snapshot.json` e pelo journal. Ela só adiciona campos comerciais aos cursos e converte `courseEnrollments.expiresAt` de `timestamp` para `datetime(0)`, necessário para representar validade vitalícia sem apagar ou truncar datas. A migração foi aplicada com sucesso a um MySQL 8.4 descartável; não foi aplicada ao banco ativo.

## Verificação isolada

- `tsc --noEmit`: aprovado.
- `vite build` e bundle de servidor: aprovados; o Vite manteve avisos de tamanho de chunks e comentários de dependências.
- Vitest: 7 testes de UI/validação passaram.
- MySQL QA descartável: migrações aplicadas e 12 testes integrados passaram, incluindo preço promocional + cupom, acesso gratuito, matrícula idempotente, checkout Mercado Pago mockado, identidade de vendedor, assinatura de webhook, pagamentos tardios e estornos/contestação. Nenhuma chamada de pagamento ou e-mail real foi feita.
- Playwright Chromium mobile/desktop: 6 testes passaram, cobrindo produto individual, cadastro sem iniciar cobrança, estado vazio em larguras de 320–1920 px e redirect `www`. Evidências: `.git/nucleo-qa/new-shots/chromium-mobile-catalogo-vazio.png` e `.git/nucleo-qa/new-shots/chromium-desktop-catalogo-vazio.png`.
- O container Núcleo Concursos de produção permaneceu em execução sem alterações. O MySQL e a aplicação de QA foram removidos ao final.

## Publicação

As alterações permanecem locais na `feat/nucleo-concursos-2`. Não houve commit, push, migração ativa, alteração de preços, ativação de vendas ou publicação. Antes de uma futura publicação, o proprietário ainda precisa revisar e inserir manualmente cada preço/preço promocional, validade, publicação e habilitação de vendas. Depois, uma publicação autorizada deve executar a migração 0032 e confirmar que o catálogo segue vazio até que os controles ROOT sejam habilitados.
