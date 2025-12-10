# Redux Store Setup

This directory contains the Redux store configuration for managing employees and HR managers in the HRMony application.

## Structure

```
store/
├── index.ts              # Store configuration and root state types
├── hooks.ts              # Typed Redux hooks (useAppDispatch, useAppSelector)
├── ReduxProvider.tsx     # Redux Provider component for Next.js
└── slices/
    ├── employeesSlice.ts    # Employee management slice (shared)
    └── hrManagersSlice.ts   # HR Manager management slice (admin only)
```

## Features

### Employees Slice
- **Shared between Admin and HR Manager roles**
- Manages employee data, filters, pagination
- Actions:
  - `fetchEmployees` - Fetch list of employees with pagination and filters
  - `fetchEmployeeById` - Fetch single employee details
  - `createEmployee` - Create new employee
  - `updateEmployee` - Update existing employee
  - `deleteEmployee` - Delete employee
  - `bulkImportEmployees` - Bulk import from file
  - `setSelectedEmployee` - Set currently selected employee
  - `setFilters` - Update filter criteria
  - `clearFilters` - Clear all filters
  - `setCurrentPage` - Change pagination page
  - `setPageSize` - Change items per page

### HR Managers Slice
- **Admin role only**
- Manages HR manager data, filters, pagination
- Actions:
  - `fetchHRManagers` - Fetch list of HR managers
  - `fetchHRManagerById` - Fetch single HR manager details
  - `createHRManager` - Create new HR manager
  - `updateHRManager` - Update existing HR manager
  - `deleteHRManager` - Delete HR manager
  - `updateHRManagerPermissions` - Update HR manager permissions
  - `setSelectedHRManager` - Set currently selected HR manager
  - `setFilters` - Update filter criteria
  - `clearFilters` - Clear all filters
  - `setCurrentPage` - Change pagination page
  - `setPageSize` - Change items per page

## Usage

### 1. Import typed hooks

```tsx
import { useAppDispatch, useAppSelector } from '@/store/hooks';
```

### 2. Use in components

```tsx
"use client";

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchEmployees, setFilters, createEmployee } from '@/store/slices/employeesSlice';
import { useEffect } from 'react';

export default function EmployeeList() {
  const dispatch = useAppDispatch();
  const { employees, isLoading, error, filters } = useAppSelector((state) => state.employees);

  useEffect(() => {
    dispatch(fetchEmployees({ page: 1, pageSize: 10, filters }));
  }, [dispatch, filters]);

  const handleCreateEmployee = async (employeeData) => {
    try {
      await dispatch(createEmployee(employeeData)).unwrap();
      // Success - employee created
    } catch (error) {
      // Handle error
      console.error('Failed to create employee:', error);
    }
  };

  return (
    <div>
      {isLoading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
      {employees.map(employee => (
        <div key={employee.id}>{employee.name}</div>
      ))}
    </div>
  );
}
```

### 3. For HR Managers (Admin only)

```tsx
"use client";

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchHRManagers, createHRManager } from '@/store/slices/hrManagersSlice';

export default function HRManagerList() {
  const dispatch = useAppDispatch();
  const { hrManagers, isLoading } = useAppSelector((state) => state.hrManagers);

  useEffect(() => {
    dispatch(fetchHRManagers({ page: 1, pageSize: 10 }));
  }, [dispatch]);

  // ... rest of component
}
```

## API Integration

All async thunks in the slices currently have placeholder implementations. To connect to your backend API:

1. **Update the async thunks** in `employeesSlice.ts` and `hrManagersSlice.ts`
2. **Replace TODO comments** with actual API calls using `apiClient` from `@/lib/api`
3. **Handle API responses** according to your backend structure

Example:

```typescript
export const fetchEmployees = createAsyncThunk(
  'employees/fetchEmployees',
  async (params?: { page?: number; pageSize?: number; filters?: EmployeeFilters }) => {
    const response = await apiClient.get('/employees', { 
      params: {
        page: params?.page,
        pageSize: params?.pageSize,
        ...params?.filters
      }
    });
    return {
      employees: response.data.data, // Adjust based on your API response structure
      totalCount: response.data.total,
    };
  }
);
```

## State Structure

### Employees State
```typescript
{
  employees: Employee[];
  selectedEmployee: Employee | null;
  filters: EmployeeFilters;
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  pageSize: number;
}
```

### HR Managers State
```typescript
{
  hrManagers: HRManager[];
  selectedHRManager: HRManager | null;
  filters: HRManagerFilters;
  isLoading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  pageSize: number;
}
```

## Optimistic Updates

Both slices support optimistic updates for better UX:

```tsx
// Optimistically add employee before API call completes
dispatch(addEmployeeOptimistic(newEmployee));
dispatch(createEmployee(employeeData));

// If API fails, you can handle rollback in the error handler
```

## Type Safety

All Redux actions and state are fully typed. Use the exported types:

```typescript
import type { Employee, CreateEmployeeDto, UpdateEmployeeDto } from '@/types/employee.types';
import type { HRManager, CreateHRManagerDto } from '@/types/hrManager.types';
```


