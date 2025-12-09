export interface Organization {
  id: number;
  name: string;
  logo_url?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  plan_id?: number;
  created_at: string;
  updated_at?: string;
  _count?: {
    users: number;
    departments: number;
  };
}

export interface UpdateOrganizationDto {
  name?: string;
  logo_url?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  plan_id?: number;
}

export interface OrganizationResponse {
  data: Organization;
  status: number;
  message: string;
}

