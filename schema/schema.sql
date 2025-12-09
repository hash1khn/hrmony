-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.announcements (
  id integer NOT NULL DEFAULT nextval('announcements_id_seq'::regclass),
  title character varying NOT NULL CHECK (length(title::text) > 0),
  content text,
  organization_id integer NOT NULL,
  posted_by integer,
  posted_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  expires_at timestamp with time zone,
  status character varying,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  deleted_at timestamp with time zone,
  CONSTRAINT announcements_pkey PRIMARY KEY (id),
  CONSTRAINT announcements_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id),
  CONSTRAINT announcements_posted_by_fkey FOREIGN KEY (posted_by) REFERENCES public.users(id)
);
CREATE TABLE public.attendance_audit_logs (
  id integer NOT NULL DEFAULT nextval('attendance_audit_logs_id_seq'::regclass),
  attendance_id integer,
  changed_by integer,
  changed_at timestamp with time zone DEFAULT now(),
  old_values jsonb,
  new_values jsonb,
  reason text,
  CONSTRAINT attendance_audit_logs_pkey PRIMARY KEY (id),
  CONSTRAINT attendance_audit_logs_attendance_id_fkey FOREIGN KEY (attendance_id) REFERENCES public.attendances(id),
  CONSTRAINT attendance_audit_logs_changed_by_fkey FOREIGN KEY (changed_by) REFERENCES public.users(id)
);
CREATE TABLE public.attendance_summary (
  id integer NOT NULL DEFAULT nextval('attendance_summary_id_seq'::regclass),
  employee_id integer,
  month integer,
  year integer,
  present_days integer DEFAULT 0,
  absent_days integer DEFAULT 0,
  late_arrivals integer DEFAULT 0,
  half_days integer DEFAULT 0,
  overtime_hours numeric DEFAULT 0,
  updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT attendance_summary_pkey PRIMARY KEY (id),
  CONSTRAINT attendance_summary_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(user_id)
);
CREATE TABLE public.attendances (
  id integer NOT NULL DEFAULT nextval('attendances_id_seq'::regclass),
  employee_id integer NOT NULL,
  date date NOT NULL CHECK (date <= CURRENT_DATE),
  check_in_time timestamp with time zone,
  check_out_time timestamp with time zone,
  status USER-DEFINED,
  notes text,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  shift_id integer,
  late_minutes integer,
  updated_at timestamp with time zone DEFAULT now(),
  updated_by integer,
  CONSTRAINT attendances_pkey PRIMARY KEY (id),
  CONSTRAINT attendances_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id),
  CONSTRAINT attendances_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(user_id),
  CONSTRAINT attendances_shift_id_fkey FOREIGN KEY (shift_id) REFERENCES public.shifts(id)
);
CREATE TABLE public.departments (
  id integer NOT NULL DEFAULT nextval('departments_id_seq'::regclass),
  name character varying NOT NULL CHECK (length(name::text) > 0),
  organization_id integer NOT NULL,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  description text,
  CONSTRAINT departments_pkey PRIMARY KEY (id),
  CONSTRAINT departments_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id)
);
CREATE TABLE public.employee_documents (
  id integer NOT NULL DEFAULT nextval('employee_documents_id_seq'::regclass),
  employee_id integer,
  doc_type character varying,
  file_url text,
  uploaded_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT employee_documents_pkey PRIMARY KEY (id),
  CONSTRAINT employee_documents_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(user_id)
);
CREATE TABLE public.employee_penalties (
  id integer NOT NULL DEFAULT nextval('employee_penalties_id_seq'::regclass),
  employee_id integer NOT NULL,
  penalty_id integer NOT NULL,
  date_applied date DEFAULT CURRENT_DATE,
  remarks text,
  CONSTRAINT employee_penalties_pkey PRIMARY KEY (id),
  CONSTRAINT employee_penalties_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(user_id),
  CONSTRAINT employee_penalties_penalty_id_fkey FOREIGN KEY (penalty_id) REFERENCES public.penalties(id)
);
CREATE TABLE public.employee_shifts (
  id integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  employee_id integer NOT NULL,
  shift_id integer NOT NULL,
  effective_from date NOT NULL,
  effective_to date,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT employee_shifts_pkey PRIMARY KEY (id),
  CONSTRAINT employee_shifts_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(user_id),
  CONSTRAINT employee_shifts_shift_id_fkey FOREIGN KEY (shift_id) REFERENCES public.shifts(id)
);
CREATE TABLE public.employees (
  user_id integer NOT NULL,
  department_id integer,
  position character varying,
  hire_date date CHECK (hire_date <= CURRENT_DATE),
  salary numeric CHECK (salary >= 0::numeric),
  manager_id integer,
  ismanager boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  deleted_at timestamp with time zone,
  employment_status USER-DEFINED NOT NULL DEFAULT 'employed'::employment_status,
  CONSTRAINT employees_pkey PRIMARY KEY (user_id),
  CONSTRAINT employees_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id),
  CONSTRAINT employees_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id),
  CONSTRAINT employees_manager_id_fkey FOREIGN KEY (manager_id) REFERENCES public.users(id)
);
CREATE TABLE public.features (
  id integer NOT NULL DEFAULT nextval('features_id_seq'::regclass),
  name character varying NOT NULL UNIQUE CHECK (length(name::text) > 0),
  description text,
  CONSTRAINT features_pkey PRIMARY KEY (id)
);
CREATE TABLE public.holiday_departments (
  id integer NOT NULL DEFAULT nextval('holiday_departments_id_seq'::regclass),
  holiday_id integer NOT NULL,
  department_id integer NOT NULL,
  CONSTRAINT holiday_departments_pkey PRIMARY KEY (id),
  CONSTRAINT holiday_departments_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id),
  CONSTRAINT holiday_departments_holiday_id_fkey FOREIGN KEY (holiday_id) REFERENCES public.holidays(id)
);
CREATE TABLE public.holidays (
  id integer NOT NULL DEFAULT nextval('holidays_id_seq'::regclass),
  organization_id integer,
  name character varying,
  date date,
  is_public boolean DEFAULT true,
  CONSTRAINT holidays_pkey PRIMARY KEY (id),
  CONSTRAINT holidays_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id)
);
CREATE TABLE public.jobs (
  id integer NOT NULL DEFAULT nextval('jobs_id_seq'::regclass),
  title character varying NOT NULL CHECK (length(title::text) > 0),
  description text,
  organization_id integer NOT NULL,
  department_id integer,
  status USER-DEFINED DEFAULT 'open'::job_status,
  created_by integer,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  deleted_at timestamp with time zone,
  CONSTRAINT jobs_pkey PRIMARY KEY (id),
  CONSTRAINT jobs_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id),
  CONSTRAINT jobs_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id),
  CONSTRAINT jobs_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id)
);
CREATE TABLE public.leave_balances (
  id integer NOT NULL DEFAULT nextval('leave_balances_id_seq'::regclass),
  employee_id integer,
  leave_type_id integer,
  year integer,
  total_allocated integer,
  used integer DEFAULT 0,
  carried_forward integer DEFAULT 0,
  CONSTRAINT leave_balances_pkey PRIMARY KEY (id),
  CONSTRAINT leave_balances_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(user_id),
  CONSTRAINT leave_balances_leave_type_id_fkey FOREIGN KEY (leave_type_id) REFERENCES public.leave_types(id)
);
CREATE TABLE public.leave_policies (
  id integer NOT NULL DEFAULT nextval('leave_policies_id_seq'::regclass),
  organization_id integer,
  leave_type_id integer,
  max_carry_forward integer,
  encashable boolean DEFAULT false,
  sandwich_enabled boolean DEFAULT false,
  sandwich_min_days integer DEFAULT 0,
  sandwich_mode character varying DEFAULT 'company_default'::character varying CHECK (sandwich_mode::text = ANY (ARRAY['company_default'::character varying, 'always'::character varying, 'never'::character varying]::text[])),
  exclude_from_sandwich boolean DEFAULT false,
  CONSTRAINT leave_policies_pkey PRIMARY KEY (id),
  CONSTRAINT leave_policies_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id),
  CONSTRAINT leave_policies_leave_type_id_fkey FOREIGN KEY (leave_type_id) REFERENCES public.leave_types(id)
);
CREATE TABLE public.leave_types (
  id integer NOT NULL DEFAULT nextval('leave_types_id_seq'::regclass),
  name character varying NOT NULL CHECK (length(name::text) > 0),
  organization_id integer NOT NULL,
  annual_allowance integer CHECK (annual_allowance >= 0),
  requires_approval boolean DEFAULT true,
  carry_forward boolean DEFAULT false,
  max_consecutive_days integer,
  CONSTRAINT leave_types_pkey PRIMARY KEY (id),
  CONSTRAINT leave_types_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id)
);
CREATE TABLE public.leaves (
  id integer NOT NULL DEFAULT nextval('leaves_id_seq'::regclass),
  employee_id integer NOT NULL,
  leave_type_id integer,
  start_date date NOT NULL CHECK (start_date <= CURRENT_DATE),
  end_date date NOT NULL,
  status USER-DEFINED DEFAULT 'pending'::leave_status,
  approver_id integer,
  reason text,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  deleted_at timestamp with time zone,
  approved_by_manager boolean DEFAULT false,
  approved_by_hr boolean DEFAULT false,
  CONSTRAINT leaves_pkey PRIMARY KEY (id),
  CONSTRAINT leaves_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(user_id),
  CONSTRAINT leaves_leave_type_id_fkey FOREIGN KEY (leave_type_id) REFERENCES public.leave_types(id),
  CONSTRAINT leaves_approver_id_fkey FOREIGN KEY (approver_id) REFERENCES public.users(id)
);
CREATE TABLE public.organization_features (
  organization_id integer NOT NULL,
  feature_id integer NOT NULL,
  enabled boolean DEFAULT true CHECK (enabled = ANY (ARRAY[true, false])),
  CONSTRAINT organization_features_pkey PRIMARY KEY (organization_id, feature_id),
  CONSTRAINT organization_features_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id),
  CONSTRAINT organization_features_feature_id_fkey FOREIGN KEY (feature_id) REFERENCES public.features(id)
);
CREATE TABLE public.organizations (
  id integer NOT NULL DEFAULT nextval('organizations_id_seq'::regclass),
  name character varying NOT NULL CHECK (length(name::text) > 0),
  plan_id integer,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  status USER-DEFINED NOT NULL DEFAULT 'pending'::organization_status,
  address text,
  email character varying,
  phone character varying,
  website character varying,
  logo_url character varying,
  CONSTRAINT organizations_pkey PRIMARY KEY (id)
);
CREATE TABLE public.payrolls (
  id integer NOT NULL DEFAULT nextval('payrolls_id_seq'::regclass),
  employee_id integer NOT NULL,
  period_start date NOT NULL,
  period_end date NOT NULL,
  gross_salary numeric CHECK (gross_salary >= 0::numeric),
  deductions numeric CHECK (deductions >= 0::numeric),
  net_salary numeric CHECK (net_salary >= 0::numeric),
  paid_date date,
  status USER-DEFINED DEFAULT 'pending'::payroll_status,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  deleted_at timestamp with time zone,
  CONSTRAINT payrolls_pkey PRIMARY KEY (id),
  CONSTRAINT payrolls_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(user_id)
);
CREATE TABLE public.penalties (
  id integer NOT NULL DEFAULT nextval('penalties_id_seq'::regclass),
  organization_id integer NOT NULL,
  name character varying NOT NULL,
  description text,
  penalty_type character varying CHECK (penalty_type::text = ANY (ARRAY['deduction'::character varying, 'warning'::character varying, 'suspension'::character varying]::text[])),
  amount numeric CHECK (amount >= 0::numeric),
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT penalties_pkey PRIMARY KEY (id),
  CONSTRAINT penalties_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id)
);
CREATE TABLE public.plan_features (
  plan_id integer NOT NULL,
  feature_id integer NOT NULL,
  CONSTRAINT plan_features_pkey PRIMARY KEY (plan_id, feature_id),
  CONSTRAINT plan_features_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES public.plans(id),
  CONSTRAINT plan_features_feature_id_fkey FOREIGN KEY (feature_id) REFERENCES public.features(id)
);
CREATE TABLE public.plans (
  id integer NOT NULL DEFAULT nextval('plans_id_seq'::regclass),
  name character varying NOT NULL UNIQUE CHECK (length(name::text) > 0),
  description text,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT plans_pkey PRIMARY KEY (id)
);
CREATE TABLE public.shift_schedules (
  id integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  employee_id integer NOT NULL,
  shift_id integer NOT NULL,
  shift_date date NOT NULL CHECK (shift_date >= '2000-01-01'::date),
  reason text,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT shift_schedules_pkey PRIMARY KEY (id),
  CONSTRAINT shift_schedules_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(user_id),
  CONSTRAINT shift_schedules_shift_id_fkey FOREIGN KEY (shift_id) REFERENCES public.shifts(id)
);
CREATE TABLE public.shifts (
  id integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  organization_id integer NOT NULL,
  name character varying NOT NULL CHECK (length(name::text) > 0),
  start_time time with time zone NOT NULL,
  end_time time with time zone NOT NULL,
  break_minutes integer DEFAULT 0 CHECK (break_minutes >= 0),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  department_id integer,
  grace_time integer DEFAULT 10,
  effective_from date,
  effective_to date,
  CONSTRAINT shifts_pkey PRIMARY KEY (id),
  CONSTRAINT shifts_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id),
  CONSTRAINT shifts_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id)
);
CREATE TABLE public.tax_slabs (
  id integer NOT NULL DEFAULT nextval('tax_slabs_id_seq'::regclass),
  organization_id integer NOT NULL,
  min_income numeric NOT NULL,
  max_income numeric,
  tax_rate numeric NOT NULL CHECK (tax_rate >= 0::numeric),
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT tax_slabs_pkey PRIMARY KEY (id),
  CONSTRAINT tax_slabs_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id)
);
CREATE TABLE public.tickets (
  id integer NOT NULL DEFAULT nextval('tickets_id_seq'::regclass),
  employee_id integer NOT NULL,
  title character varying NOT NULL CHECK (length(title::text) > 0),
  description text,
  status USER-DEFINED DEFAULT 'open'::ticket_status,
  assigned_to integer,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  deleted_at timestamp with time zone,
  CONSTRAINT tickets_pkey PRIMARY KEY (id),
  CONSTRAINT tickets_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(user_id),
  CONSTRAINT tickets_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES public.users(id)
);
CREATE TABLE public.users (
  id integer NOT NULL DEFAULT nextval('users_id_seq'::regclass),
  role USER-DEFINED NOT NULL,
  organization_id integer,
  first_name character varying,
  last_name character varying,
  phone character varying,
  date_of_birth date CHECK (date_of_birth <= CURRENT_DATE),
  image_url character varying,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  deleted_at timestamp with time zone,
  created_by integer,
  auth_user_id uuid UNIQUE,
  account_status USER-DEFINED NOT NULL DEFAULT 'active'::account_status,
  is_completed boolean NOT NULL DEFAULT false,
  CONSTRAINT users_pkey PRIMARY KEY (id),
  CONSTRAINT users_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id),
  CONSTRAINT users_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id)
);