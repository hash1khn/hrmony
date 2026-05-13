# Authentication Setup

This document describes the authentication system implemented in the HRMony frontend.

## Features Implemented




### 1. Authentication Context


- **File**: `src/contexts/AuthContext.tsx`
- Provides global authentication state management
- Handles login, signup, logout, and user state
- Automatically redirects users to appropriate dashboards based on their role

### 2. API Client

- **File**: `src/lib/api.ts`
- Handles all backend API communications
- Manages JWT token storage and authentication headers
- Provides methods for login, signup, and other API calls

### 3. Authentication Hooks

- **File**: `src/hooks/useAuth.ts`
- Custom hooks for authentication operations
- `useAuth()` - Main authentication context
- `useLogin()` - Login functionality with error handling
- `useSignup()` - Signup functionality with error handling

### 4. Authentication Guard

- **File**: `src/components/AuthGuard.tsx`
- Protects routes based on authentication status
- Supports role-based access control
- Redirects unauthorized users to login page

### 5. Updated Pages

- **Login Page**: `src/app/login/page.tsx`
  - Connected to backend API
  - Error handling and loading states
  - Form validation
- **Signup Page**: `src/app/signup/page.tsx`
  - Connected to backend API
  - Error handling and loading states
  - Form validation including password confirmation

### 6. Protected Dashboard Routes

All dashboard layouts now include authentication guards:

- **Super Admin**: `src/app/superadmin/layout.tsx`
- **Admin**: `src/app/admin/layout.tsx`
- **HR Manager**: `src/app/hr-manager/layout.tsx`
- **Employee**: `src/app/employee/layout.tsx`

## User Roles and Dashboard Routing

The system supports four user roles with automatic redirection:

1. **Super Admin** (`super_admin`) → `/superadmin`
2. **Admin** (`admin`) → `/admin`
3. **HR Manager** (`hr_manager`) → `/hr-manager`
4. **Employee** (`employee`) → `/employee`

## Environment Configuration

Create a `.env.local` file with the following variables:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001

# Supabase Configuration (if needed)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Backend Integration

The frontend connects to the existing NestJS backend with the following endpoints:

- **POST** `/auth/login` - User login
- **POST** `/auth/signup` - User registration

### Login Request Format

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Signup Request Format

```json
{
  "email": "user@example.com",
  "password": "password123",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+1234567890",
  "organization_name": "Company Name"
}
```

## Usage

### Using Authentication in Components

```tsx
import { useAuth } from "@/hooks/useAuth";

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      Welcome, {user?.first_name}!<button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Using Login Hook

```tsx
import { useLogin } from "@/hooks/useAuth";

function LoginForm() {
  const { login, isLoading } = useLogin();

  const handleSubmit = async (credentials) => {
    const result = await login(credentials);
    if (!result.success) {
      console.error(result.error);
    }
  };
}
```

## Security Features

1. **JWT Token Storage**: Tokens are stored in localStorage
2. **Automatic Token Attachment**: API client automatically includes tokens in requests
3. **Route Protection**: All dashboard routes are protected by authentication guards
4. **Role-Based Access**: Users can only access their assigned dashboard
5. **Automatic Redirects**: Unauthorized access attempts redirect to login page

## Error Handling

The system includes comprehensive error handling:

- Network errors
- Authentication failures
- Validation errors
- Backend API errors

All errors are displayed to users with appropriate messaging.
