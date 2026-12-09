"use client";

import { useState } from "react";
import { Check, Download, FileText, MailOpen, Trash2, Upload } from "lucide-react";
import type { PublicMediaAsset } from "@/lib/portfolio-data";
import { formatBytes } from "@/lib/utils";
import type { AdminMessage } from "./types";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";

export function MediaPanel({
  mediaMap,
  onRefresh,
  onToast,
}: {
  mediaMap: Record<string, PublicMediaAsset>;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: "success" | "error") => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [altText, setAltText] = useState("");
  const [isResume, setIsResume] = useState(false);
  const [editingAlt, setEditingAlt] = useState<Record<string, string>>({});

  const assets = Object.values(mediaMap);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("altText", altText);
      formData.append("isResume", String(isResume));

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onToast(data.error || "Upload failed.", "error");
        return;
      }
      setAltText("");
      onToast("Asset uploaded & sanitized.");
      await onRefresh();
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const saveAlt = async (id: string) => {
    const res = await fetch(`/api/admin/media/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ altText: editingAlt[id] ?? "" }),
    });
    if (res.ok) {
      onToast("Alt text updated.");
      await onRefresh();
    }
  };

  const deleteAsset = async (id: string) => {
    const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast("Media deleted.");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <h3 className="font-display text-lg font-bold">Upload Media or Resume PDF</h3>
        <p className="text-xs text-[var(--text-muted)]">
          Allowed: PNG, JPG, WebP, AVIF, PDF (max 5 MB). Images are re-encoded with EXIF
          stripped; SVG uploads are blocked.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Input
            placeholder="Alt text (accessibility description)"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
          />
          <label className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={isResume}
              onChange={(e) => setIsResume(e.target.checked)}
            />
            <span>Mark as Resume / CV PDF</span>
          </label>
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-accent)] px-4 py-2.5 text-sm font-medium text-white">
            <Upload className="h-4 w-4" />
            <span>{uploading ? "Uploading..." : "Choose File"}</span>
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.avif,.pdf"
              className="hidden"
              disabled={uploading}
              onChange={handleUpload}
            />
          </label>
        </div>
      </Card>

      {assets.length === 0 ? (
        <Card className="text-center text-sm text-[var(--text-muted)]">
          No media uploaded yet.
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((m) => (
            <Card key={m.id} className="flex flex-col justify-between space-y-3 p-4">
              <div>
                {m.mimeType.startsWith("image/") ? (
                  <img
                    src={`/media/${m.filename}`}
                    alt={m.altText || m.originalName}
                    className="mb-3 h-40 w-full rounded-xl object-cover border border-[var(--border-subtle)]"
                  />
                ) : (
                  <div className="mb-3 flex h-40 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-black/20">
                    <FileText className="h-10 w-10 text-cyan-400" />
                  </div>
                )}
                <div className="truncate font-medium text-sm">{m.originalName}</div>
                <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-[var(--text-muted)]">
                  <Badge>{m.mimeType}</Badge>
                  <Badge>{formatBytes(m.sizeBytes)}</Badge>
                </div>
              </div>

              <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                <div className="flex gap-2">
                  <Input
                    value={editingAlt[m.id] ?? m.altText}
                    onChange={(e) =>
                      setEditingAlt((prev) => ({ ...prev, [m.id]: e.target.value }))
                    }
                    placeholder="Alt text..."
                    className="h-8 text-xs"
                  />
                  <Button size="sm" variant="secondary" onClick={() => saveAlt(m.id)}>
                    <Check className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="flex justify-between">
                  <a
                    href={`/media/${m.filename}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-cyan-400 hover:underline"
                  >
                    Open Asset
                  </a>
                  <Button size="sm" variant="ghost" onClick={() => deleteAsset(m.id)}>
                    <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function MessagesPanel({
  messages,
  onRefresh,
  onToast,
}: {
  messages: AdminMessage[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: "success" | "error") => void;
}) {
  const toggleRead = async (msg: AdminMessage) => {
    const res = await fetch(`/api/admin/messages/${msg.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ isRead: !msg.isRead }),
    });
    if (res.ok) {
      await onRefresh();
    }
  };

  const deleteMsg = async (id: string) => {
    const res = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast("Message deleted.");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-bold">
          Messages Inbox ({messages.length})
        </h3>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            window.location.assign("/api/admin/messages?format=csv");
          }}
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV</span>
        </Button>
      </div>

      {messages.length === 0 ? (
        <Card className="text-center text-sm text-[var(--text-muted)]">
          Inbox is empty. Messages submitted via the contact form will appear here.
        </Card>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <Card
              key={m.id}
              className={`space-y-2 p-5 ${
                !m.isRead ? "border-cyan-400/40" : "opacity-85"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-semibold">{m.subject}</span>
                    {!m.isRead ? (
                      <Badge className="border-cyan-500/40 text-cyan-300">Unread</Badge>
                    ) : null}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    From <strong className="text-[var(--text-secondary)]">{m.name}</strong>{" "}
                    ({m.email}) • {new Date(m.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => toggleRead(m)}>
                    <MailOpen className="h-3.5 w-3.5" />
                    <span>{m.isRead ? "Mark Unread" : "Mark Read"}</span>
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => deleteMsg(m.id)}>
                    <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                  </Button>
                </div>
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                {m.body}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
