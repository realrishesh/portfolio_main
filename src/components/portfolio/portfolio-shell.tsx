import Link from "next/link";
import { Eye, Wrench } from "lucide-react";
import type { PortfolioSnapshot } from "@/lib/portfolio-data";
import { NavbarWithPalette } from "./navbar-with-palette";
import { SectionRenderer } from "./section-renderer";
import {
  BentoSpotlightTracker,
  CustomCursor,
  LenisProvider,
  ScrollProgressBar,
} from "./effects";

export function PortfolioShell({
  snapshot,
  adminBasePath = "/admin",
  turnstileSiteKey = "",
}: {
  snapshot: PortfolioSnapshot;
  adminBasePath?: string;
  turnstileSiteKey?: string;
}) {
  const { settings, theme, sections, mediaMap, isPreview } = snapshot;

  if (settings.maintenanceMode && !isPreview) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="glass-card max-w-md space-y-4 p-8">
          <Wrench className="mx-auto h-10 w-10 text-cyan-400" />
          <h1 className="font-display text-2xl font-bold">{settings.name}</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Portfolio is currently undergoing scheduled updates. Please check back shortly.
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="relative min-h-screen">
      <ScrollProgressBar />
      <BentoSpotlightTracker />
      <LenisProvider animationLevel={theme.animationLevel} />
      <CustomCursor enabled={theme.cursorEffectEnabled} />

      {isPreview ? (
        <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-2 bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            <span>ADMIN DRAFT PREVIEW — Unpublished changes are visible only to you.</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href={adminBasePath} className="underline">
              Back to Admin
            </Link>
            <Link href="/" className="underline">
              Exit Preview
            </Link>
          </div>
        </div>
      ) : null}

      <NavbarWithPalette
        settings={settings}
        sections={sections}
        mediaMap={mediaMap}
        defaultMode={theme.defaultMode}
      />

      <main id="main-content">
        {sections
          .filter((s) => s.enabled)
          .map((section) => (
            <SectionRenderer
              key={section.id}
              section={section}
              settings={settings}
              theme={theme}
              mediaMap={mediaMap}
              turnstileSiteKey={turnstileSiteKey}
            />
          ))}
      </main>

      <footer className="border-t border-[var(--border-subtle)] py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center text-xs text-[var(--text-muted)] sm:flex-row sm:px-6 sm:text-left">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
            <span>
              <strong className="font-display text-[var(--text-primary)]">
                {settings.name}
              </strong>{" "}
              — {settings.footerText}
            </span>
          </div>
          <div className="font-mono">
            © {new Date().getFullYear()} {settings.name}
          </div>
        </div>
      </footer>
    </div>
  );
}
