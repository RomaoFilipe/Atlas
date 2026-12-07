# Demonstração na Vercel

`npm run build:demo` gera `demo-dist/`: um site estático que corre o próprio
Worker do Atlas dentro do browser, num service worker (`demo/runtime.js`).

- **Base de dados:** SQLite em WebAssembly (sql.js) com a interface do D1; as
  migrações de `drizzle/` são aplicadas no primeiro acesso.
- **Dados e anexos:** ficam no IndexedDB de cada visitante. Nada é enviado
  para um servidor. O botão **Recomeçar** apaga tudo.
- **Sem contas:** cada visitante é o utilizador local (`atlas-local`, admin);
  `/login`, `/register` e `/account` abrem o editor.
- **Sem assistente:** o Ollama não existe na demonstração (`/api/assistant/*`
  responde 503).

A Vercel usa o `vercel.json` da raiz (`npm run build:demo` → `demo-dist`).
