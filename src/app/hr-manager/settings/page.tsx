"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { CheckCircle, Link as LinkIcon, Unlink } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

const getAuthHeaders = (): Record<string, string> => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export default function HRManagerSettings() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const toastShown = useRef(false);
  const [connected, setConnected] = useState(false);
  const [provider, setProvider] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  useEffect(() => {
    if (toastShown.current) return;
    const calendar = searchParams.get("calendar");
    if (calendar === "connected") {
      toastShown.current = true;
      toast({ title: "Google Calendar connected successfully" });
    } else if (calendar === "error") {
      toastShown.current = true;
      toast({ title: "Failed to connect Google Calendar", variant: "destructive" });
    }
  }, [searchParams, toast]);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/calendar/status`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setConnected(data.data?.connected ?? data.connected ?? false);
        setProvider(data.data?.provider ?? data.provider ?? null);
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const handleConnectGoogle = async () => {
    setConnecting(true);
    try {
      const res = await fetch(`${API_BASE}/calendar/connect/google`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      const url = data.data?.url ?? data.url;

      if (!res.ok || !url) {
        toast({
          title: "Failed to start Google Calendar connection",
          variant: "destructive",
        });
        return;
      }

      window.location.href = url;
    } catch {
      toast({
        title: "Error connecting Google Calendar",
        variant: "destructive",
      });
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    setDisconnecting(true);
    try {
      const res = await fetch(`${API_BASE}/calendar/disconnect`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        toast({ title: "Calendar disconnected" });
        setConnected(false);
        setProvider(null);
      } else {
        toast({ title: "Failed to disconnect", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error disconnecting calendar", variant: "destructive" });
    } finally {
      setDisconnecting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your account integrations
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LinkIcon className="w-5 h-5" /> Calendar Integration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : connected ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-green-700">
                <CheckCircle className="w-5 h-5" />
                <span className="text-sm font-medium capitalize">
                  {provider ?? "Google"} Calendar connected
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-destructive hover:text-destructive"
                disabled={disconnecting}
                onClick={handleDisconnect}
              >
                <Unlink className="w-4 h-4" />
                {disconnecting ? "Disconnecting..." : "Disconnect"}
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Connect your Google Calendar to enable automated interview
                scheduling.
              </p>
              <Button
                onClick={handleConnectGoogle}
                disabled={connecting}
                className="gap-2 shrink-0"
              >
                <LinkIcon className="w-4 h-4" />
                {connecting ? "Connecting..." : "Connect Google Calendar"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
