# Edifício novo: continuidade e execução — lote 11

O caso reportado foi «faz me um edificio com 4 gabinentes e cada gabinete com
5 computadores e quero 1 gabinete para fazer o data center com 2 bastidores»
seguido de «tem so 1 piso». O modelo demorou, segundo o utilizador, 86,3 e
111,8 segundos e a proposta falhou na procura de espaço. Não foi possível
reconstituir as ações exatas dessa resposta; a hipótese de uso do piso existente
é compatível com o erro, mas não foi comprovada por uma captura da proposta.

O percurso local reconhece esta forma delimitada (incluindo o erro gabinentes),
conserva o pedido durante os esclarecimentos e nunca usa referências existentes.
Pede número de pisos, medidas do edifício/gabinetes/data center e U dos bastidores.
Exemplo de resposta de medidas: «Edifício 30x24; gabinetes 8x6; data center 8x6;
bastidores 42U». Estes são dados de teste e formato, não medidas assumidas.

Com dados completos, simula duas etapas (estrutura e material) de até 12 ações.
A proposta completa aparece antes da aplicação. Só Aplicar alterações escreve
no editor, com validação, permissões, revisão e conflitos existentes. O conjunto
é gravado como uma alteração atómica e pode ser desfeito. O projeto anterior é
conservado; são adicionados edifício, piso, salas, computadores e bastidores.
Não configura hardware, não acrescenta cabos, IPs ou VLANs.

Limites: um piso, 1–8 gabinetes, 1–20 computadores por gabinete (50 no total),
uma sala adicional de data center e 1–4 bastidores. Vários pisos exigem definir
uma distribuição, ainda não suportada neste percurso. Pedidos livres diferentes
continuam dependentes do modelo e não são cobertos por este parser exato.

O formulário dispõe agora de Preparar alterações: envia requisitos filtrados ao
Ollama e valida apenas ações de criação com referências novas e dependências
ordenadas. Dados por definir bloqueiam a proposta. Editar ou cancelar invalida
propostas antigas, incluindo uma resposta ainda em curso. O modelo pode pedir
mais dados. Esta integração foi testada com resposta simulada, não inferência
real; a exatidão global dos requisitos livres ainda necessita de revisão.

No erro 401, o chat mostra uma ligação ao login. Ao clicar, conserva no
sessionStorage deste separador a mensagem e histórico recente, associados à
identidade/cliente, por até dez minutos. Ao reabrir o chat na mesma identidade,
recupera o texto sem o enviar. Não altera autenticação nem permissões. Reiniciar
o servidor invalida as sessões atuais, porque a implementação as guarda em memória.

Verificação: 384 testes automáticos; quatro cenários novos Chromium (dois de
edifício em 1280/390 px, recuperação de mensagem após 401 simulado e formulário
com proposta simulada). Os testes de edifício verificam 5 salas, 20 computadores,
2 bastidores, conservação do projeto anterior, gravação e desfazer; zero pedidos
POST ao modelo. Treze cenários anteriores de chat passaram na primeira ronda.
Não houve inferência real, troca de fornecedor ou publicação nesta entrega.
No final, o servidor de utilização foi reiniciado e respondeu HTTP 200 na página
inicial de localhost:3000; as sessões anteriores precisam de novo login. O utilizador pediu explicitamente manter o Ollama.

[Relatório agregado](../test-results/support-building-summary.json).
