"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { apiClient } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import { TicketComment } from '@/types/ticket.types';

const PAGE_SIZE = 50;

const mergeById = (current: TicketComment[], incoming: TicketComment[]) => {
  const seen = new Set(current.map((c) => c.id));
  return [...current, ...incoming.filter((c) => !seen.has(c.id))].sort(
    (a, b) => a.created_at.localeCompare(b.created_at) || a.id - b.id
  );
};

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

interface TicketCommentThreadProps {
  ticketId: number;
}

export default function TicketCommentThread({ ticketId }: TicketCommentThreadProps) {
  const { toast } = useToast();
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [total, setTotal] = useState(0);
  const [pagesLoaded, setPagesLoaded] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState('');
  const [posting, setPosting] = useState(false);
  const busy = loading || loadingMore || posting;

  const loadFirstPage = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const result = await apiClient.getTicketComments(ticketId, 1, PAGE_SIZE);
      setComments(result.items);
      setTotal(result.total);
      setPagesLoaded(1);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    loadFirstPage();
  }, [loadFirstPage]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const nextPage = pagesLoaded + 1;
      const result = await apiClient.getTicketComments(ticketId, nextPage, PAGE_SIZE);
      setComments((prev) => mergeById(prev, result.items));
      setTotal(result.total);
      setPagesLoaded(nextPage);
    } catch (error) {
      toast({
        title: 'Error',
        description: errorMessage(error, 'Failed to load comments.'),
        variant: 'destructive',
      });
    } finally {
      setLoadingMore(false);
    }
  };

  const handlePost = async () => {
    const body = draft.trim();
    if (!body) return;
    setPosting(true);
    try {
      const created = await apiClient.addTicketComment(ticketId, body);
      setComments((prev) => mergeById(prev, [created]));
      setTotal((prev) => prev + 1);
      setDraft('');
    } catch (error) {
      toast({
        title: 'Error',
        description: errorMessage(error, 'Failed to post comment.'),
        variant: 'destructive',
      });
      setPosting(false);
      return;
    }
    const latest = await apiClient
      .getTicketComments(ticketId, pagesLoaded, PAGE_SIZE)
      .catch(() => null);
    if (latest) {
      setComments((prev) => mergeById(prev, latest.items));
      setTotal(latest.total);
    }
    setPosting(false);
  };

  return (
    <div className="space-y-4 pt-4 border-t">
      <div className="space-y-2">
        <Label className="text-sm text-foreground/70 flex items-center gap-1">
          <MessageSquare className="w-4 h-4" />
          Comments{total > 0 ? ` (${total})` : ''}
        </Label>

        {loading && <p className="text-xs text-foreground/50">Loading comments…</p>}

        {!loading && failed && (
          <div className="flex items-center gap-2">
            <p className="text-xs text-foreground/50">Couldn&apos;t load comments.</p>
            <Button size="sm" variant="outline" onClick={loadFirstPage}>
              Retry
            </Button>
          </div>
        )}

        {!loading && !failed && comments.length === 0 && (
          <p className="text-xs text-foreground/50">No comments yet.</p>
        )}

        {!loading && !failed && comments.length > 0 && (
          <ul className="space-y-3">
            {comments.map((c) => (
              <li key={c.id} data-testid="ticket-comment">
                <p className="text-sm font-medium">{c.author_name ?? 'Former user'}</p>
                <p className="text-xs text-foreground/50">{formatDateTime(c.created_at)}</p>
                <p className="text-sm mt-1 whitespace-pre-wrap break-words text-foreground/80">{c.body}</p>
              </li>
            ))}
          </ul>
        )}

        {!loading && !failed && comments.length < total && (
          <Button size="sm" variant="outline" disabled={busy} onClick={loadMore}>
            {loadingMore ? 'Loading…' : 'Show more comments'}
          </Button>
        )}
      </div>

      {!loading && !failed && (
        <div className="space-y-2">
          <Textarea
            placeholder="Write a comment…"
            aria-label="New comment"
            value={draft}
            maxLength={2000}
            onChange={(e) => setDraft(e.target.value)}
            disabled={posting}
          />
          <Button size="sm" disabled={!draft.trim() || busy} onClick={handlePost}>
            {posting ? 'Posting…' : 'Post Comment'}
          </Button>
        </div>
      )}
    </div>
  );
}
