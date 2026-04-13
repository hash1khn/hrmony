# Leave Policy & Leave Types API Integration Guide

This guide provides comprehensive instructions for integrating the Leave Policy and Leave Types APIs into your frontend React application.

## Table of Contents
1. [API Endpoints Overview](#api-endpoints-overview)
2. [Authentication](#authentication)
3. [TypeScript Types](#typescript-types)
4. [Custom Hooks](#custom-hooks)
5. [Component Integration](#component-integration)
6. [Error Handling](#error-handling)
7. [Complete Example](#complete-example)

---








## API Endpoints Overview

### Base URL
```
http://localhost:8080/api/organization
```

### Leave Types Endpoints

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/leave-type/create` | ADMIN | Create a new leave type |
| GET | `/leave-type/all` | ADMIN, HR_MANAGER, EMPLOYEE | Get all leave types |
| GET | `/leave-type/one/:id` | ADMIN, HR_MANAGER, EMPLOYEE | Get leave type by ID |
| PUT | `/leave-type/update/:id` | ADMIN | Update leave type |
| DELETE | `/leave-type/delete/:id` | ADMIN | Delete leave type |

### Leave Policies Endpoints

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/leave-policy/create` | ADMIN | Create a new leave policy |
| GET | `/leave-policy/all` | ADMIN, HR_MANAGER, EMPLOYEE | Get all leave policies |
| GET | `/leave-policy/one/:id` | ADMIN, HR_MANAGER, EMPLOYEE | Get leave policy by ID |
| PUT | `/leave-policy/update/:id` | ADMIN | Update leave policy |
| DELETE | `/leave-policy/delete/:id` | ADMIN | Delete leave policy |

---

## Authentication

All endpoints require Bearer token authentication. Include the token in the Authorization header:

```typescript
Authorization: Bearer <your_jwt_token>
```

---

## TypeScript Types

Create these types in your frontend project (e.g., `types/leave.types.ts`):

```typescript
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

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedApiResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
```

---

## Custom Hooks

### 1. useLeaveTypes Hook

Create `hooks/useLeaveTypes.ts`:

```typescript
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
const API_ENDPOINT = `${API_BASE_URL}/organization/leave-type`;

interface UseLeaveTypesReturn {
  leaveTypes: LeaveType[];
  isLoading: boolean;
  error: string | null;
  fetchLeaveTypes: () => Promise<void>;
  createLeaveType: (data: CreateLeaveTypeDto) => Promise<LeaveType>;
  updateLeaveType: (id: number, data: UpdateLeaveTypeDto) => Promise<LeaveType>;
  deleteLeaveType: (id: number) => Promise<void>;
}

export function useLeaveTypes(): UseLeaveTypesReturn {
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get auth token (adjust based on your auth implementation)
  const getAuthToken = () => {
    // Example: Get from localStorage, context, or cookie
    return localStorage.getItem('auth_token') || '';
  };

  const fetchLeaveTypes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const response = await axios.get<ApiResponse<LeaveType[]>>(
        `${API_ENDPOINT}/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setLeaveTypes(response.data.data);
      } else {
        throw new Error(response.data.message || 'Failed to fetch leave types');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch leave types';
      setError(errorMessage);
      console.error('Error fetching leave types:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createLeaveType = useCallback(async (data: CreateLeaveTypeDto): Promise<LeaveType> => {
    setIsLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const response = await axios.post<ApiResponse<LeaveType>>(
        `${API_ENDPOINT}/create`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        const newLeaveType = response.data.data;
        setLeaveTypes((prev) => [...prev, newLeaveType]);
        return newLeaveType;
      } else {
        throw new Error(response.data.message || 'Failed to create leave type');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to create leave type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateLeaveType = useCallback(async (
    id: number,
    data: UpdateLeaveTypeDto
  ): Promise<LeaveType> => {
    setIsLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const response = await axios.put<ApiResponse<LeaveType>>(
        `${API_ENDPOINT}/update/${id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        const updatedLeaveType = response.data.data;
        setLeaveTypes((prev) =>
          prev.map((lt) => (lt.id === id ? updatedLeaveType : lt))
        );
        return updatedLeaveType;
      } else {
        throw new Error(response.data.message || 'Failed to update leave type');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update leave type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteLeaveType = useCallback(async (id: number): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const response = await axios.delete<ApiResponse<void>>(
        `${API_ENDPOINT}/delete/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setLeaveTypes((prev) => prev.filter((lt) => lt.id !== id));
      } else {
        throw new Error(response.data.message || 'Failed to delete leave type');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete leave type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaveTypes();
  }, [fetchLeaveTypes]);

  return {
    leaveTypes,
    isLoading,
    error,
    fetchLeaveTypes,
    createLeaveType,
    updateLeaveType,
    deleteLeaveType,
  };
}
```

### 2. useLeavePolicies Hook

Create `hooks/useLeavePolicies.ts`:

```typescript
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
const API_ENDPOINT = `${API_BASE_URL}/organization/leave-policy`;

interface UseLeavePoliciesReturn {
  leavePolicies: LeavePolicyWithType[];
  isLoading: boolean;
  error: string | null;
  fetchLeavePolicies: () => Promise<void>;
  createLeavePolicy: (data: CreateLeavePolicyDto) => Promise<LeavePolicyWithType>;
  updateLeavePolicy: (id: number, data: UpdateLeavePolicyDto) => Promise<LeavePolicyWithType>;
  deleteLeavePolicy: (id: number) => Promise<void>;
}

export function useLeavePolicies(): UseLeavePoliciesReturn {
  const [leavePolicies, setLeavePolicies] = useState<LeavePolicyWithType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAuthToken = () => {
    return localStorage.getItem('auth_token') || '';
  };

  const fetchLeavePolicies = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const response = await axios.get<ApiResponse<LeavePolicyWithType[]>>(
        `${API_ENDPOINT}/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setLeavePolicies(response.data.data);
      } else {
        throw new Error(response.data.message || 'Failed to fetch leave policies');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to fetch leave policies';
      setError(errorMessage);
      console.error('Error fetching leave policies:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createLeavePolicy = useCallback(async (
    data: CreateLeavePolicyDto
  ): Promise<LeavePolicyWithType> => {
    setIsLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const response = await axios.post<ApiResponse<LeavePolicyWithType>>(
        `${API_ENDPOINT}/create`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        const newPolicy = response.data.data;
        setLeavePolicies((prev) => [...prev, newPolicy]);
        return newPolicy;
      } else {
        throw new Error(response.data.message || 'Failed to create leave policy');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to create leave policy';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateLeavePolicy = useCallback(async (
    id: number,
    data: UpdateLeavePolicyDto
  ): Promise<LeavePolicyWithType> => {
    setIsLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const response = await axios.put<ApiResponse<LeavePolicyWithType>>(
        `${API_ENDPOINT}/update/${id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        const updatedPolicy = response.data.data;
        setLeavePolicies((prev) =>
          prev.map((lp) => (lp.id === id ? updatedPolicy : lp))
        );
        return updatedPolicy;
      } else {
        throw new Error(response.data.message || 'Failed to update leave policy');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update leave policy';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteLeavePolicy = useCallback(async (id: number): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const response = await axios.delete<ApiResponse<void>>(
        `${API_ENDPOINT}/delete/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setLeavePolicies((prev) => prev.filter((lp) => lp.id !== id));
      } else {
        throw new Error(response.data.message || 'Failed to delete leave policy');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete leave policy';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeavePolicies();
  }, [fetchLeavePolicies]);

  return {
    leavePolicies,
    isLoading,
    error,
    fetchLeavePolicies,
    createLeavePolicy,
    updateLeavePolicy,
    deleteLeavePolicy,
  };
}
```

---

## Component Integration

### Updated AddPolicyModal Component

The key changes needed:

1. **Two-step creation**: First create Leave Type, then create Leave Policy
2. **Use API hooks** instead of local state
3. **Handle loading and error states**

Here's the updated component structure:

```typescript
// In AddPolicyModal component
import { useLeaveTypes, useLeavePolicies } from '@/hooks';

export default function AddPolicyModal({ isOpen, onClose, onAddPolicy, existingPolicies = [] }: AddPolicyModalProps) {
  const { toast } = useToast();
  const { createLeaveType, leaveTypes, isLoading: leaveTypesLoading } = useLeaveTypes();
  const { createLeavePolicy, isLoading: policiesLoading } = useLeavePolicies();
  
  const [formData, setFormData] = useState({
    // ... existing form data
  });

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Step 1: Create Leave Type
      const leaveTypeData: CreateLeaveTypeDto = {
        name: formData.name.trim(),
        annual_allowance: parseInt(formData.days),
        carry_forward: parseInt(formData.carryOver) > 0,
        requires_approval: true, // Default or from form
      };

      const newLeaveType = await createLeaveType(leaveTypeData);

      // Step 2: Create Leave Policy
      const leavePolicyData: CreateLeavePolicyDto = {
        leave_type_id: newLeaveType.id,
        max_carry_forward: parseInt(formData.carryOver) || undefined,
        sandwich_enabled: formData.sandwichEnabled && !formData.excludeFromSandwich,
        sandwich_min_days: formData.sandwichEnabled && !formData.excludeFromSandwich && formData.sandwichMinDays.trim() 
          ? parseInt(formData.sandwichMinDays) 
          : undefined,
        sandwich_mode: formData.sandwichEnabled && !formData.excludeFromSandwich 
          ? formData.sandwichMode 
          : undefined,
        exclude_from_sandwich: formData.excludeFromSandwich,
      };

      const newPolicy = await createLeavePolicy(leavePolicyData);

      // Transform to frontend format and call callback
      const policyForFrontend = {
        id: newPolicy.id,
        name: newPolicy.leave_types.name,
        days: newPolicy.leave_types.annual_allowance || 0,
        carryOver: newPolicy.max_carry_forward || 0,
        description: `${newPolicy.leave_types.name} policy`,
        sandwichEnabled: newPolicy.sandwich_enabled,
        sandwichMinDays: newPolicy.sandwich_min_days,
        sandwichMode: newPolicy.sandwich_mode,
        excludeFromSandwich: newPolicy.exclude_from_sandwich,
      };

      await onAddPolicy(policyForFrontend);
      
      toast({
        title: "Policy Added Successfully",
        description: `${policyForFrontend.name} policy has been created with ${policyForFrontend.days} days allocation.`,
      });
      
      handleClose();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create policy. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ... rest of component
}
```

### Updated OrganizationSetup Component

Key changes:

1. **Replace local state with API hooks**
2. **Fetch data on component mount**
3. **Handle loading and error states**

```typescript
// In OrganizationSetup component
import { useLeavePolicies } from '@/hooks/useLeavePolicies';

export default function OrganizationSetup() {
  const { toast } = useToast();
  
  // Replace local state with API hook
  const {
    leavePolicies: apiLeavePolicies,
    isLoading: leavePoliciesLoading,
    error: leavePoliciesError,
    fetchLeavePolicies,
    deleteLeavePolicy,
  } = useLeavePolicies();

  // Transform API data to frontend format
  const leavePolicies = apiLeavePolicies.map((policy) => ({
    id: policy.id,
    name: policy.leave_types?.name || 'Unknown',
    days: policy.leave_types?.annual_allowance || 0,
    carryOver: policy.max_carry_forward || 0,
    description: `${policy.leave_types?.name || 'Unknown'} policy`,
    sandwichEnabled: policy.sandwich_enabled,
    sandwichMinDays: policy.sandwich_min_days,
    sandwichMode: policy.sandwich_mode,
    excludeFromSandwich: policy.exclude_from_sandwich,
  }));

  const addLeavePolicy = async (policyData: {
    name: string;
    days: number;
    carryOver: number;
    description: string;
    sandwichEnabled?: boolean;
    sandwichMinDays?: number;
    sandwichMode?: 'company_default' | 'always_apply' | 'never_apply';
    excludeFromSandwich?: boolean;
  }) => {
    // This will be handled by the modal's handleSubmit
    // Just refresh the list
    await fetchLeavePolicies();
  };

  const handleDeletePolicy = async (policyId: number) => {
    try {
      await deleteLeavePolicy(policyId);
      toast({
        title: "Policy Deleted",
        description: "Leave policy has been removed successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete policy",
        variant: "destructive",
      });
    }
  };

  // ... rest of component
}
```

---

## Error Handling

### Common Error Scenarios

1. **401 Unauthorized**: Token expired or invalid
   - Solution: Redirect to login or refresh token

2. **403 Forbidden**: User doesn't have ADMIN role
   - Solution: Show error message, hide admin-only features

3. **400 Bad Request**: Validation errors
   - Solution: Display field-specific error messages

4. **404 Not Found**: Resource doesn't exist
   - Solution: Show "not found" message, refresh list

5. **500 Server Error**: Backend issue
   - Solution: Show generic error, log for debugging

### Error Handling Example

```typescript
const handleApiError = (error: any) => {
  if (error.response) {
    switch (error.response.status) {
      case 401:
        // Handle unauthorized
        router.push('/login');
        break;
      case 403:
        toast({
          title: "Access Denied",
          description: "You don't have permission to perform this action.",
          variant: "destructive",
        });
        break;
      case 400:
        const message = error.response.data?.message || 'Invalid request';
        toast({
          title: "Validation Error",
          description: message,
          variant: "destructive",
        });
        break;
      default:
        toast({
          title: "Error",
          description: error.response.data?.message || 'An error occurred',
          variant: "destructive",
        });
    }
  } else {
    toast({
      title: "Network Error",
      description: "Please check your internet connection.",
      variant: "destructive",
    });
  }
};
```

---

## Complete Example

### Request/Response Examples

#### Create Leave Type

**Request:**
```json
POST /api/organization/leave-type/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Annual Leave",
  "annual_allowance": 21,
  "requires_approval": true,
  "carry_forward": true,
  "max_consecutive_days": 10
}
```

**Response:**
```json
{
  "success": true,
  "message": "Leave type created successfully",
  "data": {
    "id": 1,
    "name": "Annual Leave",
    "annual_allowance": 21,
    "requires_approval": true,
    "carry_forward": true,
    "max_consecutive_days": 10,
    "organization_id": 1,
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z"
  }
}
```

#### Create Leave Policy

**Request:**
```json
POST /api/organization/leave-policy/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "leave_type_id": 1,
  "max_carry_forward": 5,
  "encashable": false,
  "sandwich_enabled": true,
  "sandwich_min_days": 2,
  "sandwich_mode": "always_apply",
  "exclude_from_sandwich": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Leave policy created successfully",
  "data": {
    "id": 1,
    "leave_type_id": 1,
    "max_carry_forward": 5,
    "encashable": false,
    "sandwich_enabled": true,
    "sandwich_min_days": 2,
    "sandwich_mode": "always_apply",
    "exclude_from_sandwich": false,
    "organization_id": 1,
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:00:00Z",
    "leave_types": {
      "id": 1,
      "name": "Annual Leave",
      "annual_allowance": 21,
      "requires_approval": true,
      "carry_forward": true,
      "max_consecutive_days": 10
    }
  }
}
```

#### Get All Leave Policies

**Request:**
```json
GET /api/organization/leave-policy/all
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Leave policies retrieved successfully",
  "data": [
    {
      "id": 1,
      "leave_type_id": 1,
      "max_carry_forward": 5,
      "sandwich_enabled": true,
      "sandwich_min_days": 2,
      "sandwich_mode": "always_apply",
      "exclude_from_sandwich": false,
      "leave_types": {
        "id": 1,
        "name": "Annual Leave",
        "annual_allowance": 21
      }
    }
  ]
}
```

---

## Important Notes

1. **Two-Step Creation**: Leave Types must be created before Leave Policies (policies reference leave types)

2. **Sandwich Mode Values**: Use exactly these values:
   - `"company_default"`
   - `"always_apply"`
   - `"never_apply"`

3. **Role Requirements**: Only users with ADMIN role can create/update/delete. Other roles can only view.

4. **Organization Scoping**: All operations are automatically scoped to the user's organization.

5. **Validation**: 
   - Leave type name must be unique within organization
   - Leave policy can only be created once per leave type
   - `max_carry_forward` cannot exceed `annual_allowance`

---

## Testing Checklist

- [ ] Create leave type successfully
- [ ] Create leave policy for existing leave type
- [ ] Fetch all leave policies
- [ ] Update leave policy
- [ ] Delete leave policy
- [ ] Handle validation errors
- [ ] Handle unauthorized access
- [ ] Handle network errors
- [ ] Loading states display correctly
- [ ] Error messages are user-friendly

---

## Support

For issues or questions:
1. Check API response messages for specific error details
2. Verify authentication token is valid
3. Ensure user has ADMIN role for write operations
4. Check network tab in browser DevTools for request/response details

