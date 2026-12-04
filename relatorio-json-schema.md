# Relatório – Conformidade das respostas com o JSON Schema (Swagger)

- **Data:** 2026-12-04
- **API:** http://localhost:3000
- **Fonte dos schemas:** `src/docs/swagger.json` (OpenAPI 3.0.3)
- **Escopo:** somente validação do corpo da resposta contra o JSON Schema de cada operação (verbo + endpoint) em cada status code documentado. Nenhuma outra técnica de teste foi aplicada.
- **Validador:** Ajv (JSON Schema) + ajv-formats.

## Evidências

- **Vídeo da execução completa:** [evidencias/video-testes-json-schema.webm](evidencias/video-testes-json-schema.webm)
- **Print do resumo final:** [evidencias/resumo.png](evidencias/resumo.png)
- **Print de cada teste:** pasta [evidencias/screenshots](evidencias/screenshots) (T01.png a T23.png), também embutidos no detalhamento abaixo.

As requisições foram executadas ao vivo contra a API durante a gravação; a página exibida no vídeo e nos prints é montada a partir das respostas reais recebidas.

## 1. Resumo

| Resultado | Qtde |
|---|---|
| PASSOU | 22 |
| FALHOU | 0 |
| INCONCLUSIVO | 1 |
| **Total de testes** | **23** |

## 2. Testes executados

| ID | Operação | Status esperado | Cenário | Status recebido | Resultado |
|---|---|---|---|---|---|
| T01 | GET /health | 200 | Health check | 200 | INCONCLUSIVO |
| T02 | POST /auth/register | 201 | Cadastro válido | 201 | PASSOU |
| T03 | POST /auth/register | 400 | Cadastro com dados inválidos | 400 | PASSOU |
| T04 | POST /auth/register | 409 | Cadastro com e-mail já existente | 409 | PASSOU |
| T05 | POST /auth/login | 200 | Login válido (Ana) | 200 | PASSOU |
| T06 | POST /auth/login | 400 | Login sem senha | 400 | PASSOU |
| T07 | POST /auth/login | 401 | Login com senha errada | 401 | PASSOU |
| T08 | GET /products | 200 | Lista de produtos | 200 | PASSOU |
| T09 | GET /products | 401 | Lista de produtos sem token | 401 | PASSOU |
| T10 | GET /products/{id} | 200 | Produto existente (id 1) | 200 | PASSOU |
| T11 | GET /products/{id} | 400 | Id não numérico | 400 | PASSOU |
| T12 | GET /products/{id} | 401 | Sem token | 401 | PASSOU |
| T13 | GET /products/{id} | 404 | Produto inexistente (id 9999) | 404 | PASSOU |
| T14 | POST /purchases | 201 | Compra válida | 201 | PASSOU |
| T15 | POST /purchases | 400 | Compra sem itens | 400 | PASSOU |
| T16 | POST /purchases | 401 | Compra sem token | 401 | PASSOU |
| T17 | POST /purchases | 422 | Compra de produto esgotado (id 7) | 422 | PASSOU |
| T18 | GET /purchases | 200 | Lista de compras do usuário | 200 | PASSOU |
| T19 | GET /purchases | 401 | Lista de compras sem token | 401 | PASSOU |
| T20 | GET /purchases/{id} | 200 | Compra existente (id 6) | 200 | PASSOU |
| T21 | GET /purchases/{id} | 400 | Id não numérico | 400 | PASSOU |
| T22 | GET /purchases/{id} | 401 | Sem token | 401 | PASSOU |
| T23 | GET /purchases/{id} | 404 | Compra inexistente (id 9999) | 404 | PASSOU |

## 3. Detalhamento

### T01 – GET /health → 200 (INCONCLUSIVO)

**Cenário:** Health check

**1) Requisição enviada**
```json
GET /health

```

**2) JSON Schema esperado**
_Não há schema definido no Swagger para este status._ Apenas exemplo:
```json
{
  "status": "ok",
  "uptime": 12.3
}
```

**3) JSON recebido (status 200)**
```json
{
  "status": "ok",
  "uptime": 5249.5954493
}
```

**4) Possíveis erros identificados**
- Não foi possível validar: resposta documentada sem schema (apenas exemplo)

**Print:** [evidencias/screenshots/T01.png](evidencias/screenshots/T01.png)

![T01](evidencias/screenshots/T01.png)

---

### T02 – POST /auth/register → 201 (PASSOU)

**Cenário:** Cadastro válido

**1) Requisição enviada**
```json
POST /auth/register
Content-Type: application/json

{
  "name": "Maria Teste",
  "email": "maria1796414347058@teste.com",
  "password": "Senha@123",
  "address": "Rua A, 10 - Belo Horizonte/MG"
}
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "name": {
      "type": "string",
      "example": "Ana Silva"
    },
    "email": {
      "type": "string",
      "example": "ana@teste.com"
    },
    "address": {
      "type": "string",
      "nullable": true,
      "example": "Rua das Flores, 100 - São Paulo/SP"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido (status 201)**
```json
{
  "id": 6,
  "name": "Maria Teste",
  "email": "maria1796414347058@teste.com",
  "address": "Rua A, 10 - Belo Horizonte/MG",
  "createdAt": "2026-12-04T19:59:09.085Z"
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T02.png](evidencias/screenshots/T02.png)

![T02](evidencias/screenshots/T02.png)

---

### T03 – POST /auth/register → 400 (PASSOU)

**Cenário:** Cadastro com dados inválidos

**1) Requisição enviada**
```json
POST /auth/register
Content-Type: application/json

{
  "name": "",
  "email": "invalido",
  "password": "123"
}
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 400)**
```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "Dados inválidos",
    "details": [
      "name é obrigatório",
      "email inválido",
      "password deve ter no mínimo 6 caracteres"
    ]
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T03.png](evidencias/screenshots/T03.png)

![T03](evidencias/screenshots/T03.png)

---

### T04 – POST /auth/register → 409 (PASSOU)

**Cenário:** Cadastro com e-mail já existente

**1) Requisição enviada**
```json
POST /auth/register
Content-Type: application/json

{
  "name": "Ana Silva",
  "email": "ana@teste.com",
  "password": "Senha@123"
}
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 409)**
```json
{
  "error": {
    "code": "CONFLICT",
    "message": "E-mail já cadastrado"
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T04.png](evidencias/screenshots/T04.png)

![T04](evidencias/screenshots/T04.png)

---

### T05 – POST /auth/login → 200 (PASSOU)

**Cenário:** Login válido (Ana)

**1) Requisição enviada**
```json
POST /auth/login
Content-Type: application/json

{
  "email": "ana@teste.com",
  "password": "Senha@123"
}
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "token": {
      "type": "string"
    },
    "tokenType": {
      "type": "string",
      "example": "Bearer"
    },
    "expiresIn": {
      "type": "string",
      "example": "1h"
    },
    "user": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer",
          "example": 1
        },
        "name": {
          "type": "string",
          "example": "Ana Silva"
        },
        "email": {
          "type": "string",
          "example": "ana@teste.com"
        },
        "address": {
          "type": "string",
          "nullable": true,
          "example": "Rua das Flores, 100 - São Paulo/SP"
        },
        "createdAt": {
          "type": "string",
          "format": "date-time"
        }
      }
    }
  }
}
```

**3) JSON recebido (status 200)**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....<assinatura omitida>",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": {
    "id": 1,
    "name": "Ana Silva",
    "email": "ana@teste.com",
    "address": "Rua das Flores, 100 - São Paulo/SP",
    "createdAt": "2026-12-04T18:31:42.875Z"
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T05.png](evidencias/screenshots/T05.png)

![T05](evidencias/screenshots/T05.png)

---

### T06 – POST /auth/login → 400 (PASSOU)

**Cenário:** Login sem senha

**1) Requisição enviada**
```json
POST /auth/login
Content-Type: application/json

{
  "email": "ana@teste.com"
}
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 400)**
```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "email e password são obrigatórios"
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T06.png](evidencias/screenshots/T06.png)

![T06](evidencias/screenshots/T06.png)

---

### T07 – POST /auth/login → 401 (PASSOU)

**Cenário:** Login com senha errada

**1) Requisição enviada**
```json
POST /auth/login
Content-Type: application/json

{
  "email": "ana@teste.com",
  "password": "errada"
}
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 401)**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Credenciais inválidas"
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T07.png](evidencias/screenshots/T07.png)

![T07](evidencias/screenshots/T07.png)

---

### T08 – GET /products → 200 (PASSOU)

**Cenário:** Lista de produtos

**1) Requisição enviada**
```json
GET /products
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....<assinatura omitida>
```

**2) JSON Schema esperado**
```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer",
        "example": 1
      },
      "name": {
        "type": "string",
        "example": "Arroz 5kg"
      },
      "description": {
        "type": "string",
        "example": "Arroz branco tipo 1"
      },
      "price": {
        "type": "number",
        "example": 28.9
      },
      "stock": {
        "type": "integer",
        "example": 100
      }
    }
  }
}
```

**3) JSON recebido (status 200)**
```json
[
  {
    "id": 1,
    "name": "Arroz 5kg",
    "description": "Arroz branco tipo 1",
    "price": 28.9,
    "stock": 94
  },
  {
    "id": 2,
    "name": "Feijão 1kg",
    "description": "Feijão carioca",
    "price": 8.5,
    "stock": 147
  },
  {
    "id": 3,
    "name": "Café 500g",
    "description": "Café torrado e moído",
    "price": 18.75,
    "stock": 77
  },
  {
    "id": 4,
    "name": "Leite 1L",
    "description": "Leite integral",
    "price": 5.2,
    "stock": 194
  },
  {
    "id": 5,
    "name": "Azeite 500ml",
    "description": "Azeite extra virgem",
    "price": 39.9,
    "stock": 40
  },
  {
    "id": 6,
    "name": "Macarrão 500g",
    "description": "Espaguete",
    "price": 6.3,
    "stock": 116
  },
  {
    "id": 7,
    "name": "Produto Esgotado",
    "description": "Usado para testar estoque zerado",
    "price": 10,
    "stock": 0
  }
]
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T08.png](evidencias/screenshots/T08.png)

![T08](evidencias/screenshots/T08.png)

---

### T09 – GET /products → 401 (PASSOU)

**Cenário:** Lista de produtos sem token

**1) Requisição enviada**
```json
GET /products

```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 401)**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Token não informado. Use \"Authorization: Bearer <token>\""
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T09.png](evidencias/screenshots/T09.png)

![T09](evidencias/screenshots/T09.png)

---

### T10 – GET /products/{id} → 200 (PASSOU)

**Cenário:** Produto existente (id 1)

**1) Requisição enviada**
```json
GET /products/1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....<assinatura omitida>
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "name": {
      "type": "string",
      "example": "Arroz 5kg"
    },
    "description": {
      "type": "string",
      "example": "Arroz branco tipo 1"
    },
    "price": {
      "type": "number",
      "example": 28.9
    },
    "stock": {
      "type": "integer",
      "example": 100
    }
  }
}
```

**3) JSON recebido (status 200)**
```json
{
  "id": 1,
  "name": "Arroz 5kg",
  "description": "Arroz branco tipo 1",
  "price": 28.9,
  "stock": 94
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T10.png](evidencias/screenshots/T10.png)

![T10](evidencias/screenshots/T10.png)

---

### T11 – GET /products/{id} → 400 (PASSOU)

**Cenário:** Id não numérico

**1) Requisição enviada**
```json
GET /products/abc
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....<assinatura omitida>
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 400)**
```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "id deve ser numérico"
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T11.png](evidencias/screenshots/T11.png)

![T11](evidencias/screenshots/T11.png)

---

### T12 – GET /products/{id} → 401 (PASSOU)

**Cenário:** Sem token

**1) Requisição enviada**
```json
GET /products/1

```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 401)**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Token não informado. Use \"Authorization: Bearer <token>\""
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T12.png](evidencias/screenshots/T12.png)

![T12](evidencias/screenshots/T12.png)

---

### T13 – GET /products/{id} → 404 (PASSOU)

**Cenário:** Produto inexistente (id 9999)

**1) Requisição enviada**
```json
GET /products/9999
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....<assinatura omitida>
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 404)**
```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Produto não encontrado"
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T13.png](evidencias/screenshots/T13.png)

![T13](evidencias/screenshots/T13.png)

---

### T14 – POST /purchases → 201 (PASSOU)

**Cenário:** Compra válida

**1) Requisição enviada**
```json
POST /purchases
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....<assinatura omitida>
Content-Type: application/json

{
  "items": [
    {
      "productId": 1,
      "quantity": 2
    },
    {
      "productId": 3,
      "quantity": 1
    }
  ],
  "deliveryAddress": "Rua das Flores, 100 - São Paulo/SP"
}
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "userId": {
      "type": "integer",
      "example": 1
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer"
          },
          "name": {
            "type": "string"
          },
          "unitPrice": {
            "type": "number"
          },
          "quantity": {
            "type": "integer"
          },
          "subtotal": {
            "type": "number"
          }
        }
      }
    },
    "total": {
      "type": "number",
      "example": 83.3
    },
    "deliveryAddress": {
      "type": "string"
    },
    "status": {
      "type": "string",
      "example": "PAGA"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido (status 201)**
```json
{
  "id": 6,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "name": "Arroz 5kg",
      "unitPrice": 28.9,
      "quantity": 2,
      "subtotal": 57.8
    },
    {
      "productId": 3,
      "name": "Café 500g",
      "unitPrice": 18.75,
      "quantity": 1,
      "subtotal": 18.75
    }
  ],
  "total": 76.55,
  "deliveryAddress": "Rua das Flores, 100 - São Paulo/SP",
  "status": "PAGA",
  "createdAt": "2026-12-04T19:59:32.198Z"
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T14.png](evidencias/screenshots/T14.png)

![T14](evidencias/screenshots/T14.png)

---

### T15 – POST /purchases → 400 (PASSOU)

**Cenário:** Compra sem itens

**1) Requisição enviada**
```json
POST /purchases
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....<assinatura omitida>
Content-Type: application/json

{
  "items": []
}
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 400)**
```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "items deve ser uma lista com ao menos um produto"
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T15.png](evidencias/screenshots/T15.png)

![T15](evidencias/screenshots/T15.png)

---

### T16 – POST /purchases → 401 (PASSOU)

**Cenário:** Compra sem token

**1) Requisição enviada**
```json
POST /purchases
Content-Type: application/json

{
  "items": [
    {
      "productId": 1,
      "quantity": 1
    }
  ]
}
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 401)**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Token não informado. Use \"Authorization: Bearer <token>\""
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T16.png](evidencias/screenshots/T16.png)

![T16](evidencias/screenshots/T16.png)

---

### T17 – POST /purchases → 422 (PASSOU)

**Cenário:** Compra de produto esgotado (id 7)

**1) Requisição enviada**
```json
POST /purchases
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....<assinatura omitida>
Content-Type: application/json

{
  "items": [
    {
      "productId": 7,
      "quantity": 1
    }
  ]
}
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 422)**
```json
{
  "error": {
    "code": "UNPROCESSABLE",
    "message": "Não foi possível concluir a compra",
    "details": [
      "Estoque insuficiente para \"Produto Esgotado\" (disponível: 0, solicitado: 1)"
    ]
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T17.png](evidencias/screenshots/T17.png)

![T17](evidencias/screenshots/T17.png)

---

### T18 – GET /purchases → 200 (PASSOU)

**Cenário:** Lista de compras do usuário

**1) Requisição enviada**
```json
GET /purchases
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....<assinatura omitida>
```

**2) JSON Schema esperado**
```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer",
        "example": 1
      },
      "userId": {
        "type": "integer",
        "example": 1
      },
      "items": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "productId": {
              "type": "integer"
            },
            "name": {
              "type": "string"
            },
            "unitPrice": {
              "type": "number"
            },
            "quantity": {
              "type": "integer"
            },
            "subtotal": {
              "type": "number"
            }
          }
        }
      },
      "total": {
        "type": "number",
        "example": 83.3
      },
      "deliveryAddress": {
        "type": "string"
      },
      "status": {
        "type": "string",
        "example": "PAGA"
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    }
  }
}
```

**3) JSON recebido (status 200)**
```json
[
  {
    "id": 1,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "name": "Arroz 5kg",
        "unitPrice": 28.9,
        "quantity": 2,
        "subtotal": 57.8
      },
      {
        "productId": 2,
        "name": "Feijão 1kg",
        "unitPrice": 8.5,
        "quantity": 3,
        "subtotal": 25.5
      }
    ],
    "total": 83.3,
    "deliveryAddress": "Rua das Flores, 100 - São Paulo/SP",
    "status": "PAGA",
    "createdAt": "2026-12-04T18:31:42.912Z"
  },
  {
    "id": 2,
    "userId": 1,
    "items": [
      {
        "productId": 3,
        "name": "Café 500g",
        "unitPrice": 18.75,
        "quantity": 1,
        "subtotal": 18.75
      }
    ],
    "total": 18.75,
    "deliveryAddress": "Rua das Flores, 100 - São Paulo/SP",
    "status": "PAGA",
    "createdAt": "2026-12-04T18:31:42.912Z"
  },
  {
    "id": 4,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "name": "Arroz 5kg",
        "unitPrice": 28.9,
        "quantity": 2,
        "subtotal": 57.8
      },
      {
        "productId": 3,
        "name": "Café 500g",
        "unitPrice": 18.75,
        "quantity": 1,
        "subtotal": 18.75
      }
    ],
    "total": 76.55,
    "deliveryAddress": "Rua das Flores, 100 - São Paulo/SP",
    "status": "PAGA",
    "createdAt": "2026-12-04T18:33:17.463Z"
  },
  {
    "id": 5,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "name": "Arroz 5kg",
        "unitPrice": 28.9,
        "quantity": 2,
        "subtotal": 57.8
      },
      {
        "productId": 3,
        "name": "Café 500g",
        "unitPrice": 18.75,
        "quantity": 1,
        "subtotal": 18.75
      }
    ],
    "total": 76.55,
    "deliveryAddress": "Rua das Flores, 100 - São Paulo/SP",
    "status": "PAGA",
    "createdAt": "2026-12-04T19:57:37.558Z"
  },
  {
    "id": 6,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "name": "Arroz 5kg",
        "unitPrice": 28.9,
        "quantity": 2,
        "subtotal": 57.8
      },
      {
        "productId": 3,
        "name": "Café 500g",
        "unitPrice": 18.75,
        "quantity": 1,
        "subtotal": 18.75
      }
    ],
    "total": 76.55,
    "deliveryAddress": "Rua das Flores, 100 - São Paulo/SP",
    "status": "PAGA",
    "createdAt": "2026-12-04T19:59:32.198Z"
  }
]
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T18.png](evidencias/screenshots/T18.png)

![T18](evidencias/screenshots/T18.png)

---

### T19 – GET /purchases → 401 (PASSOU)

**Cenário:** Lista de compras sem token

**1) Requisição enviada**
```json
GET /purchases

```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 401)**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Token não informado. Use \"Authorization: Bearer <token>\""
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T19.png](evidencias/screenshots/T19.png)

![T19](evidencias/screenshots/T19.png)

---

### T20 – GET /purchases/{id} → 200 (PASSOU)

**Cenário:** Compra existente (id 6)

**1) Requisição enviada**
```json
GET /purchases/6
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....<assinatura omitida>
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer",
      "example": 1
    },
    "userId": {
      "type": "integer",
      "example": 1
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer"
          },
          "name": {
            "type": "string"
          },
          "unitPrice": {
            "type": "number"
          },
          "quantity": {
            "type": "integer"
          },
          "subtotal": {
            "type": "number"
          }
        }
      }
    },
    "total": {
      "type": "number",
      "example": 83.3
    },
    "deliveryAddress": {
      "type": "string"
    },
    "status": {
      "type": "string",
      "example": "PAGA"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido (status 200)**
```json
{
  "id": 6,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "name": "Arroz 5kg",
      "unitPrice": 28.9,
      "quantity": 2,
      "subtotal": 57.8
    },
    {
      "productId": 3,
      "name": "Café 500g",
      "unitPrice": 18.75,
      "quantity": 1,
      "subtotal": 18.75
    }
  ],
  "total": 76.55,
  "deliveryAddress": "Rua das Flores, 100 - São Paulo/SP",
  "status": "PAGA",
  "createdAt": "2026-12-04T19:59:32.198Z"
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T20.png](evidencias/screenshots/T20.png)

![T20](evidencias/screenshots/T20.png)

---

### T21 – GET /purchases/{id} → 400 (PASSOU)

**Cenário:** Id não numérico

**1) Requisição enviada**
```json
GET /purchases/abc
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....<assinatura omitida>
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 400)**
```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "id deve ser numérico"
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T21.png](evidencias/screenshots/T21.png)

![T21](evidencias/screenshots/T21.png)

---

### T22 – GET /purchases/{id} → 401 (PASSOU)

**Cenário:** Sem token

**1) Requisição enviada**
```json
GET /purchases/6

```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 401)**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Token não informado. Use \"Authorization: Bearer <token>\""
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T22.png](evidencias/screenshots/T22.png)

![T22](evidencias/screenshots/T22.png)

---

### T23 – GET /purchases/{id} → 404 (PASSOU)

**Cenário:** Compra inexistente (id 9999)

**1) Requisição enviada**
```json
GET /purchases/9999
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....<assinatura omitida>
```

**2) JSON Schema esperado**
```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "object",
      "properties": {
        "code": {
          "type": "string",
          "example": "BAD_REQUEST"
        },
        "message": {
          "type": "string",
          "example": "Dados inválidos"
        },
        "details": {
          "type": "array",
          "items": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

**3) JSON recebido (status 404)**
```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Compra não encontrada"
  }
}
```

**4) Possíveis erros identificados**
- Nenhum. O corpo da resposta está em conformidade com o schema.

**Print:** [evidencias/screenshots/T23.png](evidencias/screenshots/T23.png)

![T23](evidencias/screenshots/T23.png)

---

## 4. Erros e observações consolidados

- **T01 (GET /health 200):** Não foi possível validar: resposta documentada sem schema (apenas exemplo)
