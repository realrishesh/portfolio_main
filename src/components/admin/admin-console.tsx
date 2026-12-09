"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  CheckCircle2,
  Eye,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Palette,
  Rocket,
  Settings,
  Shield,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import type { AdminOverviewData } from "./types";
import { SectionsManager } from "./sections-manager";
import { ProjectsManager } from "./projects-manager";
import { SettingsPanel, ThemePanel } from "./theme-settings-panel";
import { MediaPanel, MessagesPanel } from "./media-messages-panel";
import { BackupsPanel, SecurityPanel } from "./backups-security-panel";
import { Badge, Button, Card } from "@/components/ui/primitives";

type AdminTab =
  | "dashboard"
  | "sections"
  | "projects"
  | "theme"
  | "settings"
  | "media"
  | "messages"
  | "backups"
  | "security";

export function AdminConsole({ adminBasePath }: { adminBasePath: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(
    null,
  );

  const showToast = useCallback((msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    if (res.status === 401) {
      router.push(`${adminBasePath}/login`);
      return;
    }
    if (res.ok) {
      const json = (await res.json()) as AdminOverviewData;
      setData(json);
    }
    setLoading(false);
  }, [adminBasePath, router]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/overview", { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          router.push(`${adminBasePath}/login`);
          return;
        }
        if (res.ok) {
          const json = (await res.json()) as AdminOverviewData;
          if (active) setData(json);
        }
        if (active) setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [adminBasePath, router]);

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const res = await fetch("/api/admin/publish", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ label: "Published from Admin Console" }),
      });
      if (!res.ok) throw new Error();
      showToast("Published draft changes live!");
      await fetchOverview();
    } catch {
      showToast("Publish failed.", "error");
    } finally {
      setPublishing(false);
    }
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push(`${adminBasePath}/login`);
  };

  if (loading || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-[var(--text-muted)]">
        Loading Admin Console...
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }> = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "sections", label: "Sections", icon: Layers },
    { id: "projects", label: "Projects", icon: FolderKanban },
    { id: "theme", label: "Theme & 3D", icon: Palette },
    { id: "settings", label: "Settings", icon: Settings },
    { id: "media", label: "Media", icon: ImageIcon },
    {
      id: "messages",
      label: "Messages",
      icon: Mail,
      badge: data.stats.unreadMessages > 0 ? data.stats.unreadMessages : undefined,
    },
    { id: "backups", label: "Backups", icon: Archive },
    { id: "security", label: "Security", icon: Shield },
  ];

  const projectsSection = data.draft.sections.find((s) => s.key === "projects");

  return (
    <div className="min-h-screen bg-[var(--bg-surface)]">
      {/* Top sticky action bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="font-display text-base font-bold gradient-text">
              Portfolio Studio
            </span>
            {data.unpublishedChanges ? (
              <Badge className="border-amber-500/40 text-amber-300">
                Unpublished Draft Changes
              </Badge>
            ) : (
              <Badge className="border-emerald-500/40 text-emerald-300">
                Live In Sync
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/?preview=1" target="_blank">
              <Button variant="secondary" size="sm">
                <Eye className="h-3.5 w-3.5" />
                <span>Preview Draft</span>
              </Button>
            </Link>
            <Button size="sm" onClick={handlePublish} disabled={publishing}>
              <Rocket className="h-3.5 w-3.5" />
              <span>{publishing ? "Publishing..." : "Publish Live"}</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      {toast ? (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm shadow-xl ${
            toast.type === "error"
              ? "border-rose-500/40 bg-rose-950 text-rose-100"
              : "border-emerald-500/40 bg-emerald-950 text-emerald-100"
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{toast.msg}</span>
        </div>
      ) : null}

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[230px_1fr]">
        {/* Sidebar / Mobile horizontal scroll tabs */}
        <aside>
          <nav
            aria-label="Admin sections"
            className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:pb-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-gradient-to-r from-violet-600/30 to-cyan-600/20 text-[var(--text-primary)] border border-cyan-400/40"
                      : "text-[var(--text-secondary)] hover:bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-cyan-400" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge ? (
                    <Badge className="border-cyan-500/40 text-cyan-300">
                      {item.badge}
                    </Badge>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0 space-y-6">
          {tab === "dashboard" ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card className="p-5">
                  <div className="text-xs text-[var(--text-muted)]">Enabled Sections</div>
                  <div className="mt-1 font-display text-3xl font-bold">
                    {data.stats.enabledSections}{" "}
                    <span className="text-sm font-normal text-[var(--text-muted)]">
                      / {data.stats.totalSections}
                    </span>
                  </div>
                </Card>
                <Card className="p-5">
                  <div className="text-xs text-[var(--text-muted)]">Unread Messages</div>
                  <div className="mt-1 font-display text-3xl font-bold text-cyan-400">
                    {data.stats.unreadMessages}
                  </div>
                </Card>
                <Card className="p-5">
                  <div className="text-xs text-[var(--text-muted)]">Media Assets</div>
                  <div className="mt-1 font-display text-3xl font-bold">
                    {data.stats.mediaCount}
                  </div>
                </Card>
                <Card className="p-5">
                  <div className="text-xs text-[var(--text-muted)]">Last Published</div>
                  <div className="mt-1 text-sm font-mono text-[var(--text-secondary)]">
                    {data.draft.publishedAt
                      ? new Date(data.draft.publishedAt).toLocaleString()
                      : "Initial Seed"}
                  </div>
                </Card>
              </div>

              <Card className="space-y-4">
                <h2 className="font-display text-lg font-bold">
                  Welcome back, {data.user.name}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Signed in as <code className="font-mono text-cyan-400">{data.user.email}</code>.
                  All edits save to your private draft. Click{" "}
                  <strong>Preview Draft</strong> to inspect them on the live layout, or{" "}
                  <strong>Publish Live</strong> to update the public site.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setTab("sections")}>
                    Manage Sections
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setTab("projects")}>
                    Edit Projects
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setTab("theme")}>
                    Customize Theme & 3D
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setTab("messages")}>
                    Check Messages
                  </Button>
                </div>
              </Card>
            </div>
          ) : null}

          {tab === "sections" ? (
            <SectionsManager
              sections={data.draft.sections}
              onRefresh={fetchOverview}
              onToast={showToast}
            />
          ) : null}

          {tab === "projects" ? (
            <ProjectsManager
              projectsSection={projectsSection}
              mediaMap={data.draft.mediaMap}
              onRefresh={fetchOverview}
              onToast={showToast}
            />
          ) : null}

          {tab === "theme" ? (
            <ThemePanel
              theme={data.draft.theme}
              onRefresh={fetchOverview}
              onToast={showToast}
            />
          ) : null}

          {tab === "settings" ? (
            <SettingsPanel
              settings={data.draft.settings}
              mediaMap={data.draft.mediaMap}
              onRefresh={fetchOverview}
              onToast={showToast}
            />
          ) : null}

          {tab === "media" ? (
            <MediaPanel
              mediaMap={data.draft.mediaMap}
              onRefresh={fetchOverview}
              onToast={showToast}
            />
          ) : null}

          {tab === "messages" ? (
            <MessagesPanel
              messages={data.messages}
              onRefresh={fetchOverview}
              onToast={showToast}
            />
          ) : null}

          {tab === "backups" ? (
            <BackupsPanel
              data={data}
              adminBasePath={adminBasePath}
              onRefresh={fetchOverview}
              onToast={showToast}
            />
          ) : null}

          {tab === "security" ? (
            <SecurityPanel
              data={data}
              adminBasePath={adminBasePath}
              onRefresh={fetchOverview}
              onToast={showToast}
            />
          ) : null}
        </section>
      </div>
    </div>
  );
}
