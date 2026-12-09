"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Command, Menu, Moon, Sun, X } from "lucide-react";
import type { PublicSection, PublicSiteSettings, PublicMediaAsset } from "@/lib/portfolio-data";

interface NavbarProps {
  settings: PublicSiteSettings;
  sections: PublicSection[];
  mediaMap: Record<string, PublicMediaAsset>;
  defaultMode: "dark" | "light";
  onOpenPalette: () => void;
}

export function Navbar({
  settings,
  sections,
  mediaMap,
  defaultMode,
  onOpenPalette,
}: NavbarProps) {
  const [mode, setMode] = useState<"dark" | "light">(defaultMode);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("portfolio-theme-mode");
    if (saved === "light" || saved === "dark") {
      document.documentElement.setAttribute("data-theme", saved);
      if (saved !== defaultMode) {
        const id = window.requestAnimationFrame(() => setMode(saved));
        return () => window.cancelAnimationFrame(id);
      }
    }
  }, [defaultMode]);

  const toggleTheme = () => {
    const next = mode === "dark" ? "light" : "dark";
    setMode(next);
    document.documentElement.setAttribute("data-theme", next);
    window.localStorage.setItem("portfolio-theme-mode", next);
  };

  const navSections = sections.filter((s) => s.enabled && s.key !== "hero");
  const avatarAsset = settings.avatarMediaId ? mediaMap[settings.avatarMediaId] : null;
  const initials = settings.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <header className="sticky top-0 z-40 px-0 pt-0 sm:px-4 sm:pt-3">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/88 px-4 backdrop-blur-xl sm:rounded-full sm:border sm:px-5 sm:shadow-[0_12px_32px_-16px_rgba(0,0,0,0.6)]">
        <Link
          href="/#hero"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[var(--text-primary)]"
        >
          {avatarAsset ? (
            <img
              src={`/media/${avatarAsset.filename}`}
              alt={avatarAsset.altText || settings.name}
              className="h-7 w-7 rounded-full object-cover border border-[var(--border-strong)]"
            />
          ) : (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--cta-bg)] font-mono text-[11px] font-bold text-[var(--cta-fg)]">
              {initials || "RS"}
            </span>
          )}
          <span className="font-display tracking-tight">{settings.name}</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 lg:flex">
          {navSections.slice(0, 7).map((sec) => (
            <a
              key={sec.id}
              href={`/#${sec.key}`}
              className="rounded-full px-3 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-white/6 hover:text-[var(--text-primary)] transition-colors"
            >
              {sec.navLabel}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          {settings.navConfig.showCommandPaletteHint ? (
            <button
              type="button"
              onClick={onOpenPalette}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-xs font-mono text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              aria-label="Open command palette"
            >
              <Command className="h-3 w-3" aria-hidden="true" />
              <span className="hidden sm:inline">Menu</span>
              <kbd aria-hidden="true" className="rounded bg-white/10 px-1.5 text-[10px]">
                ⌘K
              </kbd>
            </button>
          ) : null}

          {settings.navConfig.showThemeToggle ? (
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label={`Switch to ${mode === "dark" ? "light" : "dark"} mode`}
            >
              {mode === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] lg:hidden cursor-pointer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="mt-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 p-3 backdrop-blur-xl lg:hidden mx-3 shadow-xl"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {navSections.map((sec) => (
              <a
                key={sec.id}
                href={`/#${sec.key}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]"
              >
                {sec.navLabel}
              </a>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
