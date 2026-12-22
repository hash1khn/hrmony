"use client";

import {
  Megaphone,
  ChevronDown,
  ChevronUp,
  Clock,
  AlertCircle,
  Info,
  CheckCircle,
  Plus,
  Pencil,
  Trash2,
  Send,
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { useConfirm } from "@/components/ui/confirm-provider";
import {
  fetchAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from "@/store/slices/announcementSlice";
import { Announcement, AnnouncementStatus } from "@/types/announcement";
import { UserRole } from "@/types/auth.types";

// ─── Role helpers ─────────────────────────────────────────────────────────────

function canCreate(role?: UserRole): boolean {
  return role === UserRole.ADMIN || role === UserRole.HR_MANAGER;
}

/**
 * HR ownership check:
 * After login the frontend auth state holds the numeric public_users.id as user.id,
 * but after a page reload (/auth/me) user.id is absent.
 * So user.id cannot be reliably compared with posted_by in the frontend.
 *
 * For HR managers, edit/delete are therefore hidden in the UI.
 * The backend still enforces ownership via a 403 on any unauthorised attempt,
 * so security is not weakened — only the button visibility is affected.
 *
 * Admin: always allowed (backend enforces org scope, not ownership).
 * Employee: never allowed.
 */
function canMutate(role?: UserRole): boolean {
  if (role === UserRole.ADMIN) return true;
  // HR_MANAGER ownership cannot be determined reliably in the frontend
  // because user.id is absent after a page reload while posted_by is a numeric DB id.
  // Hide edit/delete for HR managers; backend 403 guards actual mutations.
  return false;
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

// ─── Expiry filter for employees ──────────────────────────────────────────────

/**
 * For employees: show only published, non-expired announcements.
 * The backend enforces the same rule; this keeps the UI correct immediately
 * if cached or optimistic rows are already in Redux.
 */
function isVisibleToEmployee(a: Announcement): boolean {
  if (a.status !== "published") return false;
  if (a.expires_at) {
    return new Date(a.expires_at) > new Date();
  }
  return true;
}

// ─── Status badge ─────────────────────────────────────────────────────────────

const statusConfig: Record<
  AnnouncementStatus,
  { color: string; bg: string; border: string; icon: React.ElementType; label: string }
> = {
  published: {
    color: "text-green-600",
    bg: "bg-green-50",
    border: "border-green-200",
    icon: CheckCircle,
    label: "Published",
  },
  draft: {
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    icon: Clock,
    label: "Draft",
  },
};

// ─── Announcement modal form ──────────────────────────────────────────────────

interface AnnouncementFormValues {
  title: string;
  content: string;
  status: AnnouncementStatus;
  /** ISO date string "YYYY-MM-DD" or empty string meaning "no expiry" */
  expires_at: string;
}

const emptyForm: AnnouncementFormValues = {
  title: "",
  content: "",
  status: "published",
  expires_at: "",
};

interface AnnouncementModalProps {
  open: boolean;
  onClose: () => void;
  editing: Announcement | null;
}

function AnnouncementModal({ open, onClose, editing }: AnnouncementModalProps) {
  const dispatch = useAppDispatch();
  const { toast } = useToast();
  const actionLoading = useAppSelector((s) => s.announcements.actionLoading);

  const [form, setForm] = useState<AnnouncementFormValues>(emptyForm);

  // Populate form when editing
  useEffect(() => {
    if (editing) {
      setForm({
        title: editing.title,
        content: editing.content ?? "",
        status: editing.status,
        expires_at: editing.expires_at
          ? editing.expires_at.substring(0, 10)
          : "",
      });
    } else {
      setForm(emptyForm);
    }
  }, [editing, open]);

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      toast({
        title: "Validation Error",
        description: "Title is required.",
        variant: "destructive",
      });
      return;
    }

    if (editing) {
      // Issue 5: send null when expiry is cleared, omit when unchanged and non-empty
      const dto = {
        title: form.title.trim(),
        content: form.content.trim() || undefined,
        status: form.status,
        // If field is empty string, explicitly clear with null; otherwise send the date string
        expires_at: form.expires_at === "" ? null : form.expires_at,
      };

      const result = await dispatch(
        updateAnnouncement({ id: editing.id, data: dto })
      );
      if (updateAnnouncement.rejected.match(result)) {
        toast({
          title: "Error",
          description:
            (result.error.message as string) || "Failed to update announcement.",
          variant: "destructive",
        });
        return;
      }
      toast({ title: "Success", description: "Announcement updated." });
    } else {
      // Issue 5: omit expires_at entirely when empty on create
      const dto = {
        title: form.title.trim(),
        content: form.content.trim() || undefined,
        status: form.status,
        ...(form.expires_at ? { expires_at: form.expires_at } : {}),
      };

      const result = await dispatch(createAnnouncement(dto));
      if (createAnnouncement.rejected.match(result)) {
        toast({
          title: "Error",
          description:
            (result.error.message as string) || "Failed to create announcement.",
          variant: "destructive",
        });
        return;
      }
      toast({ title: "Success", description: "Announcement created." });
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {editing ? "Edit Announcement" : "Create Announcement"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Title */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground">
              Title <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Announcement title"
              maxLength={255}
            />
          </div>

          {/* Content */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground">
              Content
            </label>
            <Textarea
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Announcement body (optional)"
              rows={4}
              maxLength={10000}
            />
          </div>

          {/* Status */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground">
              Status
            </label>
            <Select
              value={form.status}
              onValueChange={(v) =>
                setForm({ ...form, status: v as AnnouncementStatus })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Expires at */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-foreground">
              Expires at (optional)
            </label>
            <Input
              type="date"
              value={form.expires_at}
              onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
            />
            {form.expires_at && (
              <button
                type="button"
                className="text-xs text-muted-foreground hover:text-destructive underline mt-0.5"
                onClick={() => setForm({ ...form, expires_at: "" })}
              >
                Clear expiry
              </button>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={actionLoading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={actionLoading}>
            {actionLoading ? "Saving…" : editing ? "Save Changes" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Single announcement card ─────────────────────────────────────────────────

interface AnnouncementCardProps {
  announcement: Announcement;
  showMutateButtons: boolean;
  /** Employees only see published items — hide the redundant status badge. */
  showStatusBadge: boolean;
  onEdit: (a: Announcement) => void;
  onDelete: (id: number) => void;
  onPublish: (id: number) => void;
}

function AnnouncementCard({
  announcement,
  showMutateButtons,
  showStatusBadge,
  onEdit,
  onDelete,
  onPublish,
}: AnnouncementCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const status = announcement.status ?? "published";
  const config = statusConfig[status] ?? statusConfig.published;
  const StatusIcon = config.icon;

  const authorName = announcement.users
    ? `${announcement.users.first_name ?? ""} ${announcement.users.last_name ?? ""}`.trim() ||
      "Unknown"
    : "Unknown";

  const content = announcement.content ?? "";

  return (
    <Card
      className="p-3 hover:shadow-lg transition-all duration-300 hover:scale-[1.01] shadow-md hover:shadow-xl rounded-xl"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.3)",
        backdropFilter: "blur(20px)",
        boxShadow: `
          0 2px 4px -1px rgba(0, 0, 0, 0.1),
          0 1px 2px -1px rgba(0, 0, 0, 0.06),
          0 0 0 1px rgba(59, 130, 246, 0.05)
        `,
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center border border-border/50 flex-shrink-0">
            <span className="text-xs font-semibold text-muted-foreground uppercase">
              {authorName.charAt(0)}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <h4
              className="font-semibold text-foreground text-sm leading-tight"
              style={{ opacity: 0.95 }}
            >
              {announcement.title}
            </h4>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className="text-xs text-muted-foreground"
                style={{ opacity: 0.9 }}
              >
                {authorName}
              </span>
              <span
                className="text-xs text-muted-foreground"
                style={{ opacity: 0.9 }}
              >
                •
              </span>
              <span
                className="text-xs text-muted-foreground"
                style={{ opacity: 0.9 }}
              >
                {formatDate(announcement.posted_at)}
              </span>
            </div>
          </div>
        </div>

        {(showStatusBadge || showMutateButtons) && (
          <div className="flex items-center gap-2 flex-shrink-0">
          {showStatusBadge && (
            <div
              className={`px-2 py-1 rounded-md text-xs font-bold ${config.color}`}
            >
              <StatusIcon className="w-3 h-3 inline mr-1" />
              {config.label}
            </div>
          )}

          {/* Publish / Edit / Delete (admin only — HR ownership check not possible in frontend) */}
          {showMutateButtons && (
            <>
              {announcement.status === "draft" && (
                <button
                  type="button"
                  aria-label={`Publish ${announcement.title}`}
                  onClick={() => onPublish(announcement.id)}
                  className="p-1.5 rounded-md hover:bg-green-50 transition-all duration-200 hover:shadow-md"
                  title="Publish — make visible to everyone"
                >
                  <Send className="w-4 h-4 text-green-600" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                aria-label={`Edit ${announcement.title}`}
                onClick={() => onEdit(announcement)}
                className="p-1.5 rounded-md hover:bg-muted transition-all duration-200 hover:shadow-md"
                title="Edit"
              >
                <Pencil className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`Delete ${announcement.title}`}
                onClick={() => onDelete(announcement.id)}
                className="p-1.5 rounded-md hover:bg-red-50 transition-all duration-200 hover:shadow-md"
                title="Delete"
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </button>
            </>
          )}
          </div>
        )}
      </div>

      {/* Content */}
      {content && (
        <div className="mb-2">
          <p
            className={`text-xs text-muted-foreground leading-relaxed ${
              isExpanded ? "" : "line-clamp-2"
            }`}
            style={{ opacity: 0.9 }}
          >
            {content}
          </p>
          {content.length > 80 && (
            <button
              onClick={() => setIsExpanded((v) => !v)}
              className="mt-1 text-xs text-[hsl(var(--theme-primary))] font-medium flex items-center gap-1 hover:underline hover:shadow-sm px-1 py-0.5 rounded transition-all duration-200"
            >
              {isExpanded ? (
                <>
                  <ChevronUp className="w-2.5 h-2.5" />
                  Show less
                </>
              ) : (
                <>
                  <ChevronDown className="w-2.5 h-2.5" />
                  Read more
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* Footer */}
      {announcement.expires_at && (
        <div className="flex items-center justify-between pt-1 border-t border-border/20">
          <div
            className="flex items-center gap-1 text-xs text-muted-foreground"
            style={{ opacity: 0.9 }}
          >
            <Clock className="w-2.5 h-2.5" />
            Expires {formatDate(announcement.expires_at)}
          </div>
        </div>
      )}
    </Card>
  );
}

// ─── Main section ─────────────────────────────────────────────────────────────

export default function AnnouncementsSection() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const confirm = useConfirm();
  const { toast } = useToast();

  const list = useAppSelector((s) => s.announcements.list);
  const loading = useAppSelector((s) => s.announcements.loading);
  const actionLoading = useAppSelector((s) => s.announcements.actionLoading);
  const error = useAppSelector((s) => s.announcements.error);
  const pagination = useAppSelector((s) => s.announcements.pagination);

  const [filter, setFilter] = useState<"all" | AnnouncementStatus>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Announcement | null>(null);

  const role = user?.role;
  const isEmployee = role === UserRole.EMPLOYEE;

  useEffect(() => {
    dispatch(fetchAnnouncements({ page: 1, limit: 10 }));
  }, [dispatch]);

  useEffect(() => {
    if (isEmployee && filter === "draft") {
      setFilter("all");
    }
  }, [filter, isEmployee]);

  const roleFilteredList = isEmployee
    ? list.filter(isVisibleToEmployee)
    : list;

  const filteredList =
    filter === "all"
      ? roleFilteredList
      : roleFilteredList.filter((a) => a.status === filter);

  // Issue 4: "Load more" appends from the next page
  const handleLoadMore = () => {
    const nextPage = pagination.page + 1;
    dispatch(fetchAnnouncements({ page: nextPage, limit: pagination.limit, append: true }));
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (a: Announcement) => {
    setEditingItem(a);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingItem(null);
    // No refetch needed — slice already updates list optimistically after create/update
  };

  const handleDelete = async (id: number) => {
    if (!(await confirm({ title: "Delete this announcement?", description: "This cannot be undone.", confirmLabel: "Delete announcement" }))) return;
    const result = await dispatch(deleteAnnouncement(id));
    if (deleteAnnouncement.rejected.match(result)) {
      toast({
        title: "Error",
        description:
          (result.error.message as string) || "Failed to delete announcement.",
        variant: "destructive",
      });
    } else {
      toast({ title: "Success", description: "Announcement deleted." });
    }
  };

  const handlePublish = async (id: number) => {
    const result = await dispatch(updateAnnouncement({ id, data: { status: "published" } }));
    if (updateAnnouncement.rejected.match(result)) {
      toast({
        title: "Error",
        description: "Failed to publish announcement.",
        variant: "destructive",
      });
    } else {
      toast({ title: "Published", description: "Announcement is now visible to everyone." });
    }
  };

  const userCanCreate = canCreate(role);
  // Issue 2: HR ownership check not possible — edit/delete shown only to admins
  const userCanMutate = canMutate(role);

  // Issue 4: show "Showing X of Y" when paginated total exceeds current list
  const showingCount = filteredList.length;
  // For the count label, use raw list length vs pagination total
  const totalBackend = pagination.total;

  return (
    <section className="space-y-6">
      <Card
        className="frosted-glass p-6 h-full flex flex-col shadow-xl"
        style={{
          boxShadow: `
            0 10px 15px -3px rgba(0, 0, 0, 0.1),
            0 4px 6px -2px rgba(0, 0, 0, 0.05),
            0 0 0 1px hsl(var(--theme-primary) / 0.08),
            0 20px 25px -5px rgba(0, 0, 0, 0.1)
          `,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: "hsl(var(--primary))" }}
            >
              <Megaphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                Latest Announcements
              </h2>
              <p className="text-sm text-muted-foreground">
                {totalBackend > list.length
                  ? `Showing ${showingCount} of ${totalBackend} announcements`
                  : `${showingCount} announcement${showingCount !== 1 ? "s" : ""}`}
              </p>
            </div>
          </div>

          {(!isEmployee || userCanCreate) && (
            <div className="flex items-center gap-2 flex-wrap">
              {/* Filter pills — staff only; employees only ever see published announcements */}
              {!isEmployee && (
                <>
                  {[
                    { key: "all", label: "All", icon: Info },
                    { key: "published", label: "Published", icon: CheckCircle },
                    { key: "draft", label: "Draft", icon: Clock },
                  ].map(({ key, label, icon: Icon }) => (
                    <button
                      key={key}
                      onClick={() =>
                        setFilter(key as "all" | AnnouncementStatus)
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                        filter === key
                          ? "text-white shadow-lg hover:shadow-xl"
                          : "bg-muted/50 text-muted-foreground hover:bg-muted hover:shadow-md"
                      }`}
                      style={
                        filter === key
                          ? { backgroundColor: "hsl(var(--primary))" }
                          : {}
                      }
                    >
                      <Icon className="w-3 h-3 mr-1.5 inline" />
                      {label}
                    </button>
                  ))}
                </>
              )}

              {/* Create button (admin / hr-manager only) */}
              {userCanCreate && (
                <Button
                  size="sm"
                  className="text-xs h-7 px-3"
                  onClick={handleOpenCreate}
                  disabled={actionLoading}
                >
                  <Plus className="w-3 h-3 mr-1" />
                  New
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Announcements List */}
        <div className="space-y-3 flex-1 overflow-y-auto">
          {loading && (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Loading announcements…
            </div>
          )}

          {!loading && error && (
            <div className="py-8 text-center">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-400" />
              <p className="text-sm text-red-500">{error}</p>
            </div>
          )}

          {!loading && !error && filteredList.length === 0 && (
            <div className="py-8 text-center text-sm text-muted-foreground">
              No announcements found.
            </div>
          )}

          {!loading &&
            !error &&
            filteredList.map((announcement, i) => (
              <motion.div
                key={announcement.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <AnnouncementCard
                  announcement={announcement}
                  showMutateButtons={userCanMutate}
                  showStatusBadge={!isEmployee}
                  onEdit={handleOpenEdit}
                  onDelete={handleDelete}
                  onPublish={handlePublish}
                />
              </motion.div>
            ))}
        </div>

        {/* Issue 4: Real "Load more" — fetches next page and appends */}
        {!loading && pagination.hasNext && (
          <div className="mt-3 text-center">
            <button
              className="text-xs hover:underline font-medium px-2 py-1 rounded-md hover:shadow-sm transition-all duration-200"
              style={{
                color: "hsl(var(--primary))",
                backgroundColor: "transparent",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "hsl(var(--primary))";
                e.currentTarget.style.color = "white";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.color = "hsl(var(--primary))";
              }}
              onClick={handleLoadMore}
              disabled={actionLoading}
            >
              {actionLoading ? "Loading…" : `Load more →`}
            </button>
          </div>
        )}

        {/* Show a count summary when partial results are shown */}
        {!loading && !pagination.hasNext && totalBackend > 0 && (
          <div className="mt-2 text-center text-xs text-muted-foreground">
            Showing {list.length} of {totalBackend} total
          </div>
        )}
      </Card>

      {/* Create / Edit Modal */}
      <AnnouncementModal
        open={modalOpen}
        onClose={handleCloseModal}
        editing={editingItem}
      />
    </section>
  );
}
