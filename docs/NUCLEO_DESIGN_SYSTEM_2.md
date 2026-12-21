# Núcleo Design System 2.0

O aluno encontra a próxima atividade no topo do painel. Configurações, filtros e detalhes ficam próximos do recurso a que pertencem. O administrador navega por área de trabalho, com busca e seleção antes da alteração de um registro.

## Fundamentos

O ponto de entrada é client/src/main.tsx. A base de Tailwind e dos controles compartilhados está em client/src/index.css. Os padrões de interface estão em client/src/design.css, carregado depois da base. Componentes específicos ficam em client/src/components. Evitar novos valores locais de cor se já existir uma variável semântica.

| Elemento | Uso |
| --- | --- |
| Fundo e texto | --background, --foreground, --card e --muted-foreground. Manter o texto secundário legível nos dois temas. |
| Identidade | Azul-marinho na navegação, azul de ação --nc-action e fundo --nc-tint. Reservar --nc-success para avanço e acerto. Acrescentar texto, ícone ou número a cada estado. |
| Tipografia | DM Sans no corpo e Sora em títulos com fallback sans-serif. Título principal fluido por --nc-title. Numerais tabulares em painéis. |
| Espaço e superfície | --nc-gap entre grupos e --nc-pad no interior. Borda --nc-line, raio --nc-radius e sombra --nc-shadow. Agrupar elementos com o mesmo objetivo. |
| Foco e ícones | Contorno de 3 px por --nc-focus. Ícones Lucide junto do texto. Dar nome acessível a cada botão sem rótulo visível. Imagens informativas precisam de alternativa. |
| Botões e campos | action-button na ação principal, ghost-button na secundária. Label persistente, ajuda junto do erro, bloqueio enquanto salva e preservação do texto que falhou. Usar 44 px como alvo de toque quando houver espaço. |
| Informações temporárias | role=status para andamento e confirmação, role=alert para falha acionável. Toast para avisos complementares. Permitir nova tentativa em falhas de consulta. |
| Listas e tabelas | th e cabeçalho descritivo para relações tabulares. Itens independentes com ações usam listas, detalhes e paginação. Preservar rolagem local para tabelas largas de conteúdo. |
| Indicadores | progress com nome e valor textual. Barras e anéis vêm acompanhados dos números. Mostrar a quantidade de respostas e o período de referência. |
| Diálogos | Usar dialog modal ou o controle de foco compartilhado. Nomear pelo título. Escape fecha primeiro a ferramenta aberta. Preservar a edição pendente, devolver foco e permitir fechar pelo teclado. |

## Padrões em uso

- StudyToday ordena as aulas pendentes pela última abertura. Quando nenhuma foi iniciada, usa a primeira da lista. Apresenta atividade nos sete dias de Brasília, prática orientada e revisões. A conclusão da aula exige ação explícita.
- LessonStudio usa coluna de até 72 caracteres, seis tamanhos de 16 a 28 px e quatro alturas de linha. Papel confortável muda o leitor. Concentração oculta as barras auxiliares. Títulos de nível 1 a 4 alimentam o sumário. Markdown suporta listas, citações e tabelas. Fórmulas preservam o formato do editor. HTML enviado por autores não é executado.
- O leitor guarda a posição relativa, até 50 marcadores e 100 destaques por conta, curso e aula no navegador. A impressão de cada trecho previne mostrar um destaque sobre um texto alterado. A pintura usa CSS Custom Highlight quando disponível. A lista de trechos continua navegável. Notas privadas são gravadas na conta pelo botão de salvar. Evitar dados sensíveis em computadores compartilhados.
- No cadastro de conteúdo, texto, material e vídeo dependem do que o autor disponibilizou. Módulos legados podem herdar a videoaula da disciplina. O botão de prática depende de vínculos reais a questões disponíveis. O sumário e os destaques do texto não operam dentro do PDF nativo.
- AttemptHistory usa lista de doze tentativas por vez e compara dois percentuais, com indicação de diferenças na dificuldade. O detalhamento separa disciplina e bloco.
- Abaixo de 1024 px, o menu de estudo abre em gaveta e os atalhos ficam na base. Na gestão a seleção de categoria substitui a coluna lateral. Acima desse limite, o menu de estudo pode ser recolhido. A 320 px, priorizar ações empilhadas e manter a rolagem no leitor.

## Administração da marca

Em configurações gerais, ajustar o nome, a assinatura, o endereço do logotipo, o favicon HTTPS e a paleta. Usar um endereço próprio estável para cada imagem e validar o carregamento no domínio final. O ícone local fica em client/public/favicon.svg. A ausência de ícone configurado usa o padrão. O formulário indica contraste e shared/brand.ts ajusta pares de cores em tempo de exibição para uma relação mínima de 4,5 para 1. Conferir a vitrine, o menu, os controles e o conteúdo com a paleta escolhida. Essa verificação não cobre automaticamente todas as superfícies legadas.

## Verificação para novas telas

Repetir navegação por Tab, Shift+Tab, Enter e Escape. Testar foco após fechamento, texto ampliado, ausência de dados, erro recuperável e conteúdo longo. Rodar TypeScript, Vitest e Playwright em banco separado. Usar a matriz de larguras e a auditoria em qa-browser. Registrar telas e divergências em NUCLEO_2_TESTES.md. WCAG 2.2 AA é a meta de projeto. A avaliação manual com tecnologia assistiva ainda é necessária.

## Avaliação por assunto

No mapa de domínio, o filtro limita a lista de assuntos. A prova usa o assunto selecionado e até cinco questões distintas do curso. Prioriza erros da tentativa mais recente, questões ainda não resolvidas e acertos mais antigos. A folha de respostas permite marcar questões e navegar sem revelar o gabarito. Após o envio, a devolutiva sugere explicar os erros ou testar a retenção em outro dia.

Uma rodada perfeita não concede domínio automaticamente. O mapa avalia a última resposta de cada questão e verifica o desempenho e a distribuição por dias. Exige pelo menos dez questões distintas, 90% de acertos e três dias representados. Quando a biblioteca não permite chegar a dez itens, o painel identifica o diagnóstico parcial. A retomada da prova depende do rascunho na aba e da disponibilidade das questões no mesmo assunto.

## Prática e escolhas de estudo

Em 21/12 o banco ganhou o contêiner responsivo .nc-bank. Quando a área disponível cai abaixo de 34 rem, o enunciado ocupa a linha inteira e as ações passam para baixo. A busca fica visível e o botão de filtros expõe aria-expanded e aria-controls. Favoritas e erros usam caixas de seleção nativas. A situação de cada item vem escrita junto à disciplina. A comparação de provas usa colunas com cabeçalhos explícitos, tempo em segundos e valores indisponíveis identificados por texto. Na semana sugerida, dias usam aria-pressed e cada bloco possui um nome acessível com disciplina e posição.

### Fontes e componentes de 21/12

DM Sans atende ao corpo e Sora aos títulos. Os dois arquivos variáveis latinos ficam em client/public/fonts com as respectivas licenças. A entrada antecipa apenas a fonte de corpo e usa font-display swap. Manter nomes de produtos e letras acentuadas nas verificações de 320 px.

O cartão editorial de questão aceita quebra do cabeçalho antes de comprimir o enunciado. Os comandos de edição e registro de anulação têm altura mínima de 44 px. O inventário exporta o resultado completo do filtro, com identificadores e situação, sem nome de usuário, respostas ou texto livre. No Radar, a busca normaliza acentos e os tópicos são apresentados em grupos de 20. A indicação de vínculo revisado também aparece em texto.
