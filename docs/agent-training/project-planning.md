# Projeto de raiz — requisitos e plano

Entrega local do lote 10, solicitada para as etapas 1 e 2 do percurso completo.

1. Abrir o chat do editor e escolher **Planear projeto de raiz**, ou enviar
   «Quero começar um projeto de raiz». Funciona nos dois modos e sem Ollama.
2. Preencher o objetivo, locais / edifícios, pisos por local, salas por piso,
   equipamentos e quantidades por sala e restrições. Escrever «por definir»
   quando faltar informação. Identificar nomes e relações nos próprios campos.
3. Escolher **Preparar plano para revisão**. O Atlas mostra os requisitos
   declarados, os campos reconhecidos como pendentes e as etapas propostas.
4. Usar **Editar requisitos**, **Cancelar planeamento** ou **Confirmar revisão
   do plano**. A confirmação não aplica alterações.

Cada campo é obrigatório e aceita até 1200 caracteres. Os campos são texto
livre: o formulário organiza a recolha, mas não interpreta toda a topologia nem
valida dimensões, compatibilidades, inventário, capacidade ou permissões.
Expressões «por definir», «por confirmar», «por medir», «não sei» e equivalentes
previstas ficam sinalizadas; essa deteção lexical não cobre toda a linguagem.
A revisão deve considerar também os restantes dados desconhecidos.

O plano propõe dependências: requisitos → edifícios → pisos → salas → material
→ ligações pedidas → revisão concreta e verificação posterior. Não cria valores
por defeito. Restrições e exclusões são reproduzidas para revisão; não são ainda
traduzidas em comandos. Todos os planos têm `actions: []`.

O plano vive apenas no chat aberto. Nova conversa, novo pedido de planeamento
ou recarregar descarta o formulário anterior. Confirmar revisão não autoriza
futuras alterações. A execução com permissões, limites e confirmação de gravação
continua por implementar neste percurso.

## Verificação

- [x] Regras de reconhecimento, campos obrigatórios/limites, exclusões e dados em falta.
- [x] Pedido à API em modo de configuração sem acesso ao Ollama ou ações executáveis.
- [x] 378 testes automáticos aprovados.
- [x] Dois cenários Chromium, em 1280 e 390 px: preencher, rever, editar sem perder
  valores, confirmar, Nova conversa e cancelar; zero escritas no projeto e zero
  pedidos POST ao modelo; estado remoto preservado.
- [x] Onze cenários existentes de consultas/configuração aprovados, revalidados pela alteração no chat.
- [ ] Viabilidade técnica e interpretação automática completa.
- [ ] Execução e gravação do projeto.
- [ ] Publicação e validação da versão alojada.

Evidências agregadas: [relatório](../test-results/support-project-planning-summary.json).
Este percurso é determinístico; não constitui avaliação de competência do modelo.

Após feedback de utilização, o plano recebe foco e é mostrado desde o início.
A confirmação mantém a edição disponível. Revalidação deste ajuste: dois
cenários Chromium e três testes das regras aprovados. O relatório agregado
anterior corresponde à entrega inicial, antes deste ajuste de apresentação.


Atualização do lote 11: Preparar alterações liga agora os requisitos ao serviço
Ollama atual, com validação de criação em referências novas, revisão antes de
aplicar e invalidação ao editar. Esta nova ligação foi validada com resposta
simulada; a lista de pendências acima descreve a entrega original do lote 10.
Veja a [ficha de execução](building-execution.md) para cobertura e limites atuais.
