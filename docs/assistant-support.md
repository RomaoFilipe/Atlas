# Suporte do Atlas com Ollama

Antes de alterar o agente, consultar o [plano de ensino por etapas](agent-training-plan.md).
Esse documento define a sequência, critérios e registo de progresso do trabalho.

O agente usa as instruções de atendimento e os guias em
`public/assistant-knowledge.js`, enviados por `scripts/assistant.mjs`.
Estas alterações não modificam os pesos do modelo e não fazem fine-tuning.

## Ensinar funcionalidades

Atualize os guias com os nomes reais dos menus, passos, resultado esperado e
recuperação de erros. Não inclua dados de clientes. Ajuste `knowledgeVersion`
quando mudar a documentação. As mensagens anteriores do utilizador ajudam a
selecionar guias quando a pergunta atual não identifica um assunto.

Perguntas iniciais simples podem receber um guia imediato. Perguntas com
histórico ou dificuldades reconhecidas seguem para o modelo para evitar repetir
uma resposta fixa. O modelo continua limitado à documentação fornecida e ao
contexto anónimo permitido. A recuperação de guias continua baseada em palavras;
não existe pesquisa por embeddings nesta implementação.

## Verificar atendimento

Execute `npm test` para verificar as regras e regressões. Execute
`npm run eval:assistant -- --with-model` para avaliar também o Ollama real.
Os testes com respostas simuladas não comprovam qualidade do modelo.

Reveja ainda conversas como:

- «Como importar CSV inventário?» → «Não encontro esse botão.»
- «Como recuperar um backup?» → «E depois?»
- «Como criar um edifício?» → «Como importar CSV?»

Confirme que mantém o assunto quando necessário, muda quando pedido, faz uma
pergunta útil perante dificuldades e não inventa botões nem alterações feitas.
Registe tempos e falhas; compare as mesmas perguntas ao mudar as instruções ou
modelo. Não guarde conversas de clientes sem uma política explícita para isso.

## Disponibilizar

Reinicie o processo Node ou reconstrua o contentor após atualizar o código.
O site público só recebe estas alterações quando a versão atualizada for
publicada no seu servidor. A máquina que executa o Ollama tem de estar acessível
pelo servidor Atlas; não exponha a API do Ollama diretamente aos visitantes.

## Currículo inicial e avaliação separada

As lições revistas de primeiros passos e importação estão em
`scripts/support-curriculum.mjs`. A integração Node envia apenas as lições
relacionadas com os guias recuperados, no modo de conversa. Incluem factos do
código local, fontes e exemplos de atendimento. Não autorizam novas ações nem
alteram os pesos do modelo. A versão alojada e as suas capacidades precisam de
validação separada antes de reutilizar estas lições.

O [inventário de ensino](agent-training/feature-inventory.md) regista os tópicos
mapeados e as lacunas. As perguntas independentes de avaliação estão em
`docs/agent-training/evaluation-cases.json`; não fazem parte das instruções
enviadas ao modelo.

- `npm run eval:support`: verifica recuperação documental, sem inferência.
- `npm run eval:support -- --with-model`: avalia também respostas do Ollama.
- `npm run eval:support -- --with-model --case=import-size --output=/tmp/support-size.json`:
  executa um caso e guarda um relatório separado.

Cada pedido de avaliação ao modelo tem um limite de 60 segundos. O relatório
regista versões, hashes das fontes, respostas, tempos, falhas e necessidade de
revisão humana. Uma aprovação automática por palavras-chave é apenas uma
verificação parcial. Não equivale a domínio da funcionalidade. Casos que usam
respostas imediatas são identificados como `bypassed`, não como inferência.

O relatório sem modelo é `docs/test-results/support-evaluation.json`. Preserve
relatórios de inferência em ficheiros separados para não confundir os resultados.

## Contexto compacto e medição de latência (lote 2)

O assistente Node usa `scripts/support-context.mjs`: seleciona até três secções
por lição, sem reenviar todos os exemplos nem repetir os mesmos factos em guias
genéricos. Mantém o guia principal quando a lição não cobre esse assunto. Sem
lição revista, envia até dois guias; sem guia relevante, pede esclarecimento.
O curso completo continua em `scripts/support-curriculum.mjs` para revisão e
edição. Esta seleção continua lexical, não usa embeddings.

As regras de ações, privacidade, modelo e parâmetros de geração mantêm-se. A
resposta inclui metadados de tamanho do contexto e lições usadas, sem conteúdo
privado adicional. Estes metadados não são mostrados como instruções ao utilizador.

A captura sintética anterior à otimização está em
`docs/agent-training/context-benchmark-baseline.json`. Para comparar a versão
atual com a captura, no mesmo modelo:

```bash
npm run bench:support -- --case=import-size --case=floor-prerequisite --baseline=docs/agent-training/context-benchmark-baseline.json --output=/tmp/support-comparison.json
```

Para observar o efeito da cache, use um caso com um identificador novo de medição
no início do contexto e repita cada pedido imediatamente:

```bash
npm run bench:support -- --case=import-size --fresh-context --warm-repeat --baseline=docs/agent-training/context-benchmark-baseline.json --output=/tmp/support-cache-comparison.json
```

`--fresh-context` acrescenta um identificador sintético distinto a cada variante;
não muda a aplicação em produção. `--warm-repeat` repete exatamente o pedido,
incluindo esse identificador. Isto estuda reutilização do contexto com o modelo
já carregado; não descarrega o modelo nem mede um arranque a frio do serviço.
Os relatórios preservam ordem, hashes dos pedidos, estado de carregamento,
respostas e tempos de processamento e geração. A contagem de caracteres não é
a contagem de tokens, e tempos não são garantias para outros projetos ou máquinas.

Resultados do lote 2 estão em `docs/test-results/support-context-benchmark.json`
e `docs/test-results/support-context-fresh-benchmark.json`. Os checks de conteúdo
continuam parciais; a aprovação de competência mantém-se pendente.


## Percursos no navegador (lote 3)

O ficheiro `tests/browser/support-learning-paths.spec.mjs` valida criação de
edifício/pisos/salas e importação em desktop e telemóvel, erros de validação,
atualizações, conflitos, troca de ficheiros, limites de ficheiro e leitura
assíncrona. O caso já existente de importação com mapeamento e duplicados em
`service-workflows.spec.mjs` foi revalidado devido à mudança na página de importação.

A troca ou edição da origem reinicia as etapas de revisão. A seleção de um
ficheiro rejeitado também invalida a proposta anterior. Um conflito de revisão
retira a proposta e conserva as linhas para nova validação. Uma leitura antiga
não deve substituir uma seleção de ficheiro mais recente.

O relatório está em `docs/test-results/support-browser-paths.json`, com cenários,
hashes das fontes e âmbito da verificação. Usa Chromium e dados sintéticos numa
instalação Node temporária; não executa o modelo nem comprova o site alojado.


## Comunicação e progresso declarado (lote 4)

O contexto de suporte mantém um resumo limitado das etapas que a pessoa disse
ter concluído: edifício criado, colunas mapeadas e proposta validada. O resumo
usa apenas declarações do utilizador em mensagens anteriores, com valores
fixos. Não copia texto arbitrário para as instruções, não usa afirmações do
assistente como prova e identifica o estado como não verificado no servidor.
Não altera permissões nem autoriza ações.

As respostas diretas são orientadas para até duas frases, sem oferta genérica
no final nem perguntas sobre etapas já confirmadas. Perguntas de como/onde
podem receber até três passos. Quando os factos recuperados incluem uma
confirmação de gravação, a orientação deve indicar o controlo e a mensagem
esperada; indicar apenas aplicar não confirma que ficou guardado.

A [revisão técnica](agent-training/communication-review.json) preserva os
problemas observados. O [resumo das avaliações](test-results/support-communication-summary.json)
reúne o último resultado de cada caso, as tentativas anteriores e a evidência de
que os dois pedidos já aprovados não mudaram quando se corrigiu o terceiro.
Os critérios de frases proibidas e tamanho são verificações parciais, não
uma avaliação semântica completa. A aprovação humana continua pendente.


## Contas e acessos (lote 5)

As [fichas de contas](agent-training/accounts-and-access.md) distinguem registo
de uma nova organização e ativação de contas sobre o projeto local, sessões em
memória e permissões por cliente/unidade. Não pressupõem autenticação Node no
site alojado. Os três guias têm esta limitação explícita.

A pesquisa dá prioridade a intenções de autenticação identificadas por termos
específicos, para não tratar um conflito de sessão de importação como falha de
login. Quando o guia principal é de contas, o contexto envia apenas a lição de
contas correspondente, evitando acrescentar guias de criação de espaços ou
outras lições redundantes. Esta classificação é heurística e tem avaliação
separada; não é pesquisa semântica por embeddings.

As novas perguntas independentes estão no mesmo conjunto de avaliação, com IDs
`account-*`. [Resumo dos resultados](test-results/support-accounts-summary.json):
23 pesquisas, oito perguntas novas, três casos com Qwen3 real e 367 testes de
código aprovados. Navegador, aprovação humana e publicação continuam pendentes.


## Contas no navegador (lote 6)

`tests/browser/support-account-paths.spec.mjs` usa o servidor e a pasta SQLite
temporários de `tests/helpers/auth-browser-site.mjs`, isolados por teste. A
validação cobre sete cenários de registo, ativação, login, papéis, unidades,
separadores, revogação e reinício, sem executar o modelo.

A rota Conta com `?client=` fixa esse cliente nos pedidos da página, para que os
papéis e unidades apresentados correspondam ao cliente administrado. Depois de
revogar o cliente ativo, o módulo estático `unit-access.js` continua disponível
como dependência da página Clientes; isso não concede acesso a dados ou APIs.

[Relatório do lote](test-results/support-account-browser-paths.json): sete
cenários de navegador e 367 testes de código passaram. A publicação e a
aprovação humana das competências continuam pendentes.


## Circuitos WAN (lote 7)

A [ficha de ensino WAN](agent-training/wan-circuits.md) descreve os campos e os
limites reais de Ligações entre locais. O contexto usa a lição WAN quando a
pergunta identifica esse assunto, evitando misturar contas ou criação de salas.
Os critérios verificam que o agente não inventa monitorização, configuração de
VPN ou eliminação do cabo ao retirar os dados contratuais.

O [resumo](test-results/support-wan-summary.json) regista uma lição, um guia,
oito novos casos, 31 pesquisas documentais, três casos com Qwen3 real e 369
testes aprovados. Não houve inferência repetida sobre contas nem nova medição
de latência; os tempos registados pertencem apenas aos exemplos WAN.
A validação no navegador, a publicação e a aprovação humana ficam pendentes.


## WAN no navegador (lote 8)

`tests/browser/support-wan-paths.spec.mjs` usa o projeto sintético de
`tests/helpers/wan-fixture.mjs` e verifica sete cenários. O percurso correto no
editor atual é navegação lateral → Configuração avançada → Ligações entre locais;
o guia e a lição foram atualizados com esta entrada.

O [relatório](test-results/support-wan-browser-paths.json) regista sete cenários
e 369 testes automáticos aprovados, incluindo preservação do cabo, alternativas,
filtros, SVG e paginação quando o diagrama é truncado. Não houve nova inferência
ou benchmark. A cobertura é parcial e a publicação continua pendente.


## Etiquetas QR (lote 9)

A [ficha QR](agent-training/qr-labels.md) documenta ativação e gravação, modos,
limite de 100 etiquetas, impressão, endereço acessível, identidade e permissões.
Foram acrescentadas oito perguntas independentes; as 39 pesquisas documentais
passaram. O catálogo mantém 40 tópicos.

O [resumo](test-results/support-qr-summary.json) distingue duas respostas reais
do modelo revistas tecnicamente e um cálculo sem modelo. O modelo falhou a
contagem de 51 tomadas duplas; o Atlas calcula agora 51 × 2 = 102 e recomenda
dividir a seleção, usando o limite do gerador. As tentativas falhadas foram
preservadas. Um falso negativo textual sobre o projeto antigo foi corrigido
com revisão da resposta e alargamento do critério, sem repetir a inferência.

Corrigido o destino dos QR novos para `/editor.html` e o encaminhamento dos
antigos na raiz. Um teste Chromium abriu ambos os endereços sem alterar o
projeto; 374 testes automáticos passaram. Impressão, restantes erros/permissões
no navegador, leitura ótica, impressão física, versão alojada e aprovação humana
continuam pendentes. Não houve publicação neste lote.


## Projeto de raiz — requisitos e plano (lote 10)

O chat oferece **Planear projeto de raiz**. Pedidos como «Cria um projeto do zero»
abrem o formulário de objetivo, locais, pisos, salas, equipamentos e restrições,
mesmo em Configurar por mim e sem Ollama. `assistant-project-planning.js` valida
os campos e constrói um plano de requisitos com etapas fixas e `actions: []`.
Os valores são declarações do utilizador, mostrados como texto, sem inferir
quantidades, dimensões ou permissões. A API Node também reconhece a intenção e
pede os requisitos, sem produzir ações; o formulário e revisão estão no editor.

É possível editar antes de confirmar ou cancelar. Confirmar revisão apenas
regista essa revisão na conversa; não valida viabilidade nem cria elementos.
Nova conversa e recarregar descartam o rascunho. Estes campos ficam no navegador
e não são enviados ao modelo nem guardados no projeto. O percurso não inclui
interpretação automática completa da descrição, execução ou publicação.
Veja a [ficha de utilização e verificação](agent-training/project-planning.md).


## Continuidade e execução de edifício — lote 11

Manter Ollama, por pedido explícito do utilizador. A [ficha do percurso](agent-training/building-execution.md)
regista a nova via determinística para edifício com gabinetes e data center,
dividida em simulações de estrutura/material e uma aplicação atómica após revisão.
Também regista a ligação do formulário ao serviço atual e a recuperação do chat
após 401. O código desta entrega foi carregado no servidor local em localhost:3000;
o reinício exige iniciar sessão novamente. Não houve inferência real nem integração OpenAI.
