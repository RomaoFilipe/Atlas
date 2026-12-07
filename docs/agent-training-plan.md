# Plano de ensino do agente Atlas

Criado em 07/11/2026 a pedido do utilizador. Este é o plano de referência para
os próximos trabalhos no agente e no chat do Atlas. Consultar antes de alterar
o assistente e atualizar o progresso à medida que as etapas forem verificadas.

## Objetivo

Conhecer as funcionalidades reais do Atlas, orientar as pessoas até concluírem
as tarefas, consultar dados autorizados e executar ações suportadas com validação.
O agente deve reconhecer informação em falta e limitações, sem inventar menus,
dados, permissões ou resultados.

Documentação fornece conhecimento atualizado; exemplos ensinam atendimento;
ferramentas permitem consultar e agir; avaliações demonstram o progresso.
Conversar com o agente não produz aprendizagem permanente por si só.
Instruções e pesquisa documental não alteram os pesos do modelo.

## Sequência de trabalho

```mermaid
flowchart TD
    A[1. Inventariar funcionalidades] --> B[2. Preparar documentação]
    B --> C[3. Ensinar atendimento com exemplos]
    C --> D[4. Consultar dados do projeto]
    D --> E[5. Executar ações com validação]
    E --> F[6. Testar conversas completas]
    F --> G[7. Disponibilizar no site]
    G --> H[8. Rever falhas e atualizar]
    H --> B
```

As etapas podem evoluir por funcionalidade. Não é necessário esperar pela
cobertura total do produto para validar um primeiro percurso completo.

| Etapa | Trabalho e entrega | Critério para avançar |
| --- | --- | --- |
| 1. Mapear o Atlas | Inventário de páginas, menus, funcionalidades, permissões e limitações; distinguir instalação local e site publicado. | Cada funcionalidade inventariada tem um percurso confirmado e uma indicação do que falta verificar. |
| 2. Criar o manual do agente | Fichas com objetivo, passos, campos, resultado e recuperação de erros; pesquisa documental antes de responder. | Respostas apoiadas em documentação correta e atualizada; desconhecimento explicitado. |
| 3. Ensinar a comunicar | Exemplos de perguntas iniciais, dúvidas, falhas, referências a mensagens anteriores e mudanças de assunto. | Acompanha a conversa, pede o detalhe necessário e evita repetição e menus inventados. |
| 4. Ensinar a consultar | Ferramentas para inventário, seleção atual, ligações, pendências e manutenção, respeitando os acessos. | Responde com dados autorizados reais e distingue informação desconhecida. |
| 5. Ensinar a agir | Associar pedidos às ações suportadas, com validação, revisão e confirmação do resultado. | Respeita permissões e conflitos; não afirma que executou antes de confirmar; oferece recuperação quando suportada. |
| 6. Avaliar percursos completos | Conversas com vários passos, ambiguidades, erros, conflitos e pedidos sem permissão; conjunto de avaliação separado dos exemplos de ensino. | Casos críticos passam; qualidade e tempos são registados com critérios definidos antes da avaliação. |
| 7. Ligar ao site | Disponibilizar o serviço do modelo ao servidor Atlas, com autenticação, limites e acompanhamento de falhas. | Inferência real funciona no site para utilizadores autorizados; ajuda local mantém-se disponível quando falha. |
| 8. Melhorar continuamente | Rever falhas, corrigir documentação e acrescentar casos de regressão. | Cada correção resolve a falha sem prejudicar percursos já verificados. |

## Ordem de cobertura das funcionalidades

1. Primeiros passos: projeto, edifícios, pisos e salas.
2. Inventário: adicionar, editar, importar e localizar equipamentos.
3. Infraestrutura: bastidores, portas, cabos, VLANs e circuitos.
4. Operação: pendências, manutenção, intervenções e checklists.
5. Documentação: histórico, exportações, backups e etiquetas QR.
6. Administração: contas, clientes e permissões, conforme as capacidades disponíveis.

Confirmar a existência e o comportamento de cada capacidade no código e na
instalação em análise antes de a ensinar como disponível.

## Ficha de ensino por funcionalidade

Para cada funcionalidade, registar:

- Nome, objetivo, versão e instalação onde foi confirmada.
- Página e nomes reais dos menus e controlos.
- Pré-requisitos, permissões e campos necessários.
- Passos, resultado esperado e forma de confirmar o resultado.
- Erros conhecidos, recuperação e limites.
- Perguntas e variantes de linguagem dos utilizadores.
- Exemplos de atendimento e ferramentas autorizadas, se existirem.
- Casos de avaliação independentes, evidências e pendências.

Exemplo: **importar inventário**.

- Perguntas: «Como importo um CSV?», «Deu erro», «Posso atualizar equipamentos existentes?».
- Conhecimento: menu correto, formatos aceites, validações e limites confirmados.
- Atendimento: identificar o passo onde a pessoa ficou e pedir a mensagem de erro quando necessário.
- Verificação: confirmar o resultado apresentado pelo Atlas antes de afirmar que terminou.

## Avaliação e critérios de qualidade

Separar testes das regras do software, testes no navegador e conversas com o
modelo real. Nenhum destes substitui os outros. Registar versão do código,
modelo, instalação, perguntas, respostas, tempos e resultado da avaliação.

Avaliar correção factual, conclusão da tarefa, continuidade da conversa,
clareza, respeito pelas permissões, ações validadas e tempo de resposta.
Incluir pedidos ambíguos, funcionalidades inexistentes e serviço indisponível.
Falhas críticas incluem exposição de dados sem autorização, alterações não
autorizadas e afirmações falsas de execução. Definir metas numéricas antes de
avaliar cada lote; não inventar uma taxa de sucesso sem evidência.

Usar dados sintéticos e exemplos revistos. Não recolher nem reutilizar conversas
ou inventários de clientes para treino sem uma política e autorização adequadas.

## Quando considerar fine-tuning

Só considerar depois de medir dificuldades persistentes que documentação,
instruções e ferramentas não resolvem. Preparar exemplos de qualidade e um
conjunto de avaliação separado, comparar com a versão anterior e justificar
o custo. Não usar fine-tuning para memorizar inventários ou dados de clientes.
O treino exige ferramentas próprias; o Ollama executa o modelo compatível resultante.

## Estado inicial e próximo passo

Em 07/11/2026 existem guias, instruções de atendimento, comandos locais,
consultas e ferramentas de ações no projeto. Isto é uma base parcial, não
evidência de domínio completo do Atlas. A recuperação documental atual usa
palavras-chave; não existe pesquisa por embeddings nesta implementação.

Na sessão de implementação foram reportados:

- Código local: 352 testes automáticos e 5 testes de navegador passaram.
- Atualização do site: 253 testes automáticos e 5 testes de navegador passaram
  sobre a base de código alojada, que difere da base local.
- Melhorias publicadas: estado da ligação, cancelamento, recuperação de mensagem
  e continuidade de ajuda documental sem IA.
- Um teste real local com Qwen3 14B respondeu com um esclarecimento em cerca de
  52 segundos. Um exemplo não comprova qualidade geral nem desempenho típico.
- O Ollama continua sem ligação ao site alojado. A publicação da interface não
  representa conclusão da etapa 7.

**Prioridade atual:** manter o Ollama e melhorar a execução no Atlas. O lote 11
corrigiu o percurso delimitado de edifício com gabinetes e data center. Falta avaliar a interpretação real do formulário com Ollama. A correção foi
carregada no servidor local em localhost:3000, com novo login necessário. Não trocar o fornecedor por OpenAI. Os percursos QR completos e
a publicação continuam pendentes.

## Ponto de retoma atualizado — lote 11

O utilizador retomou o trabalho e pediu manter o agente Ollama. Não trocar o
fornecedor por OpenAI. Concluída a correção local do percurso específico de
edifício com gabinetes e data center, incluindo esclarecimentos, simulação,
revisão, aplicação, gravação e desfazer com dados sintéticos. A preparação a
partir do formulário foi ligada ao serviço atual, com avaliação simulada; a
qualidade real dessa interpretação ainda precisa de avaliação com Ollama.
Publicação e cobertura geral de pedidos livres continuam pendentes.

## Checklist de execução — consultar antes de retomar

Um check indica apenas a entrega descrita. As oito etapas gerais continuam
parciais até cumprirem os respetivos critérios. Não repetir itens concluídos
sem uma alteração, falha ou dúvida concreta que justifique nova validação.

### Lote 1 — primeiros passos e importação

- [x] Mapear os 36 tópicos de ajuda existentes para fontes de implementação.
- [x] Registar lacunas de cobertura: autenticação, permissões, WAN e comparação com todas as páginas.
- [x] Criar fichas executáveis de primeiros passos e de importação, com fontes, factos e exemplos.
- [x] Corrigir o guia de importação: limite global atual, modo de atualização, campos vazios e conflitos.
- [x] Integrar as lições relevantes no contexto do assistente Node, no modo de conversa.
- [x] Separar exemplos de ensino de 12 casos independentes de avaliação.
- [x] Criar `npm run eval:support`, com recuperação documental, inferência opcional, tempos e revisão humana pendente.
- [x] Corrigir variantes de pesquisa encontradas na avaliação: importação, coluna e equipamentos.
- [x] Verificar recuperação documental: 12 de 12 casos aprovados, sem inferência.
- [x] Verificar código: 357 testes automáticos aprovados.
- [x] Revalidar os cinco testes de chat no navegador devido às alterações de recuperação documental; todos passaram.
- [x] Executar quatro casos com Qwen3 14B real: um respondeu em 49,1 s e três excederam 60 s; falhas preservadas no relatório.
- [ ] Aprovar as respostas do Qwen3 14B: avaliação real com falhas de tempo; ver relatório.
- [x] Validar criação de espaços e importação completa no navegador com os exemplos deste lote; nove cenários no lote 3.
- [ ] Publicar as novas lições e variantes de pesquisa; este lote está apenas no código local.

### Lote 2 — contexto e latência

- [x] Preservar os pedidos sintéticos anteriores à otimização para comparação reproduzível.
- [x] Selecionar até três secções por lição; evitar exemplos e guias com factos duplicados em cada pedido.
- [x] Conservar o guia principal em perguntas que misturam assuntos não cobertos pela lição.
- [x] Manter modelo, parâmetros de geração, regras de ações e filtros de privacidade.
- [x] Registar tamanho do contexto e lições utilizadas nos metadados da resposta Node.
- [x] Criar `npm run bench:support`, com comparação por pedido e análise de reutilização da cache.
- [x] Comparar dois casos com o Qwen3 14B real e preservar os resultados, incluindo medições desfavoráveis.
- [x] Medir contexto novo e repetição imediata no caso de importação, com identificadores sintéticos distintos.
- [x] Validar as alterações com 361 testes automáticos aprovados, incluindo preservação dos controlos e dos factos relevantes.
- [ ] Aprovar a qualidade das respostas por revisão humana; checks automáticos não comprovam domínio.
- [ ] Publicar este lote: alterações apenas no código local Node.

**Resultados e limites:** nos dois pedidos sintéticos, as instruções e documentação
passaram de 5 855 para 1 804 caracteres e de 4 786 para 1 793 caracteres
(reduções de 69,2% e 62,5%). A entrada real do modelo passou de 1 639 para
621 tokens na importação e de 1 398 para 621 no caso dos pisos.

A primeira comparação, com cache existente, deu 11,0 → 30,6 s na importação e
16,2 → 29,0 s nos pisos. O pedido anterior de importação só gastou cerca de
0,35 s no processamento do contexto por reutilização de cache. Estes resultados
não demonstram uma melhoria geral de latência e foram conservados.

Num segundo ensaio, com identificadores novos no início do contexto para reduzir
reutilização do prefixo e modelo já carregado:

| Caso de importação | Versão anterior | Contexto reduzido |
| --- | --- | --- |
| Primeiro pedido com identificador novo | Excedeu 60 s | 28,7 s |
| Repetição imediata do mesmo pedido | 9,8 s | 7,2 s |

As respostas concluídas passaram os checks automáticos de conteúdo. Os ensaios
são pequenos, sequenciais e sujeitos à carga e à cache; não se mediu um arranque
a frio do serviço nem grandes inventários. Não atribuir todos os ganhos apenas
à seleção de contexto, nem apresentar estes tempos como garantias.

**Evidências:** [captura anterior](agent-training/context-benchmark-baseline.json),
[comparação inicial](test-results/support-context-benchmark.json),
[ensaio de cache](test-results/support-context-fresh-benchmark.json) e
[construção do contexto](../scripts/support-context.mjs).

### Lote 3 — percursos completos e recuperação de erros

- [x] Criar edifício com dois pisos e duas salas no navegador, em 1280 e 390 px.
- [x] Confirmar que um piso pode ficar sem salas e que não são inventados equipamentos ou cabos.
- [x] Rejeitar pisos duplicados sem gravar; corrigir e preservar o rascunho ao alterar a quantidade de pisos.
- [x] Confirmar persistência após recarregar e importação para a sala criada.
- [x] Validar o lote com uma linha inválida sem aplicação parcial; corrigir e rever antes de gravar.
- [x] Atualizar por série e ID sem duplicar; preservar colunas ausentes e limpar campos explicitamente vazios.
- [x] Reproduzir e corrigir etapas antigas visíveis depois de trocar de CSV.
- [x] Reproduzir e corrigir proposta anterior aplicável depois de selecionar ficheiro acima de 100 KB.
- [x] Reproduzir e corrigir proposta desatualizada visível após conflito; exigir revalidação sem perder linhas.
- [x] Impedir que uma leitura lenta de ficheiro antigo substitua o CSV selecionado mais recentemente.
- [x] Confirmar mensagem de pré-requisito quando ainda não existe uma sala, sem escrita no projeto.
- [x] Revalidar o cenário existente de mapeamento, correção e seleção de duplicados devido às mudanças na página de importação.
- [x] Registar nove cenários de navegador aprovados, zero falhas e 361 testes automáticos aprovados.
- [x] Atualizar o catálogo com cobertura parcial e evidência por tópico, sem marcar domínio completo nem aprendizagem do modelo.
- [x] Rever tecnicamente respostas reais do agente quanto a continuidade e clareza nos três casos do lote 4; aprovação humana continua pendente.
- [ ] Publicar as correções de importação: alterações apenas no código local.

**Correções:** trocar/editar a origem reinicia o mapeamento, a correção e a
proposta. Um ficheiro rejeitado também invalida a proposta antiga. Após 409,
a proposta é retirada e as linhas são conservadas para nova validação sobre o
estado remoto. O servidor já rejeitava a revisão antiga; a correção evita que
a interface convide a repetir uma tentativa desatualizada. A leitura de ficheiros
usa uma versão da origem para ignorar resultados de seleções anteriores.

**Evidência:** [relatório dos percursos](test-results/support-browser-paths.json)
e [cenários executáveis](../tests/browser/support-learning-paths.spec.mjs).
Verificação em Chromium com SQLite temporário e dados sintéticos. Não usa o
Ollama, não valida todos os limites/permissões e não comprova o site publicado.

### Lote 4 — continuidade e clareza do atendimento

- [x] Rever respostas arquivadas e documentar reinício indevido do fluxo e oferta genérica com linguagem incorreta.
- [x] Criar três casos independentes: edifício existente, limite de importação e continuação após validar proposta.
- [x] Resumir etapas declaradas pelo utilizador sem copiar texto arbitrário nem tratar a declaração como confirmação do servidor.
- [x] Não considerar declarações do assistente ou perguntas como prova de etapa concluída.
- [x] Orientar respostas diretas breves, sem repetir perguntas já respondidas nem ofertas genéricas no fim.
- [x] Indicar botão e confirmação documentados ao orientar a gravação da importação.
- [x] Alargar a avaliação após a revisão detetar variantes que os primeiros filtros não apanhavam, incluindo «Deseja ajuda» e perguntas repetidas sobre o edifício.
- [x] Preservar as rondas com falhas; repetir apenas o caso de confirmação após a última correção, comprovando que os pedidos dos outros dois não mudaram.
- [x] Obter respostas reais aprovadas nos checks automáticos dos três casos e revê-las tecnicamente.
- [x] Confirmar 15 casos de recuperação documental e 365 testes automáticos aprovados.
- [ ] Aprovação humana e cobertura semântica geral; este lote não comprova domínio de todas as conversas.
- [ ] Publicar as instruções de comunicação: alterações apenas na instalação Node local.

**Resultados mais recentes por caso:** edifício existente: 24,5 s; resposta
breve sobre importação: 17,8 s; botão e confirmação de gravação: 21,6 s.
As respostas observadas não reiniciam o fluxo, não perguntam novamente pelo
edifício confirmado e não acrescentam ofertas genéricas. O terceiro caso indica
«Aplicar importação» e «Importação guardada» sem afirmar execução.
Estes tempos são observações de três exemplos, não uma nova comparação de
latência nem garantia para outras conversas.

**Evidências:** [revisão técnica](agent-training/communication-review.json),
[resumo dos últimos resultados](test-results/support-communication-summary.json),
[primeira ronda](test-results/support-communication-initial-evaluation.json),
[segunda ronda](test-results/support-communication-evaluation.json),
[confirmação corrigida](test-results/support-communication-confirmation-evaluation.json)
e [recuperação documental](test-results/support-communication-retrieval.json).
Os filtros de conteúdo e tamanho não substituem revisão semântica humana.
Não foram repetidos os percursos de navegador ou benchmarks de latência.

### Lote 5 — registo, sessões e permissões

- [x] Confirmar no código a diferença entre registar outra organização e ativar contas sobre o projeto local existente.
- [x] Mapear campos de registo/login, duração da sessão, reinício, término e invalidação após mudança de palavra-passe.
- [x] Registar limitações: sem recuperação automática ou confirmação de email, convites por email ou SSO nesta versão Node.
- [x] Documentar papéis, acesso por cliente/unidade, seleção vazia e exceções autorizadas do leitor.
- [x] Criar três lições e três guias com âmbito Node explícito, levando o catálogo a 39 tópicos.
- [x] Separar oito perguntas novas de avaliação dos exemplos de ensino.
- [x] Corrigir a recuperação documental para distinguir contas de sessões de importação, sem misturar lições de criação de espaços.
- [x] Obter 23 de 23 casos de recuperação documental aprovados, incluindo os oito novos.
- [x] Avaliar com Qwen3 real ativação mantendo o projeto, recuperação por email e seleção vazia de unidades; três casos passaram os checks e a revisão técnica destes exemplos.
- [x] Validar o contrato de reinicialização da autenticação: perde sessão, conserva conta e permite novo login.
- [x] Confirmar 367 testes automáticos aprovados, incluindo os contratos existentes de isolamento, expiração, revogação e papéis.
- [x] Validar registo/login e permissões no navegador no lote 6: sete cenários aprovados.
- [ ] Ampliar inferência para os restantes cinco casos novos quando for necessário validar essas competências.
- [ ] Aprovação humana, confirmação da versão alojada e publicação.

**Resultados reais:** o modelo indicou «Ativar contas» para conservar o projeto
local (16,1 s), explicou que não há recuperação automática por email e encaminhou
para o administrador (19,9 s), e confirmou que seleção vazia concede zero unidades
(20,6 s). Não foram criadas contas reais nem enviadas mensagens externas.
O assistente apenas explica; não ganhou ferramentas para gerir permissões.

**Evidências:** [fichas de contas](agent-training/accounts-and-access.md),
[resumo](test-results/support-accounts-summary.json),
[recuperação documental](test-results/support-accounts-retrieval.json),
[inferência real](test-results/support-accounts-model-evaluation.json) e
[contrato de reinício](../tests/auth-support-contracts.test.mjs).
O âmbito é o código Node local, não uma auditoria de segurança completa nem
validação da instalação alojada. Aprovação de competência continua pendente.

### Lote 6 — contas e permissões no navegador

- [x] Isolar cada cenário em servidor Node e SQLite temporários, com contas sintéticas e limpeza no fim.
- [x] Ativar contas sem perder o projeto local, em 1280 e 390 px.
- [x] Recuperar de credenciais incorretas, iniciar sessão e confirmar que logout impede ler o projeto.
- [x] Rejeitar confirmação de palavra-passe diferente sem criar conta e concluir depois o registo.
- [x] Criar organização isolada, mesmo com domínio de email igual, preservando o projeto anterior.
- [x] Confirmar zero unidades numa seleção vazia e acesso apenas a LIS depois de a selecionar.
- [x] Confirmar que leitor pode comunicar problema autorizado mas não editar infraestrutura nem gerir contas.
- [x] Confirmar papéis diferentes por cliente e separador, sem transferir privilégios entre eles.
- [x] Reproduzir e corrigir o formulário Conta a carregar o papel do cliente anterior numa rota com cliente explícito.
- [x] Reproduzir e corrigir a dependência estática bloqueada que impedia escolher outro cliente após revogação.
- [x] Revogar apenas um acesso e conservar o outro cliente e as permissões do outro separador.
- [x] Reiniciar o servidor, exigir novo login e conservar o projeto persistido.
- [x] Impedir despromoção do último administrador e restrição das suas unidades.
- [x] Após as correções, confirmar sete cenários de navegador e 367 testes automáticos aprovados.
- [ ] Validar a instalação alojada, publicar as correções e obter aprovação humana das competências.

**Correções:** Conta com `?client=` passa a fixar o cliente das APIs do próprio
documento. O módulo estático `unit-access.js`, sem dados de clientes, passa a
poder carregar na recuperação da página Clientes. Não se alargaram acessos às
APIs de dados; recusas de leitura/edição indevida foram verificadas nos cenários.

**Evidências:** [relatório](test-results/support-account-browser-paths.json),
[cenários](../tests/browser/support-account-paths.spec.mjs) e
[servidor temporário](../tests/helpers/auth-browser-site.mjs).
Não se executou Ollama nem se alteraram contas reais. Esta validação não é uma
auditoria de segurança completa, não mede oito horas de expiração no navegador
e não comprova a versão publicada. Os seis casos inicialmente aprovados foram
revalidados porque as correções de contexto/autenticação os podiam afetar.

### Lote 7 — ensino de circuitos WAN e ligações entre filiais

- [x] Mapear ligações entre locais, criação de circuito e ficha contratual no código.
- [x] Confirmar campos, serviços, capacidade opcional e estados declarados.
- [x] Confirmar regras do alternativo: mesmo par de locais, sem auto-referência ou referência a outro alternativo.
- [x] Distinguir retirar ficha de eliminar ligação; confirmar normalização após eliminar o principal.
- [x] Documentar filtros, extremo remoto, diagrama até 24 locais, lista em páginas de 20 e SVG da vista visível.
- [x] Explicitar ausência de monitorização, configuração real e garantia de redundância operacional.
- [x] Criar uma lição e um guia, levando o catálogo a 40 tópicos, e oito casos independentes.
- [x] Confirmar 31 casos de recuperação documental e 369 testes automáticos aprovados.
- [x] Obter três respostas reais do Qwen3 aprovadas nos checks e revistas tecnicamente: retirar ficha, pares do alternativo e estado declarado.
- [x] Validar os percursos WAN no navegador no lote 8: sete cenários com recuperação de erros e exportação.
- [ ] Ampliar inferência para os outros cinco casos conforme necessidade de avaliação.
- [ ] Aprovação humana, validação da versão alojada e publicação.

**Respostas observadas:** retirar ficha preserva cabo/portas (18,2 s); alternativo
A–C não pode referenciar principal A–B (18,8 s); Em serviço é documental e não
prova conectividade ou configuração de VPN (21,3 s). A revisão é limitada a estes
exemplos sintéticos, sem comandos na rede física. Não se repetiram as avaliações
de contas ou benchmarks dos lotes anteriores.

**Evidências:** [ficha de ensino](agent-training/wan-circuits.md),
[resumo](test-results/support-wan-summary.json),
[recuperação documental](test-results/support-wan-retrieval.json) e
[inferência real](test-results/support-wan-model-evaluation.json).

### Lote 8 — circuitos WAN no navegador

- [x] Validar criação de ligação virtual em 1280 e 390 px, sem portas físicas e sem escrita antes de confirmar.
- [x] Rejeitar locais iguais e capacidade negativa; corrigir e guardar a ficha contratual.
- [x] Confirmar opções de principal apenas para o mesmo par de locais e aceitar capacidade vazia/principal por identificar.
- [x] Editar cabo preservando ficha WAN e portas, e retirar ficha preservando o cabo.
- [x] Filtrar por país/local conservando extremo remoto e exportar SVG correspondente à vista filtrada, sem alterar dados.
- [x] Com 28 locais, confirmar 24 no desenho e 27 circuitos na lista em páginas de 20 e 7.
- [x] Eliminar principal pela lista de cabos e conservar alternativo com principal por identificar.
- [x] Atualizar guia e lição com a entrada real: Configuração avançada → Ligações entre locais.
- [x] Confirmar sete cenários de navegador e 369 testes automáticos aprovados.
- [ ] Validar meios físicos adicionais, todos os limites e permissões por unidade na vista WAN, conforme necessidade.
- [ ] Aprovação humana, verificação da versão alojada e publicação.

**Evidências:** [relatório](test-results/support-wan-browser-paths.json),
[cenários](../tests/browser/support-wan-paths.spec.mjs) e
[projeto sintético](../tests/helpers/wan-fixture.mjs).
A primeira tentativa de navegação procurava uma ferramenta dentro de um grupo
fechado; foi interrompida ao identificar o percurso correto. A validação concluída
usou a navegação real e originou a correção documental, sem necessidade de alterar
a implementação WAN nestes cenários. Não houve inferência real ou comandos na
rede física neste lote; a cobertura e a instalação são explicitadas no relatório.

### Lote 9 — ensino e leitura por URL das etiquetas QR

- [x] Preparar lição com geração, gravação, modos, impressão, identidade e acessos.
- [x] Acrescentar oito casos independentes e confirmar 39 pesquisas documentais.
- [x] Rever tecnicamente duas respostas reais: localhost e projeto antigo.
- [x] Corrigir falso negativo textual do projeto antigo e preservar tentativas falhadas.
- [x] Resolver falha aritmética do modelo com cálculo direto: 51 × 2 = 102, acima de 100.
- [x] Corrigir QR novos para o editor e encaminhar antigos da raiz para o editor.
- [x] Validar ambos os endereços num teste Chromium, sem alteração do projeto.
- [x] Confirmar 374 testes automáticos aprovados.
- [ ] Completar percursos QR de ativação, filtros, modos, impressão, erros e acessos no navegador.
- [ ] Leitura ótica, impressão física, versão alojada, aprovação humana e publicação.

**Evidências:** [ficha QR](agent-training/qr-labels.md) e
[resumo](test-results/support-qr-summary.json), com relatórios das respostas,
falhas preservadas e cálculo sem inferência. Os dois resultados do modelo
foram revistos tecnicamente; o cálculo é código determinístico, não uma terceira
resposta aprovada do modelo. A leitura testada abriu URLs; não usou câmara.

### Lote 10 — projeto de raiz: requisitos e plano (etapas 1 e 2)

Ajuste após utilização: o utilizador reportou que o formulário terminava sem
resultado útil. O âmbito continua a ser planeamento; foi explicitado antes de
preencher que não cria elementos. A apresentação agora foca e mostra o início
do plano, e a confirmação mantém Editar requisitos disponível. Dois cenários
de navegador (1280/390 px) e três testes das regras voltaram a passar após este
ajuste; não foi repetida inferência. Execução continua pendente.


Prioridade alterada a pedido do utilizador. O âmbito desta entrega termina na
revisão dos requisitos; não inclui criar ou gravar um projeto.

- [x] Reconhecer pedidos de projeto de raiz e disponibilizar a sugestão no chat.
- [x] Recolher objetivo, locais, pisos por local, salas por piso, equipamentos/quantidades e restrições.
- [x] Aceitar dados «por definir», mantendo-os explícitos no plano.
- [x] Preparar etapas ordenadas com os requisitos declarados, sem inventar dimensões ou material.
- [x] Permitir editar, cancelar e confirmar a revisão, sem ações executáveis.
- [x] Disponibilizar o percurso local mesmo sem ligação ao Ollama.
- [x] Validar regras e API: 378 testes automáticos aprovados.
- [x] Validar recolha, edição, revisão, cancelamento e Nova conversa em 1280 e 390 px, sem escrita ou pedidos POST ao modelo.
- [x] Revalidar 11 cenários existentes de consultas e configuração do chat devido à nova entrada de planeamento.
- [ ] Interpretar automaticamente toda a descrição livre e validar a viabilidade técnica da topologia.
- [ ] Converter requisitos revistos em propostas de ações e executar o projeto com verificação/gravação.
- [ ] Persistir o rascunho para retomar após recarregar; atualmente fica apenas na conversa aberta.
- [ ] Publicar e validar a versão alojada.

**Evidências:** [ficha do percurso](agent-training/project-planning.md),
[regras](../tests/assistant-project-planning.test.mjs) e
[cenários no navegador](../tests/browser/assistant-project-planning.spec.mjs).
Não houve inferência real nem alteração de pesos neste lote. A confirmação
regista apenas a revisão do plano na conversa, sem autorizar execução futura.

### Lote 11 — continuidade, proposta e aplicação do edifício novo

- [x] Reproduzir o pedido de quatro gabinetes com cinco computadores e uma sala adicional de data center com dois bastidores.
- [x] Manter esse objetivo ao responder «tem só 1 piso», pedindo dimensões e capacidade U sem inferência nem referências ao piso existente.
- [x] Simular estrutura e material em duas etapas de até 12 ações, mantendo 50 equipamentos como limite total deste percurso.
- [x] Rever a proposta completa antes de aplicar, guardar e desfazer pela escrita existente do editor.
- [x] Ligar o formulário a Preparar alterações no Ollama; rejeitar referências existentes e ações fora da criação, invalidando propostas ao editar/cancelar.
- [x] Mostrar ligação para iniciar sessão quando o chat recebe 401 e recuperar o pedido no mesmo separador, sem envio automático.
- [x] Confirmar 384 testes automáticos e quatro novos cenários Chromium aprovados; 13 cenários anteriores passaram na ronda de regressão.
- [ ] Avaliar a interpretação do formulário com inferência real e conversas livres adicionais.
- [ ] Ampliar linguagem suportada, distribuição por vários pisos e persistência do plano.
- [x] Carregar estas alterações no servidor local em localhost:3000; reinício exige novo login.
- [ ] Publicar quando aplicável.

A cobertura determinística é delimitada: 1 piso, 1–8 gabinetes, até 20
computadores por gabinete e 50 no total, uma sala adicional de data center e
1–4 bastidores. As medidas e U vêm do utilizador. A proposta é aditiva e não
apaga o projeto atual. O formulário continua limitado a 12 ações / 50 novos
equipamentos por proposta; pede esclarecimento quando não pode gerar o lote.
Não houve mudança de modelo, inferência real ou publicação neste lote.

**Evidências:** [ficha](agent-training/building-execution.md) e
[relatório](test-results/support-building-summary.json). Os primeiros ensaios
preservados no relatório registam a precedência errada do parser de comandos,
normalização incompleta do projeto sintético e espera insuficiente no teste de
nova proposta; as rondas finais distinguem as correções de código e dos testes.

### Continuação — ainda não concluída

- [x] Levantar registo, login, sessões e permissões por cliente/unidade no código Node; lições e avaliação do lote 5.
- [x] Validar contas e permissões no navegador com dados sintéticos; lote 6, sete cenários aprovados.
- [x] Levantar os circuitos WAN e adicionar lição/guia no lote 7.
- [x] Validar sete percursos WAN no navegador (lote 8).
- [ ] Completar a comparação WAN com a versão alojada.
- [ ] Comparar todas as páginas e controlos com o inventário e confirmar diferenças da versão alojada.
- [ ] Criar fichas e avaliações para os restantes tópicos.
- [ ] Avaliar ferramentas de consulta com permissões e dados sintéticos.
- [ ] Avaliar ações, revisão, conflitos e recuperação por percurso.
- [x] Reduzir e medir o contexto no lote 2; ganho observado no ensaio de importação com cache controlada parcialmente.
- [ ] Confirmar desempenho em percursos completos e conversas maiores antes de ampliar o serviço.
- [x] Rever tecnicamente as respostas reais de continuidade/clareza do lote 4.
- [ ] Ampliar revisão semântica e obter aprovação humana das competências antes de as considerar dominadas.
- [ ] Ligar o serviço do modelo ao site com autenticação e limites.
- [ ] Avaliar a necessidade de fine-tuning apenas depois da comparação com esta base.

### Evidências do lote 1

- [Inventário de ensino](agent-training/feature-inventory.md) e
  [catálogo estruturado](agent-training/feature-inventory.json).
- [Lições executáveis](../scripts/support-curriculum.mjs).
- [Perguntas independentes](agent-training/evaluation-cases.json).
- [Relatório sem inferência](test-results/support-evaluation.json).
- [Relatório do modelo local](test-results/support-model-evaluation.json).

Os relatórios têm hashes das fontes para identificar a versão avaliada.
Ollama observado em CPU (`size_vram=0`); três dos quatro pedidos reais
excederam o limite de 60 segundos. O caso de 250 linhas respondeu corretamente
segundo os critérios automáticos, em 49,1 s, recomendando lotes de 200 e 50.
Nesse pedido, o processamento do contexto demorou cerca de 31,2 s e a geração
cerca de 17,1 s. Próximo diagnóstico: reduzir contexto desnecessário e comparar
carregamento inicial com modelo já carregado, sem mudar silenciosamente o modelo. Isto não comprova que as respostas em falta seriam
incorretas, mas impede aprovar a utilidade do atendimento neste limite.
Os checks de conteúdo são parciais e não substituem revisão humana.

## Registo de progresso

| Data | Trabalho | Evidência | Pendência / próximo passo |
| --- | --- | --- | --- |
| 07/11/2026 | Lote 11: continuidade do edifício novo, proposta/aplicação e recuperação de sessão. | 384 testes, 4 cenários novos aprovados; 13 de regressão aprovados. Sem inferência real. | Manter Ollama por pedido explícito. Carregar servidor e avaliar interpretação real do formulário; cobertura geral pendente. |
| 07/11/2026 | Lote 10: requisitos e plano de projeto de raiz, a pedido do utilizador. | 378 testes automáticos e 2 cenários novos de navegador aprovados; percurso local sem escrita. | Validação técnica e execução permanecem pendentes; sem publicação. |
| 07/11/2026 | Lote 9: ensino QR, endereços corrigidos e contagem direta. | 39 pesquisas, 2 respostas reais revistas, 1 cálculo, 1 teste de leitura por URL e 374 testes aprovados. | Completar QR no navegador; sem publicação ou aprovação humana. |
| 07/11/2026 | Lote 8: percursos WAN em Chromium e entrada corrigida no guia. | 7 cenários e 369 testes aprovados; limites visuais, SVG, alternativas e preservação do cabo verificados. | Ensinar etiquetas QR. Sem nova inferência, publicação ou aprovação humana. |
| 07/11/2026 | Lote 7: ensino documental de WAN. | 1 lição/guia, 8 casos novos; 31 pesquisas, 3 inferências reais e 369 testes aprovados. | Validar os percursos WAN no navegador. Sem publicação ou aprovação humana. |
| 07/11/2026 | Lote 6: contas e permissões em Chromium. | 7 cenários e 367 testes aprovados; corrigidos contexto de Conta e recuperação de seleção após revogação. | Levantar circuitos WAN. Código local; publicação e aprovação humana pendentes. |
| 07/11/2026 | Lote 5: ensino de contas locais, sessões e permissões. | 3 lições/guias, 8 casos novos; 23 pesquisas, 3 inferências reais e 367 testes aprovados. | Validar percursos de contas/permissões no navegador. Sem publicação e sem aprovação humana. |
| 07/11/2026 | Lote 4: revisão técnica e melhoria de comunicação. | 3 casos com inferência real passaram os checks; 15 pesquisas e 365 testes aprovados. Rondas falhadas preservadas. | Levantar autenticação e permissões. Aprovação humana e publicação pendentes. |
| 07/11/2026 | Lote 3: percursos de espaços e importação no navegador, com recuperação. | 9 cenários de navegador e 361 testes aprovados; três defeitos reproduzidos e corrigidos; cobertura parcial no catálogo. | Rever respostas reais de atendimento. Sem inferência neste lote e sem publicação. |
| 07/11/2026 | Lote 2: contexto compacto e medição com cache explícita. | 361 testes aprovados; contexto 63–69% menor em caracteres; ensaio de importação: >60 → 28,7 s com identificador novo e 9,8 → 7,2 s repetido. Comparação inicial desfavorável também preservada. | Validar espaços/importação no navegador e rever qualidade. Código local, sem publicação. |
| 07/11/2026 | Lote 1: inventário inicial, duas lições integradas, avaliação independente e correções documentais. | 12/12 pesquisas, 357 testes de código e 5 de chat aprovados; inferência real com falhas de tempo. | Melhorar latência, rever respostas reais e completar inventário. Não repetir o mapeamento já concluído. |
| 07/11/2026 | Plano guardado e referenciado em AGENTS.md. | Documento de referência e guia técnico existentes no repositório. | Iniciar etapa 1 e preparar avaliação inicial. |

Ao atualizar esta tabela, indicar o que foi realmente verificado, em que
instalação, e separar trabalho concluído de propostas e resultados esperados.

## Referências de implementação

- [Guia técnico de suporte](assistant-support.md)
- [Conhecimento e atendimento](../public/assistant-knowledge.js)
- [Interface do chat](../public/configuration-chat.js)
- [Integração Node com Ollama](../scripts/assistant.mjs)
- [Avaliação do assistente](../scripts/evaluate-assistant.mjs)
