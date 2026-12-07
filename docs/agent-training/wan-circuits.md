# Ensino de circuitos WAN e ligações entre filiais — lote 7

Levantamento do código local em 07/11/2026. Esta ficha ensina documentação de
circuitos, não configuração ou monitorização da rede real. A implementação
alojada continua por verificar separadamente.

## Percursos confirmados no código

| Objetivo | Percurso / comportamento | Limites |
| --- | --- | --- |
| Consultar circuitos | Navegação lateral → Configuração avançada → Ligações entre locais mostra ligações de dados entre equipamentos de edifícios diferentes. | Não inclui alimentação; depende dos dados disponíveis no projeto autorizado. |
| Criar ligação | Nova ligação entre locais → locais e equipamentos → assistente existente de meio/portas → confirmação → Ficha WAN. | Pelo menos dois locais com equipamentos adequados. Uma ligação virtual não ocupa portas físicas. |
| Preencher contrato | Ficha WAN: Operador, Referência do circuito / contrato, Serviço, Capacidade contratada (Mbps), Estado declarado e Função. | Internet, MPLS, VPN, SD-WAN, Fibra dedicada ou Outro. Capacidade opcional; preenchida deve ser positiva até 10 000 000 Mbps. Não é velocidade medida. |
| Declarar alternativa | Função Alternativo e referência a principal entre os mesmos dois locais, em qualquer sentido. | Não aponta para si nem para outro alternativo; pode ficar Principal por identificar. Não garante redundância operacional. |
| Eliminar principal | O alternativo mantém-se; a normalização limpa a referência ao principal removido. | Não confirma percurso operacional ou failover. |
| Retirar ficha | Retirar ficha WAN remove apenas os metadados contratuais. | Mantém a ligação e as portas. Portas e cabo abre a ligação existente. |
| Interpretar estado | Planeado, Em serviço, Em manutenção e Desativado são estados declarados pelo utilizador. | Não mede disponibilidade, não configura VPN/SD-WAN nem garante Internet. |
| Filtrar / exportar | Filtrar por país/local conserva os extremos remotos dos circuitos disponíveis; SVG corresponde à vista filtrada/visível. | Diagrama até 24 locais; lista paginada em 20 mantém as ligações do filtro. Filtros não concedem acesso a unidades não autorizadas. |
| Interpretar tracejado | Traços interrompidos podem indicar ligação virtual ou circuito alternativo. | Não são um indicador de avaria, monitorização ou redundância comprovada. Plantas dos pisos continuam separadas. |

## Fontes

- [Vista, ficha e criação de ligações](../../public/wan.js)
- [Validação de metadados e normalização](../../public/model.js)
- [Integração com o assistente de ligação](../../public/features.js)
- [Contratos de validação existentes](../../tests/wan.test.mjs)
- [Guia de WAN e etiquetas](../wan-labels.md)

O agente explica o percurso do formulário; não recebeu ferramentas de gestão
de contratos, operadores, VPNs ou configuração real de equipamentos.

## Progresso e evidência

- [x] Mapear o percurso, campos, alternativas, filtros e limites no código.
- [x] Adicionar uma lição e um guia WAN; o catálogo passa a 40 tópicos.
- [x] Separar oito perguntas novas dos exemplos de ensino.
- [x] Confirmar 31 casos de recuperação documental aprovados no total.
- [x] Avaliar com Qwen3 real os três casos críticos: retirar ficha, par de locais do alternativo e estado declarado.
- [x] Confirmar 369 testes automáticos aprovados, incluindo os contratos WAN existentes.
- [x] Validar sete cenários de criação/edição, remoção, filtros, paginação e exportação no navegador (lote 8).
- [ ] Ampliar inferência para os restantes casos quando necessário.
- [ ] Aprovação humana de competência e validação da versão alojada.
- [ ] Publicar as novas lições e guias.

[Resumo](../test-results/support-wan-summary.json),
[recuperação documental](../test-results/support-wan-retrieval.json) e
[avaliação do modelo](../test-results/support-wan-model-evaluation.json).
Os checks automáticos são parciais e não substituem revisão semântica humana.
Nenhum destes testes executou comandos em operadores ou na rede física.


## Validação no navegador — lote 8

Sete cenários passaram em Chromium, incluindo criação virtual em desktop e
telemóvel, erro de locais iguais, ficha principal/alternativa, capacidade
negativa/vazia, preservação do cabo ao retirar metadados, filtro com extremo
remoto, SVG filtrado, 24 locais no desenho e 27 circuitos em páginas de 20/7.
Eliminar o principal pela lista de cabos conserva o alternativo por identificar.

O percurso do guia foi atualizado para **Configuração avançada → Ligações entre
locais**. [Relatório e limites da verificação](../test-results/support-wan-browser-paths.json).
Não cobre criação de fibra/cobre desde zero, todos os limites numéricos ou
permissões por unidade nesta vista; não é prova de disponibilidade da rede real.
