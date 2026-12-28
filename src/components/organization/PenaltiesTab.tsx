"use client";

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Save, AlertTriangle, MoreHorizontal, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-provider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchPenalties,
  createPenalty as createPenaltyThunk,
  updatePenalty as updatePenaltyThunk,
  deletePenalty as deletePenaltyThunk,
  CreatePenaltyDto,
  UpdatePenaltyDto } from '@/store/slices/organizationSlice';
import AddPenaltyModal from '@/components/AddPenaltyModal';
import { formatPKR } from '@/lib/format-pkr';
import { StatusBadge } from "@/components/StatusBadge";
import { ErrorState } from "@/components/ui/data-states";

export function PenaltiesTab() {
  const confirm = useConfirm();
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  const {
    penalties: apiPenalties,
    penaltiesLoading,
    penaltiesError,
  } = useAppSelector((state) => state.organization);

  useEffect(() => {
    dispatch(fetchPenalties(false));
  }, [dispatch]);

  const [showAddPenaltyModal, setShowAddPenaltyModal] = useState(false);

  // Edit Penalty state
  const [showEditPenaltyModal, setShowEditPenaltyModal] = useState(false);
  const [editingPenalty, setEditingPenalty] = useState<typeof apiPenalties[0] | null>(null);
  const [editPenaltyForm, setEditPenaltyForm] = useState<UpdatePenaltyDto>({
    name: '', description: '', amount: undefined, penalty_type: undefined, is_active: true
  });
  const [penaltySaving, setPenaltySaving] = useState(false);

  const addPenalty = async (penaltyData: CreatePenaltyDto) => {
    try {
      const result = await dispatch(createPenaltyThunk(penaltyData));
      if (createPenaltyThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      toast({
        title: "Penalty Added",
        description: `${penaltyData.name} has been created.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create penalty",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleEditPenalty = (penalty: typeof apiPenalties[0]) => {
    setEditingPenalty(penalty);
    setEditPenaltyForm({
      name: penalty.name,
      description: penalty.description || '',
      amount: penalty.amount ? Number(penalty.amount) : undefined,
      penalty_type: penalty.penalty_type,
      is_active: penalty.is_active,
    });
    setShowEditPenaltyModal(true);
  };

  const handleUpdatePenalty = async () => {
    if (!editingPenalty) return;
    setPenaltySaving(true);
    try {
      const result = await dispatch(updatePenaltyThunk({ id: editingPenalty.id, data: editPenaltyForm }));
      if (updatePenaltyThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      setShowEditPenaltyModal(false);
      setEditingPenalty(null);
      toast({ title: 'Penalty Updated', description: `${editPenaltyForm.name} has been updated.` });
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to update penalty', variant: 'destructive' });
    } finally {
      setPenaltySaving(false);
    }
  };

  const handleDeletePenalty = async (penaltyId: number) => {
    if (!(await confirm({ title: 'Delete this penalty?', description: 'This cannot be undone.', confirmLabel: 'Delete penalty' }))) return;
    try {
      const result = await dispatch(deletePenaltyThunk(penaltyId));
      if (deletePenaltyThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      toast({
        title: "Penalty Deleted",
        description: "Penalty has been removed.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete penalty",
        variant: "destructive",
      });
    }
  };

  return (
    <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Penalties & Disciplinary Actions
              </CardTitle>
              <CardDescription>Configure penalty policies for disciplinary actions and compliance management</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-end">
                  <Button onClick={() => setShowAddPenaltyModal(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Penalty
                  </Button>
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Penalty Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {penaltiesLoading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading penalties...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : penaltiesError ? (
                        <TableRow>
                          <TableCell colSpan={6}>
                            <ErrorState title="Could not load penalties." onRetry={() => dispatch(fetchPenalties(false))} />
                          </TableCell>
                        </TableRow>
                      ) : apiPenalties.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <AlertTriangle className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No penalties found</p>
                              <p className="text-sm text-muted-foreground">Create your first penalty to get started</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        apiPenalties.map((penalty) => (
                          <TableRow key={penalty.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                                  <AlertTriangle className="w-4 h-4 text-primary" />
                                </div>
                                {penalty.name}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {penalty.penalty_type || 'N/A'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {penalty.amount ? (
                                <Badge variant="destructive">{formatPKR(penalty.amount)}</Badge>
                              ) : (
                                <span className="text-muted-foreground text-sm">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={penalty.is_active ? "active" : "inactive"} />
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{penalty.description || '-'}</TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button aria-label={`Actions for ${penalty.name}`} variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleEditPenalty(penalty)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Penalty
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleDeletePenalty(penalty.id)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Penalty
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>

      {/* Add Penalty Modal */}
      <AddPenaltyModal
        isOpen={showAddPenaltyModal}
        onClose={() => setShowAddPenaltyModal(false)}
        onAddPenalty={addPenalty}
        existingPenalties={apiPenalties}
      />

      {/* Edit Penalty Modal */}
      <Dialog open={showEditPenaltyModal} onOpenChange={setShowEditPenaltyModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5 text-primary" />
              Edit Penalty
            </DialogTitle>
            <DialogDescription>Update penalty details</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="organization-penalty-name">Penalty Name</Label>
              <Input id="organization-penalty-name"
                value={editPenaltyForm.name || ''}
                onChange={(e) => setEditPenaltyForm({ ...editPenaltyForm, name: e.target.value })}
                placeholder="Enter penalty name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization-type">Type</Label>
              <Select
                value={editPenaltyForm.penalty_type || ''}
                onValueChange={(v) => setEditPenaltyForm({ ...editPenaltyForm, penalty_type: v as UpdatePenaltyDto['penalty_type'] })}
              >
                <SelectTrigger id="organization-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="deduction">Deduction</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="suspension">Suspension</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization-amount">Amount</Label>
              <Input id="organization-amount"
                type="number"
                value={editPenaltyForm.amount ?? ''}
                onChange={(e) => setEditPenaltyForm({ ...editPenaltyForm, amount: e.target.value ? Number(e.target.value) : undefined })}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="organization-description">Description</Label>
              <Input id="organization-description"
                value={editPenaltyForm.description || ''}
                onChange={(e) => setEditPenaltyForm({ ...editPenaltyForm, description: e.target.value })}
                placeholder="Optional description"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="penalty-active"
                checked={editPenaltyForm.is_active ?? true}
                onChange={(e) => setEditPenaltyForm({ ...editPenaltyForm, is_active: e.target.checked })}
              />
              <Label htmlFor="penalty-active">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditPenaltyModal(false)}>Cancel</Button>
            <Button onClick={handleUpdatePenalty} disabled={penaltySaving}>
              {penaltySaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Update Penalty
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
