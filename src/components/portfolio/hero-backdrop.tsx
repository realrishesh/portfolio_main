"use client";

import { useEffect, useState, type ComponentType } from "react";
import type { PublicTheme } from "@/lib/portfolio-data";

interface NeuralCanvasProps {
  particleCount: number;
  intensity: number;
  nodeColor: string;
  lineColor: string;
  isMobile: boolean;
}

function detectWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

export function HeroBackdrop({ theme }: { theme: PublicTheme }) {
  const [CanvasComp, setCanvasComp] = useState<ComponentType<NeuralCanvasProps> | null>(
    null,
  );
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (!theme.threeDEnabled || theme.animationLevel === "off") return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean };
      deviceMemory?: number;
    };
    if (nav.connection?.saveData) return;
    if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) return;

    let mounted = false;
    const mount3D = () => {
      if (mounted) return;
      mounted = true;
      if (!detectWebGLSupport()) return;
      setIsMobile(window.innerWidth < 768);
      void import("./neural-hero-canvas").then((mod) => {
        setCanvasComp(() => mod.default);
      });
    };

    const onInteract = () => {
      mount3D();
    };
    window.addEventListener("pointerdown", onInteract, { once: true, passive: true });
    window.addEventListener("mousemove", onInteract, { once: true, passive: true });
    window.addEventListener("scroll", onInteract, { once: true, passive: true });
    window.addEventListener("keydown", onInteract, { once: true, passive: true });

    const fallbackTimer = window.setTimeout(() => {
      if ("requestIdleCallback" in window) {
        (window as Window & { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback(
          mount3D,
        );
      } else {
        mount3D();
      }
    }, 5200);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("pointerdown", onInteract);
      window.removeEventListener("mousemove", onInteract);
      window.removeEventListener("scroll", onInteract);
      window.removeEventListener("keydown", onInteract);
    };
  }, [theme.threeDEnabled, theme.animationLevel]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Zero-blur pure radial gradient aurora (hardware-free fast first paint) */}
      <div
        className="absolute -top-32 left-1/2 h-[540px] w-[960px] -translate-x-1/2 opacity-40"
        style={{
          background: `radial-gradient(ellipse at center, ${theme.primaryColor}66 0%, ${theme.accentColor}33 42%, transparent 72%)`,
        }}
      />
      {theme.backgroundStyle === "grid" || theme.backgroundStyle === "aurora" ? (
        <div className="bg-grid-pattern absolute inset-0 opacity-65" />
      ) : null}

      {CanvasComp ? (
        <div className="pointer-events-auto absolute inset-0 opacity-85 transition-opacity duration-700">
          <CanvasComp
            particleCount={theme.threeDParticleCount}
            intensity={theme.threeDIntensity}
            nodeColor={theme.threeDNodeColor}
            lineColor={theme.threeDLineColor}
            isMobile={isMobile}
          />
        </div>
      ) : null}
    </div>
  );
}
