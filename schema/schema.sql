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
CREATE TABLE public.attendances (
  id integer NOT NULL DEFAULT nextval('attendances_id_seq'::regclass),
  employee_id integer NOT NULL,
  date date NOT NULL CHECK (date <= CURRENT_DATE),
  check_in_time timestamp with time zone,
  check_out_time timestamp with time zone,
  status USER-DEFINED,
  notes text,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT attendances_pkey PRIMARY KEY (id),
  CONSTRAINT attendances_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES public.employees(user_id)
);
CREATE TABLE public.departments (
  id integer NOT NULL DEFAULT nextval('departments_id_seq'::regclass),
  name character varying NOT NULL CHECK (length(name::text) > 0),
  organization_id integer NOT NULL,
  created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT departments_pkey PRIMARY KEY (id),
  CONSTRAINT departments_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id)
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
CREATE TABLE public.leave_types (
  id integer NOT NULL DEFAULT nextval('leave_types_id_seq'::regclass),
  name character varying NOT NULL CHECK (length(name::text) > 0),
  organization_id integer NOT NULL,
  annual_allowance integer CHECK (annual_allowance >= 0),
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
CREATE TABLE public.plan_features (
  plan_id integer NOT NULL,
  feature_id integer NOT NULL,
  CONSTRAINT plan_features_pkey PRIMARY KEY (feature_id, plan_id),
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
  email character varying NOT NULL UNIQUE,
  password_hash character varying NOT NULL,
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
  CONSTRAINT users_pkey PRIMARY KEY (id),
  CONSTRAINT users_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id),
  CONSTRAINT users_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id)
);