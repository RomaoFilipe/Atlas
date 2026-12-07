# Inventário de funcionalidades para ensino

Levantamento de 07/11/2026 sobre o código local. Cada check abaixo confirma apenas
o mapeamento do tópico para uma fonte. Não confirma validação no navegador,
aprendizagem do modelo ou disponibilidade no site alojado.

## Primeiros passos

- [x] Tópico mapeado: **Configurar o projeto desde zero** (`start`) — [implementação](../../public/configuration-guide.js).
- [x] Tópico mapeado: **Preparar uma sala por formulário** (`guided-room`) — [implementação](../../public/prepare-room-page.js).
- [x] Tópico mapeado: **Criar edifícios, pisos e salas** (`spaces`) — [implementação](../../public/building-setup.js).
- [x] Tópico mapeado: **Configurar empresa e unidades** (`organization`) — [implementação](../../public/organization.js).
- [x] Tópico mapeado: **Importar e calibrar uma planta** (`floorplans`) — [implementação](../../public/features.js).

## Infraestrutura

- [x] Tópico mapeado: **Explicar porque um equipamento não tem rede** (`network-diagnosis`) — [implementação](../../public/network-diagnosis.js).
- [x] Tópico mapeado: **Configurar interfaces, VLANs e diagnóstico dos cabos** (`interfaces`) — [implementação](../../public/interface-configuration.js).
- [x] Tópico mapeado: **Documentar ligações e seguir cabos** (`cabling`) — [implementação](../../public/cabling-ui.js).
- [x] Tópico mapeado: **Instalar num bastidor** (`racks`) — [implementação](../../public/rack-visuals.js).
- [x] Tópico mapeado: **Registar redes e VLANs** (`networks`) — [implementação](../../public/interface-configuration.js).
- [x] Tópico mapeado: **Reutilizar uma sala** (`templates`) — [implementação](../../public/room-templates.js).
- [x] Tópico mapeado: **Simular falhas de equipamentos e cabos** (`simulation`) — [implementação](../../public/features.js).

## Administração e assistente

- [x] Tópico mapeado: **Alternar entre clientes na mesma conta** (`multi-client`) — [implementação](../../public/clients-page.js).
- [x] Tópico mapeado: **Consultar o portal do cliente** (`customer-portal`) — [implementação](../../public/portal-page.js).
- [x] Tópico mapeado: **Arrancar a aplicação e o assistente local** (`runtime`) — [implementação](../../scripts/start.mjs).
- [x] Tópico mapeado: **Reparação, endereçamento e planos por etapas** (`workflows`) — [implementação](../../public/assistant-task-runner.js).
- [x] Tópico mapeado: **Inserir e configurar pelo chat** (`actions`) — [implementação](../../public/assistant-actions.js).

## Operação

- [x] Tópico mapeado: **Agendar manutenção recorrente** (`recurring-maintenance`) — [implementação](../../public/maintenance-page.js).
- [x] Tópico mapeado: **Usar checklists com evidências** (`task-checklists`) — [implementação](../../public/checklists-page.js).
- [x] Tópico mapeado: **Trabalhar sem ligação e sincronizar** (`offline-field`) — [implementação](../../public/offline-page.js).
- [x] Tópico mapeado: **Escolher notificações dentro do Atlas** (`notifications`) — [implementação](../../public/notifications-page.js).
- [x] Tópico mapeado: **Comunicar um problema e acompanhar uma tarefa** (`customer-tasks`) — [implementação](../../public/tasks-page.js).
- [x] Tópico mapeado: **Registar trabalho no telemóvel** (`field-work`) — [implementação](../../public/equipment.js).
- [x] Tópico mapeado: **Rever pendências** (`review`) — [implementação](../../public/operations.js).

## Documentação

- [x] Tópico mapeado: **Pedir confirmação de uma entrega** (`delivery-acceptance`) — [implementação](../../public/deliveries-page.js).
- [x] Tópico mapeado: **Preparar o relatório de entrega** (`customer-delivery`) — [implementação](../../public/delivery-page.js).
- [x] Tópico mapeado: **Rever alterações de duas sessões** (`save-conflicts`) — [implementação](../../public/conflict-review.js).
- [x] Tópico mapeado: **Recuperar uma alteração** (`history`) — [implementação](../../public/history-ui.js).
- [x] Tópico mapeado: **Exportar e restaurar um backup** (`backups`) — [implementação](../../public/secure-files.js).
- [x] Tópico mapeado: **Dossier e exportações** (`exports`) — [implementação](../../public/features.js).
- [x] Tópico mapeado: **Etiquetas QR** (`labels`) — [implementação](../../public/asset-labels.js).

## Inventário

- [x] Tópico mapeado: **Mapear colunas de Excel ou CSV** (`mapped-import`) — [implementação](../../public/guided-import-page.js).
- [x] Tópico mapeado: **Equipar uma sala** (`equipment`) — [implementação](../../public/plan-equipment.js).
- [x] Tópico mapeado: **Importar inventário** (`import`) — [implementação](../../public/equipment-import.js).
- [x] Tópico mapeado: **Anexos, manutenção e intervenções** (`records`) — [implementação](../../public/equipment-records.js).
- [x] Tópico mapeado: **Pesquisar e localizar equipamentos** (`search`) — [implementação](../../public/assistant-project.js).

## Cobertura adicional por levantar

- [x] Levantamento de registo, login e sessões, com lições do lote 5.
- [x] Sete percursos de contas/permissões no navegador, com dados sintéticos locais (lote 6).
- [ ] Validação das contas na instalação alojada.
- [x] Levantamento de papéis e permissões por cliente/unidade, com lições do lote 5.
- [x] Cenários de unidade, papéis por cliente/separador e revogação no navegador (lote 6); cobertura parcial.
- [x] Levantamento e lição de circuitos entre filiais (WAN), lote 7.
- [x] Sete cenários WAN no navegador, com dados sintéticos locais (lote 8).
- [ ] Validação WAN na versão alojada.
- [ ] Comparar o catálogo com todas as páginas e controlos para identificar outras lacunas.
- [ ] Confirmar versões e diferenças no site alojado.

## Primeiras fichas de ensino

- [x] Primeiros passos e dependências entre espaços.
- [x] Importação, atualização, limites e conflitos.
- [x] Validar criação de espaços e importação no navegador: nove cenários do lote 3, com dados sintéticos locais.
- [ ] Aprovar respostas do modelo real por revisão humana.

As fichas executáveis, com factos, exemplos e fontes, estão em
[support-curriculum.mjs](../../scripts/support-curriculum.mjs).
O catálogo estruturado está em [feature-inventory.json](feature-inventory.json).

A cobertura parcial por tópico está no campo `runtimeCoverage` do catálogo.
`runtimeVerified` continua falso para domínio completo do tópico: os testes
não cobrem todos os limites, permissões ou capacidades do modelo.
Veja o [relatório dos percursos](../test-results/support-browser-paths.json).


## Contas locais — lote 5

- [x] Tópico mapeado: Registo e ativação de contas locais (`account-registration`).
- [x] Tópico mapeado: Login e palavras-passe locais (`account-session`).
- [x] Tópico mapeado: Papéis e permissões por unidade (`account-permissions`).

Após o lote 5, o catálogo continha 39 tópicos. Os três novos tópicos foram verificados no
código Node e em contratos de servidor; sete cenários de navegador passaram
no lote 6, sem aprovação geral do modelo ou da versão alojada. Veja as [fichas de contas e acessos](accounts-and-access.md).


## WAN — lote 7

- [x] Tópico mapeado: Circuitos WAN e ligações entre filiais (`wan-circuits`).
- [x] Lição, limites e oito perguntas independentes de avaliação.
- [x] Sete cenários de criação virtual/edição, filtros, remoção e SVG no navegador (lote 8), com cobertura parcial.

O catálogo atual contém 40 tópicos. Veja a [ficha WAN](wan-circuits.md).


## Etiquetas QR — lote 9

- [x] Lição do tópico existente `labels`, com limites, identidade e acesso.
- [x] Oito casos independentes; 39 pesquisas documentais aprovadas.
- [x] Duas respostas reais revistas tecnicamente e uma contagem determinística.
- [x] Abertura por URL moderna e antiga no navegador, sem alterar dados.
- [ ] Completar percursos de ativação, impressão, erros e permissões no navegador.
- [ ] Leitura ótica, impressão física, versão alojada e aprovação humana.

O catálogo mantém 40 tópicos. Veja a [ficha QR](qr-labels.md) e o
[resumo de evidências](../test-results/support-qr-summary.json).
