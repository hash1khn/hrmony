"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle, Check, X, AlertCircle, MoreHorizontal, History } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { StatTile } from "@/components/StatTile";
import { apiClient } from '@/lib/api';
import { useFeature } from '@/lib/features';
import { useAuth } from '@/contexts/AuthContext';
import { SELF_RELEASE_NOTE, isOwnRun } from '@/lib/payroll-approval';
import { formatMoney, periodLabel, personName, roleLabel, stageLabel } from '@/lib/approvals';
import { formatDateOnly, toLocalDateKey } from '@/lib/dateUtils';
import { REASON_HINT, REJECT_RUN_BLURB, isValidReason } from '@/lib/payroll-reason';
import type { ApprovalHistoryEntry, ApprovalItem, ApprovalStage, ApprovalType, LeaveApprovalDetails, PayrollApprovalDetails } from '@/types/approval.types';
import type { LeaveListPaginationMeta } from '@/types/leave.types';

const PAGE_SIZE = 20;
const COMMENT_MAX = 500;
const EVENT_LABELS: Record<ApprovalHistoryEntry['event'], string> = {
  created: 'Created',
  requested: 'Requested',
  approved: 'Approved',
  rejected: 'Rejected',
  reset: 'Approvals reset',
};

type PayrollItem = ApprovalItem<PayrollApprovalDetails>;
type LeaveItem = ApprovalItem<LeaveApprovalDetails>;
type Decision = { kind: 'release' | 'reject_run'; item: PayrollItem } | { kind: 'approve' | 'reject'; item: LeaveItem };

const DECISION_TEXT: Record<Decision['kind'], { label: string; toast: string; title: string; blurb: string }> = {
  release: { label: 'Release', toast: 'Payroll released', title: 'Approve and release payroll', blurb: 'Review the run before releasing it.' },
  reject_run: {
    label: 'Rejection',
    toast: 'Payroll run rejected',
    title: 'Reject payroll run',
    blurb: REJECT_RUN_BLURB,
  },
  approve: { label: 'Approval', toast: 'Leave updated', title: 'Approve leave', blurb: 'Add an optional comment for the record.' },
  reject: { label: 'Rejection', toast: 'Leave updated', title: 'Reject leave', blurb: 'Add an optional comment for the record.' },
};

function useApprovalList<D>(type: ApprovalType, enabled: boolean) {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<ApprovalItem<D>[]>([]);
  const [pagination, setPagination] = useState<LeaveListPaginationMeta | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!enabled) {
      setItems([]);
      setPagination(null);
      setError(null);
      setLoading(false);
      return;
    }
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
  }, [type, page, enabled]);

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
          <span className="flex items-center gap-2 text-sm">
            {stageLabel(s.stage)} <StatusBadge status={s.status} />
          </span>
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
  const payrollOn = useFeature('payroll');
  const leaveOn = useFeature('leave');
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState('payroll');
  const payroll = useApprovalList<PayrollApprovalDetails>('payroll_run', payrollOn);
  const leave = useApprovalList<LeaveApprovalDetails>('leave', leaveOn);
  const tabCount = Number(payrollOn) + Number(leaveOn);
  const activeTab = !payrollOn ? 'leaves' : !leaveOn ? 'payroll' : selectedTab;
  const [decision, setDecision] = useState<Decision | null>(null);
  const [decisionOpen, setDecisionOpen] = useState(false);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [historyItem, setHistoryItem] = useState<{ title: string; item: PayrollItem | LeaveItem } | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const openDecision = (next: Decision) => {
    setComment('');
    setDecision(next);
    setDecisionOpen(true);
  };

  const openHistory = (title: string, item: PayrollItem | LeaveItem) => {
    setHistoryItem({ title, item });
    setHistoryOpen(true);
  };

  const confirmDecision = async () => {
    if (!decision) return;
    const text = DECISION_TEXT[decision.kind];
    try {
      setSubmitting(true);
      const res =
        decision.kind === 'release'
          ? await apiClient.releaseRun(decision.item.id, comment)
          : decision.kind === 'reject_run'
          ? await apiClient.rejectRun(decision.item.id, comment.trim())
          : await apiClient.approveLeave(decision.item.id, {
              status: decision.kind === 'approve' ? 'approved' : 'rejected',
              comments: comment.trim() || undefined,
            });
      toast({
        title: text.toast,
        description: res.message || 'Done.',
      });
      setDecisionOpen(false);
    } catch (e) {
      toast({
        variant: 'destructive',
        title: `${text.label} failed`,
        description: e instanceof Error ? e.message : 'The action could not be completed.',
      });
    } finally {
      setSubmitting(false);
    }
    await Promise.all([payroll.reload(), leave.reload()]);
  };

  const payrollDetails = decision?.kind === 'release' || decision?.kind === 'reject_run' ? decision.item.details : null;
  const leaveDetails = decision?.kind === 'approve' || decision?.kind === 'reject' ? decision.item.details : null;
  const isRejection = decision?.kind === 'reject' || decision?.kind === 'reject_run';
  const reasonMissing = decision?.kind === 'reject_run' && !isValidReason(comment);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Approvals</h1>
          <p className="text-foreground/70 mt-2">Pending approvals you can act on</p>
        </div>
      </div>

      <div className={`grid ${tabCount > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-3 sm:gap-6 items-start lg:items-stretch`}>
        {payrollOn && <StatTile
          label="Payroll awaiting release"
          value={payroll.pagination?.total ?? '-'}
          hint="Payroll runs in review"
        />}
        {leaveOn && <StatTile
          label="Leave awaiting you"
          value={leave.pagination?.total ?? '-'}
          hint="Leave requests you can decide"
        />}
      </div>

      <Tabs value={activeTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className={`grid w-full ${tabCount > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {payrollOn && <TabsTrigger value="payroll">Payroll</TabsTrigger>}
          {leaveOn && <TabsTrigger value="leaves">Leave</TabsTrigger>}
        </TabsList>

        {payrollOn && <TabsContent value="payroll" className="space-y-6">
          <Card>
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
                        {(item.can_release ?? item.my_stages.length > 0) && (
                          <DropdownMenuItem onClick={() => openDecision({ kind: 'release', item })} className="text-chart-2">
                            <Check className="mr-2 h-4 w-4" />
                            Approve and release
                          </DropdownMenuItem>
                        )}
                        {item.can_reject && item.my_stages.length > 0 && (
                          <DropdownMenuItem onClick={() => openDecision({ kind: 'reject_run', item })} className="text-destructive">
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
        </TabsContent>}

        {leaveOn && <TabsContent value="leaves" className="space-y-6">
          <Card>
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
                    <TableCell><StageBadges stages={item.stages} /></TableCell>
                    <TableCell className="text-right">
                      <ActionsMenu label={`leave request from ${personName(item.requested_by)}`}>
                        <DropdownMenuItem onClick={() => openHistory(`Leave request from ${personName(item.requested_by)}`, item)}>
                          <History className="mr-2 h-4 w-4" />
                          View history
                        </DropdownMenuItem>
                        {item.my_stages.length > 0 && (
                          <DropdownMenuItem onClick={() => openDecision({ kind: 'approve', item })} className="text-chart-2">
                            <Check className="mr-2 h-4 w-4" />
                            Approve
                          </DropdownMenuItem>
                        )}
                        {item.can_reject && item.my_stages.length > 0 && (
                          <DropdownMenuItem onClick={() => openDecision({ kind: 'reject', item })} className="text-destructive">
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
        </TabsContent>}
      </Tabs>

      <Dialog open={decisionOpen} onOpenChange={(open) => { if (!open && !submitting) setDecisionOpen(false); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {isRejection ? <X className="w-5 h-5 text-destructive" /> : <CheckCircle className="w-5 h-5 text-chart-2" />}
              {decision && DECISION_TEXT[decision.kind].title}
            </DialogTitle>
            <DialogDescription>{decision && DECISION_TEXT[decision.kind].blurb}</DialogDescription>
          </DialogHeader>
          {payrollDetails && (
            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg space-y-1 text-sm">
                <p><strong>Period:</strong> {periodLabel(payrollDetails)}</p>
                <p><strong>Employees:</strong> {payrollDetails.employee_count}</p>
                <p><strong>Total net:</strong> {formatMoney(payrollDetails.total_net)}</p>
              </div>
              {decision?.kind === 'release' && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Release is final and cannot be undone.
                    {isOwnRun({ submitted_by: decision.item.requested_by?.id ?? null }, user) && ` ${SELF_RELEASE_NOTE}`}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
          {leaveDetails && decision && (
            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg space-y-1 text-sm">
                <p><strong>Employee:</strong> {personName(decision.item.requested_by)}</p>
                <p><strong>Leave type:</strong> {leaveDetails.leave_type ?? '-'}</p>
                <p><strong>Dates:</strong> {formatDateOnly(leaveDetails.start_date)} - {formatDateOnly(leaveDetails.end_date)}</p>
              </div>
            </div>
          )}
          {decision && (
            <div className="space-y-1">
              <Textarea
                aria-label={decision.kind === 'reject_run' ? 'Reason' : 'Comment'}
                placeholder={decision.kind === 'reject_run' ? 'Reason (required)' : 'Comment (optional)'}
                aria-required={decision.kind === 'reject_run'}
                maxLength={COMMENT_MAX}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={submitting}
              />
              <p className="text-xs text-foreground/70 text-right">{comment.length}/{COMMENT_MAX}</p>
              {decision.kind === 'reject_run' && <p className="text-xs text-foreground/70">{REASON_HINT}</p>}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDecisionOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            {isRejection ? (
              <Button variant="destructive" onClick={confirmDecision} disabled={submitting || reasonMissing}>
                <X className="w-4 h-4 mr-2" />
                {submitting ? 'Rejecting...' : 'Confirm rejection'}
              </Button>
            ) : (
              <Button onClick={confirmDecision} disabled={submitting} className="bg-chart-2 text-primary-foreground hover:bg-chart-2/90">
                <Check className="w-4 h-4 mr-2" />
                {submitting ? 'Working...' : decision?.kind === 'release' ? 'Confirm release' : 'Confirm approval'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
                    {entry.self_approved && <Badge variant="outline" className="ml-2">Self-approved</Badge>}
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
