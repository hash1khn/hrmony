import { BarChart3, TrendingUp, Download, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Reports() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-semibold text-foreground mb-2">Reports & Analytics</h1>
            <p className="text-muted-foreground">Comprehensive insights and reports for your organization</p>
          </div>
          <Button className="rounded-full">
            <Download className="mr-2 h-4 w-4" />
            Export All Reports
          </Button>
        </div>

        <Tabs defaultValue="headcount" className="space-y-6">
          <TabsList className="glass rounded-full p-1">
            <TabsTrigger value="headcount" className="rounded-full">
              Headcount
            </TabsTrigger>
            <TabsTrigger value="payroll" className="rounded-full">
              Payroll
            </TabsTrigger>
            <TabsTrigger value="attendance" className="rounded-full">
              Attendance & Leave
            </TabsTrigger>
            <TabsTrigger value="tickets" className="rounded-full">
              Tickets
            </TabsTrigger>
          </TabsList>

          {/* Headcount Reports */}
          <TabsContent value="headcount">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass rounded-3xl p-6 border-0">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">Headcount by Department</h3>
                    <p className="text-sm text-muted-foreground">Employee distribution</p>
                  </div>
                  <BarChart3 className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Chart visualization placeholder
                </div>
                <Button variant="outline" className="w-full rounded-full mt-4">
                  <Download className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              </Card>

              <Card className="glass rounded-3xl p-6 border-0">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">Gender Distribution</h3>
                    <p className="text-sm text-muted-foreground">Workforce diversity</p>
                  </div>
                  <TrendingUp className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Chart visualization placeholder
                </div>
                <Button variant="outline" className="w-full rounded-full mt-4">
                  <Download className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              </Card>

              <Card className="glass rounded-3xl p-6 border-0">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">Role Distribution</h3>
                    <p className="text-sm text-muted-foreground">By position level</p>
                  </div>
                  <FileText className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Chart visualization placeholder
                </div>
                <Button variant="outline" className="w-full rounded-full mt-4">
                  <Download className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              </Card>
            </div>
          </TabsContent>

          {/* Payroll Reports */}
          <TabsContent value="payroll">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass rounded-3xl p-6 border-0">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">Monthly Salary Expense</h3>
                    <p className="text-sm text-muted-foreground">Trend analysis</p>
                  </div>
                  <TrendingUp className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Chart visualization placeholder
                </div>
                <Button variant="outline" className="w-full rounded-full mt-4">
                  <Download className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              </Card>

              <Card className="glass rounded-3xl p-6 border-0">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">Annual Payroll Summary</h3>
                    <p className="text-sm text-muted-foreground">Yearly overview</p>
                  </div>
                  <BarChart3 className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Chart visualization placeholder
                </div>
                <Button variant="outline" className="w-full rounded-full mt-4">
                  <Download className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              </Card>
            </div>
          </TabsContent>

          {/* Attendance Reports */}
          <TabsContent value="attendance">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass rounded-3xl p-6 border-0">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">Absenteeism Trends</h3>
                    <p className="text-sm text-muted-foreground">Monthly patterns</p>
                  </div>
                  <TrendingUp className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Chart visualization placeholder
                </div>
                <Button variant="outline" className="w-full rounded-full mt-4">
                  <Download className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              </Card>

              <Card className="glass rounded-3xl p-6 border-0">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">Leave Usage Statistics</h3>
                    <p className="text-sm text-muted-foreground">By leave type</p>
                  </div>
                  <BarChart3 className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Chart visualization placeholder
                </div>
                <Button variant="outline" className="w-full rounded-full mt-4">
                  <Download className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              </Card>

              <Card className="glass rounded-3xl p-6 border-0">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-semibold mb-1">Late Check-ins</h3>
                    <p className="text-sm text-muted-foreground">Punctuality tracking</p>
                  </div>
                  <FileText className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  Chart visualization placeholder
                </div>
                <Button variant="outline" className="w-full rounded-full mt-4">
                  <Download className="mr-2 h-4 w-4" />
                  Export Report
                </Button>
              </Card>
            </div>
          </TabsContent>

          {/* Ticket Statistics */}
          <TabsContent value="tickets">
            <Card className="glass rounded-3xl p-6 border-0">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-semibold mb-1">Ticket Resolution Statistics</h3>
                  <p className="text-sm text-muted-foreground">Overview of ticket handling</p>
                </div>
                <BarChart3 className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="p-6 bg-muted/30 rounded-2xl text-center">
                  <p className="text-4xl font-semibold text-accent mb-2">156</p>
                  <p className="text-sm text-muted-foreground">Total Tickets</p>
                </div>
                <div className="p-6 bg-muted/30 rounded-2xl text-center">
                  <p className="text-4xl font-semibold text-green-600 mb-2">128</p>
                  <p className="text-sm text-muted-foreground">Resolved</p>
                </div>
                <div className="p-6 bg-muted/30 rounded-2xl text-center">
                  <p className="text-4xl font-semibold text-blue-600 mb-2">2.5h</p>
                  <p className="text-sm text-muted-foreground">Avg Resolution Time</p>
                </div>
              </div>
              <Button variant="outline" className="w-full rounded-full">
                <Download className="mr-2 h-4 w-4" />
                Export Ticket Report
              </Button>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
