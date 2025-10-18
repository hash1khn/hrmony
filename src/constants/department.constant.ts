export const DEPARTMENT_CONSTANTS = {
  // Department status
  STATUS: {
    ACTIVE: "active",
    INACTIVE: "inactive",
  },

  // Department roles
  ROLES: {
    ADMIN: "admin",
    HR_MANAGER: "hr_manager",
    EMPLOYEE: "employee",
  },

  // Department permissions
  PERMISSIONS: {
    CREATE: "create_department",
    READ: "read_department",
    UPDATE: "update_department",
    DELETE: "delete_department",
    MANAGE_EMPLOYEES: "manage_department_employees",
    MANAGE_JOBS: "manage_department_jobs",
  },

  // Department validation
  VALIDATION: {
    NAME_MIN_LENGTH: 2,
    NAME_MAX_LENGTH: 255,
    DESCRIPTION_MAX_LENGTH: 1000,
  },

  // Department messages
  MESSAGES: {
    SUCCESS: {
      DEPARTMENT_CREATED: "Department created successfully",
      DEPARTMENT_UPDATED: "Department updated successfully",
      DEPARTMENT_DELETED: "Department deleted successfully",
      DEPARTMENTS_RETRIEVED: "Departments retrieved successfully",
      DEPARTMENT_RETRIEVED: "Department retrieved successfully",
    },
    ERROR: {
      DEPARTMENT_NOT_FOUND: "Department not found",
      DEPARTMENT_ALREADY_EXISTS: "Department with this name already exists",
      DEPARTMENT_CREATE_FAILED: "Failed to create department",
      DEPARTMENT_UPDATE_FAILED: "Failed to update department",
      DEPARTMENT_DELETE_FAILED: "Failed to delete department",
      DEPARTMENT_HAS_EMPLOYEES: "Cannot delete department with employees",
      DEPARTMENT_HAS_JOBS: "Cannot delete department with active jobs",
      ORGANIZATION_NOT_FOUND: "Organization not found",
    },
  },

  // Department pagination
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100,
  },

  // Department search
  SEARCH: {
    MIN_QUERY_LENGTH: 1,
    MAX_QUERY_LENGTH: 100,
  },
} as const;

export const DEPARTMENT_EMPLOYMENT_STATUS = {
  EMPLOYED: "employed",
  TERMINATED: "terminated",
  ON_LEAVE: "on_leave",
  SUSPENDED: "suspended",
} as const;

export const DEPARTMENT_JOB_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  CLOSED: "closed",
  DRAFT: "draft",
} as const;

export const DEPARTMENT_EMPLOYMENT_TYPES = {
  FULL_TIME: "full_time",
  PART_TIME: "part_time",
  CONTRACT: "contract",
  INTERN: "intern",
  FREELANCE: "freelance",
} as const;
