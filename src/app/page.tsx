import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Settings, UserPlus, UserCheck } from 'lucide-react';
import Footer from '@/components/Footer';

export default function Home() {
  const roles = [
    {
      name: 'Super Admin',
      description: 'Complete system control and oversight',
      href: '/superadmin',
      icon: Shield,
      color: 'hsl(var(--superadmin-primary))',
      colorForeground: 'hsl(var(--superadmin-primary-foreground))',
      theme: 'Red'
    },
    {
      name: 'Admin',
      description: 'System administration and management',
      href: '/admin',
      icon: Settings,
      color: 'hsl(var(--admin-primary))',
      colorForeground: 'hsl(var(--admin-primary-foreground))',
      theme: 'Slate Gray'
    },
    {
      name: 'HR Manager',
      description: 'Human resources management',
      href: '/hr-manager',
      icon: UserPlus,
      color: 'hsl(var(--hr-manager-primary))',
      colorForeground: 'hsl(var(--hr-manager-primary-foreground))',
      theme: 'Purple'
    },
    {
      name: 'Employee',
      description: 'Personal dashboard and tasks',
      href: '/employee',
      icon: UserCheck,
      color: 'hsl(var(--employee-primary))',
      colorForeground: 'hsl(var(--employee-primary-foreground))',
      theme: 'Green'
    }
  ];

  return (
    <div className="min-h-screen p-8 bg-white">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-normal text-foreground">HRMony</h1>
          <p className="text-xl text-muted-foreground">AI Powered HR Management System</p>
          <p className="text-muted-foreground">Choose your role to access the appropriate dashboard</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Link key={role.name} href={role.href}>
                <Card className="frosted-glass hover:scale-105 transition-all duration-300 cursor-pointer group">
                  <CardHeader className="text-center">
                    <div 
                      className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300"
                      style={{ backgroundColor: role.color }}
                    >
                      <Icon className="h-8 w-8" style={{ color: role.colorForeground }} />
                    </div>
                    <CardTitle className="text-xl font-normal">{role.name}</CardTitle>
                    <CardDescription className="text-sm">{role.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <Badge 
                      className="px-3 py-1 text-xs font-medium"
                      style={{
                        backgroundColor: role.color,
                        color: role.colorForeground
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
      {/* <Footer /> */}
    </div>
  );
}
