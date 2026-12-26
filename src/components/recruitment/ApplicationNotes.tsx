"use client";

import { useEffect, useRef, useState } from "react";
import { StickyNote } from "lucide-react";
import { apiClient } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { useSubmitLock } from "@/hooks/useSubmitLock";
import { ApplicationNote } from "@/types/job.types";

interface ApplicationNotesProps {
  jobId: number;
  applicationId: number;
}

export default function ApplicationNotes({
  jobId,
  applicationId,
}: ApplicationNotesProps) {
  const { toast } = useToast();
  const [notes, setNotes] = useState<ApplicationNote[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState("");
  const submitLock = useSubmitLock();
  const currentKey = useRef(`${jobId}:${applicationId}`);
  currentKey.current = `${jobId}:${applicationId}`;

  useEffect(() => {
    let cancelled = false;
    setNotes(null);
    setFailed(false);
    setDraft("");
    apiClient
      .getApplicationNotes(jobId, applicationId)
      .then((res) => {
        if (!cancelled) setNotes(res.data ?? []);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [jobId, applicationId]);

  const addNote = async () => {
    const sentApplicationId = applicationId;
    const sentJobId = jobId;
    const sentText = draft.trim();
    try {
      const res = await apiClient.createApplicationNote(sentJobId, sentApplicationId, sentText);
      if (currentKey.current !== `${sentJobId}:${sentApplicationId}`) return;
      const created = res.data;
      if (created) setNotes((current) => [created, ...(current ?? [])]);
      setDraft((current) => (current.trim() === sentText ? "" : current));
    } catch (err) {
      toast({
        title: err instanceof Error && err.message ? err.message : "Failed to add note",
        variant: "destructive",
      });
    }
  };

  return (
    <div data-testid="application-notes">
      <p className="text-sm font-semibold mb-2 flex items-center gap-2">
        <StickyNote className="w-4 h-4 text-primary" /> Notes
      </p>
      {failed && (
        <p role="alert" className="text-sm text-destructive mb-2">Could not load notes</p>
      )}
      {!failed && notes === null && (
        <p role="status" className="text-sm text-muted-foreground">Loading notes...</p>
      )}
      {(failed || notes !== null) && (
        <>
          {notes === null ? null : notes.length === 0 ? (
            <p className="text-sm text-muted-foreground mb-2">No notes yet</p>
          ) : (
            <ul className="space-y-2 mb-3" data-testid="application-notes-list">
              {notes.map((note) => (
                <li
                  key={note.id}
                  className="p-2 rounded-md border bg-muted/30 text-sm"
                >
                  <p className="text-xs text-muted-foreground mb-1">
                    {note.author
                      ? [note.author.first_name, note.author.last_name]
                          .filter(Boolean)
                          .join(" ") || "Unknown"
                      : "Unknown"}
                    {" · "}
                    {new Date(note.created_at).toLocaleString()}
                  </p>
                  <p className="whitespace-pre-wrap break-words">{note.body}</p>
                </li>
              ))}
            </ul>
          )}
          <Textarea
            data-testid="application-note-input"
            aria-label="Note about this candidate"
            placeholder="Add a note about this candidate"
            rows={3}
            maxLength={2000}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <Button
            size="sm"
            className="mt-2"
            data-testid="application-note-add"
            disabled={submitLock.pending || draft.trim() === ""}
            onClick={() => submitLock.run(addNote)}
          >
            {submitLock.pending ? "Adding..." : "Add note"}
          </Button>
        </>
      )}
    </div>
  );
}
