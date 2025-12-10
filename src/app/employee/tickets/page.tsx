"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from "framer-motion";
import { 
  Ticket,
  Search,
  Filter,
  Plus,
  Clock,
  User,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Edit,
  Eye,
  RefreshCw,
  Calendar,
  Tag,
  Flag,
  X,
  Send,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/components/ui/use-toast';
import { apiClient } from '@/lib/api';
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

export default function EmployeeTickets() {
  const { user } = useAuth();
  const { theme, themeClasses, cssVariables } = useTheme();
  const { toast } = useToast();

  // State management
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<TicketType | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  
  // Filter state
  const [filters, setFilters] = useState<TicketQueryDto>({
    page: 1,
    limit: 10,
    status: undefined,
    priority: undefined,
    category: undefined,
    search: undefined,
  });

  // Pagination state
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  // Create ticket form state
  const [createForm, setCreateForm] = useState<CreateTicketDto>({
    title: '',
    description: '',
    category: TICKET_CATEGORY.OTHER,
    priority: TICKET_PRIORITY.MEDIUM,
  });

  // Edit ticket form state
  const [editForm, setEditForm] = useState<UpdateTicketDto>({
    title: '',
    description: '',
    priority: TICKET_PRIORITY.MEDIUM,
    category: TICKET_CATEGORY.OTHER,
  });

  // Debounced search
  const [searchTerm, setSearchTerm] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev => ({ ...prev, search: searchTerm || undefined, page: 1 }));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch tickets
  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiClient.getMyTickets(filters);
      
      if (response && response.data) {
        console.log('Ticket API Response:', response);
        console.log('Response data:', response.data);
        console.log('Items:', response.data.items);
        console.log('Meta:', response.data.meta);
        
        // Handle both possible response structures
        // Structure 1: { data: { items: [], meta: {} } }
        // Structure 2: { data: { items: [], pagination: {} } } (should be transformed by API client)
        let items: TicketType[] = [];
        let meta = {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        };

        if (response.data.items) {
          items = Array.isArray(response.data.items) ? response.data.items : [];
        }

        if (response.data.meta) {
          meta = {
            total: response.data.meta.total ?? 0,
            page: response.data.meta.page ?? 1,
            limit: response.data.meta.limit ?? 10,
            totalPages: response.data.meta.totalPages ?? 0,
          };
        } else if (response.data.pagination) {
          // Fallback: if meta doesn't exist but pagination does, transform it
          meta = {
            total: response.data.pagination.total ?? 0,
            page: response.data.pagination.page ?? 1,
            limit: response.data.pagination.limit ?? 10,
            totalPages: response.data.pagination.pages ?? 0,
          };
        }
        
        setTickets(items);
        setPagination(meta);
        
        console.log('Set tickets:', items.length);
        console.log('Set pagination:', meta);
      } else {
        console.warn('No data in response:', response);
        setTickets([]);
        setPagination({
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        });
      }
    } catch (error: any) {
      console.error('Failed to fetch tickets:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to load tickets. Please try again.",
        variant: "destructive",
      });
      setTickets([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]); // Only depend on filters, toast is stable

  useEffect(() => {
    fetchTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  // Create ticket
  const handleCreateTicket = async () => {
    if (!createForm.title.trim() || !createForm.category) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await apiClient.createTicket(createForm);
      if (response.data) {
        toast({
          title: "Success",
          description: "Ticket created successfully!",
        });
        setShowCreateModal(false);
        setCreateForm({
          title: '',
          description: '',
          category: TICKET_CATEGORY.OTHER,
          priority: TICKET_PRIORITY.MEDIUM,
        });
        fetchTickets();
      }
    } catch (error: any) {
      console.error('Failed to create ticket:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create ticket. Please try again.",
        variant: "destructive",
      });
    }
  };

  // View ticket details
  const handleViewTicket = async (id: number) => {
    try {
      const response = await apiClient.getTicketById(id);
      if (response.data) {
        setSelectedTicket(response.data);
        setShowDetailModal(true);
      }
    } catch (error: any) {
      console.error('Failed to fetch ticket:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to load ticket details.",
        variant: "destructive",
      });
    }
  };

  // Open edit modal
  const handleOpenEdit = (ticket: TicketType) => {
    if (ticket.status === TICKET_STATUS.CLOSED) {
      toast({
        title: "Cannot Edit",
        description: "You cannot update a closed ticket.",
        variant: "destructive",
      });
      return;
    }
    setSelectedTicket(ticket);
    setEditForm({
      title: ticket.title,
      description: ticket.description || '',
      priority: ticket.priority,
      category: ticket.category,
    });
    setShowEditModal(true);
  };

  // Update ticket
  const handleUpdateTicket = async () => {
    if (!selectedTicket) return;

    try {
      const response = await apiClient.updateTicket(selectedTicket.id, editForm);
      if (response.data) {
        toast({
          title: "Success",
          description: "Ticket updated successfully!",
        });
        setShowEditModal(false);
        setSelectedTicket(null);
        fetchTickets();
      }
    } catch (error: any) {
      console.error('Failed to update ticket:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update ticket. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Status badge
  const getStatusBadge = (status: TICKET_STATUS) => {
    switch (status) {
      case TICKET_STATUS.OPEN:
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">{STATUS_LABELS[status]}</Badge>;
      case TICKET_STATUS.IN_PROGRESS:
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">{STATUS_LABELS[status]}</Badge>;
      case TICKET_STATUS.CLOSED:
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">{STATUS_LABELS[status]}</Badge>;
      default:
        return <Badge variant="secondary">{STATUS_LABELS[status]}</Badge>;
    }
  };

  // Priority badge
  const getPriorityBadge = (priority: TICKET_PRIORITY) => {
    switch (priority) {
      case TICKET_PRIORITY.LOW:
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">{PRIORITY_LABELS[priority]}</Badge>;
      case TICKET_PRIORITY.MEDIUM:
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">{PRIORITY_LABELS[priority]}</Badge>;
      case TICKET_PRIORITY.HIGH:
        return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100">{PRIORITY_LABELS[priority]}</Badge>;
      case TICKET_PRIORITY.URGENT:
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100"><Flag className="w-3 h-3 mr-1" />{PRIORITY_LABELS[priority]}</Badge>;
      default:
        return <Badge variant="secondary">{PRIORITY_LABELS[priority]}</Badge>;
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({
      page: 1,
      limit: 10,
    });
    setSearchTerm('');
  };

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl font-bold ${themeClasses.primaryText}`}>My Tickets</h1>
          <p className="text-foreground/70 mt-2">
            Create and manage your support tickets
          </p>
        </div>
        <Button 
          className={themeClasses.primaryButton}
          onClick={() => setShowCreateModal(true)}
        >
          <Plus className="w-4 h-4 mr-2" />
          Create New Ticket
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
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

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${theme.secondaryColor}/20 rounded-full flex items-center justify-center`}>
                  <Clock className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {tickets.filter(t => t.status === TICKET_STATUS.OPEN).length}
                  </p>
                  <p className="text-sm text-foreground/70">Open</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${theme.accentColor}/20 rounded-full flex items-center justify-center`}>
                  <AlertTriangle className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {tickets.filter(t => t.status === TICKET_STATUS.IN_PROGRESS).length}
                  </p>
                  <p className="text-sm text-foreground/70">In Progress</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className={`frosted-glass ${themeClasses.gradientCard}`}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${theme.primaryColor}/20 rounded-full flex items-center justify-center`}>
                  <CheckCircle className={`w-6 h-6 ${themeClasses.primaryIcon}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {tickets.filter(t => t.status === TICKET_STATUS.CLOSED).length}
                  </p>
                  <p className="text-sm text-foreground/70">Closed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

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
                onValueChange={(value) => 
                  setFilters(prev => ({ ...prev, status: value === 'all' ? undefined : value as TICKET_STATUS, page: 1 }))
                }
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value={TICKET_STATUS.OPEN}>Open</SelectItem>
                  <SelectItem value={TICKET_STATUS.IN_PROGRESS}>In Progress</SelectItem>
                  <SelectItem value={TICKET_STATUS.CLOSED}>Closed</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={filters.priority || 'all'}
                onValueChange={(value) => 
                  setFilters(prev => ({ ...prev, priority: value === 'all' ? undefined : value as TICKET_PRIORITY, page: 1 }))
                }
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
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
                onValueChange={(value) => 
                  setFilters(prev => ({ ...prev, category: value === 'all' ? undefined : value as TICKET_CATEGORY, page: 1 }))
                }
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={clearFilters}>
                <X className="w-4 h-4 mr-2" />
                Clear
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
          {loading ? (
            <div className="p-8 text-center">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-foreground/50" />
              <p className="text-foreground/70">Loading tickets...</p>
            </div>
          ) : tickets.length === 0 ? (
            <div className="p-8 text-center">
              <Ticket className="w-12 h-12 mx-auto mb-4 text-foreground/30" />
              <p className="text-foreground/70 mb-4">No tickets found</p>
              <Button onClick={() => setShowCreateModal(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Ticket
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
                  <TableHead>Created</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tickets.map((ticket) => (
                  <TableRow key={ticket.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleViewTicket(ticket.id)}>
                    <TableCell className="font-medium">{ticket.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{CATEGORY_LABELS[ticket.category]}</Badge>
                    </TableCell>
                    <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>
                    <TableCell>{getStatusBadge(ticket.status)}</TableCell>
                    <TableCell className="text-sm text-foreground/70">
                      {formatDate(ticket.created_at)}
                    </TableCell>
                    <TableCell className="text-sm text-foreground/70">
                      {formatDate(ticket.updated_at)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewTicket(ticket.id)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        {ticket.status !== TICKET_STATUS.CLOSED && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenEdit(ticket)}
                          >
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

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-foreground/70">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={pagination.page === 1}
              onClick={() => setFilters(prev => ({ ...prev, page: prev.page! - 1 }))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              disabled={pagination.page === pagination.totalPages}
              onClick={() => setFilters(prev => ({ ...prev, page: prev.page! + 1 }))}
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
            <DialogDescription>
              Submit a new support ticket for assistance
            </DialogDescription>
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
              <p className="text-xs text-foreground/50">
                {createForm.title.length}/255 characters
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={createForm.category}
                  onValueChange={(value) => setCreateForm({ ...createForm, category: value as TICKET_CATEGORY })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={createForm.priority}
                  onValueChange={(value) => setCreateForm({ ...createForm, priority: value as TICKET_PRIORITY })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PRIORITY_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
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
            <Button variant="outline" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateTicket}>
              <Send className="w-4 h-4 mr-2" />
              Create Ticket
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
                    <DialogDescription className="mt-2">
                      Ticket #{selectedTicket.id}
                    </DialogDescription>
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
                      <p className="text-xs text-foreground/50 mt-2">
                        Resolved on {formatDate(selectedTicket.resolved_at)}
                      </p>
                    )}
                  </div>
                )}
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
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to List
                </Button>
                {selectedTicket.status !== TICKET_STATUS.CLOSED && (
                  <Button onClick={() => {
                    setShowDetailModal(false);
                    handleOpenEdit(selectedTicket);
                  }}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Ticket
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
            <DialogDescription>
              Update your ticket information
            </DialogDescription>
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
              <p className="text-xs text-foreground/50">
                {editForm.title?.length || 0}/255 characters
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-category">Category *</Label>
                <Select
                  value={editForm.category}
                  onValueChange={(value) => setEditForm({ ...editForm, category: value as TICKET_CATEGORY })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-priority">Priority</Label>
                <Select
                  value={editForm.priority}
                  onValueChange={(value) => setEditForm({ ...editForm, priority: value as TICKET_PRIORITY })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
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
            <Button variant="outline" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateTicket}>
              <Send className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

