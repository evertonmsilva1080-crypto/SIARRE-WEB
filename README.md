# SIARRE Web

Landing page, cadastro e login do SIARRE em React, TypeScript e Vite.

## Desenvolvimento

1. Copie `.env.example` para `.env.local` (opcional se a API estiver em `http://localhost:8080`).
2. Inicie a API Spring Boot na porta `8080` e configure `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` e `JWT_SECRET` no ambiente do backend.
3. Execute `npm install` e `npm run dev` nesta pasta.
4. Abra `/login` ou `/cadastro`; o Vite encaminha `/api/*` para o backend, removendo o prefixo `/api`.

### Endereço da API

- `VITE_API_BASE_URL=/api` é a base usada pelo navegador e mantém as chamadas no mesmo host do frontend.
- `VITE_API_PROXY_TARGET=http://127.0.0.1:8080` define para onde o proxy de desenvolvimento encaminha as chamadas. Ajuste esta variável em `.env.local` se o Spring Boot usar outro host ou porta.
- As configurações em `.env.local` são lidas ao iniciar o Vite; reinicie `npm run dev` após alterá-las.
- Em produção, configure o servidor/reverse proxy para encaminhar `/api` ao backend. Se definir `VITE_API_BASE_URL` com uma origem absoluta, a API precisa liberar CORS para o domínio do frontend.

O frontend envia `email` e `password` para `POST /auth/register` e `POST /auth/login`. O cadastro confirma a criação; o login guarda o JWT em `sessionStorage`. A API ainda não oferece recuperação de senha.

Para outro endereço de API, defina `VITE_API_BASE_URL` antes do build. Em produção, configure o servidor/reverse proxy para encaminhar `/api` ao backend ou aponte a variável para a origem da API com CORS habilitado.
