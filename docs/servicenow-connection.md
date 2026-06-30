# ServiceNow Connection

## Autenticação

**Tipo:** Basic Authentication (HTTP Basic Auth)

Credenciais codificadas em Base64: `username:password`

```
Authorization: Basic <base64(SERVICENOW_USER:SERVICENOW_PASSWORD)>
```

## Variáveis de Ambiente

```env
SERVICENOW_INSTANCE=https://<instance>.service-now.com
SERVICENOW_USER=<usuario>
SERVICENOW_PASSWORD=<senha>
```

Carregadas via `dotenv`:
```javascript
require('dotenv').config();
```

## HTTP Client

Usa o `fetch` nativo do Node.js (>= 18). Sem axios ou bibliotecas externas.

## Estrutura do api-client

Baseado em `C:\Pipo\DEV\servicenow-catalog\utils\api-client.js`:

```javascript
const BASE_URL = `${process.env.SERVICENOW_INSTANCE}/api/1851835/ai_adapter_rest`;

function getAuthHeader() {
  const credentials = Buffer.from(
    `${process.env.SERVICENOW_USER}:${process.env.SERVICENOW_PASSWORD}`
  ).toString('base64');
  return `Basic ${credentials}`;
}

async function request(method, path, body = null) {
  const options = {
    method,
    headers: {
      Authorization: getAuthHeader(),
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, options);
  const data = await res.json();

  if (!res.ok || data.error) {
    const msg = data.error?.detail || data.error?.message || `HTTP ${res.status}`;
    throw new Error(`[${method} ${path}] ${msg}`);
  }

  return data.result;
}
```

## Endpoints disponíveis

| Método | Path                                 | Descrição                    |
|--------|--------------------------------------|------------------------------|
| GET    | `/{table}`                           | Consulta registros (com filtros) |
| POST   | `/{table}`                           | Cria registro                |
| PUT    | `/{table}/{sysId}`                   | Atualiza por sys_id          |
| PUT    | `/{table}/_?sysparm_query={query}`   | Atualiza por query           |

## Nota sobre o AI Bridge

O endpoint `/api/1851835/ai_adapter_rest` é um adaptador customizado que deve estar instalado na instância ServiceNow. Para este projeto de flows, usaremos a **Table API padrão** do ServiceNow via now-sdk (não o AI Bridge).
