# Geração de Update Set XML

## Contexto

O `now-sdk pack` gera um ZIP com vários XMLs separados. O ServiceNow **não aceita ZIP** no "Import Update Set from XML" — exige um único arquivo XML no formato nativo de update set. Além disso, o SDK cria um `sys_app` próprio mesmo com `scope: global`, então é preciso filtrar apenas o XML do flow e corrigir o `sys_scope`.

## Problemas encontrados

| Problema | Causa | Solução |
|----------|-------|---------|
| ServiceNow rejeita o ZIP | Import espera XML puro | Extrair e reempacotar manualmente |
| `sys_app` indesejado | SDK sempre cria uma aplicação | Ignorar `scope/` e `sys_module/`, `sys_script/` no ZIP |
| Flow ficou sem scope | `sys_scope` com sys_id do PDI não resolve em outra instância | Substituir por `global` |
| Campo `application` em branco no update set | Não foi preenchido na geração | Adicionar `<application display_value="Global">global</application>` |

## Estrutura do ZIP gerado pelo `now-sdk pack`

```
target/alpar_flows_0_0_1.zip
├── scope/
│   └── sys_app_*.xml          ← NÃO USAR — cria aplicação nova
├── update/
│   ├── sys_hub_flow_*.xml     ← USAR — o flow em si
│   ├── sys_module_*.xml       ← NÃO USAR — módulos de navegação do SDK
│   ├── sys_script_*.xml       ← NÃO USAR — scripts do exemplo gerado pelo init
│   └── sys_script_client_*.xml← NÃO USAR — scripts do exemplo gerado pelo init
└── package_inventory.csv
```

## Formato correto do update set XML

O ServiceNow espera:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<unload unload_date="YYYY-MM-DD HH:MM:SS">

  <!-- 1. O update set em si -->
  <sys_remote_update_set action="INSERT_OR_UPDATE">
    <sys_id>SYS_ID_DO_UPDATE_SET</sys_id>
    <application display_value="Global">global</application>
    <name>Nome do Update Set</name>
    <description>Descrição</description>
    <state>loaded</state>
    <sys_created_by>admin</sys_created_by>
    <sys_created_on>DATA</sys_created_on>
    ...
  </sys_remote_update_set>

  <!-- 2. Um sys_update_xml por registro — payload é o XML do record escapado -->
  <sys_update_xml action="INSERT_OR_UPDATE">
    <sys_id>SYS_ID_UNICO</sys_id>
    <name>sys_hub_flow_XXXX</name>
    <payload>&lt;record_update&gt;...&lt;/record_update&gt;</payload>
    <remote_update_set>SYS_ID_DO_UPDATE_SET</remote_update_set>
    <type>Flow</type>
    ...
  </sys_update_xml>

</unload>
```

**Regras do payload:**
- O conteúdo do `<payload>` é o XML do arquivo original com todos os caracteres escapados: `&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`, `"` → `&quot;`
- **Não usar CDATA** — o ServiceNow não aceita bem

**Regras do `sys_scope` dentro do payload:**
- Substituir `<sys_scope display_value="global">SYS_ID_DO_SDK</sys_scope>` por `<sys_scope display_value="Global">global</sys_scope>`
- O valor `global` é reconhecido pelo ServiceNow como o identificador literal da aplicação Global

## Script PowerShell para gerar o XML

```powershell
# Roda a partir de C:\Pipo\Local\servicenow-flow

# 1. Build + pack
now-sdk build
now-sdk pack

# 2. Extrair o ZIP
Expand-Archive -Path "target\alpar_flows_0_0_1.zip" -DestinationPath "target\extracted" -Force

# 3. Gerar o update set XML
$flowFile = Get-Item "target\extracted\update\sys_hub_flow_*.xml"
$date = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$updateSetSysId = "a1b2c3d4e5f647a8b9c0d1e2f3a4b5c6"  # fixo para ser idempotente

# Ler o flow XML e corrigir o sys_scope
$payload = (Get-Content $flowFile.FullName -Raw).Trim()
$payload = $payload -replace '<sys_scope display_value="global">.*?</sys_scope>', '<sys_scope display_value="Global">global</sys_scope>'

# Escapar para colocar dentro do <payload>
$escapedPayload = $payload -replace '&', '&amp;' `
                            -replace '<', '&lt;'  `
                            -replace '>', '&gt;'  `
                            -replace '"', '&quot;'

$entryId = [System.Guid]::NewGuid().ToString("N")
$name    = [System.IO.Path]::GetFileNameWithoutExtension($flowFile.Name)

$xml = @"
<?xml version="1.0" encoding="UTF-8"?>
<unload unload_date="$date">
  <sys_remote_update_set action="INSERT_OR_UPDATE">
    <sys_id>$updateSetSysId</sys_id>
    <application display_value="Global">global</application>
    <description>Flow: Catalog Manager Approval and Task - Global Scope</description>
    <name>Alpar Flows - Catalog Approval and Task</name>
    <origin_sys_id/>
    <parent/>
    <release_date/>
    <state>loaded</state>
    <sys_created_by>admin</sys_created_by>
    <sys_created_on>$date</sys_created_on>
    <sys_updated_by>admin</sys_updated_by>
    <sys_updated_on>$date</sys_updated_on>
  </sys_remote_update_set>
  <sys_update_xml action="INSERT_OR_UPDATE">
    <sys_id>$entryId</sys_id>
    <action>INSERT_OR_UPDATE</action>
    <name>$name</name>
    <payload>$escapedPayload</payload>
    <remote_update_set>$updateSetSysId</remote_update_set>
    <sys_created_by>admin</sys_created_by>
    <sys_created_on>$date</sys_created_on>
    <sys_updated_by>admin</sys_updated_by>
    <sys_updated_on>$date</sys_updated_on>
    <type>Flow</type>
    <update_set/>
  </sys_update_xml>
</unload>
"@

$out = "target\alpar_flows_update_set.xml"
[System.IO.File]::WriteAllText($out, $xml, [System.Text.Encoding]::UTF8)

# Validar
$xdoc = New-Object System.Xml.XmlDocument
$xdoc.Load((Resolve-Path $out))
Write-Output "OK — $([Math]::Round((Get-Item $out).Length/1KB,1)) KB"
```

## Como importar no ServiceNow

1. **System Update Sets → Retrieved Update Sets**
2. Clica em **Import Update Set from XML**
3. Faz upload do `target/alpar_flows_update_set.xml`
4. O update set aparece com nome **"Alpar Flows - Catalog Approval and Task"** e application **Global**
5. Abre o update set → **Preview** → **Commit**

## Ciclo completo para atualizar o flow

```powershell
# Editar o flow em src/fluent/flows/catalog-approval-and-task.now.ts
# Depois:

now-sdk build
now-sdk pack
Remove-Item "target\extracted" -Recurse -Force -ErrorAction SilentlyContinue
Expand-Archive -Path "target\alpar_flows_0_0_1.zip" -DestinationPath "target\extracted" -Force
# Rodar o script de geração do XML acima
# Importar o XML no ServiceNow
```
