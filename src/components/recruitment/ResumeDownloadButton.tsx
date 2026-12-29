"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { apiClient } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

interface ResumeDownloadButtonProps {
  jobId: number;
  applicationId: number;
}

const errorMessage = (err: unknown) =>
  err instanceof Error ? err.message : "Unexpected error";

export default function ResumeDownloadButton({
  jobId,
  applicationId,
}: ResumeDownloadButtonProps) {
  const { toast } = useToast();
  const [downloading, setDownloading] = useState(false);

  const download = async () => {
    setDownloading(true);
    try {
      const res = await apiClient.getResumeDownloadUrl(jobId, applicationId);
      if (!res.data?.url) throw new Error("The download link is missing");
      window.location.assign(res.data.url);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Could not download resume",
        description: errorMessage(err),
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="mt-1 w-fit justify-self-start font-normal"
      aria-label="Download resume"
      disabled={downloading}
      onClick={download}
    >
      <Download className="mr-2 h-4 w-4" />
      Download resume
    </Button>
  );
}
