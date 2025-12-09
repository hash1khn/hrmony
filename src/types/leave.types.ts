// Leave Type Types
export interface LeaveType {
  id: number;
  name: string;
  annual_allowance?: number;
  requires_approval?: boolean;
  carry_forward?: boolean;
  max_consecutive_days?: number;
  organization_id: number;
  created_at: string;
  updated_at: string;
  _count?: {
    leaves: number;
    leave_policies: number;
  };
}

export interface CreateLeaveTypeDto {
  name: string;
  annual_allowance?: number;
  requires_approval?: boolean;
  carry_forward?: boolean;
  max_consecutive_days?: number;
}

export interface UpdateLeaveTypeDto {
  name?: string;
  annual_allowance?: number;
  requires_approval?: boolean;
  carry_forward?: boolean;
  max_consecutive_days?: number;
}

// Leave Policy Types
export type SandwichMode = 'company_default' | 'always_apply' | 'never_apply';

export interface LeavePolicy {
  id: number;
  leave_type_id: number;
  max_carry_forward?: number;
  encashable?: boolean;
  sandwich_enabled?: boolean;
  sandwich_min_days?: number;
  sandwich_mode?: SandwichMode;
  exclude_from_sandwich?: boolean;
  organization_id: number;
  created_at: string;
  updated_at: string;
  leave_types?: LeaveType;
}

export interface CreateLeavePolicyDto {
  leave_type_id: number;
  max_carry_forward?: number;
  encashable?: boolean;
  sandwich_enabled?: boolean;
  sandwich_min_days?: number;
  sandwich_mode?: SandwichMode;
  exclude_from_sandwich?: boolean;
}

export interface UpdateLeavePolicyDto {
  leave_type_id?: number;
  max_carry_forward?: number;
  encashable?: boolean;
  sandwich_enabled?: boolean;
  sandwich_min_days?: number;
  sandwich_mode?: SandwichMode;
  exclude_from_sandwich?: boolean;
}

// Combined type for frontend display (Leave Policy with Leave Type info)
export interface LeavePolicyWithType extends LeavePolicy {
  leave_types: LeaveType;
}

