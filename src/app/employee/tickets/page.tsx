"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
  Ticket,
  Search,
  Plus,
  Edit,
  Eye,
  RefreshCw,
  Flag,
  X,
  Send,
  ArrowLeft,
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
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/components/ui/use-toast';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useSubmitLock } from '@/hooks/useSubmitLock';
import { ticketFormError } from '@/lib/ticketForm';
import {
  fetchMyTickets,
  fetchTicketById,
  createTicket,
  updateTicket,
  setSelectedTicket,
} from '@/store/slices/ticketsSlice';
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
import KPICard from '@/components/KPICard';

export default function EmployeeTickets() {
  const dispatch = useAppDispatch();
  const { themeClasses, cssVariables } = useTheme();
  const { toast } = useToast();

  // Redux state
  const tickets = useAppSelector(state => state.tickets.myTickets ?? []);
  const selectedTicket = useAppSelector(state => state.tickets.selectedTicket ?? null);
  const isLoading = useAppSelector(state => state.tickets.isLoading);
  const pagination = useAppSelector(state => state.tickets.myPagination);

  // UI state
  const submitLock = useSubmitLock();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [filters, setFilters] = useState<TicketQueryDto>({ page: 1, limit: 10 });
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

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev => ({ ...prev, search: searchTerm || undefined, page: 1 }));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch on filter change
  useEffect(() => {
    dispatch(fetchMyTickets(filters));
  }, [dispatch, filters]);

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
    dispatch(fetchMyTickets(filters));
  };

  const handleViewTicket = async (id: number) => {
    const result = await dispatch(fetchTicketById(id));
    if (fetchTicketById.rejected.match(result)) {
      toast({ title: "Error", description: result.error.message || "Failed to load ticket details.", variant: "destructive" });
      return;
    }
    setShowDetailModal(true);
  };

  const handleOpenEdit = (ticket: TicketType) => {
    if (ticket.status === TICKET_STATUS.CLOSED) {
      toast({ title: "Cannot Edit", description: "You cannot update a closed ticket.", variant: "destructive" });
      return;
    }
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
    dispatch(fetchMyTickets(filters));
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

  const openCount = useMemo(
    () => tickets.filter((t) => t.status === TICKET_STATUS.OPEN).length,
    [tickets],
  );
  const inProgressCount = useMemo(
    () => tickets.filter((t) => t.status === TICKET_STATUS.IN_PROGRESS).length,
    [tickets],
  );
  const closedCount = useMemo(
    () => tickets.filter((t) => t.status === TICKET_STATUS.CLOSED).length,
    [tickets],
  );

  const glassPanel = `frosted-glass ${themeClasses.gradientCard} rounded-2xl border border-white/20 shadow-xl`;
  const glassInput =
    'bg-white/50 border-white/40 backdrop-blur-md shadow-sm focus-visible:ring-[hsl(var(--theme-primary))]/30';

  return (
    <div className="space-y-6 sm:space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={`text-2xl sm:text-3xl font-bold ${themeClasses.primaryText}`}>My Tickets</h1>
          <p className="text-foreground/70 mt-2">Create and manage your support tickets</p>
        </div>
        <Button className={`w-full sm:w-auto ${themeClasses.primaryButton}`} onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create New Ticket
        </Button>
      </div>

      {/* KPI cards — same style as employee dashboard */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-6">
        <KPICard
          title="Total Tickets"
          value={isLoading && pagination.total === 0 ? '—' : pagination.total}
          description="Matching your filters"
          trend="All results"
          interactiveImage="tickets"
          animationDelay={0}
        />
        <KPICard
          title="Open"
          value={isLoading && tickets.length === 0 ? '—' : openCount}
          description="On this page"
          trend="Awaiting pickup"
          interactiveImage="calendar"
          animationDelay={200}
        />
        <KPICard
          title="In Progress"
          value={isLoading && tickets.length === 0 ? '—' : inProgressCount}
          description="On this page"
          trend="Being handled"
          interactiveImage="escalations"
          animationDelay={400}
        />
        <KPICard
          title="Closed"
          value={isLoading && tickets.length === 0 ? '—' : closedCount}
          description="On this page"
          trend="Resolved"
          interactiveImage="present"
          animationDelay={600}
        />
      </div>

      {/* Filters */}
      <Card className={glassPanel}>
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
              <div className="relative w-full sm:flex-1 sm:min-w-[220px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-foreground/50" />
                <Input
                  placeholder="Search tickets..."
                  className={`pl-10 ${glassInput}`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select
                value={filters.status || 'all'}
                onValueChange={(v) => setFilters(prev => ({ ...prev, status: v === 'all' ? undefined : v as TICKET_STATUS, page: 1 }))}
              >
                <SelectTrigger className={`w-full sm:w-[150px] ${glassInput}`}><SelectValue placeholder="Status" /></SelectTrigger>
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
                <SelectTrigger className={`w-full sm:w-[150px] ${glassInput}`}><SelectValue placeholder="Priority" /></SelectTrigger>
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
                <SelectTrigger className={`w-full sm:w-[180px] ${glassInput}`}><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" className={`w-full sm:w-auto ${themeClasses.secondaryButton}`} onClick={handleClearFilters}>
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
      <Card className={`${glassPanel} overflow-hidden`}>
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
              <Button className={themeClasses.primaryButton} onClick={() => setShowCreateModal(true)}>
                <Plus className="w-4 h-4 mr-2" />Create Your First Ticket
              </Button>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <Table className="min-w-[900px]">
                <TableHeader>
                  <TableRow className="border-b border-white/25 bg-white/20 backdrop-blur-md hover:bg-white/25">
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Title</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Category</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Priority</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Status</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Created</TableHead>
                    <TableHead className={`${themeClasses.primaryText} font-semibold`}>Last Updated</TableHead>
                    <TableHead className={`text-right ${themeClasses.primaryText} font-semibold`}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tickets.map((ticket) => (
                    <TableRow
                      key={ticket.id}
                      className="cursor-pointer border-b border-white/15 bg-white/5 hover:bg-white/25 data-[state=selected]:bg-white/30 transition-colors"
                      onClick={() => handleViewTicket(ticket.id)}
                    >
                      <TableCell className="font-medium">{ticket.title}</TableCell>
                      <TableCell><Badge variant="outline">{CATEGORY_LABELS[ticket.category]}</Badge></TableCell>
                      <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>
                      <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                      <TableCell className="text-sm text-foreground/70">{formatDate(ticket.created_at)}</TableCell>
                      <TableCell className="text-sm text-foreground/70">{formatDate(ticket.updated_at)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="sm" aria-label={`View ticket ${ticket.title}`} onClick={() => handleViewTicket(ticket.id)}>
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          </Button>
                          {ticket.status !== TICKET_STATUS.CLOSED && (
                            <Button variant="ghost" size="sm" aria-label={`Edit ticket ${ticket.title}`} onClick={() => handleOpenEdit(ticket)}>
                              <Edit className="w-4 h-4" aria-hidden="true" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-foreground/70">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              className={`flex-1 sm:flex-none ${themeClasses.secondaryButton}`}
              disabled={pagination.page === 1}
              onClick={() => setFilters(prev => ({ ...prev, page: (prev.page ?? 1) - 1 }))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              className={`flex-1 sm:flex-none ${themeClasses.secondaryButton}`}
              disabled={pagination.page === pagination.totalPages}
              onClick={() => setFilters(prev => ({ ...prev, page: (prev.page ?? 1) + 1 }))}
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
            <Button variant="outline" className={themeClasses.secondaryButton} onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button className={themeClasses.primaryButton} disabled={submitLock.pending || isLoading || questionAnswers.status === 'loading'} onClick={() => submitLock.run(handleCreateTicket)}>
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
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <DialogTitle className="text-2xl">{selectedTicket.title}</DialogTitle>
                    <DialogDescription className="mt-2">Ticket #{selectedTicket.id}</DialogDescription>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {getStatusBadge(selectedTicket.status)}
                    {getPriorityBadge(selectedTicket.priority)}
                  </div>
                </div>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <TicketStatusPanel ticket={selectedTicket} />
                <TicketCommentThread key={selectedTicket.id} ticketId={selectedTicket.id} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t">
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
                <Button variant="outline" className={themeClasses.secondaryButton} onClick={() => setShowDetailModal(false)}>
                  <ArrowLeft className="w-4 h-4 mr-2" />Back to List
                </Button>
                {selectedTicket.status !== TICKET_STATUS.CLOSED && (
                  <Button className={themeClasses.primaryButton} onClick={() => { setShowDetailModal(false); handleOpenEdit(selectedTicket); }}>
                    <Edit className="w-4 h-4 mr-2" />Edit Ticket
                  </Button>
                )}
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
            <DialogDescription>Update your ticket information</DialogDescription>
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
            <Button variant="outline" className={themeClasses.secondaryButton} onClick={() => setShowEditModal(false)}>Cancel</Button>
            <Button className={themeClasses.primaryButton} onClick={() => submitLock.run(handleUpdateTicket)} disabled={submitLock.pending}><Send className="w-4 h-4 mr-2" />Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
