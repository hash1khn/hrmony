"use client";

import { useState, useEffect } from 'react';
import { Clock, Plus, Edit, Trash2, MoreHorizontal, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { useConfirm } from '@/components/ui/confirm-provider';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchLeaveTypes, deleteLeaveType as deleteLeaveTypeThunk } from '@/store/slices/leaveSlice';
import AddLeaveTypeModal from '@/components/AddLeaveTypeModal';
import { ErrorState } from "@/components/ui/data-states";

export function LeaveTypesTab() {
  const confirm = useConfirm();
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  const {
    leaveTypes,
    isLoading: leaveTypesLoading,
    error: leaveTypesError,
  } = useAppSelector((state) => state.leave);

  useEffect(() => {
    dispatch(fetchLeaveTypes());
  }, [dispatch]);

  const [showAddLeaveTypeModal, setShowAddLeaveTypeModal] = useState(false);
  const [editingLeaveType, setEditingLeaveType] = useState<(typeof leaveTypes)[number] | null>(null);

  const handleDeleteLeaveType = async (leaveTypeId: number) => {
    const leaveType = leaveTypes.find(lt => lt.id === leaveTypeId);
    if (leaveType) {
      if (!(await confirm({ title: `Delete the ${leaveType.name} leave type?`, description: 'This cannot be undone.', confirmLabel: 'Delete leave type' }))) return;
      try {
        const result = await dispatch(deleteLeaveTypeThunk(leaveTypeId));
        if (deleteLeaveTypeThunk.rejected.match(result)) {
          throw new Error(result.payload as string);
        }
        toast({
          title: "Leave Type Deleted",
          description: `${leaveType.name} has been removed.`,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to delete leave type",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Leave Types
              </CardTitle>
              <CardDescription>Manage leave types that can be used for leave requests and policies</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-end">
                  <Button onClick={() => { setEditingLeaveType(null); setShowAddLeaveTypeModal(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Leave Type
                  </Button>
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Leave Type Name</TableHead>
                        <TableHead>Annual Allowance</TableHead>
                        <TableHead>Pay</TableHead>
                        <TableHead>Requires Approval</TableHead>
                        <TableHead>Carry Forward</TableHead>
                        <TableHead>Max Consecutive Days</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leaveTypesLoading ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading leave types...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : leaveTypesError ? (
                        <TableRow>
                          <TableCell colSpan={7}>
                            <ErrorState title="Could not load leave types." onRetry={() => dispatch(fetchLeaveTypes())} />
                          </TableCell>
                        </TableRow>
                      ) : leaveTypes.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <Clock className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No leave types found</p>
                              <p className="text-sm text-muted-foreground">Create your first leave type to get started</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        leaveTypes.map((leaveType) => (
                          <TableRow key={leaveType.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                                  <Clock className="w-4 h-4 text-primary" />
                                </div>
                                {leaveType.name}
                              </div>
                            </TableCell>
                            <TableCell>
                              {leaveType.annual_allowance ? (
                                <Badge variant="outline">{leaveType.annual_allowance} days</Badge>
                              ) : (
                                <span className="text-muted-foreground text-sm">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant={leaveType.is_paid === false ? 'destructive' : 'outline'}>
                                {leaveType.is_paid === false ? 'Unpaid' : 'Paid'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={leaveType.requires_approval ? 'default' : 'secondary'}>
                                {leaveType.requires_approval ? 'Yes' : 'No'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={leaveType.carry_forward ? 'default' : 'secondary'}>
                                {leaveType.carry_forward ? 'Yes' : 'No'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {leaveType.max_consecutive_days ? (
                                <Badge variant="outline">{leaveType.max_consecutive_days} days</Badge>
                              ) : (
                                <span className="text-muted-foreground text-sm">-</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button aria-label={`Actions for ${leaveType.name}`} variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => { setEditingLeaveType(leaveType); setShowAddLeaveTypeModal(true); }}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Leave Type
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleDeleteLeaveType(leaveType.id)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Leave Type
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

      {/* Add Leave Type Modal */}
      <AddLeaveTypeModal
        isOpen={showAddLeaveTypeModal}
        onClose={() => { setShowAddLeaveTypeModal(false); setEditingLeaveType(null); }}
        onAddLeaveType={() => dispatch(fetchLeaveTypes())}
        existingLeaveTypes={leaveTypes}
        editingLeaveType={editingLeaveType}
      />
    </>
  );
}
