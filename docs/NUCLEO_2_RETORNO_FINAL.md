# Núcleo 2.0 • validação complementar

Branch feat/nucleo-concursos-2. Publicação suspensa. Evidências complementares à [matriz das 23 seções](NUCLEO_2_HOMOLOGACAO_2026-12-21.md).

- 1fa399f • [Restauração protegida e reconciliação](RECUPERACAO_PROTEGIDA_2.md) realizadas em cópia isolada, com rejeição de arquivo truncado e assinatura divergente.
- 6a34749 • 334 testes aprovados, dois externos omitidos. Chromium com 29 jornadas aprovadas e uma repetição de largura omitida. Teclado, Escape, foco e árvore de acessibilidade conferidos. Capturas do [painel móvel](evidencias/2026-12-21/final/painel-mobile.png), [desktop](evidencias/2026-12-21/final/painel-desktop.png), [busca móvel](evidencias/2026-12-21/final/teclado-mobile.png) e [desktop](evidencias/2026-12-21/final/teclado-desktop.png).
- Leitor com carregamento separado de fórmulas. O pacote do leitor caiu de 357,66 para 277,78 kB gzip. A revisão em mosaico das 47 imagens e dos sete pares motivou a compactação do aviso de sessão e o agrupamento dos botões de paginação móvel no inventário.
- Competição com duas medalhas mensais opcionais além da meta principal. A administração escolhe os limites de pontos e rodadas, título e descrição. O aluno vê o progresso no período. A validação em MySQL de teste confirmou isolamento da meta principal, rejeição de acesso comum, recusa de posição inválida e desativação. TypeScript e build passaram.
- Integrações com testes locais de compra, matrícula, assinatura de webhook e e-mails interceptados. A consulta de domínios do Resend retornou HTTP 401. Não houve envio ou cobrança. Faltam credenciais de teste do Mercado Pago e acesso de teste válido do Resend.
