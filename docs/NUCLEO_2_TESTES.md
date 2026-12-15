# Núcleo Concursos 2.0 • verificações

## Fase 1 • 15/12/2026

- SHA-256 validou os seis itens do manifesto. gzip e listagem tar passaram. A restauração em MySQL 8.4 sem rede e com volume temporário reproduziu as 39 contagens exatas. CHECK TABLE retornou 39 resultados OK. Contêiner de restauração encerrado.
- Build base com Node 24.22.2, Vite e esbuild na imagem local. SHA-256 de dist/index.js e dist/public/index.html iguais aos da produção. Entrada JS de 3.074,29 kB e 865,68 kB gzip.
- Primeira suíte isolada sem variáveis de produção e sem banco teve 260 testes aprovados, 32 falhas, 2 ignorados e falha de escrita no cache. TypeScript acusou TS5033 no arquivo incremental. Repetir em ambiente de teste configurado com caches graváveis.

## Fase 2

- Em QA, 30 migrações aplicadas e falha na primeira inserção com passage. Após 0030, seed concluído. SQL reaplicado no banco sintético com a coluna presente, sem alteração. A execução direta pelo cliente mysql requer remover os separadores do Drizzle.
- A regressão de revisão falhou em explanation, subject e source antes da correção e passou depois, incluindo leitura do texto-base.
- TypeScript sem erros com --incremental false. Suíte serial com banco de QA teve 292 aprovados e 2 ignorados. O arquivo novo learning.test.ts ainda falhou na coleta por ausência do módulo na etapa inicial.

## Fases 3 a 6

- Primeira bateria no Chromium 141 falhou por ausência de configuração do Fontconfig. Com fontes configuradas na pasta privada, 8/8 jornadas preexistentes passaram no celular e desktop. O carregamento sob demanda reduziu o JS inicial intermediário de 3.074,29 para 2.741,52 kB.
- Cinco testes de diagnóstico e busca e dois de serialização e recuperação do simulado aprovados. Com revisão, privacidade e competição foram 10/10. Sete testes de material, vídeo e tutoriais passaram após a inclusão dos testes TSX.
- A nova jornada de prova falhou nos dois perfis por acesso a um bloco sem respostas. A API havia retornado 200. Após correção, 2/2 cenários de mapa, tema, filtros, prova, retomada, gabarito e gestão passaram.
- O banco da suíte é sintético, isolado por namespace sem rede externa. Nenhum checkout, e-mail ou webhook externo disparado.

## Fases 7 e 8

Reprodução inicial em ambiente sintético mostrou dois testes vermelhos, reenvio com violação de unicidade e abertura indevida de rodada geral sem acesso elegível. Acompanhar a suíte serial.
