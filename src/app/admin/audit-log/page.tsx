import { Shield, Filter, Download, Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AuditLog() {
  const auditLogs = [
    {
      id: 1,
      action: "HR Manager X approved leave for Employee Y",
      module: "Leave Management",
      user: "Sarah Johnson",
      timestamp: "2024-01-15 14:30:25",
      status: "Success"
    },
    {
      id: 2,
      action: "Admin updated company policies",
      module: "Organization Setup",
      user: "Admin",
      timestamp: "2024-01-15 13:15:10",
      status: "Success"
    },
    {
      id: 3,
      action: "HR Manager created new employee record",
      module: "Employee Management",
      user: "Michael Chen",
      timestamp: "2024-01-15 11:45:33",
      status: "Success"
    },
    {
      id: 4,
      action: "Failed login attempt",
      module: "Authentication",
      user: "Unknown",
      timestamp: "2024-01-15 10:20:18",
      status: "Failed"
    },
    {
      id: 5,
      action: "Payroll processed for January 2024",
      module: "Payroll",
      user: "Admin",
      timestamp: "2024-01-15 09:00:00",
      status: "Success"
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-semibold text-foreground mb-2">Audit Log</h1>
            <p className="text-muted-foreground">Track all system activities and changes</p>
          </div>
          <Button className="rounded-full">
            <Download className="mr-2 h-4 w-4" />
            Export Logs
          </Button>
        </div>

        {/* Filters */}
        <Card className="glass rounded-3xl p-6 border-0">
          <h3 className="text-lg font-semibold mb-4">Filters</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dateFrom">Date From</Label>
              <Input id="dateFrom" type="date" className="rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateTo">Date To</Label>
              <Input id="dateTo" type="date" className="rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="module">Module</Label>
              <Input id="module" placeholder="All modules" className="rounded-xl" />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button className="rounded-full">
              <Filter className="mr-2 h-4 w-4" />
              Apply Filters
            </Button>
            <Button variant="outline" className="rounded-full">
              Clear Filters
            </Button>
          </div>
        </Card>

        {/* Audit Log Table */}
        <Card className="glass rounded-3xl p-6 border-0">
          <div className="space-y-4">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-6 bg-muted/30 rounded-2xl">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      log.status === "Success" ? "bg-green-100" : "bg-red-100"
                    }`}>
                      <Shield className={`h-6 w-6 ${
                        log.status === "Success" ? "text-green-600" : "text-red-600"
                      }`} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg mb-1">{log.action}</h4>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {log.timestamp}
                        </span>
                        <span>•</span>
                        <span>User: {log.user}</span>
                        <span>•</span>
                        <span>Module: {log.module}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    log.status === "Success" 
                      ? "bg-green-100 text-green-700" 
                      : "bg-red-100 text-red-700"
                  }`}>
                    {log.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass rounded-3xl p-6 border-0 text-center">
            <p className="text-4xl font-semibold mb-2">1,248</p>
            <p className="text-sm text-muted-foreground">Total Actions Today</p>
          </Card>
          <Card className="glass rounded-3xl p-6 border-0 text-center">
            <p className="text-4xl font-semibold text-green-600 mb-2">1,235</p>
            <p className="text-sm text-muted-foreground">Successful Actions</p>
          </Card>
          <Card className="glass rounded-3xl p-6 border-0 text-center">
            <p className="text-4xl font-semibold text-red-600 mb-2">13</p>
            <p className="text-sm text-muted-foreground">Failed Actions</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
