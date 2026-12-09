"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, History, LogOut, RotateCcw, Shield, Upload } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import type { AdminOverviewData } from "./types";
import { Badge, Button, Card } from "@/components/ui/primitives";

export function BackupsPanel({
  data,
  adminBasePath,
  onRefresh,
  onToast,
}: {
  data: AdminOverviewData;
  adminBasePath: string;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: "success" | "error") => void;
}) {
  const [importing, setImporting] = useState(false);

  const restoreRevision = async (revisionId: string) => {
    const res = await fetch("/api/admin/backups?action=restore-revision", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ revisionId }),
    });
    const out = (await res.json()) as { error?: string };
    if (!res.ok) {
      onToast(out.error || "Failed to restore revision.", "error");
      return;
    }
    onToast("Revision restored to draft. Publish Live when ready.");
    await onRefresh();
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch("/api/admin/backups", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const out = (await res.json()) as { error?: string };
      if (!res.ok) {
        onToast(out.error || "Import failed.", "error");
        return;
      }
      onToast("Backup JSON imported into draft.");
      await onRefresh();
    } catch {
      onToast("Invalid JSON file.", "error");
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      {!data.isFreshLogin ? (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-amber-500/40 bg-amber-500/10 p-4">
          <span className="text-xs text-amber-200">
            Restoring revisions or importing backups requires a fresh Google login (within
            10 minutes).
          </span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              authClient.signIn.social({
                provider: "google",
                callbackURL: adminBasePath,
                errorCallbackURL: `${adminBasePath}/login`,
              })
            }
          >
            Re-verify Google Login
          </Button>
        </Card>
      ) : null}

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold">JSON Backup & Restore</h3>
          <p className="text-xs text-[var(--text-muted)]">
            Export full draft configuration or import a previously exported snapshot.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href="/api/admin/backups">
            <Button variant="secondary" size="sm">
              <Download className="h-4 w-4" />
              <span>Export JSON</span>
            </Button>
          </a>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-strong)] px-3.5 py-2 text-xs font-medium hover:bg-white/5">
            <Upload className="h-4 w-4" />
            <span>{importing ? "Importing..." : "Import JSON"}</span>
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              disabled={importing}
              onChange={handleImportJson}
            />
          </label>
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-cyan-400" />
          <h3 className="font-display text-base font-bold">
            Revision History (Last {data.revisions.length})
          </h3>
        </div>
        {data.revisions.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">No published revisions yet.</p>
        ) : (
          <div className="space-y-2">
            {data.revisions.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] p-3 text-sm"
              >
                <div>
                  <div className="font-medium">{rev.label}</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    By {rev.createdByEmail} • {new Date(rev.createdAt).toLocaleString()}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => restoreRevision(rev.id)}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restore to Draft</span>
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

export function SecurityPanel({
  data,
  adminBasePath,
  onRefresh,
  onToast,
}: {
  data: AdminOverviewData;
  adminBasePath: string;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: "success" | "error") => void;
}) {
  const router = useRouter();
  const signOutEverywhere = async () => {
    const res = await fetch("/api/admin/security", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "sign-out-everywhere" }),
    });
    const out = (await res.json()) as { error?: string };
    if (!res.ok) {
      onToast(out.error || "Action requires fresh login.", "error");
      return;
    }
    router.push(`${adminBasePath}/login`);
  };

  const revokeSession = async (sessionId: string) => {
    const res = await fetch("/api/admin/security", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "revoke-session", sessionId }),
    });
    const out = (await res.json()) as { error?: string; signedOutCurrent?: boolean };
    if (!res.ok) {
      onToast(out.error || "Action requires fresh login.", "error");
      return;
    }
    if (out.signedOutCurrent) {
      router.push(`${adminBasePath}/login`);
      return;
    }
    onToast("Session revoked.");
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-emerald-400" />
          <h3 className="font-display text-base font-bold">
            Allowlisted Admin Emails (Env-Managed, Read-Only)
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {data.allowlistedEmails.map((email) => (
            <Badge key={email} className="border-emerald-500/40 text-emerald-300">
              {email}
            </Badge>
          ))}
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold">
            Active Sessions ({data.activeSessions.length})
          </h3>
          <Button size="sm" variant="danger" onClick={signOutEverywhere}>
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out everywhere</span>
          </Button>
        </div>

        <div className="space-y-2">
          {data.activeSessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] p-3 text-xs"
            >
              <div>
                <div className="font-mono text-[var(--text-primary)]">
                  {s.id === data.currentSessionId ? "Current Session • " : ""}
                  IP: {s.ipAddress || "unknown"}
                </div>
                <div className="truncate max-w-md text-[var(--text-muted)]">
                  {s.userAgent || "Unknown client"} • Last active:{" "}
                  {new Date(s.updatedAt).toLocaleString()}
                </div>
              </div>
              <Button size="sm" variant="secondary" onClick={() => revokeSession(s.id)}>
                Revoke
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-3">
          <h3 className="font-display text-base font-bold">Recent Login History</h3>
          <div className="max-h-72 space-y-2 overflow-y-auto">
            {data.loginHistory.map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] p-2.5 text-xs"
              >
                <div>
                  <span className="font-mono">{l.email}</span>
                  <div className="text-[var(--text-muted)]">{l.reason}</div>
                </div>
                <Badge
                  className={
                    l.success
                      ? "border-emerald-500/40 text-emerald-300"
                      : "border-rose-500/40 text-rose-300"
                  }
                >
                  {l.success ? "Allowed" : "Rejected"}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-3">
          <h3 className="font-display text-base font-bold">Audit Log</h3>
          <div className="max-h-72 space-y-2 overflow-y-auto">
            {data.auditLog.map((a) => (
              <div
                key={a.id}
                className="rounded-lg border border-[var(--border-subtle)] p-2.5 text-xs"
              >
                <div className="flex justify-between font-mono">
                  <span className="text-cyan-400">{a.action}</span>
                  <span className="text-[var(--text-muted)]">
                    {new Date(a.createdAt).toLocaleTimeString()}
                  </span>
                </div>
                <div className="text-[var(--text-muted)]">
                  {a.actorEmail} • {a.targetType} {a.targetId}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
