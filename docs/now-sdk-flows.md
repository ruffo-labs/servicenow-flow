# now-sdk — Criação de Flows

## Instalação

SDK instalado globalmente em:
```
C:\Users\arthu\AppData\Local\pi-node\current\node_modules\@servicenow\sdk
```

Versão: `@servicenow/sdk v4.7.2`  
CLI: `now-sdk`

## Comandos principais

```bash
now-sdk init        # Inicializa o projeto (cria now.config.json, estrutura de pastas)
now-sdk auth        # Configura autenticação na instância
now-sdk build       # Compila arquivos .now.ts → XML
now-sdk pack        # Empacota em ZIP com update set XML
now-sdk install     # Faz deploy direto na instância
now-sdk download    # Baixa metadados da instância
now-sdk transform   # Converte XMLs de flows existentes para Fluent code
```

## Estrutura do Projeto

```
src/
  fluent/
    flows/          ← arquivos de flow (.now.ts)
    actions/        ← custom actions
    subflows/       ← subflows reutilizáveis
    generated/
      keys.ts       ← mapeamento sys_id (gerado pelo build, commitar no git)
now.config.json     ← config do projeto (scope, nome, scopeId)
```

## Estrutura de um Flow

```typescript
import { Flow, wfa, trigger, action } from "@servicenow/sdk/automation";

Flow(
  {
    $id: Now.ID["meu_flow_id"],
    name: "Nome do Flow",
    description: "...",
    runAs: "system",         // ou "user"
    flowPriority: "MEDIUM",  // LOW | MEDIUM | HIGH
    flowVariables: {},       // variáveis internas tipadas
    stages: {},              // estágios de progresso (opcional)
  },
  wfa.trigger(trigger.record.created, { $id: Now.ID["trigger_id"] }, {
    table: "nome_da_tabela",
    condition: "campo=valor",
    run_flow_in: "background",
  }),
  (params) => {
    // corpo do flow
  }
);
```

## Tipos de Trigger

| Família   | Trigger                    | Descrição                      |
|-----------|----------------------------|---------------------------------|
| Record    | `trigger.record.created`   | Registro criado                |
| Record    | `trigger.record.updated`   | Registro atualizado            |
| Record    | `trigger.record.createdOrUpdated` | Criado ou atualizado    |
| Scheduled | `trigger.scheduled.daily`  | Agendado diário                |
| Scheduled | `trigger.scheduled.weekly` | Semanal                        |
| Scheduled | `trigger.scheduled.repeat` | Repetição customizada          |
| App       | `trigger.application.serviceCatalog` | Catálogo de serviços  |
| App       | `trigger.application.inboundEmail`   | E-mail recebido       |

## Actions principais (49+ disponíveis)

```typescript
action.core.createRecord        // Criar registro
action.core.updateRecord        // Atualizar registro
action.core.lookUpRecord        // Buscar registro
action.core.lookUpRecords       // Buscar múltiplos
action.core.deleteRecord        // Deletar registro
action.core.askForApproval      // Pedir aprovação
action.core.sendEmail           // Enviar e-mail
action.core.createTask          // Criar task
action.core.waitForCondition    // Aguardar condição
action.core.log                 // Log
```

## Flow Logic

```typescript
// Condicional
wfa.if(condicao, () => { /* ... */ });
wfa.elseIf(outraCondicao, () => { /* ... */ });
wfa.else(() => { /* ... */ });

// Loop
wfa.forEach(arrayDataPill, (item) => { /* ... */ });

// Paralelo
wfa.doInParallel(() => { /* ... */ });

// Erro
wfa.tryCatch(() => { /* ... */ }, () => { /* tratamento */ });

// Variáveis
wfa.setFlowVariables({ chave: valor });
```

## Data Pills

```typescript
wfa.dataPill(params.trigger.current, "reference")  // referência ao registro que trigou
wfa.dataPill(params.trigger.current.field, "string") // campo específico
```

## Deploy via Update Set

### Fluxo completo

```bash
now-sdk build   # Compila → gera XML em metadata/
now-sdk pack    # Cria ZIP em target/ com update set XML
now-sdk install # Deploy direto (ou importar o ZIP manualmente)
```

### Deploy CI/CD (sem interação)

```bash
# Basic Auth
export SN_SDK_NODE_ENV=SN_SDK_CI_INSTALL
export SN_SDK_AUTH_TYPE=basic
export SN_SDK_INSTANCE_URL=https://sua-instancia.service-now.com
export SN_SDK_USER=usuario
export SN_SDK_USER_PWD=senha
now-sdk install
```

## Documentação interna do SDK

```
C:\Users\arthu\AppData\Local\pi-node\current\node_modules\@servicenow\sdk\docs\
```

Principais guias:
- `wfa-flow-guide.md` — guia completo de flows
- `wfa-trigger-guide.md` — triggers
- `wfa-flow-actions-guide.md` — actions (49+)
- `wfa-flow-logic-guide.md` — if/else, forEach, parallel
- `ci-integration.md` — CI/CD e frozen keys
