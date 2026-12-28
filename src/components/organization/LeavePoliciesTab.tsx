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
import { fetchLeavePolicies, deleteLeavePolicy as deleteLeavePolicyThunk } from '@/store/slices/leaveSlice';
import AddPolicyModal from '@/components/AddPolicyModal';
import { ErrorState } from "@/components/ui/data-states";

export function LeavePoliciesTab() {
  const confirm = useConfirm();
  const { toast } = useToast();
  const dispatch = useAppDispatch();

  const {
    leavePolicies: apiLeavePolicies,
    leavePoliciesLoading,
    leavePoliciesError,
  } = useAppSelector((state) => state.leave);

  useEffect(() => {
    dispatch(fetchLeavePolicies());
  }, [dispatch]);

  const leavePolicies = apiLeavePolicies.map((policy) => ({
    id: policy.id,
    name: policy.leave_types?.name || 'Unknown',
    days: policy.leave_types?.annual_allowance || 0,
    carryOver: policy.max_carry_forward || 0,
    description: `${policy.leave_types?.name || 'Unknown'} policy`,
    sandwichEnabled: policy.sandwich_enabled,
    sandwichMinDays: policy.sandwich_min_days,
    sandwichMode: policy.sandwich_mode,
    excludeFromSandwich: policy.exclude_from_sandwich,
  }));

  const [showAddPolicyModal, setShowAddPolicyModal] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<(typeof apiLeavePolicies)[number] | null>(null);

  const addLeavePolicy = async (policyData: {
    name: string;
    days: number;
    carryOver: number;
    description: string;
    sandwichEnabled?: boolean;
    sandwichMinDays?: number;
    sandwichMode?: 'company_default' | 'always' | 'never';
    excludeFromSandwich?: boolean;
  }) => {
    // This will be handled by the modal's handleSubmit
    // Just refresh the list
    await dispatch(fetchLeavePolicies());
  };

  const handleDeletePolicy = async (policyId: number) => {
    if (!(await confirm({ title: 'Delete this leave policy?', description: 'This cannot be undone.', confirmLabel: 'Delete policy' }))) return;
    try {
      const result = await dispatch(deleteLeavePolicyThunk(policyId));
      if (deleteLeavePolicyThunk.rejected.match(result)) {
        throw new Error(result.payload as string);
      }
      toast({
        title: "Policy Deleted",
        description: "Leave policy has been removed.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete policy",
        variant: "destructive",
      });
    }
  };

  return (
    <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Leave Policies
              </CardTitle>
              <CardDescription>Configure leave types and allowances</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                  </div>
                  <Button onClick={() => { setEditingPolicy(null); setShowAddPolicyModal(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Policy
                  </Button>
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Policy Name</TableHead>
                        <TableHead>Days</TableHead>
                        <TableHead>Carry Over</TableHead>
                        <TableHead>Sandwich Policy</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leavePoliciesLoading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading leave policies...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : leavePoliciesError ? (
                        <TableRow>
                          <TableCell colSpan={6}>
                            <ErrorState title="Could not load leave policies." onRetry={() => dispatch(fetchLeavePolicies())} />
                          </TableCell>
                        </TableRow>
                      ) : leavePolicies.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            <div className="flex flex-col items-center gap-2">
                              <Clock className="w-8 h-8 text-muted-foreground" />
                              <p className="text-muted-foreground">No leave policies found</p>
                              <p className="text-sm text-muted-foreground">Create your first leave policy to get started</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        leavePolicies.map((policy) => (
                          <TableRow key={policy.id}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                                  <Clock className="w-4 h-4 text-primary" />
                                </div>
                                {policy.name}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{policy.days} days</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">{policy.carryOver} days</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1">
                                {policy.excludeFromSandwich ? (
                                  <Badge variant="secondary" className="w-fit">Excluded</Badge>
                                ) : policy.sandwichEnabled ? (
                                  <>
                                    <Badge variant="default" className="w-fit">Enabled</Badge>
                                    {policy.sandwichMinDays && (
                                      <span className="text-xs text-muted-foreground">
                                        Min: {policy.sandwichMinDays} days
                                      </span>
                                    )}
                                    {policy.sandwichMode && (
                                      <span className="text-xs text-muted-foreground capitalize">
                                        Mode: {policy.sandwichMode.replace('_', ' ')}
                                      </span>
                                    )}
                                  </>
                                ) : (
                                  <Badge variant="outline" className="w-fit">Disabled</Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{policy.description}</TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button aria-label={`Actions for ${policy.name}`} variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => { setEditingPolicy(apiLeavePolicies.find((p) => p.id === policy.id) ?? null); setShowAddPolicyModal(true); }}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Policy
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => handleDeletePolicy(policy.id)}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete Policy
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

      {/* Add Policy Modal */}
      <AddPolicyModal
        isOpen={showAddPolicyModal}
        onClose={() => { setShowAddPolicyModal(false); setEditingPolicy(null); }}
        onAddPolicy={addLeavePolicy}
        existingPolicies={leavePolicies}
        editingPolicy={editingPolicy}
      />
    </>
  );
}
