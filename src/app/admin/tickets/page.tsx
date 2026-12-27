"use client";

import React, { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import { 
  Ticket,
  Search,
  Plus,
  Clock,
  AlertTriangle,
  CheckCircle,
  Edit,
  Eye,
  RefreshCw,
  Flag,
  X,
  Send,
  ArrowLeft,
  UserPlus,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSubmitLock } from '@/hooks/useSubmitLock';
import { ticketFormError } from '@/lib/ticketForm';
import {
  fetchTickets,
  fetchMyAssignedTickets,
  createTicket,
  updateTicket,
  assignTicket,
  updateTicketStatus,
  resolveTicket,
  deleteTicket,
  fetchTicketById,
  setSelectedTicket,
} from '@/store/slices/ticketsSlice';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import {
  Ticket as TicketType,
  CreateTicketDto,
  UpdateTicketDto,
  TicketQueryDto,
  TICKET_CATEGORY,
  TICKET_PRIORITY,
  TICKET_STATUS,
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from '@/types/ticket.types';
import TicketStatusPanel from '@/components/tickets/TicketStatusPanel';
import TicketAnswerList from '@/components/tickets/TicketAnswerList';
import TicketQuestionFields from '@/components/tickets/TicketQuestionFields';
import { useTicketQuestions } from '@/hooks/useTicketQuestions';
import TicketCommentThread from '@/components/tickets/TicketCommentThread';

export default function AdminTickets() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { theme, themeClasses, cssVariables } = useTheme();
  const { toast } = useToast();

  // Redux state
  const tickets = useAppSelector(state => state.tickets.tickets ?? []);
  const assignedTickets = useAppSelector(state => state.tickets.assignedTickets ?? []);
  const selectedTicket = useAppSelector(state => state.tickets.selectedTicket ?? null);
  const isLoading = useAppSelector(state => state.tickets.isLoading);
  const pagination = useAppSelector(state => state.tickets.pagination);
  const assignedPagination = useAppSelector(state => state.tickets.assignedPagination);
  const assignableEmployees = useAppSelector(state => state.employees.employees ?? []);

  // UI state
  const submitLock = useSubmitLock();
  const [activeTab, setActiveTab] = useState<'all' | 'assigned'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [filters, setFilters] = useState<TicketQueryDto>({ page: 1, limit: 10 });
  // "My Assigned" pages separately from "All" (#86): filters.page only drives the All tab.
  const [assignedPage, setAssignedPage] = useState(1);
  useEffect(() => {
    setAssignedPage(1);
  }, [filters.status, filters.priority, filters.category, filters.search]);
  const [searchTerm, setSearchTerm] = useState('');

  const [createForm, setCreateForm] = useState<CreateTicketDto>({
    title: '',
    description: '',
    category: TICKET_CATEGORY.OTHER,
    priority: TICKET_PRIORITY.MEDIUM,
  });

  const questionAnswers = useTicketQuestions(createForm.category, showCreateModal);

  const [editForm, setEditForm] = useState<UpdateTicketDto>({
    title: '',
    description: '',
    priority: TICKET_PRIORITY.MEDIUM,
    category: TICKET_CATEGORY.OTHER,
  });

  const [assignUserId, setAssignUserId] = useState<number | null>(null);
  const [resolution, setResolution] = useState('');

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev => ({ ...prev, search: searchTerm || undefined, page: 1 }));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch assignable employees on mount
  useEffect(() => {
    dispatch(fetchEmployees({ pageSize: 100 }));
  }, [dispatch]);

  // Fetch on tab/filter change
  useEffect(() => {
    if (activeTab === 'all') {
      dispatch(fetchTickets(filters));
    } else {
      dispatch(fetchMyAssignedTickets({
        page: assignedPage,
        limit: 10,
        status: filters.status,
        priority: filters.priority,
        category: filters.category,
        search: filters.search,
      }));
    }
  }, [dispatch, activeTab, filters, assignedPage]);

  const activePagination = activeTab === 'all' ? pagination : assignedPagination;

  const refetchBoth = () => {
    dispatch(fetchTickets(filters));
    if (activeTab === 'assigned') {
      dispatch(fetchMyAssignedTickets({
        page: assignedPage, limit: 10,
        status: filters.status, priority: filters.priority,
        category: filters.category, search: filters.search,
      }));
    }
  };

  // Handlers
  const handleCreateTicket = async () => {
    const formError = ticketFormError(createForm);
    if (formError) {
      toast({ title: "Validation Error", description: formError, variant: "destructive" });
      return;
    }
    if (questionAnswers.missingRequired) {
      toast({ title: "Validation Error", description: `Please answer "${questionAnswers.missingRequired.label}"`, variant: "destructive" });
      return;
    }
    const result = await dispatch(createTicket({ ...createForm, answers: questionAnswers.answers }));
    if (createTicket.rejected.match(result)) {
      toast({ title: "Error", description: result.error.message || "Failed to create ticket.", variant: "destructive" });
      questionAnswers.reload();
      return;
    }
    toast({ title: "Ticket created" });
    setShowCreateModal(false);
    questionAnswers.reset();
    setCreateForm({ title: '', description: '', category: TICKET_CATEGORY.OTHER, priority: TICKET_PRIORITY.MEDIUM });
    dispatch(fetchTickets(filters));
  };

  const handleViewTicket = async (ticket: TicketType) => {
    const result = await dispatch(fetchTicketById(ticket.id));
    if (fetchTicketById.rejected.match(result)) {
      toast({ title: "Error", description: result.error.message || "Failed to load ticket details.", variant: "destructive" });
      return;
    }
    setShowDetailModal(true);
  };

  const handleOpenEdit = (ticket: TicketType) => {
    dispatch(setSelectedTicket(ticket));
    setEditForm({
      title: ticket.title,
      description: ticket.description || '',
      priority: ticket.priority,
      category: ticket.category,
    });
    setShowEditModal(true);
  };

  const handleUpdateTicket = async () => {
    if (!selectedTicket) return;
    const formError = ticketFormError(editForm);
    if (formError) {
      toast({ title: "Validation Error", description: formError, variant: "destructive" });
      return;
    }
    const result = await dispatch(updateTicket({ id: selectedTicket.id, data: editForm }));
    if (updateTicket.rejected.match(result)) {
      toast({ title: "Error", description: result.error.message || "Failed to update ticket.", variant: "destructive" });
      return;
    }
    toast({ title: "Ticket updated" });
    setShowEditModal(false);
    dispatch(setSelectedTicket(null));
    refetchBoth();
  };

  const handleAssignTicket = async () => {
    if (!selectedTicket || !assignUserId) {
      toast({ title: "Validation Error", description: "Please select a user to assign", variant: "destructive" });
      return;
    }
    const result = await dispatch(assignTicket({ id: selectedTicket.id, assignedTo: assignUserId }));
    if (assignTicket.rejected.match(result)) {
      toast({ title: "Error", description: result.error.message || "Failed to assign ticket.", variant: "destructive" });
      return;
    }
    toast({ title: "Ticket assigned" });
    setShowAssignModal(false);
    setAssignUserId(null);
    dispatch(setSelectedTicket(null));
    dispatch(fetchTickets(filters));
  };

  const handleUpdateStatus = async (ticketId: number, status: TICKET_STATUS, note?: string) => {
    const result = await dispatch(updateTicketStatus({ id: ticketId, status, note }));
    if (updateTicketStatus.rejected.match(result)) {
      toast({ title: "Error", description: result.error.message || "Failed to update ticket status.", variant: "destructive" });
      return false;
    }
    toast({ title: "Success", description: `Ticket moved to ${STATUS_LABELS[status]}.` });
    refetchBoth();
    return true;
  };

  const handleResolveTicket = async () => {
    if (!selectedTicket || !resolution.trim()) {
      toast({ title: "Validation Error", description: "Please provide a resolution", variant: "destructive" });
      return;
    }
    const result = await dispatch(resolveTicket({ id: selectedTicket.id, resolution }));
    if (resolveTicket.rejected.match(result)) {
      toast({ title: "Error", description: result.error.message || "Failed to resolve ticket.", variant: "destructive" });
      return;
    }
    toast({ title: "Ticket resolved" });
    setShowResolveModal(false);
    setResolution('');
    dispatch(setSelectedTicket(null));
    refetchBoth();
  };

  const handleDeleteTicket = async () => {
    if (!selectedTicket) return;
    const result = await dispatch(deleteTicket(selectedTicket.id));
    if (deleteTicket.rejected.match(result)) {
      toast({ title: "Error", description: result.error.message || "Failed to delete ticket.", variant: "destructive" });
      return;
    }
    toast({ title: "Ticket deleted" });
    setShowDeleteModal(false);
    dispatch(setSelectedTicket(null));
    dispatch(fetchTickets(filters));
  };

  // Display helpers
  const getStatusBadge = (status: TICKET_STATUS) => {
    switch (status) {
      case TICKET_STATUS.OPEN:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-blue-800 shadow-none hover:bg-transparent">{STATUS_LABELS[status]}</Badge>;
      case TICKET_STATUS.IN_PROGRESS:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-yellow-800 shadow-none hover:bg-transparent">{STATUS_LABELS[status]}</Badge>;
      case TICKET_STATUS.CLOSED:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent">{STATUS_LABELS[status]}</Badge>;
      default:
        return <Badge variant="secondary">{STATUS_LABELS[status]}</Badge>;
    }
  };

  const getPriorityBadge = (priority: TICKET_PRIORITY) => {
    switch (priority) {
      case TICKET_PRIORITY.LOW:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-gray-800 shadow-none hover:bg-transparent">{PRIORITY_LABELS[priority]}</Badge>;
      case TICKET_PRIORITY.MEDIUM:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-blue-800 shadow-none hover:bg-transparent">{PRIORITY_LABELS[priority]}</Badge>;
      case TICKET_PRIORITY.HIGH:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-orange-800 shadow-none hover:bg-transparent">{PRIORITY_LABELS[priority]}</Badge>;
      case TICKET_PRIORITY.URGENT:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent"><Flag className="w-3 h-3 mr-1" />{PRIORITY_LABELS[priority]}</Badge>;
      default:
        return <Badge variant="secondary">{PRIORITY_LABELS[priority]}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const handleClearFilters = () => {
    setFilters({ page: 1, limit: 10 });
    setSearchTerm('');
  };

  const openCount = tickets.filter(t => t.status === TICKET_STATUS.OPEN).length;
  const inProgressCount = tickets.filter(t => t.status === TICKET_STATUS.IN_PROGRESS).length;
  const closedCount = tickets.filter(t => t.status === TICKET_STATUS.CLOSED).length;

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>Ticket Management</h1>
          <p className="text-foreground/70 mt-2">Manage and resolve all organization tickets</p>
        </div>
        <Button className={themeClasses.primaryButton} onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create New Ticket
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${theme.primary}/20 rounded-full flex items-center justify-center`}>
                  <Ticket className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{pagination.total}</p>
                  <p className="text-sm text-foreground/70">Total Tickets</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${theme.secondaryColor}/20 rounded-full flex items-center justify-center`}>
                  <Clock className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{openCount}</p>
                  <p className="text-sm text-foreground/70">Open</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${theme.accentColor}/20 rounded-full flex items-center justify-center`}>
                  <AlertTriangle className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{inProgressCount}</p>
                  <p className="text-sm text-foreground/70">In Progress</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${theme.primaryColor}/20 rounded-full flex items-center justify-center`}>
                  <CheckCircle className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{closedCount}</p>
                  <p className="text-sm text-foreground/70">Closed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'all' | 'assigned')}>
        <TabsList>
          <TabsTrigger value="all">All Tickets</TabsTrigger>
          <TabsTrigger value="assigned">My Assigned</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-4">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-foreground/50" />
                    <Input
                      placeholder="Search tickets..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <Select
                    value={filters.status || 'all'}
                    onValueChange={(v) => setFilters(prev => ({ ...prev, status: v === 'all' ? undefined : v as TICKET_STATUS, page: 1 }))}
                  >
                    <SelectTrigger className="w-[150px]"><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value={TICKET_STATUS.OPEN}>Open</SelectItem>
                      <SelectItem value={TICKET_STATUS.IN_PROGRESS}>In Progress</SelectItem>
                      <SelectItem value={TICKET_STATUS.CLOSED}>Closed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select
                    value={filters.priority || 'all'}
                    onValueChange={(v) => setFilters(prev => ({ ...prev, priority: v === 'all' ? undefined : v as TICKET_PRIORITY, page: 1 }))}
                  >
                    <SelectTrigger className="w-[150px]"><SelectValue placeholder="Priority" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priority</SelectItem>
                      <SelectItem value={TICKET_PRIORITY.LOW}>Low</SelectItem>
                      <SelectItem value={TICKET_PRIORITY.MEDIUM}>Medium</SelectItem>
                      <SelectItem value={TICKET_PRIORITY.HIGH}>High</SelectItem>
                      <SelectItem value={TICKET_PRIORITY.URGENT}>Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select
                    value={filters.category || 'all'}
                    onValueChange={(v) => setFilters(prev => ({ ...prev, category: v === 'all' ? undefined : v as TICKET_CATEGORY, page: 1 }))}
                  >
                    <SelectTrigger className="w-[180px]"><SelectValue placeholder="Category" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" onClick={handleClearFilters}>
                    <X className="w-4 h-4 mr-2" />Clear
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Showing {tickets.length} of {pagination.total} tickets
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Tickets Table */}
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-8 text-center">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-foreground/50" />
                  <p className="text-foreground/70">Loading tickets...</p>
                </div>
              ) : tickets.length === 0 ? (
                <div className="p-8 text-center">
                  <Ticket className="w-12 h-12 mx-auto mb-4 text-foreground/30" />
                  <p className="text-foreground/70 mb-4">No tickets found</p>
                  <Button onClick={() => setShowCreateModal(true)}>
                    <Plus className="w-4 h-4 mr-2" />Create Your First Ticket
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Assigned To</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tickets.map((ticket) => (
                      <TableRow key={ticket.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleViewTicket(ticket)}>
                        <TableCell className="font-medium">{ticket.title}</TableCell>
                        <TableCell><Badge variant="outline">{CATEGORY_LABELS[ticket.category]}</Badge></TableCell>
                        <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>
                        <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                        <TableCell>
                          {ticket.assigned_user
                            ? <span className="text-sm">{ticket.assigned_user.name}</span>
                            : <span className="text-sm text-muted-foreground">Unassigned</span>
                          }
                        </TableCell>
                        <TableCell className="text-sm text-foreground/70">{formatDate(ticket.created_at)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="sm" onClick={() => handleViewTicket(ticket)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => { dispatch(setSelectedTicket(ticket)); setShowAssignModal(true); }}>
                              <UserPlus className="w-4 h-4" />
                            </Button>
                            {ticket.status !== TICKET_STATUS.CLOSED && (
                              <Button variant="ghost" size="sm" onClick={() => handleOpenEdit(ticket)}>
                                <Edit className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assigned" className="space-y-6">
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-8 text-center">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-foreground/50" />
                  <p className="text-foreground/70">Loading assigned tickets...</p>
                </div>
              ) : assignedTickets.length === 0 ? (
                <div className="p-8 text-center">
                  <Ticket className="w-12 h-12 mx-auto mb-4 text-foreground/30" />
                  <p className="text-foreground/70">No assigned tickets</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assignedTickets.map((ticket) => (
                      <TableRow key={ticket.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleViewTicket(ticket)}>
                        <TableCell className="font-medium">{ticket.title}</TableCell>
                        <TableCell><Badge variant="outline">{CATEGORY_LABELS[ticket.category]}</Badge></TableCell>
                        <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>
                        <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                        <TableCell className="text-sm text-foreground/70">{formatDate(ticket.created_at)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="sm" onClick={() => handleViewTicket(ticket)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            {ticket.status === TICKET_STATUS.OPEN && (
                              <Button variant="ghost" size="sm" disabled={submitLock.pending} onClick={() => submitLock.run(() => handleUpdateStatus(ticket.id, TICKET_STATUS.IN_PROGRESS))}>
                                <Clock className="w-4 h-4" />
                              </Button>
                            )}
                            {ticket.status !== TICKET_STATUS.CLOSED && (
                              <Button variant="ghost" size="sm" onClick={() => { dispatch(setSelectedTicket(ticket)); setShowResolveModal(true); }}>
                                <CheckCircle2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Pagination */}
      {activePagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-foreground/70">
            Page {activePagination.page} of {activePagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={activePagination.page === 1}
              onClick={() => (activeTab === 'assigned' ? setAssignedPage((p) => p - 1) : setFilters(prev => ({ ...prev, page: (prev.page ?? 1) - 1 })))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              disabled={activePagination.page === activePagination.totalPages}
              onClick={() => (activeTab === 'assigned' ? setAssignedPage((p) => p + 1) : setFilters(prev => ({ ...prev, page: (prev.page ?? 1) + 1 })))}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Create Ticket Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Ticket</DialogTitle>
            <DialogDescription>Submit a new support ticket for assistance</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="Enter ticket title"
                value={createForm.title}
                onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                maxLength={255}
              />
              <p className="text-xs text-foreground/50">{createForm.title.length}/255 characters</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={createForm.category} onValueChange={(v) => setCreateForm({ ...createForm, category: v as TICKET_CATEGORY })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={createForm.priority} onValueChange={(v) => setCreateForm({ ...createForm, priority: v as TICKET_PRIORITY })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(PRIORITY_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <TicketQuestionFields questions={questionAnswers.questions} values={questionAnswers.values} onChange={questionAnswers.setValue} status={questionAnswers.status} onRetry={questionAnswers.reload} />
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your issue or request..."
                value={createForm.description}
                onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button disabled={submitLock.pending || isLoading || questionAnswers.status === 'loading'} onClick={() => submitLock.run(handleCreateTicket)}>
              <Send className="w-4 h-4 mr-2" />Create Ticket
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ticket Detail Modal */}
      <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedTicket && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <DialogTitle className="text-2xl">{selectedTicket.title}</DialogTitle>
                    <DialogDescription className="mt-2">Ticket #{selectedTicket.id}</DialogDescription>
                  </div>
                  <div className="flex gap-2">
                    {getStatusBadge(selectedTicket.status)}
                    {getPriorityBadge(selectedTicket.priority)}
                  </div>
                </div>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-foreground/70">Category</Label>
                    <p className="font-medium">{CATEGORY_LABELS[selectedTicket.category]}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-foreground/70">Priority</Label>
                    <p className="font-medium">{PRIORITY_LABELS[selectedTicket.priority]}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-foreground/70">Status</Label>
                    <p className="font-medium">{STATUS_LABELS[selectedTicket.status]}</p>
                  </div>
                  {selectedTicket.assigned_user && (
                    <div>
                      <Label className="text-sm text-foreground/70">Assigned To</Label>
                      <p className="font-medium">{selectedTicket.assigned_user.name}</p>
                      <p className="text-sm text-foreground/50">{selectedTicket.assigned_user.email}</p>
                    </div>
                  )}
                </div>
                {selectedTicket.description && (
                  <div>
                    <Label className="text-sm text-foreground/70">Description</Label>
                    <p className="mt-1 whitespace-pre-wrap">{selectedTicket.description}</p>
                  </div>
                )}
                {selectedTicket.resolution && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <Label className="text-sm text-foreground/70">Resolution</Label>
                    <p className="mt-1 whitespace-pre-wrap">{selectedTicket.resolution}</p>
                    {selectedTicket.resolved_at && (
                      <p className="text-xs text-foreground/50 mt-2">Resolved on {formatDate(selectedTicket.resolved_at)}</p>
                    )}
                  </div>
                )}
                <TicketAnswerList answers={selectedTicket.answers} />
                <TicketStatusPanel
                  ticket={selectedTicket}
                  canChange
                  onChangeStatus={(status, note) => handleUpdateStatus(selectedTicket.id, status, note)}
                  onRequestClose={() => { setShowDetailModal(false); setShowResolveModal(true); }}
                />
                <TicketCommentThread key={selectedTicket.id} ticketId={selectedTicket.id} />
                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <Label className="text-sm text-foreground/70">Created</Label>
                    <p className="text-sm">{formatDate(selectedTicket.created_at)}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-foreground/70">Last Updated</Label>
                    <p className="text-sm">{formatDate(selectedTicket.updated_at)}</p>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowDetailModal(false)}>
                  <ArrowLeft className="w-4 h-4 mr-2" />Back to List
                </Button>
                {!selectedTicket.assigned_user && (
                  <Button onClick={() => { setShowDetailModal(false); setShowAssignModal(true); }}>
                    <UserPlus className="w-4 h-4 mr-2" />Assign Ticket
                  </Button>
                )}
                <Button variant="destructive" onClick={() => { setShowDetailModal(false); setShowDeleteModal(true); }}>
                  <Trash2 className="w-4 h-4 mr-2" />Delete
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Ticket Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Ticket</DialogTitle>
            <DialogDescription>Update ticket information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title *</Label>
              <Input
                id="edit-title"
                placeholder="Enter ticket title"
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                maxLength={255}
              />
              <p className="text-xs text-foreground/50">{editForm.title?.length || 0}/255 characters</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-category">Category *</Label>
                <Select value={editForm.category} onValueChange={(v) => setEditForm({ ...editForm, category: v as TICKET_CATEGORY })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-priority">Priority</Label>
                <Select value={editForm.priority} onValueChange={(v) => setEditForm({ ...editForm, priority: v as TICKET_PRIORITY })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(PRIORITY_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                placeholder="Describe your issue or request..."
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditModal(false)}>Cancel</Button>
            <Button onClick={() => submitLock.run(handleUpdateTicket)} disabled={submitLock.pending}><Send className="w-4 h-4 mr-2" />Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Ticket Modal */}
      <Dialog open={showAssignModal} onOpenChange={setShowAssignModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Ticket</DialogTitle>
            <DialogDescription>Assign this ticket to a staff member (HR Manager or Admin)</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="assign-user">Assign To</Label>
              <Select
                value={assignUserId ? String(assignUserId) : ''}
                onValueChange={(value) => setAssignUserId(value ? parseInt(value) : null)}
              >
                <SelectTrigger id="assign-user">
                  <SelectValue placeholder="Select an employee" />
                </SelectTrigger>
                <SelectContent>
                  {assignableEmployees.length === 0 ? (
                    <SelectItem value="__none" disabled>No employees found</SelectItem>
                  ) : (
                    assignableEmployees.map((emp) => (
                      <SelectItem key={emp.user_id ?? emp.id} value={String(emp.user_id ?? emp.id)}>
                        {emp.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <p className="text-xs text-foreground/50">Select a staff member to assign this ticket to</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAssignModal(false)}>Cancel</Button>
            <Button onClick={() => submitLock.run(handleAssignTicket)} disabled={submitLock.pending}><UserPlus className="w-4 h-4 mr-2" />Assign</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Resolve Ticket Modal */}
      <Dialog open={showResolveModal} onOpenChange={setShowResolveModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resolve Ticket</DialogTitle>
            <DialogDescription>Provide resolution details for this ticket</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="resolution">Resolution *</Label>
              <Textarea
                id="resolution"
                placeholder="Describe how the issue was resolved..."
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResolveModal(false)}>Cancel</Button>
            <Button onClick={() => submitLock.run(handleResolveTicket)} disabled={submitLock.pending}><CheckCircle2 className="w-4 h-4 mr-2" />Resolve Ticket</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Ticket Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Ticket</DialogTitle>
            <DialogDescription>Are you sure you want to delete this ticket? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => submitLock.run(handleDeleteTicket)} disabled={submitLock.pending}>
              <Trash2 className="w-4 h-4 mr-2" />Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
