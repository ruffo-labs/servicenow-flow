import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    approval_rejected: {
                        table: 'sys_hub_flow_logic_instance_v2'
                        id: 'af8701fdf2514d229b177d1fa81fe6b9'
                    }
                    bom_json: {
                        table: 'sys_module'
                        id: '16b1e368a40d475f96390f0eac0c0e7f'
                    }
                    br0: {
                        table: 'sys_script'
                        id: '54818e9d7055491fac29f94429c149c4'
                    }
                    catalog_approval_and_task_flow: {
                        table: 'sys_hub_flow'
                        id: '6afb037eac0040cf9db3883b67ef94aa'
                    }
                    catalog_approval_task_trigger: {
                        table: 'sys_hub_trigger_instance_v2'
                        id: 'a6d270907711495a9c06f8cafaa0ae34'
                    }
                    check_approved: {
                        table: 'sys_hub_flow_logic_instance_v2'
                        id: 'a5ea3d3e4cf343318deca34076d56770'
                    }
                    create_fulfillment_task: {
                        table: 'sys_hub_action_instance_v2'
                        id: 'ca60271ef291479ba315140cc55784e7'
                    }
                    cs0: {
                        table: 'sys_script_client'
                        id: 'fdcf4ac9bfad4024acd9b58621a1b896'
                    }
                    hw_approval: {
                        table: 'sys_hub_action_instance_v2'
                        id: 'a4b5c6d7e8f940a1b2c3d4e5f6a7b8c9'
                    }
                    hw_approval_and_task_flow: {
                        table: 'sys_hub_flow'
                        id: 'b1c2d3e4f5a647b8c9d0e1f2a3b4c5d6'
                    }
                    hw_approval_task_trigger: {
                        table: 'sys_hub_trigger_instance_v2'
                        id: 'e2f3a4b5c6d748e9f0a1b2c3d4e5f6a7'
                    }
                    hw_cancel_ritm: {
                        table: 'sys_hub_action_instance_v2'
                        id: 'e8f9a0b1c2d344e5f6a7b8c9d0e1f2a3'
                    }
                    hw_check_approved: {
                        table: 'sys_hub_flow_logic_instance_v2'
                        id: 'b5c6d7e8f9a041b2c3d4e5f6a7b8c9d0'
                    }
                    hw_create_task: {
                        table: 'sys_hub_action_instance_v2'
                        id: 'c6d7e8f9a0b142c3d4e5f6a7b8c9d0e1'
                    }
                    hw_lookup_hardware_group: {
                        table: 'sys_hub_action_instance_v2'
                        id: 'f3a4b5c6d7e849f0a1b2c3d4e5f6a7b8'
                    }
                    hw_rejected_cancel: {
                        table: 'sys_hub_flow_logic_instance_v2'
                        id: 'd7e8f9a0b1c243d4e5f6a7b8c9d0e1f2'
                    }
                    log_rejection: {
                        table: 'sys_hub_action_instance_v2'
                        id: '874133fffd17431da3be3b1bd4044156'
                    }
                    lookup_assignment_group: {
                        table: 'sys_hub_action_instance_v2'
                        id: 'cbc4922c4ea94a2aba3e435c532119fd'
                    }
                    lookup_manager: {
                        table: 'sys_hub_action_instance_v2'
                        id: '16a62cc37f734a87b6875b78d9c0b83f'
                    }
                    manager_approval: {
                        table: 'sys_hub_action_instance_v2'
                        id: '3c77d6134158453baa967b9e6b40a3e5'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: 'f01b6082986e415497be9b5183238ccc'
                    }
                    src_server_script_ts: {
                        table: 'sys_module'
                        id: '0be748b2297f49c3a98601ebf3253cae'
                    }
                }
            }
        }
    }
}
