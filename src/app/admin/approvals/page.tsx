"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle, Check, X, AlertCircle, MoreHorizontal, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import KPICard from '@/components/KPICard';
import { LeaveDecisionDialog, type LeaveDecision } from '@/components/approvals/LeaveDecisionDialog';
import { StageBadge } from '@/components/approvals/StageBadge';
import { apiClient } from '@/lib/api';
import { formatMoney, periodLabel, personName, roleLabel, stageLabel } from '@/lib/approvals';
import { formatDateOnly, toLocalDateKey } from '@/lib/dateUtils';
import type { ApprovalHistoryEntry, ApprovalItem, ApprovalStage, ApprovalType, LeaveApprovalDetails, PayrollApprovalDetails } from '@/types/approval.types';
import type { LeaveListPaginationMeta } from '@/types/leave.types';

const PAGE_SIZE = 20;
const EVENT_LABELS: Record<ApprovalHistoryEntry['event'], string> = {
  created: 'Created',
  requested: 'Requested',
  approved: 'Approved',
  rejected: 'Rejected',
  reset: 'Approvals reset',
};

type PayrollItem = ApprovalItem<PayrollApprovalDetails>;
type LeaveItem = ApprovalItem<LeaveApprovalDetails>;

function useApprovalList<D>(type: ApprovalType) {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<ApprovalItem<D>[]>([]);
  const [pagination, setPagination] = useState<LeaveListPaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.getApprovals<D>(type, page, PAGE_SIZE);
      const data = res.data;
      if (!data) throw new Error('Could not load approvals.');
      if (data.items.length === 0 && page > 1) {
        setPage(Math.max(1, data.pagination.pages));
        return;
      }
      setItems(data.items);
      setPagination(data.pagination);
    } catch (e) {
      setPagination(null);
      setError(e instanceof Error ? e.message : 'Could not load approvals.');
    } finally {
      setLoading(false);
    }
  }, [type, page]);

  useEffect(() => {
    load();
  }, [load]);

  return { items, pagination, loading, error, page, setPage, reload: load };
}

type ListState<D> = ReturnType<typeof useApprovalList<D>>;

function StageBadges({ stages }: { stages: ApprovalStage[] }) {
  return (
    <div className="flex flex-col gap-1">
      {stages.map((s) => (
        <div key={s.stage} className="flex flex-col">
          <StageBadge stage={s} />
          <span className="text-xs text-foreground/70">Approvers: {s.approver_roles.map(roleLabel).join(', ')}</span>
        </div>
      ))}
    </div>
  );
}

function ListBody<D>({ list, columns, children }: { list: ListState<D>; columns: string[]; children: React.ReactNode }) {
  if (list.error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between gap-4">
          <span>{list.error}</span>
          <Button variant="outline" size="sm" onClick={() => list.reload()}>Retry</Button>
        </AlertDescription>
      </Alert>
    );
  }
  if (list.loading && list.items.length === 0) return <p className="py-8 text-center text-foreground/70">Loading approvals...</p>;
  if (list.items.length === 0) return <p className="py-8 text-center text-foreground/70">Nothing waiting for your approval.</p>;
  const p = list.pagination;
  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((c) => (
              <TableHead key={c} className={c === 'Actions' ? 'text-right' : undefined}>{c}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </Table>
      {p && (
        <div className="flex items-center justify-end gap-3 pt-4">
          <Button variant="outline" size="sm" disabled={!p.hasPrev || list.loading} onClick={() => list.setPage(list.page - 1)}>
            Previous
          </Button>
          <span className="text-sm text-foreground/70">Page {p.page} of {Math.max(p.pages, 1)}</span>
          <Button variant="outline" size="sm" disabled={!p.hasNext || list.loading} onClick={() => list.setPage(list.page + 1)}>
            Next
          </Button>
        </div>
      )}
    </>
  );
}

function ActionsMenu({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0" aria-label={`Actions for ${label}`}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function OversightApprovals() {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState('payroll');
  const payroll = useApprovalList<PayrollApprovalDetails>('payroll_run');
  const leave = useApprovalList<LeaveApprovalDetails>('leave');
  const [release, setRelease] = useState<PayrollItem | null>(null);
  const [leaveDecision, setLeaveDecision] = useState<LeaveDecision | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [historyItem, setHistoryItem] = useState<{ title: string; item: PayrollItem | LeaveItem } | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const openHistory = (title: string, item: PayrollItem | LeaveItem) => {
    setHistoryItem({ title, item });
    setHistoryOpen(true);
  };

  const confirmRelease = async () => {
    if (!release) return;
    try {
      setSubmitting(true);
      const res = await apiClient.releaseRun(release.id);
      toast({ title: 'Payroll released', description: res.message || 'Done.' });
      setRelease(null);
    } catch (e) {
      toast({
        variant: 'destructive',
        title: 'Release failed',
        description: e instanceof Error ? e.message : 'The action could not be completed.',
      });
    } finally {
      setSubmitting(false);
    }
    await Promise.all([payroll.reload(), leave.reload()]);
  };

  const payrollDetails = release?.details ?? null;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Approvals</h1>
          <p className="text-foreground/70 mt-2">Pending approvals you can act on</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-6 items-start lg:items-stretch">
        <KPICard
          title="Payroll awaiting release"
          value={payroll.pagination?.total ?? '-'}
          description="Payroll runs in review"
          interactiveImage="payroll"
          animationDelay={0}
        />
        <KPICard
          title="Leave awaiting you"
          value={leave.pagination?.total ?? '-'}
          description="Leave requests you can decide"
          interactiveImage="escalations"
          animationDelay={200}
        />
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="payroll">Payroll</TabsTrigger>
          <TabsTrigger value="leaves">Leave</TabsTrigger>
        </TabsList>

        <TabsContent value="payroll" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle>Payroll</CardTitle>
              <CardDescription>Payroll runs submitted for review and waiting for release</CardDescription>
            </CardHeader>
            <CardContent>
              <ListBody list={payroll} columns={['Period', 'Employees', 'Total net', 'Submitted', 'Stages', 'Actions']}>
                {payroll.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{periodLabel(item.details)}</TableCell>
                    <TableCell>{item.details.employee_count}</TableCell>
                    <TableCell>{formatMoney(item.details.total_net)}</TableCell>
                    <TableCell>{formatDateOnly(toLocalDateKey(item.requested_at))}</TableCell>
                    <TableCell><StageBadges stages={item.stages} /></TableCell>
                    <TableCell className="text-right">
                      <ActionsMenu label={`payroll ${periodLabel(item.details)}`}>
                        <DropdownMenuItem onClick={() => openHistory(`Payroll ${periodLabel(item.details)}`, item)}>
                          <History className="mr-2 h-4 w-4" />
                          View history
                        </DropdownMenuItem>
                        {item.my_stages.length > 0 && (
                          <DropdownMenuItem onClick={() => setRelease(item)} className="text-chart-2">
                            <Check className="mr-2 h-4 w-4" />
                            Approve and release
                          </DropdownMenuItem>
                        )}
                      </ActionsMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </ListBody>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leaves" className="space-y-6">
          <Card className="frosted-glass">
            <CardHeader>
              <CardTitle>Leave</CardTitle>
              <CardDescription>Leave requests waiting for your decision</CardDescription>
            </CardHeader>
            <CardContent>
              <ListBody list={leave} columns={['Employee', 'Department', 'Leave type', 'Dates', 'Reason', 'Stages', 'Actions']}>
                {leave.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{personName(item.requested_by)}</TableCell>
                    <TableCell>{item.details.department ?? '-'}</TableCell>
                    <TableCell>{item.details.leave_type ?? '-'}</TableCell>
                    <TableCell>{formatDateOnly(item.details.start_date)} - {formatDateOnly(item.details.end_date)}</TableCell>
                    <TableCell>{item.details.reason ?? '-'}</TableCell>
                    <TableCell>
                      <StageBadges stages={item.stages} />
                      {item.details.escalated_at && <Badge variant="secondary" className="mt-1 w-fit">Escalated to HR</Badge>}
                      {item.details.department_rule === 'any' && item.stages.some((s) => (s.stage === 'manager' || s.stage === 'department_head') && s.status === 'pending') && <p className="mt-1 text-xs text-foreground/70">Either approver</p>}
                    </TableCell>
                    <TableCell className="text-right">
                      <ActionsMenu label={`leave request from ${personName(item.requested_by)}`}>
                        <DropdownMenuItem onClick={() => openHistory(`Leave request from ${personName(item.requested_by)}`, item)}>
                          <History className="mr-2 h-4 w-4" />
                          View history
                        </DropdownMenuItem>
                        {item.my_stages.length > 0 && (
                          <DropdownMenuItem onClick={() => setLeaveDecision({ kind: 'approve', item })} className="text-chart-2">
                            <Check className="mr-2 h-4 w-4" />
                            Approve
                          </DropdownMenuItem>
                        )}
                        {item.can_reject && item.my_stages.length > 0 && (
                          <DropdownMenuItem onClick={() => setLeaveDecision({ kind: 'reject', item })} className="text-destructive">
                            <X className="mr-2 h-4 w-4" />
                            Reject
                          </DropdownMenuItem>
                        )}
                      </ActionsMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </ListBody>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!release} onOpenChange={(open) => { if (!open && !submitting) setRelease(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-chart-2" />
              Approve and release payroll
            </DialogTitle>
            <DialogDescription>Review the run before releasing it.</DialogDescription>
          </DialogHeader>
          {payrollDetails && (
            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg space-y-1 text-sm">
                <p><strong>Period:</strong> {periodLabel(payrollDetails)}</p>
                <p><strong>Employees:</strong> {payrollDetails.employee_count}</p>
                <p><strong>Total net:</strong> {formatMoney(payrollDetails.total_net)}</p>
              </div>
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Release is final and cannot be undone.
                </AlertDescription>
              </Alert>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRelease(null)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={confirmRelease} disabled={submitting} className="bg-chart-2 text-primary-foreground hover:bg-chart-2/90">
              <Check className="w-4 h-4 mr-2" />
              {submitting ? 'Working...' : 'Confirm release'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <LeaveDecisionDialog
        decision={leaveDecision}
        onClose={() => setLeaveDecision(null)}
        onDone={async () => {
          await Promise.all([payroll.reload(), leave.reload()]);
        }}
      />

      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Approval history</DialogTitle>
            <DialogDescription>{historyItem?.title}</DialogDescription>
          </DialogHeader>
          <ol className="space-y-3 max-h-[60vh] overflow-y-auto">
            {(historyItem?.item.history ?? []).map((entry, index) => (
              <li key={`${entry.event}-${entry.at}-${index}`} className="rounded-lg bg-muted/50 p-3 text-sm space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">
                    {EVENT_LABELS[entry.event] ?? entry.event}
                    {entry.stage ? ` (${stageLabel(entry.stage)})` : ''}
                  </span>
                  <span className="text-foreground/70">{entry.at ? new Date(entry.at).toLocaleString('en-US') : 'Not recorded'}</span>
                </div>
                <p className="text-foreground/70">{entry.actor ? `By ${personName(entry.actor)}` : 'Actor not recorded'}</p>
                {entry.comments && <p>{entry.comments}</p>}
              </li>
            ))}
          </ol>
        </DialogContent>
      </Dialog>
    </div>
  );
}
