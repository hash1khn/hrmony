import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Settings, UserPlus, UserCheck } from 'lucide-react';

export default function Home() {
  const roles = [
    {
      name: 'Super Admin',
      description: 'Complete system control and oversight',
      href: '/superadmin',
      icon: Shield,
      color: 'hsl(var(--superadmin-primary))',
      colorForeground: 'hsl(var(--superadmin-primary-foreground))',
      theme: 'Dark Gray'
    },
    {
      name: 'Admin',
      description: 'System administration and management',
      href: '/admin',
      icon: Settings,
      color: 'hsl(var(--admin-primary))',
      colorForeground: 'hsl(var(--admin-primary-foreground))',
      theme: 'Medium Gray'
    },
    {
      name: 'HR Manager',
      description: 'Human resources management',
      href: '/hr-manager',
      icon: UserPlus,
      color: 'hsl(var(--hr-manager-primary))',
      colorForeground: 'hsl(var(--hr-manager-primary-foreground))',
      theme: 'Cool Gray'
    },
    {
      name: 'Employee',
      description: 'Personal dashboard and tasks',
      href: '/employee',
      icon: UserCheck,
      color: 'hsl(var(--employee-primary))',
      colorForeground: 'hsl(var(--employee-primary-foreground))',
      theme: 'Warm Gray'
    }
  ];

  return (
    <div className="min-h-screen p-8 bg-gradient-professional">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-normal text-gray-900">HRMony</h1>
          <p className="text-xl text-gray-700">AI Powered HR Management System</p>
          <p className="text-gray-600">Choose your role to access the appropriate dashboard</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Link key={role.name} href={role.href}>
                <Card className="frosted-glass hover:scale-105 hover:shadow-2xl transition-all duration-300 cursor-pointer group border-gray-300/60 hover:border-gray-400/80 hover:bg-white/30">
                  <CardHeader className="text-center">
                    <div 
                      className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-xl"
                      style={{ 
                        backgroundColor: role.color,
                        boxShadow: '0 8px 25px hsla(0, 0%, 0%, 0.15), 0 4px 10px hsla(0, 0%, 0%, 0.1)'
                      }}
                    >
                      <Icon className="h-8 w-8" style={{ color: role.colorForeground }} />
                    </div>
                    <CardTitle className="text-xl font-normal text-gray-900">{role.name}</CardTitle>
                    <CardDescription className="text-sm text-gray-700">{role.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <Badge 
                      className="px-4 py-2 text-xs font-medium shadow-md hover:shadow-lg transition-shadow duration-300"
                      style={{
                        backgroundColor: role.color,
                        color: role.colorForeground,
                        boxShadow: '0 4px 12px hsla(0, 0%, 0%, 0.15)'
                      }}
                    >
                      {role.theme} Theme
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
