'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, FileText, Trash2 } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { EmployeeDocument, EmployeeDocumentType } from '@/types/employee.types';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FieldError, errorProps } from "@/components/ui/field-error";

const MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.jpg', '.jpeg', '.png'];

const hasAllowedExtension = (name: string) => ALLOWED_EXTENSIONS.some((ext) => name.toLowerCase().endsWith(ext));

const TYPE_LABELS: Record<EmployeeDocumentType, string> = {
  cnic: 'CNIC',
  contract: 'Contract',
  offer_letter: 'Offer letter',
  education: 'Education',
  experience: 'Experience',
  medical: 'Medical',
  other: 'Other',
};

const SELF_TYPES: EmployeeDocumentType[] = ['cnic', 'education', 'experience', 'medical', 'other'];

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : 'Unexpected error');

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });

export default function EmployeeDocuments({ employeeId, hrView }: { employeeId: number; hrView: boolean }) {
  const { toast } = useToast();
  const [items, setItems] = useState<EmployeeDocument[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [open, setOpen] = useState(false);
  const [docType, setDocType] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [toDelete, setToDelete] = useState<EmployeeDocument | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const latestRequest = useRef(0);

  const load = useCallback(async () => {
    const request = ++latestRequest.current;
    try {
      const res = await apiClient.getEmployeeDocuments(employeeId);
      if (request !== latestRequest.current) return;
      setItems(res.data?.items ?? []);
      setTotal(res.data?.pagination.total ?? 0);
      setLoadError(false);
    } catch {
      if (request === latestRequest.current) setLoadError(true);
    } finally {
      if (request === latestRequest.current) setLoading(false);
    }
  }, [employeeId]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  const closeUpload = () => {
    setDocType('');
    setFile(null);
    setOpen(false);
  };

  const tooLarge = file !== null && file.size > MAX_BYTES;
  const wrongType = file !== null && !hasAllowedExtension(file.name);
  const fileError = tooLarge
    ? 'This file is larger than 5 MB.'
    : wrongType
      ? 'Use a PDF, DOCX, JPG or PNG file.'
      : null;
  const canUpload = !uploading && docType !== '' && file !== null && !tooLarge && !wrongType;
  const typeOptions = hrView ? (Object.keys(TYPE_LABELS) as EmployeeDocumentType[]) : SELF_TYPES;

  const upload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      await apiClient.uploadEmployeeDocument(employeeId, docType, file);
      closeUpload();
      toast({ title: 'Document uploaded' });
      await load();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Could not upload document', description: errorMessage(err) });
    } finally {
      setUploading(false);
    }
  };

  const download = async (doc: EmployeeDocument) => {
    setDownloading(true);
    try {
      const res = await apiClient.getEmployeeDocumentDownloadUrl(employeeId, doc.id);
      if (!res.data?.url) throw new Error('The download link is missing');
      window.location.assign(res.data.url);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Could not download document', description: errorMessage(err) });
    } finally {
      setDownloading(false);
    }
  };

  const askDelete = (doc: EmployeeDocument) => {
    setToDelete(doc);
    setConfirmOpen(true);
  };

  const remove = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await apiClient.deleteEmployeeDocument(employeeId, toDelete.id);
      setConfirmOpen(false);
      toast({ title: 'Document deleted' });
      await load();
    } catch (err) {
      toast({ variant: 'destructive', title: 'Could not delete document', description: errorMessage(err) });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-3">
      {!loading && !loadError && (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            Upload document
          </Button>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading documents...</p>
      ) : loadError ? (
        <p className="text-sm text-red-500">Documents could not be loaded.</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No documents uploaded yet.</p>
      ) : (
        <>
          <ul className="divide-y divide-gray-100">
            {items.map((doc) => (
              <li key={doc.id} className="flex items-center gap-3 py-2">
                <FileText className="w-5 h-5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{doc.file_name}</p>
                  <p className="text-xs text-gray-500">
                    {TYPE_LABELS[doc.doc_type as EmployeeDocumentType] ?? doc.doc_type} · {formatDate(doc.uploaded_at)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Download ${doc.file_name}`}
                  disabled={downloading}
                  onClick={() => download(doc)}
                >
                  <Download className="w-4 h-4" />
                </Button>
                {hrView && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${doc.file_name}`}
                    onClick={() => askDelete(doc)}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
          {total > items.length && (
            <p className="text-xs text-gray-500">
              Showing {items.length} of {total} documents.
            </p>
          )}
        </>
      )}

      <Dialog open={open} onOpenChange={(o) => !o && !uploading && closeUpload()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload document</DialogTitle>
            <DialogDescription>Choose the document type and the file to upload.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="document_type">Document type</Label>
              <select
                id="document_type"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm"
              >
                <option value="">Select a type</option>
                {typeOptions.map((t) => (
                  <option key={t} value={t}>
                    {TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="document_file">File</Label>
              <input
                id="document_file"
                {...errorProps("document_file-error", fileError)}
                type="file"
                accept={ALLOWED_EXTENSIONS.join(',')}
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm"
              />
              <p className="text-xs text-gray-500">PDF, DOCX, JPG or PNG, up to 5 MB.</p>
              <FieldError id="document_file-error" message={fileError} />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={upload} disabled={!canUpload}>
              Upload document
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmOpen} onOpenChange={(o) => !o && !deleting && setConfirmOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete document</DialogTitle>
            <DialogDescription>Delete {toDelete?.file_name}? This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="destructive" onClick={remove} disabled={deleting}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
