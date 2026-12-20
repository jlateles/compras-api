# Compras 

[![Testes de API](https://github.com/jlateles/compras-api/actions/workflows/tests.yml/badge.svg)](https://github.com/jlateles/compras-api/actions/workflows/tests.yml)

API REST em Node.js/Express para controlar compras: cadastro e login de usuários (JWT), consulta de produtos e realização de compras. Usa banco de dados **em memória** — nada para instalar além do Node.

## Descrição

Uma compra é uma lista de produtos com quantidades que o usuário paga para receber em casa. Ao comprar, a API valida os produtos e o estoque, baixa o estoque, calcula o total e registra a compra com o status `PAGA` (pagamento simulado).

Arquitetura em camadas:

| Camada | Pasta | Responsabilidade |
|---|---|---|
| Server | `src/server.js`, `src/app.js` | Inicialização, seed, Express, Swagger |
| Middlewares | `src/middlewares` | requestId + log de requisições, autenticação JWT, 404, tratamento de erros |
| Controllers | `src/controllers` | Recebem a requisição HTTP e devolvem a resposta |
| Services | `src/services` | Regras de negócio e validações |
| Models | `src/models` | Entidades (User, Product, Purchase) |
| Repositories | `src/repositories` | Acesso aos dados (banco em memória em `src/database`) |

## Como instalar e executar

Requer Node.js 18+.

```powershell
npm install
npm start
```

Modo desenvolvimento (reinicia ao salvar): `npm run dev`.

Variáveis de ambiente opcionais: `PORT` (3000), `JWT_SECRET`, `JWT_EXPIRES_IN` (1h), `LOG_LEVEL` (debug|info|warn|error), `LOG_DIR` (logs).

> Os dados vivem na memória: ao reiniciar a API, tudo volta ao estado do seed.

## Endpoints

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/health` | não | Status da API |
| POST | `/auth/register` | não | Cadastro de usuário (`name`, `email`, `password`, `address?`) |
| POST | `/auth/login` | não | Login; retorna o token JWT |
| GET | `/products` | sim | Lista produtos |
| GET | `/products/:id` | sim | Detalha um produto |
| POST | `/purchases` | sim | Realiza uma compra |
| GET | `/purchases` | sim | Lista as compras do usuário logado |
| GET | `/purchases/:id` | sim | Detalha uma compra do usuário logado |

Rotas autenticadas exigem o header `Authorization: Bearer <token>`.

Exemplo de compra:

```json
POST /purchases
{
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ],
  "deliveryAddress": "Rua das Flores, 100 - São Paulo/SP"
}
```

`deliveryAddress` é opcional (usa o endereço do cadastro). Erros seguem o formato `{ "error": { "code", "message", "details?" } }`. Códigos usados: 400 (dados inválidos), 401 (sem/token inválido), 404, 409 (e-mail duplicado), 422 (produto inexistente ou estoque insuficiente).

## Dados de teste

Usuários (senha de todos: `Senha@123`):

| Nome | E-mail | Compras de teste |
|---|---|---|
| Ana Silva | ana@teste.com | 2 |
| Bruno Costa | bruno@teste.com | 1 |
| Carla Souza | carla@teste.com | 0 |

Produtos (ids 1 a 7): Arroz 5kg, Feijão 1kg, Café 500g, Leite 1L, Azeite 500ml, Macarrão 500g e **Produto Esgotado** (id 7, estoque 0 — útil para testar erro de estoque).

## URLs importantes

- API: http://localhost:3000
- Swagger UI: http://localhost:3000/api-docs
- Swagger JSON: http://localhost:3000/api-docs.json
- Health check: http://localhost:3000/health

## Logs

Cada camada grava em seu arquivo dentro de `logs/` (também impressos no console):

`server.log`, `middleware.log`, `controller.log`, `service.log`, `repository.log`, `database.log`, além de `app.log` (tudo, em ordem) e `error.log` (somente erros).

Formato: `timestamp NÍVEL [Camada] [requestId] mensagem {dados}`. Toda requisição recebe um `requestId` (também devolvido no header `X-Request-Id`; você pode enviar o seu) que aparece em todas as camadas — para investigar um erro, busque o id no `app.log`. Erros inesperados (500) registram a stack completa. Senhas e tokens nunca são logados.

## Testes automatizados

Testes de API com **Mocha** + **Chai**, validando status code e o corpo da resposta contra os JSON Schemas do `src/docs/swagger.json` (Ajv). Relatório HTML com **Mochawesome**.

1. Copie `.env.example` para `.env` e ajuste (`BASE_URL`, `USER_EMAIL`, `USER_PASSWORD`, `NEW_USER_PASSWORD`). O `.env` não é versionado.
2. Suba a API em outro terminal (`npm start`). Os testes falham logo no início se ela estiver fora do ar.
3. Execute:

```powershell
npm test
```

| Comando | O que faz |
|---|---|
| `npm test` | Todos os testes + relatório HTML em `reports/relatorio-testes.html` |
| `npm run test:console` | Todos os testes com saída no terminal (sem HTML) |
| `npm run test:health` / `test:auth` / `test:products` / `test:purchases` | Um módulo por vez |

Estrutura (`test/`):

- `health/`, `auth/`, `products/`, `purchases/`: scripts por módulo (23 testes, um por operação + status documentado).
- `data/`: dados de teste em arquivos JSON (payloads, ids).
- `helpers/`: funções reutilizáveis (`auth.js` login, `http.js` requisições, `schema.js` validação de schema, `data.js`, `env.js`, `hooks.js`).

Observações: os testes criam dados na base em memória (um usuário e uma compra por execução, com baixa de estoque); reinicie a API para voltar ao seed. `GET /health` não tem schema no Swagger, então valida apenas status e estrutura do exemplo.

## Pipeline (GitHub Actions)

O workflow [`.github/workflows/tests.yml`](.github/workflows/tests.yml) roda em todo pull request para a `main` (ao abrir, reabrir ou receber novos commits): clona o projeto, instala as dependências, inicia a API, aguarda `GET /health` a cada 1 segundo e executa `npm test`. A `main` está protegida: só recebe código via PR e o check **Testes automatizados (npm test)** é obrigatório, então um PR com testes falhando não pode ser mesclado (a regra vale também para administradores).

### Evidência: PR com testes falhando

O [PR #2](https://github.com/jlateles/compras-api/pull/2) foi aberto de propósito com um bug (o preço do produto passou a ser devolvido como texto, em desacordo com o schema do Swagger). A pipeline falhou e o botão de merge ficou bloqueado.

1. PR aberto com o check obrigatório falhando:

   ![PR com check falhando](evidencias/pipeline-pr-falhando/01-pr-aberto-com-check-falhando.jpg)

2. Botão "Merge pull request" desabilitado:

   ![Merge bloqueado](evidencias/pipeline-pr-falhando/02-merge-bloqueado.jpg)

3. Log da execução: o schema detecta `must be number` e o processo termina com `exit code 1`:

   ![Log da pipeline](evidencias/pipeline-pr-falhando/03-log-da-pipeline-falha.jpg)

## Testes de performance (K6)

Scripts em `k6/` (helpers em `k6/helpers`, operações em `k6/scenarios`, entrada em `k6/main.js`). Cobrem o fluxo principal (2xx) de cada operação, uma de cada vez, com **50 VUs**, **ramp-up de 5 s** (+20 s sustentados) e **threshold p(95) < 200 ms** por operação. Os dados vêm dos mesmos JSON de `test/data/`.

```bash
npm run perf   # sobe a API na porta 3100 (estoque x100), roda o k6 e gera o relatório
```

Saídas: `k6/reports/relatorio-k6.html` (relatório HTML) e `k6/reports/resumo.json`. O estoque ampliado vem da variável opcional `SEED_STOCK_MULTIPLIER` (padrão 1), usada para o teste de compras não esgotar o estoque.

**Resultado (execução local, ~4 min, 8.300 requisições, 0% de erro, 100% dos checks):**

| Operação | p95 | Limite 200 ms |
|---|---|---|
| GET /health | 4,0 ms | ✅ |
| GET /products | 6,2 ms | ✅ |
| GET /products/{id} | 7,0 ms | ✅ |
| POST /purchases | 8,5 ms | ✅ |
| GET /purchases | 29,2 ms | ✅ |
| GET /purchases/{id} | 6,7 ms | ✅ |
| POST /auth/login | **780,8 ms** | ❌ |
| POST /auth/register | **888,8 ms** | ❌ |

**Insights**
- Seis das oito operações ficaram muito abaixo do limite (p95 entre 4 e 29 ms), sem nenhum erro.
- Login e cadastro estouraram o limite em ~4x. Ambos usam `bcrypt` síncrono (`hashSync`/`compareSync`), que ocupa a thread única do Node: com 50 usuários simultâneos as requisições formam fila, e a latência média (~600 ms) passa a ser quase só espera.
- `GET /purchases` é a mais lenta entre as leves (29 ms) porque a lista do usuário cresce a cada compra feita durante o teste.
- Caminho de melhoria: usar o `bcrypt` nativo (que roda em thread pool, fora da thread principal) ou reduzir o custo do hash. O `bcryptjs` em JS puro continua usando a thread principal, mesmo na versão assíncrona.

## Notas finais

- O `JWT_SECRET` padrão serve apenas para desenvolvimento; defina outro fora dele.
- Senhas são armazenadas com hash (bcrypt).
- Um usuário só enxerga as próprias compras (compra de outro usuário retorna 404).
