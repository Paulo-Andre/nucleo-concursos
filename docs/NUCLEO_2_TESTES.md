# Núcleo Concursos 2.0 • verificações

## Fase 1 • 15/12/2026

- SHA-256 validou os seis itens do manifesto. gzip e listagem tar passaram. A restauração em MySQL 8.4 sem rede e com volume temporário reproduziu as 39 contagens exatas. CHECK TABLE retornou 39 resultados OK. Contêiner de restauração encerrado.
- Build base com Node 24.22.2, Vite e esbuild na imagem local. SHA-256 de dist/index.js e dist/public/index.html iguais aos da produção. Entrada JS de 3.074,29 kB e 865,68 kB gzip.
- Primeira suíte isolada sem variáveis de produção e sem banco teve 260 testes aprovados, 32 falhas, 2 ignorados e falha de escrita no cache. TypeScript acusou TS5033 no arquivo incremental. Repetir em ambiente de teste configurado com caches graváveis.
