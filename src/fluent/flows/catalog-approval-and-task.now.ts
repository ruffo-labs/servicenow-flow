import '@servicenow/sdk/global'
import { Flow, wfa, trigger, action } from '@servicenow/sdk/automation'

Flow(
  {
    $id: Now.ID['catalog_approval_and_task_flow'],
    name: 'Catalog - Manager Approval and Task',
    description: 'Requests approval from the requested_for manager, then opens a catalog task with the same assignment group and short description.',
    runAs: 'system',
    flowPriority: 'MEDIUM',
  },
  wfa.trigger(
    trigger.application.serviceCatalog,
    { $id: Now.ID['catalog_approval_task_trigger'] },
    { run_flow_in: 'background' }
  ),
  (params) => {
    // 1. Look up the manager of the requested_for user via dot-walk on sys_user
    const managerLookup = wfa.action(
      action.core.lookUpRecord,
      { $id: Now.ID['lookup_manager'] },
      {
        table: 'sys_user',
        conditions: `sys_id=${wfa.dataPill(params.trigger.request_item.requested_for.manager, 'string')}`,
        if_multiple_records_are_found_action: 'use_first_record',
      }
    )

    // 2. Look up the assignment_group record — needed to pass as a reference in TemplateValue
    const groupLookup = wfa.action(
      action.core.lookUpRecord,
      { $id: Now.ID['lookup_assignment_group'] },
      {
        table: 'sys_user_group',
        conditions: `sys_id=${wfa.dataPill(params.trigger.request_item.assignment_group, 'string')}`,
        if_multiple_records_are_found_action: 'use_first_record',
      }
    )

    // 3. Ask for approval from the manager — blocks until approved / rejected / expired (5 days)
    const approval = wfa.action(
      action.core.askForApproval,
      { $id: Now.ID['manager_approval'] },
      {
        record: wfa.dataPill(params.trigger.request_item, 'reference'),
        table: 'sc_req_item',
        approval_reason: 'Manager approval required before fulfillment.',
        approval_conditions: wfa.approvalRules({
          conditionType: 'OR',
          ruleSets: [{
            action: 'Approves',
            conditionType: 'AND',
            rules: [[{
              ruleType: 'Any',
              users: [`${wfa.dataPill(managerLookup.Record.sys_id, 'string')}`],
              groups: [],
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

    // 4. Approved → create catalog task with same short_description and assignment_group
    wfa.flowLogic.if(
      {
        $id: Now.ID['check_approved'],
        condition: `${wfa.dataPill(approval.approval_state, 'choice')}=approved`,
      },
      () => {
        wfa.action(
          action.core.createCatalogTask,
          { $id: Now.ID['create_fulfillment_task'] },
          {
            ah_requested_item: wfa.dataPill(params.trigger.request_item, 'reference'),
            // Template literal forces string type — required for dynamic text fields in createCatalogTask
            ah_short_description: `${wfa.dataPill(params.trigger.request_item.short_description, 'string')}`,
            // groupLookup.Record is a proper reference type accepted by TemplateValue
            ah_fields: TemplateValue({
              assignment_group: wfa.dataPill(groupLookup.Record, 'reference'),
            }),
            ah_wait: false,
          }
        )
      }
    )

    // 5. Rejected / expired → log and let the flow end naturally
    wfa.flowLogic.else(
      { $id: Now.ID['approval_rejected'] },
      () => {
        wfa.action(
          action.core.log,
          { $id: Now.ID['log_rejection'] },
          {
            log_level: 'warn',
            log_message: `Request ${wfa.dataPill(params.trigger.request_item.number, 'string')} rejected or expired.`,
          }
        )
      }
    )
  }
)
