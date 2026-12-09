"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type {
  PublicMediaAsset,
  PublicSection,
  PublicSiteSettings,
} from "@/lib/portfolio-data";
import { Navbar } from "./navbar";

const CommandPalette = dynamic(
  () => import("./command-palette").then((m) => m.CommandPalette),
  { ssr: false },
);

export function NavbarWithPalette({
  settings,
  sections,
  mediaMap,
  defaultMode,
}: {
  settings: PublicSiteSettings;
  sections: PublicSection[];
  mediaMap: Record<string, PublicMediaAsset>;
  defaultMode: "dark" | "light";
}) {
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const openHandler = () => setPaletteOpen(true);
    const keyHandler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("open-command-palette", openHandler);
    window.addEventListener("keydown", keyHandler);
    return () => {
      window.removeEventListener("open-command-palette", openHandler);
      window.removeEventListener("keydown", keyHandler);
    };
  }, []);

  return (
    <>
      <Navbar
        settings={settings}
        sections={sections}
        mediaMap={mediaMap}
        defaultMode={defaultMode}
        onOpenPalette={() => setPaletteOpen(true)}
      />
      {paletteOpen ? (
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          sections={sections}
          settings={settings}
          mediaMap={mediaMap}
        />
      ) : null}
    </>
  );
}
