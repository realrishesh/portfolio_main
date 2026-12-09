"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Copy, FileDown, Hash, Search, Sparkles, X } from "lucide-react";
import type { PublicMediaAsset, PublicSection, PublicSiteSettings } from "@/lib/portfolio-data";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  sections: PublicSection[];
  settings: PublicSiteSettings;
  mediaMap: Record<string, PublicMediaAsset>;
}

interface PaletteAction {
  id: string;
  label: string;
  group: string;
  hint?: string;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  sections,
  settings,
  mediaMap,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) onClose();
        else window.dispatchEvent(new CustomEvent("open-command-palette"));
      } else if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const actions = useMemo<PaletteAction[]>(() => {
    const list: PaletteAction[] = [];

    for (const sec of sections) {
      if (!sec.enabled) continue;
      list.push({
        id: `sec-${sec.id}`,
        label: sec.title,
        group: "Sections",
        hint: `#${sec.key}`,
        run: () => {
          onClose();
          const el = document.getElementById(sec.key);
          if (el) el.scrollIntoView({ behavior: "smooth" });
          else router.push(`/#${sec.key}`);
        },
      });
    }

    const projectsSec = sections.find((s) => s.key === "projects");
    if (projectsSec?.enabled) {
      for (const proj of projectsSec.items) {
        if (!proj.visible || !proj.slug) continue;
        list.push({
          id: `proj-${proj.id}`,
          label: proj.title,
          group: "Projects",
          hint: "Case Study",
          run: () => {
            onClose();
            router.push(`/projects/${proj.slug}`);
          },
        });
      }
    }

    list.push({
      id: "copy-email",
      label: "Copy Email Address",
      group: "Quick Actions",
      hint: settings.email,
      run: async () => {
        await navigator.clipboard?.writeText(settings.email);
        setCopied(true);
        setTimeout(() => {
          setCopied(false);
          onClose();
        }, 700);
      },
    });

    const resumeAsset = settings.resumeMediaId ? mediaMap[settings.resumeMediaId] : null;
    if (resumeAsset) {
      list.push({
        id: "download-resume",
        label: "Open Resume / CV PDF",
        group: "Quick Actions",
        hint: resumeAsset.originalName,
        run: () => {
          onClose();
          window.open(`/media/${resumeAsset.filename}`, "_blank", "noopener,noreferrer");
        },
      });
    }

    return list;
  }, [sections, settings, mediaMap, onClose, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        (a.hint && a.hint.toLowerCase().includes(q)),
    );
  }, [actions, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--text-muted)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a section, project, or quick action..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--text-muted)]">
              No matching sections or actions.
            </p>
          ) : (
            filtered.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={action.run}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm hover:bg-white/5 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  {action.group === "Sections" ? (
                    <Hash className="h-4 w-4 text-violet-400" />
                  ) : action.id === "copy-email" ? (
                    <Copy className="h-4 w-4 text-cyan-400" />
                  ) : action.id === "download-resume" ? (
                    <FileDown className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-cyan-400" />
                  )}
                  <div>
                    <div className="font-medium text-[var(--text-primary)]">
                      {action.id === "copy-email" && copied ? "Copied to clipboard!" : action.label}
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">{action.group}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
                  <span>{action.hint}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
