# Preparação comercial em 27/12/2026

O registro de agosto em [validação produtiva](mercado-pago-production-validation.md) é histórico. A instância examinada em dezembro, versão 9986c07, tinha zero planos e zero pedidos. Apenas contagens em transação de leitura e verificações de presença das variáveis foram feitas em produção.

## Antes de habilitar vendas

1. Manter o catálogo sem ofertas até aprovação do proprietário. O checkout atual cobra uma vez pela vigência contratada. O tipo assinatura não cria débito recorrente.
2. No painel do Mercado Pago, selecionar a aplicação do vendedor correto. Guardar o Access Token de produção em `MERCADO_PAGO_ACCESS_TOKEN`. Configurar notificações de pagamentos em `https://nucleoconcursos.com/api/payments/mercado-pago/webhook` e guardar a assinatura secreta desse webhook em `MERCADO_PAGO_WEBHOOK_SECRET`. Ambos estavam ausentes.
3. Para esta revisão, definir também `MERCADO_PAGO_COLLECTOR_ID` no ambiente privado. O arquivo `scripts/compose-release.yaml` desta revisão encaminha o campo à aplicação. Usar o ID numérico do recebedor de produção conferido pelo proprietário. A instância atual ainda não injeta essa variável. Manter valores fora do Git, do navegador e dos logs. Credenciais de QA são separadas.
4. Conferir `PUBLIC_APP_URL` com a origem HTTPS principal. A origem e o domínio do remetente estavam corretos. `JWT_SECRET`, `RESEND_API_KEY` e `RESEND_FROM_EMAIL` estavam presentes. A validade externa da chave e as permissões de envio não foram testadas.
5. Antes da abertura, conferir a identidade da conta por consulta autenticada somente leitura, validar uma simulação assinada no painel e conferir ausência de novas matrículas. Qualquer transação real exige autorização independente.

## Conciliação

- A preferência usa o prazo original do pedido limitado pela campanha. Um pedido pendente reserva cota até cancelamento ou vencimento. O consumo é contado na aprovação. Evitar editar ou excluir cupons com pagamentos pendentes.
- O retorno do navegador não concede acesso. A aplicação autentica a notificação e consulta o [pagamento](https://www.mercadopago.com.br/developers/pt/reference/payments/_payments_id/get). Pesquisar `CONCILIACAO_MERCADO_PAGO` na auditoria ROOT para pagamentos após cancelamento ou vencimento, cupons indisponíveis e segundos pagamentos. Comparar com o extrato do provedor antes de qualquer liberação manual.
- Estorno integral e contestação confirmada como `charged_back` atualizam pedido e transação. Pesquisar `ESTORNO_MERCADO_PAGO` e `ESTORNO_PARCIAL_MERCADO_PAGO` na auditoria ROOT. Conferir a vigência remanescente de cada curso antes de ajustar acesso. Uma matrícula pode incluir períodos anteriores ou liberações manuais. Não há ordem de devolução enviada ao provedor nem revogação automática. Valores parciais aguardam conciliação e o painel mostra receita bruta dos pedidos pagos.
- Para cada plano, confirmar valor, cursos, vigência e regras de reembolso antes de autorizar a oferta. O código não altera preços, não exige migração e não foi publicado.

## Evidências locais

- MySQL 8.4 descartável, sem rede externa, com migrações e dados de teste. Vitest aprovou 38 testes em 12 arquivos. Inclui checkout, cupom integral e parcial, reserva concorrente, vigência, titularidade, perfis, matrícula e renovação, pagamento tardio, reenvio, recusa, estorno e contestação. SDK e envio de confirmação substituídos por respostas de teste nos novos fluxos.
- Playwright aprovou sete casos do catálogo e HTTP no Chromium. Uma repetição mobile do caso HTTP foi omitida pelo próprio cenário. Nove larguras de 320 a 1920 px, cadastro sem cobrança, catálogo vazio, redirecionamento local e simulações assinadas. O p95 das 30 leituras locais de saúde, prontidão e configurações foi de 22,4 ms. Esta medição não representa latência do checkout externo. A rodada HTTP precedeu o ajuste final de conciliação tardia, coberto no Vitest.
- TypeScript, Vite, esbuild e validação do Compose com ID sintético e ausente passaram. O Vite emitiu avisos de tamanho de pacote e de anotações em dependências.
- Ambientes temporários encerrados. A conferência final somente leitura encontrou zero planos, pedidos e transações em produção. Abertura de vendas pendente de configuração, validação externa e autorização.
