# Ensino de contas, sessões e permissões — lote 5

Verificado no código Node local em 07/11/2026. Não pressupõe que o site alojado
usa este mecanismo de autenticação. As lições executáveis estão em
[support-curriculum.mjs](../../scripts/support-curriculum.mjs); não modificam
os pesos do modelo nem permitem ao assistente gerir contas.

## Percursos e resultados

| Objetivo | Entrada e comportamento confirmado | Limite / recuperação |
| --- | --- | --- |
| Criar uma organização nova | Criar espaço (`/register`): empresa/equipa, email, palavra-passe e confirmação. Primeira conta administradora, sessão iniciada e mapa vazio. | Não se associa automaticamente a uma equipa pelo domínio do email. |
| Ativar contas mantendo o projeto local | Antes de haver contas ativas, Conta (`/account`) permite criar a primeira conta administradora do cliente `default`, associado ao projeto local existente. | Não confundir com registo de uma organização nova. |
| Entrar numa equipa existente | O administrador gere o acesso em Conta; uma conta pode ter permissões diferentes em vários clientes. | A interface não envia convites por email. Não alterar a palavra-passe de uma conta de outro cliente ao conceder acesso. |
| Iniciar ou terminar sessão | Iniciar sessão (`/login`) pede Email ou utilizador e Palavra-passe; Conta tem Terminar sessão. | A mensagem de credenciais incorretas é genérica. O assistente não valida credenciais. |
| Retomar após expiração/reinício | As sessões duram até oito horas desde o login e ficam em memória no processo. Um reinício exige novo login. | Não confundir perda de sessão com perda dos dados persistidos. Mudança de palavra-passe invalida sessões anteriores. |
| Recuperar acesso | Administrador da organização pode redefinir a palavra-passe em Conta; se a única conta administradora estiver inacessível, contactar o responsável pela instalação para recuperação administrativa. | Sem recuperação automática por email, confirmação de email ou SSO empresarial nesta versão. Não pedir credenciais no chat. |
| Limitar unidades | Para leitor/editor, escolher Apenas unidades selecionadas e marcar as unidades. Seleção vazia concede zero unidades. | Administradores têm acesso à organização inteira; cada cliente deve conservar um administrador. |
| Alternar clientes | Clientes lista os acessos concedidos. Cada separador conserva o seu contexto. | Remover um acesso não remove os restantes; permissões são reavaliadas nos pedidos seguintes. |

## Papéis

| Papel | Capacidades confirmadas |
| --- | --- |
| Administrador | Gere contas e acessos do cliente; acesso à organização inteira. |
| Editor | Altera dados nas unidades autorizadas; não gere contas. |
| Leitor | Consulta infraestrutura autorizada sem a editar; pode comunicar problemas, gerir notificações e responder a entregas autorizadas. |

As restrições de unidade também se aplicam no servidor aos dados e ficheiros.
O chat não concede acesso nem deve sugerir contornar essas restrições.

## Fontes

- [Autenticação e gestão de contas](../../scripts/auth.mjs)
- [Validação de contas e armazenamento SQLite](../../scripts/accounts.mjs)
- [Formulários de registo e login](../../scripts/registration-page.mjs)
- [Escolha de unidades](../../public/account-units.js)
- [Filtragem por unidade](../../public/unit-access.js)
- [Contexto por separador](../../public/client-context.js)
- [Aplicação das restrições na API](../../worker/access.js)
- [Exceções autorizadas do leitor](../../public/service-model.js)

## Evidência e pendências

- [x] Três lições, com factos, fontes e exemplos separados da avaliação.
- [x] Oito novos casos independentes; 23 casos de recuperação documental passaram no total.
- [x] Inferência real nos três casos de maior risco de confusão: ativação, recuperação por email e seleção vazia de unidades.
- [x] 367 testes automáticos passaram, incluindo testes existentes de isolamento, expiração, revogação e limites por papel.
- [x] Novo contrato de reinicialização da autenticação: sessão anterior deixa de funcionar, a conta persiste e permite novo login.
- [x] Validar sete percursos de contas e permissões no Chromium com dados sintéticos e armazenamento temporário (lote 6).
- [ ] Avaliar as restantes cinco perguntas novas com o modelo quando houver motivo para ampliar a avaliação.
- [ ] Aprovação humana de competência e validação da instalação alojada.
- [ ] Publicar as novas lições e guias.

Os relatórios estão em [recuperação documental](../test-results/support-accounts-retrieval.json)
e [avaliação do modelo](../test-results/support-accounts-model-evaluation.json).
Não representam uma auditoria de segurança completa nem domínio de todas as
conversas. Estes testes não criaram contas reais nem enviaram mensagens externas.


## Validação no navegador — lote 6

Sete cenários passaram, incluindo ativação em desktop/telemóvel, recuperação de
erro de login, logout, registo isolado, seleção vazia de unidades, pedidos de
leitor, limites de edição, papéis por cliente, revogação e reinício do servidor.
O último administrador não pode ser despromovido nem limitado a uma unidade.

Foram corrigidos dois problemas encontrados na validação:

- A página Conta com cliente explícito podia carregar o papel do cliente anterior.
  Agora os seus pedidos de API seguem o cliente indicado na rota.
- Após revogar o cliente ativo, uma dependência estática da página Clientes era
  redirecionada para HTML. Agora pode carregar e permitir escolher outro acesso
  autorizado; os dados continuam protegidos pelas permissões do servidor.

[Relatório com cenários e hashes](../test-results/support-account-browser-paths.json).
As contas só existiram em pastas temporárias dos testes, eliminadas no fim.
A versão alojada e a aprovação de competência do modelo continuam pendentes.
