import { CheckCircle, XCircle, Clock, Users, DollarSign, Briefcase } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Approvals() {
  const attendanceRecords = [
    { employee: "John Doe", department: "Engineering", date: "2024-01-15", checkIn: "09:15", checkOut: "17:45", status: "On Time" },
    { employee: "Jane Smith", department: "Design", date: "2024-01-15", checkIn: "09:30", checkOut: "18:00", status: "Late" },
  ];

  const payrollApprovals = [
    { employee: "Bob Wilson", department: "Sales", baseSalary: "$5,000", bonus: "$500", deductions: "$200", total: "$5,300" },
    { employee: "Alice Brown", department: "Marketing", baseSalary: "$4,500", bonus: "$300", deductions: "$150", total: "$4,650" },
  ];

  const recruitmentPipeline = [
    { position: "Senior Developer", applied: 45, shortlisted: 12, interview: 5, hired: 1 },
    { position: "UX Designer", applied: 32, shortlisted: 8, interview: 3, hired: 0 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-semibold text-foreground mb-2">Approvals & Oversight</h1>
          <p className="text-muted-foreground">Review and approve attendance, payroll, and recruitment activities</p>
        </div>

        <Tabs defaultValue="attendance" className="space-y-6">
          <TabsList className="glass rounded-full p-1">
            <TabsTrigger value="attendance" className="rounded-full">
              <Clock className="mr-2 h-4 w-4" />
              Attendance
            </TabsTrigger>
            <TabsTrigger value="payroll" className="rounded-full">
              <DollarSign className="mr-2 h-4 w-4" />
              Payroll
            </TabsTrigger>
            <TabsTrigger value="recruitment" className="rounded-full">
              <Briefcase className="mr-2 h-4 w-4" />
              Recruitment
            </TabsTrigger>
          </TabsList>

          {/* Attendance Records */}
          <TabsContent value="attendance">
            <Card className="glass rounded-3xl p-6 border-0">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold">Attendance Records</h3>
                <Button variant="outline" className="rounded-full">
                  Export Report
                </Button>
              </div>
              <div className="space-y-4">
                {attendanceRecords.map((record, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                        <Users className="h-6 w-6 text-accent" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{record.employee}</h4>
                        <p className="text-sm text-muted-foreground">{record.department} • {record.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-sm font-medium">Check-in: {record.checkIn}</p>
                        <p className="text-sm text-muted-foreground">Check-out: {record.checkOut}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        record.status === "On Time" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                      }`}>
                        {record.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Payroll Approval */}
          <TabsContent value="payroll">
            <Card className="glass rounded-3xl p-6 border-0">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold">Payroll Approval</h3>
                <Button className="rounded-full">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Approve All
                </Button>
              </div>
              <div className="space-y-4">
                {payrollApprovals.map((payroll, idx) => (
                  <div key={idx} className="p-6 bg-muted/30 rounded-2xl">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-semibold text-lg">{payroll.employee}</h4>
                        <p className="text-sm text-muted-foreground">{payroll.department}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-semibold">{payroll.total}</p>
                        <p className="text-sm text-muted-foreground">Total Salary</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Base Salary</p>
                        <p className="font-medium">{payroll.baseSalary}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Bonus</p>
                        <p className="font-medium text-green-600">{payroll.bonus}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Deductions</p>
                        <p className="font-medium text-red-600">{payroll.deductions}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="rounded-full flex-1">
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Approve
                      </Button>
                      <Button variant="outline" size="sm" className="rounded-full flex-1">
                        <XCircle className="mr-2 h-4 w-4" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Recruitment Pipeline */}
          <TabsContent value="recruitment">
            <Card className="glass rounded-3xl p-6 border-0">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold">Recruitment Pipeline Overview</h3>
                <Button variant="outline" className="rounded-full">
                  View Details
                </Button>
              </div>
              <div className="space-y-6">
                {recruitmentPipeline.map((position, idx) => (
                  <div key={idx} className="p-6 bg-muted/30 rounded-2xl">
                    <h4 className="font-semibold text-lg mb-4">{position.position}</h4>
                    <div className="grid grid-cols-4 gap-4">
                      <div className="text-center">
                        <p className="text-3xl font-semibold text-accent">{position.applied}</p>
                        <p className="text-sm text-muted-foreground mt-1">Applied</p>
                      </div>
                      <div className="text-center">
                        <p className="text-3xl font-semibold text-blue-600">{position.shortlisted}</p>
                        <p className="text-sm text-muted-foreground mt-1">Shortlisted</p>
                      </div>
                      <div className="text-center">
                        <p className="text-3xl font-semibold text-purple-600">{position.interview}</p>
                        <p className="text-sm text-muted-foreground mt-1">Interview</p>
                      </div>
                      <div className="text-center">
                        <p className="text-3xl font-semibold text-green-600">{position.hired}</p>
                        <p className="text-sm text-muted-foreground mt-1">Hired</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
