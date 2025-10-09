import { UserPlus, Shield, Mail, Building2, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function HRManagement() {
  const hrManagers = [
    { name: "Sarah Johnson", email: "sarah@company.com", department: "Engineering", role: "Senior HR Manager" },
    { name: "Michael Chen", email: "michael@company.com", department: "Sales", role: "HR Manager" },
    { name: "Emily Davis", email: "emily@company.com", department: "Marketing", role: "HR Coordinator" },
  ];

  const permissions = [
    { id: "attendance", label: "Attendance Management" },
    { id: "payroll", label: "Payroll Access" },
    { id: "tickets", label: "Ticket System" },
    { id: "recruitment", label: "Recruitment" },
    { id: "reports", label: "Reports & Analytics" },
    { id: "leaves", label: "Leave Management" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-semibold text-foreground mb-2">HR Manager Management</h1>
            <p className="text-muted-foreground">Manage your HR team and their permissions</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="rounded-full">
                <UserPlus className="mr-2 h-4 w-4" />
                Add HR Manager
              </Button>
            </DialogTrigger>
            <DialogContent className="glass sm:max-w-[500px] rounded-3xl border-0">
              <DialogHeader>
                <DialogTitle>Create New HR Manager</DialogTitle>
                <DialogDescription>
                  Add a new HR manager and assign their permissions
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" placeholder="Enter full name" className="rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="email@company.com" className="rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Input id="department" placeholder="Enter department" className="rounded-xl" />
                </div>
                <div className="space-y-3">
                  <Label>Permissions</Label>
                  <div className="space-y-2">
                    {permissions.map((permission) => (
                      <div key={permission.id} className="flex items-center space-x-2">
                        <Checkbox id={permission.id} />
                        <label
                          htmlFor={permission.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {permission.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                <Button className="w-full rounded-full">Create HR Manager</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search */}
        <Card className="glass rounded-3xl p-6 border-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search HR managers..."
              className="pl-10 rounded-xl"
            />
          </div>
        </Card>

        {/* HR Managers List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {hrManagers.map((manager, idx) => (
            <Card key={idx} className="glass rounded-3xl p-6 border-0">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                    <Shield className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{manager.name}</h3>
                    <p className="text-sm text-muted-foreground">{manager.role}</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{manager.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span>{manager.department}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="rounded-full flex-1">
                      Edit Permissions
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="glass sm:max-w-[500px] rounded-3xl border-0">
                    <DialogHeader>
                      <DialogTitle>Edit Permissions</DialogTitle>
                      <DialogDescription>
                        Manage permissions for {manager.name}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-4">
                      {permissions.map((permission) => (
                        <div key={permission.id} className="flex items-center space-x-2">
                          <Checkbox id={`${idx}-${permission.id}`} />
                          <label
                            htmlFor={`${idx}-${permission.id}`}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                            {permission.label}
                          </label>
                        </div>
                      ))}
                      <Button className="w-full rounded-full mt-4">Save Changes</Button>
                    </div>
                  </DialogContent>
                </Dialog>
                <Button variant="outline" size="sm" className="rounded-full">
                  View Details
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
