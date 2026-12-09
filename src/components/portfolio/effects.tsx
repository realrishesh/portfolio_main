"use client";

import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { cn } from "@/lib/utils";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-accent)] transition-[width] duration-75"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function BentoSpotlightTracker() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const onMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(
        ".bento-spotlight",
      ) as HTMLElement | null;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      target.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return null;
}

export function LiveLocalClock() {
  const [timeStr, setTimeStr] = useState<string>("IST • INDIA");

  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setTimeStr(`${formatted} IST`);
      } catch {
        setTimeStr("IST • INDIA");
      }
    };
    const startTimer = window.setTimeout(update, 2200);
    const id = window.setInterval(update, 30_000);
    return () => {
      window.clearTimeout(startTimer);
      window.clearInterval(id);
    };
  }, []);

  return <span className="font-mono">{timeStr}</span>;
}

export function LenisProvider({
  animationLevel,
}: {
  animationLevel: "full" | "reduced" | "off";
}) {
  useEffect(() => {
    if (prefersReducedMotion() || animationLevel !== "full") return;

    let lenis: Lenis | null = null;
    let rafId = 0;

    const startLenis = () => {
      if (lenis) return;
      lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
      });
      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    };

    window.addEventListener("wheel", startLenis, { once: true, passive: true });
    window.addEventListener("touchstart", startLenis, { once: true, passive: true });

    return () => {
      window.removeEventListener("wheel", startLenis);
      window.removeEventListener("touchstart", startLenis);
      cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, [animationLevel]);

  return null;
}

export function CustomCursor({ enabled }: { enabled: boolean }) {
  const [pos, setPos] = useState({ x: -100, y: -100, visible: false });

  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY, visible: true });
    };
    const onLeave = () => setPos((p) => ({ ...p, visible: false }));

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  if (!enabled || !pos.visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-50 hidden h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/55 bg-cyan-400/5 transition-transform duration-75 md:block"
      style={{ left: pos.x, top: pos.y }}
    />
  );
}

export function TiltCard({
  children,
  className,
  disabled,
}: {
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<{
    transform: string;
    glareX: number;
    glareY: number;
    hovering: boolean;
  }>({
    transform: "perspective(950px) rotateX(0deg) rotateY(0deg)",
    glareX: 50,
    glareY: 50,
    hovering: false,
  });

  if (disabled) {
    return (
      <div className={cn("glass-card bento-spotlight relative overflow-hidden", className)}>
        {children}
      </div>
    );
  }

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 7;
    const rotateX = (0.5 - py) * 7;
    setStyle({
      transform: `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`,
      glareX: px * 100,
      glareY: py * 100,
      hovering: true,
    });
  };

  const handleLeave = () => {
    setStyle({
      transform: "perspective(950px) rotateX(0deg) rotateY(0deg)",
      glareX: 50,
      glareY: 50,
      hovering: false,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ transform: style.transform }}
      className={cn(
        "glass-card bento-spotlight relative overflow-hidden transition-transform duration-200 ease-out",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: style.hovering ? 0.16 : 0,
          background: `radial-gradient(circle at ${style.glareX}% ${style.glareY}%, rgba(34,211,238,0.6), transparent 60%)`,
        }}
      />
      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </div>
  );
}

export function AnimatedCounter({
  target,
  suffix = "",
  fallbackText,
  disabled,
}: {
  target: number | null;
  suffix?: string;
  fallbackText: string;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState<string>(fallbackText);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (disabled || prefersReducedMotion() || target === null || hasAnimated) {
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setHasAnimated(true);
        const start = performance.now();
        const duration = 900;
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const current = Math.round(target * eased);
          setDisplay(`${current}${suffix}`);
          if (t < 1) {
            requestAnimationFrame(step);
          } else {
            setDisplay(fallbackText);
          }
        };
        requestAnimationFrame(step);
        observer.disconnect();
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, suffix, fallbackText, disabled, hasAnimated]);

  const shown = disabled || target === null ? fallbackText : display;
  return <span ref={ref}>{shown}</span>;
}

export function TypingRoles({ roles }: { roles: string[] }) {
  const safeRoles = roles.length > 0 ? roles : ["AI/ML"];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion() || safeRoles.length <= 1) return;
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % safeRoles.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [safeRoles.length]);

  return (
    <span className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm uppercase tracking-[0.16em] text-cyan-400">
      <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
      <span>{safeRoles[idx]}</span>
    </span>
  );
}

export function RevealBlock({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  disabled?: boolean;
}) {
  return <div className={className}>{children}</div>;
}
