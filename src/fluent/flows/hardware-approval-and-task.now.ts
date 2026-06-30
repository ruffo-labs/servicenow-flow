import '@servicenow/sdk/global'
import { Flow, wfa, trigger, action } from '@servicenow/sdk/automation'

Flow(
  {
    $id: Now.ID['hw_approval_and_task_flow'],
    name: 'Catalog - Hardware Approval and Task',
    description: 'Requests approval from the Hardware group for catalog items. If approved, creates a catalog task for the Hardware group with the same short description. If rejected, cancels the request item (state = 7).',
    runAs: 'system',
    flowPriority: 'MEDIUM',
  },
  wfa.trigger(
    trigger.application.serviceCatalog,
    { $id: Now.ID['hw_approval_task_trigger'] },
    { run_flow_in: 'background' }
  ),
  (params) => {
    // 1. Look up the Hardware group record by its known sys_id
    const hwGroupLookup = wfa.action(
      action.core.lookUpRecord,
      { $id: Now.ID['hw_lookup_hardware_group'] },
      {
        table: 'sys_user_group',
        conditions: 'sys_id=8a5055c9c61122780043563ef53438e3',
        if_multiple_records_are_found_action: 'use_first_record',
      }
    )

    // 2. Ask for approval from the Hardware group — blocks until approved / rejected / expired (5 days)
    const approval = wfa.action(
      action.core.askForApproval,
      { $id: Now.ID['hw_approval'] },
      {
        record: wfa.dataPill(params.trigger.request_item, 'reference'),
        table: 'sc_req_item',
        approval_reason: 'Hardware group approval required before fulfillment.',
        approval_conditions: wfa.approvalRules({
          conditionType: 'OR',
          ruleSets: [{
            action: 'Approves',
            conditionType: 'AND',
            rules: [[{
              ruleType: 'Any',
              users: [],
              groups: [`${wfa.dataPill(hwGroupLookup.Record.sys_id, 'string')}`],
              manual: false,
            }]],
          }],
        }),
        due_date: wfa.approvalDueDate({
          action: 'reject',
          dateType: 'actual',
          date: '{}',
          duration: 5,
          durationType: 'days',
          daysSchedule: '',
        }),
      }
    )

    // 3. Approved → create catalog task for Hardware group with same short_description
    wfa.flowLogic.if(
      {
        $id: Now.ID['hw_check_approved'],
        condition: `${wfa.dataPill(approval.approval_state, 'choice')}=approved`,
      },
      () => {
        wfa.action(
          action.core.createCatalogTask,
          { $id: Now.ID['hw_create_task'] },
          {
            ah_requested_item: wfa.dataPill(params.trigger.request_item, 'reference'),
            // Template literal forces string type — required for dynamic text fields
            ah_short_description: `${wfa.dataPill(params.trigger.request_item.short_description, 'string')}`,
            // Pass Hardware group as a proper reference type
            ah_fields: TemplateValue({
              assignment_group: wfa.dataPill(hwGroupLookup.Record, 'reference'),
            }),
            ah_wait: false,
          }
        )
      }
    )

    // 4. Rejected / expired → cancel the request item (state = 7)
    wfa.flowLogic.else(
      { $id: Now.ID['hw_rejected_cancel'] },
      () => {
        wfa.action(
          action.core.updateRecord,
          { $id: Now.ID['hw_cancel_ritm'] },
          {
            table_name: 'sc_req_item',
            record: wfa.dataPill(params.trigger.request_item, 'reference'),
            values: TemplateValue({
              state: '7',
            }),
          }
        )
      }
    )
  }
)
