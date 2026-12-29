import { useCallback } from "react";
import { useToast } from "@/components/ui/use-toast";

export function useErrorToast() {
  const { toast } = useToast();
  return useCallback(
    (title: string, err: unknown) =>
      toast({
        title,
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      }),
    [toast]
  );
}
