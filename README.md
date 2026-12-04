# Compras API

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

## Notas finais

- Não há testes automatizados (serão criados depois).
- O `JWT_SECRET` padrão serve apenas para desenvolvimento; defina outro fora dele.
- Senhas são armazenadas com hash (bcrypt).
- Um usuário só enxerga as próprias compras (compra de outro usuário retorna 404).
