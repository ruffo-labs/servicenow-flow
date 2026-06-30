# Pipo Local — ServiceNow Flow Creator

## Objetivo

Criar flows no ServiceNow via código (TypeScript/Fluent) usando o `now-sdk` e fazer deploy via update set.

## Stack

- **now-sdk** (`@servicenow/sdk v4.7.2`) — CLI para criar e deployar flows
- **Node.js >= 18** — fetch nativo
- **dotenv** — variáveis de ambiente

## Conexão ServiceNow

- Autenticação: **Basic Auth** (user:password em Base64)
- Ver detalhes: [docs/servicenow-connection.md](docs/servicenow-connection.md)
- Referência de implementação: `C:\Pipo\DEV\servicenow-catalog\utils\api-client.js`

## Flows

- Flows escritos em TypeScript com DSL Fluent do now-sdk
- Ver guia: [docs/now-sdk-flows.md](docs/now-sdk-flows.md)

## Variáveis de Ambiente

```env
SERVICENOW_INSTANCE=https://<instance>.service-now.com
SERVICENOW_USER=<usuario>
SERVICENOW_PASSWORD=<senha>
```

## Comandos principais

```bash
now-sdk build    # Compila .now.ts → XML
now-sdk pack     # Gera ZIP com update set
now-sdk install  # Deploy na instância
```
