import { UserRole } from "@/types/auth.types";

export interface ThemeConfig {
  primary: string;
  primaryText: string;
  bgGradient: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  primaryForeground: string;
  secondaryForeground: string;
  accentForeground: string;
}

export const getRoleTheme = (role?: UserRole): ThemeConfig => {
  switch (role) {
    case UserRole.ADMIN:
      return {
        primary: 'bg-[hsl(var(--admin-primary))]',
        primaryText: 'text-[hsl(var(--admin-primary))]',
        bgGradient: 'from-[hsl(var(--admin-primary))]/10 to-[hsl(var(--admin-primary))]/5',
        primaryColor: 'hsl(var(--admin-primary))',
        secondaryColor: 'hsl(var(--admin-secondary))',
        accentColor: 'hsl(var(--admin-accent))',
        primaryForeground: 'hsl(var(--admin-primary-foreground))',
        secondaryForeground: 'hsl(var(--admin-secondary-foreground))',
        accentForeground: 'hsl(var(--admin-accent-foreground))',
      };
    
    case UserRole.HR_MANAGER:
      return {
        primary: 'bg-[hsl(var(--hr-manager-primary))]',
        primaryText: 'text-[hsl(var(--hr-manager-primary))]',
        bgGradient: 'from-[hsl(var(--hr-manager-primary))]/10 to-[hsl(var(--hr-manager-primary))]/5',
        primaryColor: 'hsl(var(--hr-manager-primary))',
        secondaryColor: 'hsl(var(--hr-manager-secondary))',
        accentColor: 'hsl(var(--hr-manager-accent))',
        primaryForeground: 'hsl(var(--hr-manager-primary-foreground))',
        secondaryForeground: 'hsl(var(--hr-manager-secondary-foreground))',
        accentForeground: 'hsl(var(--hr-manager-accent-foreground))',
      };
    
    case UserRole.EMPLOYEE:
      return {
        primary: 'bg-[hsl(var(--employee-primary))]',
        primaryText: 'text-[hsl(var(--employee-primary))]',
        bgGradient: 'from-[hsl(var(--employee-primary))]/10 to-[hsl(var(--employee-primary))]/5',
        primaryColor: 'hsl(var(--employee-primary))',
        secondaryColor: 'hsl(var(--employee-secondary))',
        accentColor: 'hsl(var(--employee-accent))',
        primaryForeground: 'hsl(var(--employee-primary-foreground))',
        secondaryForeground: 'hsl(var(--employee-secondary-foreground))',
        accentForeground: 'hsl(var(--employee-accent-foreground))',
      };
    
    case UserRole.SUPER_ADMIN:
      return {
        primary: 'bg-[hsl(var(--superadmin-primary))]',
        primaryText: 'text-[hsl(var(--superadmin-primary))]',
        bgGradient: 'from-[hsl(var(--superadmin-primary))]/10 to-[hsl(var(--superadmin-primary))]/5',
        primaryColor: 'hsl(var(--superadmin-primary))',
        secondaryColor: 'hsl(var(--superadmin-secondary))',
        accentColor: 'hsl(var(--superadmin-accent))',
        primaryForeground: 'hsl(var(--superadmin-primary-foreground))',
        secondaryForeground: 'hsl(var(--superadmin-secondary-foreground))',
        accentForeground: 'hsl(var(--superadmin-accent-foreground))',
      };
    
    default:
      return {
        primary: 'bg-[hsl(var(--theme-primary))]',
        primaryText: 'text-[hsl(var(--theme-primary))]',
        bgGradient: 'from-[hsl(var(--theme-primary))]/10 to-[hsl(var(--theme-primary))]/5',
        primaryColor: 'hsl(var(--theme-primary))',
        secondaryColor: 'hsl(var(--theme-secondary))',
        accentColor: 'hsl(var(--theme-accent))',
        primaryForeground: 'hsl(var(--theme-primary-foreground))',
        secondaryForeground: 'hsl(var(--theme-secondary-foreground))',
        accentForeground: 'hsl(var(--theme-accent-foreground))',
      };
  }
};

// Theme utility functions
export const getThemeClasses = (role?: UserRole) => {
  const theme = getRoleTheme(role);
  return {
    // Button classes
    primaryButton: `${theme.primary} text-white hover:brightness-50`,
    secondaryButton: `bg-white border-2 ${theme.primaryText} border-current hover:bg-gray-50`,
    
    // Card classes
    primaryCard: `border-l-4 border-l-current ${theme.primaryText}`,
    gradientCard: `bg-gradient-to-r ${theme.bgGradient}`,
    
    // Text classes
    primaryText: theme.primaryText,
    headingText: `${theme.primaryText} font-bold`,
    
    // Icon classes
    primaryIcon: `${theme.primaryText}`,
    accentIcon: `text-[${theme.accentColor}]`,
    
    // Badge classes
    primaryBadge: `${theme.primary} text-white`,
    outlineBadge: `border-2 ${theme.primaryText} border-current bg-transparent`,
  };
};

// CSS custom properties for dynamic theming
export const getThemeCSSVariables = (role?: UserRole) => {
  const theme = getRoleTheme(role);
  return {
    '--role-primary': theme.primaryColor,
    '--role-secondary': theme.secondaryColor,
    '--role-accent': theme.accentColor,
    '--role-primary-foreground': theme.primaryForeground,
    '--role-secondary-foreground': theme.secondaryForeground,
    '--role-accent-foreground': theme.accentForeground,
    // Override the main theme variables for the current role
    '--primary': theme.primaryColor,
    '--primary-foreground': theme.primaryForeground,
    '--secondary': theme.secondaryColor,
    '--secondary-foreground': theme.secondaryForeground,
    '--accent': theme.accentColor,
    '--accent-foreground': theme.accentForeground,
  } as React.CSSProperties;
};
