# Ajustes após a publicação de 26/12/2026

A versão de referência em produção é a207c2c. A consulta somente de leitura encontrou 328 registros com 328 títulos distintos e zero planos comerciais. Não foram criadas ofertas. Os ajustes de títulos são apenas de apresentação, inclusive nos seletores, na busca, no Radar e no leitor. O texto cadastrado permanece disponível para pesquisa.

## Redirecionamento canônico

O DNS do www resolve para a Cloudflare. O host público respondeu 404 em /cursos enquanto a origem local respondeu 200 com o mesmo Host. O túnel usa configuração remota. O middleware da versão candidata responde 308 se o tráfego chegar ao aplicativo. É preciso uma regra de borda para cobrir o caminho público atual.

Na zona nucleoconcursos.com, em Rules → Redirect Rules → Single Redirects, criar uma regra com estes campos.

| Campo | Valor |
| --- | --- |
| Condição personalizada | `http.host eq "www.nucleoconcursos.com"` |
| Destino dinâmico | `concat("https://nucleoconcursos.com", http.request.uri.path)` |
| Código | 308 |
| Preservar parâmetros | Sim |

Manter o registro www com proxy ativo. Não substituir regras existentes nem alterar o túnel compartilhado. Validar a raiz e /cursos com parâmetros, verificando o cabeçalho Location e a resposta final. Para reverter, desativar somente a regra nova. [Referência da Cloudflare](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/create-api/).

## Regressão

O fluxo de QA da branch usa banco descartável e chaves sintéticas nos testes de navegador. A verificação de integrações usa somente consultas externas de leitura. Conferir o resultado do SHA em GitHub Actions. O conjunto inclui a abertura do PDF, retomada, permissões, simulados, flashcards, revisão, catálogo com e sem planos e as nove larguras entre 320 e 1920 px. As datas públicas usam o calendário de São Paulo. As datas ISO continuam no transporte e nos campos HTML de data.

## Verificações locais adicionais

A projeção dos títulos das 328 aulas produziu 328 rótulos distintos, sem assunto vazio nem números de aula repetidos no rótulo. Três títulos terminavam apenas repetindo o número da aula. Nesses casos a parte identifica a aula dentro do grupo. O teste usa somente leitura e não grava o acervo em disco.

A primeira imagem de homologação foi compilada com umask 077 na extração do Git e falhou ao ler package.json como usuário node. A pasta do contexto deve continuar privada. Para os arquivos rastreados, preservar os modos normais do Git durante a extração e conferir a leitura dentro do contêiner antes de qualquer troca.
