"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/components/ui/use-toast";
import { apiClient } from "@/lib/api";
import {
  CATEGORY_LABELS,
  QUESTION_TYPE_LABELS,
  TICKET_CATEGORY,
  TICKET_QUESTION_LIMITS,
  TICKET_QUESTION_TYPE,
  TicketQuestion,
} from "@/types/ticket.types";

interface QuestionForm {
  label: string;
  answer_type: TICKET_QUESTION_TYPE;
  is_required: boolean;
  options: string;
}

const EMPTY_FORM: QuestionForm = {
  label: "",
  answer_type: TICKET_QUESTION_TYPE.TEXT,
  is_required: false,
  options: "",
};

function validate(label: string, options: string[] | undefined): string | null {
  if (!label) return "Enter a question";
  if (label.length > TICKET_QUESTION_LIMITS.LABEL_LENGTH) return `The question must be ${TICKET_QUESTION_LIMITS.LABEL_LENGTH} characters or fewer`;
  if (!options) return null;
  if (options.length < 1) return "Add at least one option";
  if (options.length > TICKET_QUESTION_LIMITS.OPTIONS) return `Use ${TICKET_QUESTION_LIMITS.OPTIONS} options or fewer`;
  if (new Set(options).size !== options.length) return "Options must be different from each other";
  if (options.some((o) => o.length > TICKET_QUESTION_LIMITS.OPTION_LENGTH)) return `Each option must be ${TICKET_QUESTION_LIMITS.OPTION_LENGTH} characters or fewer`;
  return null;
}

export function TicketQuestionsCard() {
  const { toast } = useToast();
  const [category, setCategory] = useState<TICKET_CATEGORY>(TICKET_CATEGORY.IT_SUPPORT);
  const [questions, setQuestions] = useState<TicketQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TicketQuestion | null>(null);
  const [form, setForm] = useState<QuestionForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<TicketQuestion | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [version, setVersion] = useState(0);
  const reload = () => setVersion((v) => v + 1);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setFailed(false);
    apiClient
      .getTicketQuestions(category)
      .then((res) => {
        if (current) setQuestions(res.data ?? []);
      })
      .catch(() => {
        if (current) {
          setQuestions([]);
          setFailed(true);
        }
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [category, version]);

  const showError = (title: string, error: unknown) =>
    toast({
      title,
      description: error instanceof Error ? error.message : undefined,
      variant: "destructive",
    });

  const openForm = (question: TicketQuestion | null) => {
    setEditing(question);
    setForm(
      question
        ? {
            label: question.label,
            answer_type: question.answer_type,
            is_required: question.is_required,
            options: question.options.join("\n"),
          }
        : EMPTY_FORM
    );
    setFormOpen(true);
  };

  const isSelect = form.answer_type === TICKET_QUESTION_TYPE.SELECT;

  const handleSave = async () => {
    const label = form.label.trim();
    const options = isSelect
      ? form.options.split("\n").map((o) => o.trim()).filter(Boolean)
      : undefined;
    const problem = validate(label, options);
    if (problem) {
      toast({ title: problem, variant: "destructive" });
      return;
    }
    const input = { label, answer_type: form.answer_type, options, is_required: form.is_required };
    setSaving(true);
    try {
      if (editing) {
        await apiClient.updateTicketQuestion(editing.id, input);
      } else {
        await apiClient.createTicketQuestion({ ...input, category });
      }
      setFormOpen(false);
      toast({ title: editing ? "Question updated" : "Question added" });
      reload();
    } catch (error) {
      showError("Could not save the question", error);
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    if (!removing || deleting) return;
    setDeleting(true);
    try {
      await apiClient.deleteTicketQuestion(removing.id);
      toast({ title: "Question removed" });
      reload();
    } catch (error) {
      showError("Could not remove the question", error);
    } finally {
      setDeleting(false);
      setRemoving(null);
    }
  };

  return (
    <Card className="glass rounded-3xl p-8 border-0">
      <h3 className="text-xl font-semibold mb-2">Ticket questions</h3>
      <p className="text-sm text-muted-foreground mb-6">
        Extra questions people answer when they create a ticket in a category.
      </p>

      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2 sm:w-64">
            <Label htmlFor="ticket-question-category">Category</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as TICKET_CATEGORY)}>
              <SelectTrigger id="ticket-question-category"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            className="rounded-full"
            disabled={loading || questions.length >= TICKET_QUESTION_LIMITS.PER_CATEGORY}
            onClick={() => openForm(null)}
          >
            Add question
          </Button>
        </div>

        {loading ? (
          <p role="status" className="text-sm text-muted-foreground">Loading questions...</p>
        ) : failed ? (
          <div className="space-y-4">
            <p role="alert" className="text-sm text-destructive">Could not load questions.</p>
            <Button className="rounded-full" variant="outline" onClick={reload}>
              Retry
            </Button>
          </div>
        ) : questions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No questions for this category yet.</p>
        ) : (
          <ul className="space-y-3">
            {questions.map((q) => (
              <li
                key={q.id}
                data-testid="ticket-question-row"
                className="flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{q.label}</p>
                    <Badge variant="outline">{QUESTION_TYPE_LABELS[q.answer_type]}</Badge>
                    {q.is_required && <Badge>Required</Badge>}
                  </div>
                  {q.options.length > 0 && (
                    <p className="text-sm text-muted-foreground">Options: {q.options.join(", ")}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" aria-label={`Edit ${q.label}`} onClick={() => openForm(q)}>Edit</Button>
                  <Button size="sm" variant="outline" aria-label={`Remove ${q.label}`} disabled={deleting} onClick={() => setRemoving(q)}>Remove</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit question" : "Add question"}</DialogTitle>
            <DialogDescription>{CATEGORY_LABELS[category]}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="ticket-question-label">Question</Label>
              <Input
                id="ticket-question-label"
                value={form.label}
                maxLength={TICKET_QUESTION_LIMITS.LABEL_LENGTH}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ticket-question-type">Answer type</Label>
              <Select
                value={form.answer_type}
                onValueChange={(v) => setForm({ ...form, answer_type: v as TICKET_QUESTION_TYPE })}
              >
                <SelectTrigger id="ticket-question-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(QUESTION_TYPE_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {isSelect && (
              <div className="space-y-2">
                <Label htmlFor="ticket-question-options">Options (one per line)</Label>
                <Textarea
                  id="ticket-question-options"
                  rows={5}
                  value={form.options}
                  onChange={(e) => setForm({ ...form, options: e.target.value })}
                />
              </div>
            )}
            <div className="flex items-center justify-between">
              <Label htmlFor="ticket-question-required">Required</Label>
              <Switch
                id="ticket-question-required"
                checked={form.is_required}
                onCheckedChange={(checked) => setForm({ ...form, is_required: checked })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button disabled={saving} onClick={() => void handleSave()}>Save question</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={removing !== null} onOpenChange={(open) => !open && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this question?</AlertDialogTitle>
            <AlertDialogDescription>
              Remove &quot;{removing?.label}&quot;? Existing tickets keep their answers; new tickets will not ask it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={deleting} onClick={() => void handleRemove()}>Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
