import { useAuth } from "./useAuth";
import { getRoleTheme, getThemeClasses, getThemeCSSVariables } from "@/lib/theme";

export const useTheme = () => {
  const { user } = useAuth();
  const role = user?.role;
  
  const theme = getRoleTheme(role);
  const themeClasses = getThemeClasses(role);
  const cssVariables = getThemeCSSVariables(role);
  
  return {
    theme,
    themeClasses,
    cssVariables,
    role,
    isAdmin: role === 'admin',
    isHRManager: role === 'hr_manager',
    isEmployee: role === 'employee',
    isSuperAdmin: role === 'super_admin',
  };
};
