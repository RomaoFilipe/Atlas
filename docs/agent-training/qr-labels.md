# Ensino de etiquetas QR — lote 9

Levantamento no código local em 07/11/2026. A lição `labels` foi acrescentada ao
currículo, reutilizando o guia existente; o catálogo mantém 40 tópicos.

| Objetivo | Comportamento confirmado | Limite / recuperação |
| --- | --- | --- |
| Preparar etiquetas | Equipamentos → Etiquetas QR; ativar a identificação do projeto, guardar e filtrar equipamentos. Pré-visualização das primeiras seis. | Sem identificação ou com gravação pendente/em curso, a impressão fica desativada. Conflitos exigem resolver a gravação. |
| Escolher o modo | Equipamentos físicos: uma etiqueta por equipamento, sem VMs. Saídas das tomadas: uma por canal frontal F1/F2… | Limite de 100 etiquetas, não 100 equipamentos. 51 tomadas com duas saídas são 102 etiquetas. |
| Imprimir | Imprimir / guardar PDF abre folha A4, com etiquetas 63 × 34 mm, 21 por página. | Confirmar exportação legível; permitir a janela se bloqueada. Escala 100%, sem cabeçalhos/rodapés; testar fisicamente numa folha normal. |
| Definir endereço | HTTP/HTTPS, sem credenciais, acessível ao dispositivo leitor. Padrão `/editor.html`; base na raiz é normalizada para o editor. | localhost refere o próprio dispositivo. Usar endereço de rede alcançável no telemóvel, sem inventar endereços. |
| Ler | Abre ficha e contexto da porta sem alterar dados. | QR não inicia sessão nem concede acesso a projetos/unidades não autorizados. Pode ser necessário escolher o cliente/projeto original antes de ler. |
| Validar identidade | Associação à identificação do projeto, ID do equipamento e porta opcional. | Outro projeto, equipamento removido ou porta inexistente dão erro. Nomes iguais não transferem a identidade. Restaurar o projeto original requer identificação e IDs correspondentes. |
| Entender os dados | Geração local, sem serviço externo. Etiqueta legível, sem chaves/credenciais. IP impresso é opcional. | Não é backup cifrado nem permite reconstruir todo o inventário. |

## Correção da leitura

O endereço padrão anterior apontava para a raiz, entretanto convertida na página
pública. O caso foi reproduzido no navegador. Os novos QR usam o editor; QR
antigos na raiz com `atlasProject` e `equipment` são encaminhados para o editor,
onde se mantêm as verificações de projeto e acesso. O encaminhamento é interno,
sem dar acesso às APIs ou alterar o inventário.

Um teste Chromium confirmou os dois endereços a abrir a ficha vinculada sem
escritas. Não valida câmara/leitor ótico, impressão física ou produção.

## Contagem determinística

O primeiro teste com Qwen3 respondeu incorretamente «sim» para 51 tomadas com
duas saídas. Depois de fornecer a conta, respondeu «não», mas omitiu o total.
A resposta final de contagem passou a vir do código, sem inferência, para casos
explícitos e uniformes de tomadas duplas/F1 e F2. Usa o mesmo limite exportado
pelo gerador e declara que os números foram indicados pela pessoa, não contados
no projeto. Seleções ambíguas/parciais reconhecidas não recebem esta inferência.
Isto não torna o modelo capaz de contar inventário desconhecido.

## Avaliação

- [x] Lição e guia revistos, com oito casos independentes.
- [x] 39 casos de recuperação documental aprovados.
- [x] Duas respostas reais revistas: localhost no telemóvel e identidade de projeto.
- [x] Contagem de 51 × 2 = 102, acima de 100, validada como cálculo sem modelo.
- [x] Preservar erros do modelo e rever um falso negativo textual: «projeto antigo» era uma resposta correta, apesar de o filtro exigir «original» ou «identificação».
- [x] Teste de navegador para links novos e antigos abrir a ficha sem modificar dados.
- [x] 374 testes automáticos aprovados, incluindo o limite comum e os casos de contagem explícita/ambígua.
- [ ] Validar no navegador ativação, gravação, impressão, filtros, modos, erros de leitura e permissões.
- [ ] Validar impressão física, versão alojada, aprovação humana e publicação, conforme o âmbito futuro.

## Fontes e evidências

- [Geração, impressão e resolução](../../public/asset-labels.js)
- [Encaminhamento de QR antigos](../../worker/index.js)
- [Contexto e cálculo](../../scripts/support-context.mjs)
- [Contratos QR](../../tests/asset-labels.test.mjs)
- [Leitura no navegador](../../tests/browser/support-qr-reading.spec.mjs)
- [Resumo dos resultados](../test-results/support-qr-summary.json)

Os checks de palavras e tamanho são parciais. A aprovação global de competência
continua pendente; nenhuma conta real ou impressora foi usada nesta verificação.
