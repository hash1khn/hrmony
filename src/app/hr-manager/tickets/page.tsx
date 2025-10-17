"use client";

import React, { useState } from 'react';
import { motion } from "framer-motion";
import { 
  Ticket,
  Search,
  Filter,
  Plus,
  Clock,
  User,
  MessageSquare,
  Paperclip,
  AlertTriangle,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  Reply,
  Edit,
  ArrowUp,
  Eye,
  Download,
  RefreshCw,
  Calendar,
  Tag,
  Priority,
  Timer,
  TrendingUp,
  BarChart3,
  Users,
  FileText,
  Send,
  Archive,
  Flag
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { useTheme } from '@/hooks/useTheme';

export default function HRManagerTickets() {
  const { user } = useAuth();
  const { theme, themeClasses, cssVariables } = useTheme();
  
  // Ensure only HR Managers can access this page
  if (user?.role !== UserRole.HR_MANAGER) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </Card>
      </div>
    );
  }

  // State management
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [noteText, setNoteText] = useState("");
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);

  // Sample ticket data
  const tickets = [
    {
      id: "TKT-001",
      title: "Payroll Query - Missing Overtime Payment",
      description: "I haven't received my overtime payment for last week. Can you please check and process it?",
      employee: {
        id: "EMP001",
        name: "John Doe",
        email: "john@company.com",
        department: "Engineering",
        avatar: "https://api.dicebear.com/7.x/initials/svg?seed=John%20Doe"
      },
      status: "Open",
      priority: "High",
      category: "Payroll",
      createdAt: "2024-01-15T09:30:00Z",
      updatedAt: "2024-01-15T14:20:00Z",
      assignedTo: "HR Team",
      attachments: ["overtime_slip.pdf", "timesheet.xlsx"],
      slaDeadline: "2024-01-17T09:30:00Z",
      timeToResolve: "2 days",
      replies: [
        {
          id: 1,
          author: "HR Team",
          message: "We're looking into your overtime payment. Will update you soon.",
          timestamp: "2024-01-15T10:15:00Z",
          isInternal: false
        }
      ],
      notes: [
        {
          id: 1,
          author: "Sarah Wilson",
          note: "Need to verify with payroll system",
          timestamp: "2024-01-15T10:20:00Z"
        }
      ]
    },
    {
      id: "TKT-002",
      title: "Leave Request - Medical Emergency",
      description: "I need to take emergency leave for a family medical situation. Can this be approved urgently?",
      employee: {
        id: "EMP002",
        name: "Jane Smith",
        email: "jane@company.com",
        department: "Design",
        avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Jane%20Smith"
      },
      status: "In Progress",
      priority: "Urgent",
      category: "Leave",
      createdAt: "2024-01-14T16:45:00Z",
      updatedAt: "2024-01-15T11:30:00Z",
      assignedTo: "Sarah Wilson",
      attachments: ["medical_certificate.pdf"],
      slaDeadline: "2024-01-16T16:45:00Z",
      timeToResolve: "1 day",
      replies: [
        {
          id: 1,
          author: "Sarah Wilson",
          message: "Your emergency leave has been approved. Please take care of your family.",
          timestamp: "2024-01-15T11:30:00Z",
          isInternal: false
        }
      ],
      notes: [
        {
          id: 1,
          author: "Sarah Wilson",
          note: "Approved due to medical emergency",
          timestamp: "2024-01-15T11:25:00Z"
        }
      ]
    },
    {
      id: "TKT-003",
      title: "IT Access Issue - Cannot Login to HR Portal",
      description: "I'm unable to login to the HR portal. Getting an error message. Need help urgently.",
      employee: {
        id: "EMP003",
        name: "Bob Wilson",
        email: "bob@company.com",
        department: "Sales",
        avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Bob%20Wilson"
      },
      status: "Resolved",
      priority: "Medium",
      category: "IT Support",
      createdAt: "2024-01-13T08:20:00Z",
      updatedAt: "2024-01-14T15:45:00Z",
      assignedTo: "IT Team",
      attachments: ["error_screenshot.png"],
      slaDeadline: "2024-01-15T08:20:00Z",
      timeToResolve: "1 day 7 hours",
      replies: [
        {
          id: 1,
          author: "IT Team",
          message: "We've reset your password. Please try logging in with the new credentials sent to your email.",
          timestamp: "2024-01-14T15:45:00Z",
          isInternal: false
        }
      ],
      notes: [
        {
          id: 1,
          author: "IT Team",
          note: "Password reset completed",
          timestamp: "2024-01-14T15:40:00Z"
        }
      ]
    },
    {
      id: "TKT-004",
      title: "Benefits Enrollment - Health Insurance",
      description: "I want to enroll in the new health insurance plan. What documents do I need to submit?",
      employee: {
        id: "EMP004",
        name: "Alice Brown",
        email: "alice@company.com",
        department: "Marketing",
        avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Alice%20Brown"
      },
      status: "Open",
      priority: "Low",
      category: "Benefits",
      createdAt: "2024-01-15T12:00:00Z",
      updatedAt: "2024-01-15T12:00:00Z",
      assignedTo: "Benefits Team",
      attachments: [],
      slaDeadline: "2024-01-18T12:00:00Z",
      timeToResolve: "3 days",
      replies: [],
      notes: []
    },
    {
      id: "TKT-005",
      title: "Performance Review - Feedback Request",
      description: "I would like to schedule a performance review meeting with my manager. When is the next available slot?",
      employee: {
        id: "EMP005",
        name: "David Lee",
        email: "david@company.com",
        department: "Engineering",
        avatar: "https://api.dicebear.com/7.x/initials/svg?seed=David%20Lee"
      },
      status: "In Progress",
      priority: "Medium",
      category: "Performance",
      createdAt: "2024-01-14T14:30:00Z",
      updatedAt: "2024-01-15T09:15:00Z",
      assignedTo: "Performance Team",
      attachments: [],
      slaDeadline: "2024-01-17T14:30:00Z",
      timeToResolve: "2 days 18 hours",
      replies: [
        {
          id: 1,
          author: "Performance Team",
          message: "We've scheduled your review for next Tuesday at 2 PM. Calendar invite sent.",
          timestamp: "2024-01-15T09:15:00Z",
          isInternal: false
        }
      ],
      notes: [
        {
          id: 1,
          author: "Performance Team",
          note: "Meeting scheduled for Tuesday 2 PM",
          timestamp: "2024-01-15T09:10:00Z"
        }
      ]
    }
  ];

  const statuses = ["all", "Open", "In Progress", "Resolved"];
  const priorities = ["all", "Low", "Medium", "High", "Urgent"];
  const categories = ["All", "Payroll", "Leave", "Benefits", "IT Support", "Performance", "General"];

  // Filter tickets
  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch = 
      ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      selectedStatus === "all" || 
      ticket.status === selectedStatus;
    
    const matchesPriority = 
      selectedPriority === "all" || 
      ticket.priority === selectedPriority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Calculate statistics
  const totalTickets = tickets.length;
  const openTickets = tickets.filter(t => t.status === "Open").length;
  const inProgressTickets = tickets.filter(t => t.status === "In Progress").length;
  const resolvedTickets = tickets.filter(t => t.status === "Resolved").length;
  const avgResolutionTime = "1.8 days"; // This would be calculated from actual data
  const slaCompliance = "94.2%"; // This would be calculated from actual data

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Open":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><AlertTriangle className="w-3 h-3 mr-1" />Open</Badge>;
      case "In Progress":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Clock className="w-3 h-3 mr-1" />In Progress</Badge>;
      case "Resolved":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><CheckCircle className="w-3 h-3 mr-1" />Resolved</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "Low":
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Low</Badge>;
      case "Medium":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Medium</Badge>;
      case "High":
        return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100">High</Badge>;
      case "Urgent":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><Flag className="w-3 h-3 mr-1" />Urgent</Badge>;
      default:
        return <Badge variant="secondary">{priority}</Badge>;
    }
  };

  const openTicketDetail = (ticket: any) => {
    setSelectedTicket(ticket);
    setShowTicketModal(true);
  };

  const handleReply = () => {
    if (replyText.trim()) {
      // Add reply logic here
      setReplyText("");
      setShowReplyModal(false);
    }
  };

  const handleAddNote = () => {
    if (noteText.trim()) {
      // Add note logic here
      setNoteText("");
      setShowNoteModal(false);
    }
  };

  const changeTicketStatus = (ticketId: string, newStatus: string) => {
    // Update ticket status logic here
    console.log(`Changing ticket ${ticketId} to ${newStatus}`);
  };

  const escalateTicket = (ticketId: string) => {
    // Escalate ticket logic here
    console.log(`Escalating ticket ${ticketId}`);
  };

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>Ticket System</h1>
          <p className="text-foreground/70 mt-2">
            Manage employee tickets, track SLA compliance, and resolve issues efficiently
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className={themeClasses.secondaryButton}>
            <Download className="w-4 h-4 mr-2" />
            Export Tickets
          </Button>
          <Button className={themeClasses.primaryButton}>
            <Plus className="w-4 h-4 mr-2" />
            New Ticket
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-blue-500`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{totalTickets}</p>
                  <p className="text-sm text-foreground/70">Total Tickets</p>
                  <div className="flex items-center gap-1 mt-1">
                    <TrendingUp className="w-3 h-3 text-blue-500" />
                    <span className="text-xs font-medium text-blue-600">+12% this week</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                  <Ticket className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-red-500`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{openTickets}</p>
                  <p className="text-sm text-foreground/70">Open Tickets</p>
                  <div className="flex items-center gap-1 mt-1">
                    <AlertTriangle className="w-3 h-3 text-red-500" />
                    <span className="text-xs font-medium text-red-600">Needs attention</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-yellow-500`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{inProgressTickets}</p>
                  <p className="text-sm text-foreground/70">In Progress</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Clock className="w-3 h-3 text-yellow-500" />
                    <span className="text-xs font-medium text-yellow-600">Being worked on</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-green-500`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-foreground">{resolvedTickets}</p>
                  <p className="text-sm text-foreground/70">Resolved</p>
                  <div className="flex items-center gap-1 mt-1">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    <span className="text-xs font-medium text-green-600">Completed</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* SLA Tracker */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="frosted-glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Timer className="w-5 h-5" />
              SLA Tracker
            </CardTitle>
            <CardDescription>Service Level Agreement compliance metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/70">Average Resolution Time</span>
                <span className="font-semibold text-blue-600">{avgResolutionTime}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/70">SLA Compliance Rate</span>
                <span className="font-semibold text-green-600">{slaCompliance}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/70">Overdue Tickets</span>
                <span className="font-semibold text-red-600">2</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/70">First Response Time</span>
                <span className="font-semibold text-purple-600">2.3 hours</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="frosted-glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Performance Metrics
            </CardTitle>
            <CardDescription>Ticket resolution performance indicators</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/70">Resolution Rate</span>
                <span className="font-semibold text-green-600">87.5%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/70">Customer Satisfaction</span>
                <span className="font-semibold text-blue-600">4.2/5</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/70">Escalation Rate</span>
                <span className="font-semibold text-orange-600">12.3%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-foreground/70">Reopen Rate</span>
                <span className="font-semibold text-red-600">5.1%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="frosted-glass">
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-foreground/50" />
                <Input
                  placeholder="Search tickets..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status === "all" ? "All Statuses" : status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by priority" />
                </SelectTrigger>
                <SelectContent>
                  {priorities.map((priority) => (
                    <SelectItem key={priority} value={priority}>
                      {priority === "all" ? "All Priorities" : priority}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" className={themeClasses.secondaryButton}>
                <Filter className="w-4 h-4 mr-2" />
                More Filters
              </Button>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className={themeClasses.secondaryButton}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tickets Table */}
      <Card className="frosted-glass">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className={`${theme.primary}/20 hover:${theme.primary}/30`}>
                <TableHead className={`${themeClasses.primaryText} font-semibold`}>Ticket</TableHead>
                <TableHead className={`${themeClasses.primaryText} font-semibold`}>Employee</TableHead>
                <TableHead className={`${themeClasses.primaryText} font-semibold`}>Status</TableHead>
                <TableHead className={`${themeClasses.primaryText} font-semibold`}>Priority</TableHead>
                <TableHead className={`${themeClasses.primaryText} font-semibold`}>Category</TableHead>
                <TableHead className={`${themeClasses.primaryText} font-semibold`}>Created</TableHead>
                <TableHead className={`${themeClasses.primaryText} font-semibold`}>SLA</TableHead>
                <TableHead className={`text-right ${themeClasses.primaryText} font-semibold`}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTickets.map((ticket) => (
                <TableRow key={ticket.id} className="hover:bg-muted/50 cursor-pointer" onClick={() => openTicketDetail(ticket)}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{ticket.title}</div>
                      <div className="text-sm text-foreground/70">#{ticket.id}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={ticket.employee.avatar} />
                        <AvatarFallback className="text-xs">
                          {ticket.employee.name.split(' ').map((n: string) => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{ticket.employee.name}</div>
                        <div className="text-sm text-foreground/70">{ticket.employee.department}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                  <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{ticket.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-foreground/70">
                      {new Date(ticket.createdAt).toLocaleTimeString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-foreground/50" />
                      <span className="text-sm">{ticket.timeToResolve}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={(e) => e.stopPropagation()}>
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); openTicketDetail(ticket); }}>
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setShowReplyModal(true); }}>
                          <Reply className="w-4 h-4 mr-2" />
                          Reply
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setShowNoteModal(true); }}>
                          <Edit className="w-4 h-4 mr-2" />
                          Add Note
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); changeTicketStatus(ticket.id, "In Progress"); }}>
                          <Clock className="w-4 h-4 mr-2" />
                          Mark In Progress
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); changeTicketStatus(ticket.id, "Resolved"); }}>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Mark Resolved
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); escalateTicket(ticket.id); }}>
                          <ArrowUp className="w-4 h-4 mr-2" />
                          Escalate to Admin
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Ticket Detail Modal */}
      <Dialog open={showTicketModal} onOpenChange={setShowTicketModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Ticket className="w-5 h-5" />
              Ticket #{selectedTicket?.id}
            </DialogTitle>
            <DialogDescription>
              {selectedTicket?.title}
            </DialogDescription>
          </DialogHeader>
          
          {selectedTicket && (
            <div className="space-y-6">
              {/* Ticket Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Ticket Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-foreground/70">Status:</span>
                      {getStatusBadge(selectedTicket.status)}
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-foreground/70">Priority:</span>
                      {getPriorityBadge(selectedTicket.priority)}
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-foreground/70">Category:</span>
                      <Badge variant="outline">{selectedTicket.category}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-foreground/70">Assigned To:</span>
                      <span className="text-sm font-medium">{selectedTicket.assignedTo}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-foreground/70">Created:</span>
                      <span className="text-sm">{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-foreground/70">Last Updated:</span>
                      <span className="text-sm">{new Date(selectedTicket.updatedAt).toLocaleString()}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Employee Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3 mb-4">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={selectedTicket.employee.avatar} />
                        <AvatarFallback>
                          {selectedTicket.employee.name.split(' ').map((n: string) => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{selectedTicket.employee.name}</div>
                        <div className="text-sm text-foreground/70">{selectedTicket.employee.email}</div>
                        <div className="text-sm text-foreground/70">{selectedTicket.employee.department}</div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-foreground/70">Employee ID:</span>
                        <span className="text-sm font-medium">{selectedTicket.employee.id}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Description */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Description</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-foreground/80">{selectedTicket.description}</p>
                </CardContent>
              </Card>

              {/* Attachments */}
              {selectedTicket.attachments.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Paperclip className="w-5 h-5" />
                      Attachments
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {selectedTicket.attachments.map((attachment: string, index: number) => (
                        <div key={index} className="flex items-center gap-2 p-2 border rounded-lg">
                          <FileText className="w-4 h-4 text-foreground/50" />
                          <span className="text-sm">{attachment}</span>
                          <Button variant="ghost" size="sm">
                            <Download className="w-3 h-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Replies */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Replies ({selectedTicket.replies.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedTicket.replies.map((reply: any) => (
                    <div key={reply.id} className="border-l-4 border-l-blue-500 pl-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium text-sm">{reply.author}</span>
                        <span className="text-xs text-foreground/50">
                          {new Date(reply.timestamp).toLocaleString()}
                        </span>
                        {reply.isInternal && (
                          <Badge variant="secondary" className="text-xs">Internal</Badge>
                        )}
                      </div>
                      <p className="text-sm text-foreground/80">{reply.message}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Internal Notes */}
              {selectedTicket.notes.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Edit className="w-5 h-5" />
                      Internal Notes ({selectedTicket.notes.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {selectedTicket.notes.map((note: any) => (
                      <div key={note.id} className="border-l-4 border-l-orange-500 pl-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium text-sm">{note.author}</span>
                          <span className="text-xs text-foreground/50">
                            {new Date(note.timestamp).toLocaleString()}
                          </span>
                          <Badge variant="secondary" className="text-xs">Internal</Badge>
                        </div>
                        <p className="text-sm text-foreground/80">{note.note}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setShowTicketModal(false)}>
              Close
            </Button>
            <Button variant="outline" onClick={() => setShowReplyModal(true)}>
              <Reply className="w-4 h-4 mr-2" />
              Reply
            </Button>
            <Button variant="outline" onClick={() => setShowNoteModal(true)}>
              <Edit className="w-4 h-4 mr-2" />
              Add Note
            </Button>
            <Button className={themeClasses.primaryButton}>
              <CheckCircle className="w-4 h-4 mr-2" />
              Mark Resolved
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reply Modal */}
      <Dialog open={showReplyModal} onOpenChange={setShowReplyModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reply to Ticket</DialogTitle>
            <DialogDescription>
              Send a reply to the employee regarding their ticket.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="reply">Reply Message</Label>
              <Textarea
                id="reply"
                placeholder="Type your reply here..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReplyModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleReply} className={themeClasses.primaryButton}>
              <Send className="w-4 h-4 mr-2" />
              Send Reply
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Note Modal */}
      <Dialog open={showNoteModal} onOpenChange={setShowNoteModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Internal Note</DialogTitle>
            <DialogDescription>
              Add an internal note that will not be visible to the employee.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="note">Internal Note</Label>
              <Textarea
                id="note"
                placeholder="Type your internal note here..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNoteModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddNote} className={themeClasses.primaryButton}>
              <Edit className="w-4 h-4 mr-2" />
              Add Note
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
