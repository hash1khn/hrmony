import { AlertCircle, Loader2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

const WRAPPER = "flex flex-col items-center justify-center gap-3 py-10 text-center text-sm text-muted-foreground";

export function LoadingState({ label }: { label: string }) {
  return (
    <div role="status" className={WRAPPER}>
      <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <div className={WRAPPER}>
      <Icon className="h-10 w-10 text-muted-foreground/40" aria-hidden="true" />
      <p className="font-medium text-foreground">{title}</p>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  onRetry,
}: {
  title: string;
  description?: string;
  onRetry: () => void;
}) {
  return (
    <div role="alert" className={WRAPPER}>
      <AlertCircle className="h-10 w-10 text-destructive" aria-hidden="true" />
      <p className="font-medium text-foreground">{title}</p>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      <Button variant="outline" size="sm" className="rounded-full" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}
