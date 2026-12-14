import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Cpu,
  ExternalLink,
  FileDown,
  Github,
  Globe,
  GraduationCap,
  Layers,
  Linkedin,
  MapPin,
  Phone,
  ShieldCheck,
  Terminal,
  Twitter,
} from "lucide-react";
import type {
  PublicMediaAsset,
  PublicSection,
  PublicSiteSettings,
  PublicTheme,
} from "@/lib/portfolio-data";
import { SafeMarkdown } from "@/components/safe-markdown";
import { Badge, Button } from "@/components/ui/primitives";
import { sanitizeExternalUrl, sanitizeHref } from "@/lib/utils";
import { HeroBackdrop } from "./hero-backdrop";
import {
  AnimatedCounter,
  LiveLocalClock,
  TiltCard,
  TypingRoles,
} from "./effects";
import { ObfuscatedEmail } from "./obfuscated-email";
import { ContactForm } from "./contact-form";
import { ProjectTelemetryArt } from "./project-telemetry-art";

interface SectionRendererProps {
  section: PublicSection;
  settings: PublicSiteSettings;
  theme: PublicTheme;
  mediaMap: Record<string, PublicMediaAsset>;
  turnstileSiteKey?: string;
}

function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-12 flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 md:flex-row md:items-end">
      <div>
        <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.24em] text-cyan-400">
          {eyebrow}
        </p>
        <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          {title}
        </h2>
      </div>
      {subtitle ? (
        <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

export function SectionRenderer({
  section,
  settings,
  theme,
  mediaMap,
  turnstileSiteKey = "",
}: SectionRendererProps) {
  if (!section.enabled) return null;

  const visibleItems = section.items.filter((i) => i.visible);
  const disableAnim = theme.animationLevel === "off";
  const resumeAsset = settings.resumeMediaId ? mediaMap[settings.resumeMediaId] : null;
  const avatarAsset = settings.avatarMediaId ? mediaMap[settings.avatarMediaId] : null;

  // HERO
  if (section.key === "hero") {
    const badgeText = String(section.content.badge || settings.location || "Portfolio");
    const primaryLabel = String(section.content.primaryCtaLabel || "Explore Projects");
    const primaryHref = sanitizeHref(
      typeof section.content.primaryCtaHref === "string"
        ? section.content.primaryCtaHref
        : "",
      "#projects",
    );
    const secondaryLabel = String(section.content.secondaryCtaLabel || "Get in Touch");
    const secondaryHref = sanitizeHref(
      typeof section.content.secondaryCtaHref === "string"
        ? section.content.secondaryCtaHref
        : "",
      "#contact",
    );

    const socials = [
      { label: "GitHub", url: sanitizeExternalUrl(settings.socialLinks.github), icon: Github },
      { label: "LinkedIn", url: sanitizeExternalUrl(settings.socialLinks.linkedin), icon: Linkedin },
      { label: "Twitter", url: sanitizeExternalUrl(settings.socialLinks.twitter), icon: Twitter },
      { label: "Website", url: sanitizeExternalUrl(settings.socialLinks.website), icon: Globe },
    ].filter((s) => Boolean(s.url));

    return (
      <section
        id="hero"
        className="relative isolate flex min-h-[86vh] items-center overflow-hidden border-b border-[var(--border-subtle)] py-16 sm:py-24"
      >
        <HeroBackdrop theme={theme} />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
          {/* Editorial top telemetry strip */}
          <div className="mb-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4 text-[11px] font-mono uppercase tracking-[0.18em] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden="true" />
              {badgeText}
            </span>
            <span className="inline-flex items-center gap-3">
              <span>{settings.location}</span>
              <span aria-hidden="true">•</span>
              <LiveLocalClock />
            </span>
          </div>

          <div className="grid gap-12 lg:grid-cols-[1.35fr_0.75fr] lg:items-end">
            <div className="space-y-6">
              <TypingRoles roles={settings.rotatingRoles} />

              <h1 className="font-display text-5xl font-bold tracking-[-0.04em] leading-[0.96] text-[var(--text-primary)] sm:text-7xl lg:text-[5.25rem]">
                {settings.name}
              </h1>

              <p className="font-display text-xl font-medium tracking-tight gradient-text sm:text-2xl">
                {settings.tagline}
              </p>

              <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                {settings.summary}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a href={primaryHref}>
                  <Button size="lg">
                    <span>{primaryLabel}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </a>
                <a href={secondaryHref}>
                  <Button variant="secondary" size="lg" className="rounded-full">
                    <span>{secondaryLabel}</span>
                  </Button>
                </a>
                {resumeAsset ? (
                  <a
                    href={`/media/${resumeAsset.filename}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outline" size="lg" className="rounded-full">
                      <FileDown className="h-4 w-4" />
                      <span>Resume PDF</span>
                    </Button>
                  </a>
                ) : null}
              </div>

              {socials.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  {socials.map((s) => {
                    const Icon = s.icon;
                    return (
                      <a
                        key={s.label}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors"
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{s.label}</span>
                      </a>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Architectural Telemetry Bento Dossier */}
            <div className="flex justify-center lg:justify-end">
              <div className="glass-card bento-spotlight relative w-full max-w-sm p-6">
                <span aria-hidden="true" className="absolute top-2.5 left-3 font-mono text-[10px] text-[var(--text-muted)]">+</span>
                <span aria-hidden="true" className="absolute top-2.5 right-3 font-mono text-[10px] text-[var(--text-muted)]">+</span>

                <div className="mb-5 flex items-center gap-4 pt-1">
                  {avatarAsset ? (
                    <img
                      src={`/media/${avatarAsset.filename}`}
                      alt={avatarAsset.altText || settings.name}
                      className="h-14 w-14 rounded-2xl object-cover border border-[var(--border-strong)]"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--cta-bg)] font-display text-xl font-bold text-[var(--cta-fg)]">
                      {settings.name
                        .split(" ")
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((p) => p[0])
                        .join("")}
                    </div>
                  )}
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-400">
                      ENGINEER // LEAD
                    </div>
                    <div className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {settings.name}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-xs text-[var(--text-muted)]">
                      <MapPin className="h-3 w-3 text-cyan-400" aria-hidden="true" />
                      <span>{settings.location}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 border-y border-[var(--border-subtle)] py-4">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-black/20 p-3">
                    <div className="font-mono text-[10px] text-[var(--text-muted)]">
                      FRAUD ML
                    </div>
                    <div className="mt-0.5 font-display text-lg font-bold text-emerald-400">
                      ~3ms
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-black/20 p-3">
                    <div className="font-mono text-[10px] text-[var(--text-muted)]">
                      PEAK REACH
                    </div>
                    <div className="mt-0.5 font-display text-lg font-bold text-cyan-400">
                      100K+
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs">
                  <span className="font-mono text-[var(--text-muted)]">STATUS</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Building for Impact
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ABOUT
  if (section.key === "about") {
    const markdown = String(section.content.markdown || settings.summary);
    const highlights = Array.isArray(section.content.highlights)
      ? (section.content.highlights as Array<{ label?: string; value?: string }>)
      : [];

    return (
      <section id={section.key} className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHeader
          eyebrow="[ 01 // PROFILE ]"
          title={section.title}
          subtitle={section.subtitle}
        />
        <div className="grid gap-5 lg:grid-cols-[1.45fr_0.85fr]">
          <div className="glass-card bento-spotlight p-7 sm:p-9">
            <SafeMarkdown content={markdown} />
          </div>
          <div className="grid gap-4">
            {highlights.map((h, i) => (
              <div
                key={i}
                className="glass-card bento-spotlight flex flex-col justify-between p-5"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-400">
                  {`0${i + 1} // ${h.label ?? ""}`}
                </span>
                <span className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                  {h.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // IMPACT IN NUMBERS (Asymmetric Bento Grid)
  if (section.key === "impact") {
    return (
      <section id={section.key} className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <SectionHeader
          eyebrow="[ 02 // MEASURED SCALE ]"
          title={section.title}
          subtitle={section.subtitle}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibleItems.map((item, idx) => {
            const num =
              typeof item.metadata.numericValue === "number"
                ? item.metadata.numericValue
                : null;
            const suffix =
              typeof item.metadata.suffix === "string" ? item.metadata.suffix : "";
            const context =
              typeof item.metadata.context === "string" ? item.metadata.context : "";
            const isWide = idx === 0 || idx === visibleItems.length - 1;

            return (
              <div
                key={item.id}
                className={`glass-card bento-spotlight flex flex-col justify-between p-6 ${
                  isWide ? "lg:col-span-2" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-display text-4xl font-bold tracking-tight gradient-text sm:text-5xl">
                    <AnimatedCounter
                      target={num}
                      suffix={suffix}
                      fallbackText={item.title}
                      disabled={disableAnim}
                    />
                  </div>
                  {context ? (
                    <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 font-mono text-[10px] text-cyan-400">
                      {context}
                    </span>
                  ) : null}
                </div>
                <div className="mt-5">
                  <div className="font-display text-base font-semibold text-[var(--text-primary)]">
                    {item.subtitle}
                  </div>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // SKILLS & TECH STACK
  if (section.key === "skills") {
    const allSkills = visibleItems.flatMap((g) =>
      Array.isArray(g.metadata.skills) ? (g.metadata.skills as string[]) : [],
    );
    const midpoint = Math.ceil(allSkills.length / 2);
    const rowA = allSkills.slice(0, midpoint);
    const rowB = allSkills.slice(midpoint);

    return (
      <section id={section.key} className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHeader
          eyebrow="[ 03 // ARCHITECTURE & STACK ]"
          title={section.title}
          subtitle={section.subtitle}
        />

        {allSkills.length > 0 ? (
          <div className="mb-8 space-y-2.5 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-3.5">
            <div className="animate-marquee flex w-max gap-3 px-3">
              {[...rowA, ...rowA].map((skill, idx) => (
                <span
                  key={`a-${skill}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1 text-xs font-mono text-[var(--text-secondary)]"
                >
                  <Terminal className="h-3 w-3 text-cyan-400" aria-hidden="true" />
                  {skill}
                </span>
              ))}
            </div>
            {rowB.length > 0 ? (
              <div className="animate-marquee-reverse flex w-max gap-3 px-3">
                {[...rowB, ...rowB].map((skill, idx) => (
                  <span
                    key={`b-${skill}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1 text-xs font-mono text-[var(--text-secondary)]"
                  >
                    <Cpu className="h-3 w-3 text-violet-400" aria-hidden="true" />
                    {skill}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="grid gap-5 md:grid-cols-2">
          {visibleItems.map((group, idx) => {
            const skills = Array.isArray(group.metadata.skills)
              ? (group.metadata.skills as string[])
              : [];
            return (
              <div key={group.id} className="glass-card bento-spotlight p-6">
                <div className="mb-1 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs text-cyan-400">
                      0{idx + 1}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {group.title}
                    </h3>
                  </div>
                  <Layers className="h-4 w-4 text-violet-400" aria-hidden="true" />
                </div>
                {group.subtitle ? (
                  <p className="mb-4 text-xs text-[var(--text-muted)]">{group.subtitle}</p>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  {skills.map((s) => (
                    <Badge key={s}>{s}</Badge>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // PROJECTS
  if (section.key === "projects") {
    return (
      <section id={section.key} className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHeader
          eyebrow="[ 04 // SELECTED SYSTEMS ]"
          title={section.title}
          subtitle={section.subtitle}
        />
        <div className="grid gap-6 lg:grid-cols-3">
          {visibleItems.map((proj, idx) => {
            const tags = Array.isArray(proj.metadata.tags)
              ? (proj.metadata.tags as string[])
              : [];
            const metrics = Array.isArray(proj.metadata.metrics)
              ? (proj.metadata.metrics as string[])
              : [];
            const githubUrl =
              typeof proj.metadata.githubUrl === "string"
                ? sanitizeExternalUrl(proj.metadata.githubUrl)
                : "";
            const liveUrl =
              typeof proj.metadata.liveUrl === "string"
                ? sanitizeExternalUrl(proj.metadata.liveUrl)
                : "";
            const coverId =
              typeof proj.metadata.coverMediaId === "string"
                ? proj.metadata.coverMediaId
                : "";
            const cover = coverId ? mediaMap[coverId] : null;
            const category =
              typeof proj.metadata.category === "string"
                ? proj.metadata.category
                : "Featured Project";

            return (
              <TiltCard key={proj.id} disabled={disableAnim} className="flex flex-col p-6">
                {cover ? (
                  <div className="mb-5 overflow-hidden rounded-xl border border-[var(--border-subtle)]">
                    <img
                      src={`/media/${cover.filename}`}
                      alt={cover.altText || proj.title}
                      className="h-44 w-full object-cover"
                    />
                  </div>
                ) : (
                  <ProjectTelemetryArt slug={proj.slug} index={idx} />
                )}

                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-cyan-400">
                    {`PRJ-0${idx + 1} // ${category}`}
                  </span>
                  {proj.slug ? (
                    <Link
                      href={`/projects/${proj.slug}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)] hover:border-cyan-400/50 hover:text-cyan-400 transition-colors"
                    >
                      <span>Case Study</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  ) : null}
                </div>

                <h3 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
                  {proj.slug ? (
                    <Link href={`/projects/${proj.slug}`} className="hover:text-cyan-300 transition-colors">
                      {proj.title}
                    </Link>
                  ) : (
                    proj.title
                  )}
                </h3>
                {proj.subtitle ? (
                  <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">
                    {proj.subtitle}
                  </p>
                ) : null}

                <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {proj.description}
                </p>

                {metrics.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {metrics.map((m) => (
                      <span
                        key={m}
                        className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                ) : null}

                {tags.length > 0 ? (
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-4">
                    {tags.map((tag) => (
                      <Badge key={tag}>{tag}</Badge>
                    ))}
                  </div>
                ) : null}

                {githubUrl || liveUrl ? (
                  <div className="mt-4 flex flex-wrap gap-2 pt-1">
                    {githubUrl ? (
                      <a href={githubUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="secondary" size="sm">
                          <Github className="h-3.5 w-3.5" />
                          <span>Code</span>
                        </Button>
                      </a>
                    ) : null}
                    {liveUrl ? (
                      <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="primary" size="sm">
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Live Demo</span>
                        </Button>
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </TiltCard>
            );
          })}
        </div>
      </section>
    );
  }

  // EXPERIENCE & LEADERSHIP (Editorial Sticky Split-Rail)
  if (section.key === "experience") {
    return (
      <section id={section.key} className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.3fr]">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.24em] text-cyan-400">
              [ 05 // LEADERSHIP & EXECUTION ]
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              {section.title}
            </h2>
            {section.subtitle ? (
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                {section.subtitle}
              </p>
            ) : null}
          </div>

          <div className="space-y-4">
            {visibleItems.map((exp, idx) => {
              const period =
                typeof exp.metadata.period === "string" ? exp.metadata.period : "";
              const highlights = Array.isArray(exp.metadata.highlights)
                ? (exp.metadata.highlights as string[])
                : [];
              return (
                <div key={exp.id} className="glass-card bento-spotlight p-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                        {`EXP // 0${idx + 1}`}
                      </span>
                      <h3 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
                        {exp.title}
                      </h3>
                      <p className="text-sm font-medium text-cyan-400">{exp.subtitle}</p>
                    </div>
                    {period ? <Badge>{period}</Badge> : null}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {exp.description}
                  </p>
                  {highlights.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {highlights.map((h) => (
                        <Badge key={h}>{h}</Badge>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // POSITIONS OF RESPONSIBILITY
  if (section.key === "positions") {
    return (
      <section id={section.key} className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <SectionHeader
          eyebrow="[ 06 // GOVERNANCE ]"
          title={section.title}
          subtitle={section.subtitle}
        />
        <div className="grid gap-5 md:grid-cols-3">
          {visibleItems.map((pos) => {
            const period =
              typeof pos.metadata.period === "string" ? pos.metadata.period : "";
            const isActive = period.toLowerCase().includes("present");
            return (
              <div key={pos.id} className="glass-card bento-spotlight flex flex-col justify-between p-6">
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-violet-500/10 text-violet-300">
                      <Briefcase className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {period ? (
                      <Badge className={isActive ? "border-emerald-500/35 text-emerald-300" : ""}>
                        {isActive ? "● " : ""}
                        {period}
                      </Badge>
                    ) : null}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {pos.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-cyan-400">{pos.subtitle}</p>
                  {pos.description ? (
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {pos.description}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // EDUCATION
  if (section.key === "education") {
    return (
      <section id={section.key} className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <SectionHeader
          eyebrow="[ 07 // ACADEMICS ]"
          title={section.title}
          subtitle={section.subtitle}
        />
        <div className="grid gap-5 md:grid-cols-3">
          {visibleItems.map((edu) => {
            const period =
              typeof edu.metadata.period === "string" ? edu.metadata.period : "";
            const score =
              typeof edu.metadata.score === "string" ? edu.metadata.score : "";
            return (
              <div
                key={edu.id}
                className="glass-card bento-spotlight flex flex-col justify-between p-6"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-cyan-500/10 text-cyan-300">
                      <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {period ? <Badge>{period}</Badge> : null}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {edu.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                    {edu.subtitle}
                  </p>
                </div>
                {score ? (
                  <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 font-mono text-xs">
                    <span className="text-[var(--text-muted)]">STANDING</span>
                    <span className="font-semibold text-emerald-400">{score}</span>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // CERTIFICATIONS & HIGHLIGHTS
  if (section.key === "certifications") {
    return (
      <section id={section.key} className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <SectionHeader
          eyebrow="[ 08 // CREDENTIALS ]"
          title={section.title}
          subtitle={section.subtitle}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {visibleItems.map((cert) => {
            const issuer =
              typeof cert.metadata.issuer === "string" ? cert.metadata.issuer : "";
            return (
              <div
                key={cert.id}
                className="glass-card bento-spotlight flex items-start gap-4 p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-violet-500/15 text-violet-300">
                  <Award className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                    {cert.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-mono text-cyan-400">
                    {cert.subtitle || issuer}
                  </p>
                  {cert.description ? (
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">
                      {cert.description}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // CONTACT
  if (section.key === "contact") {
    const headline = String(section.content.headline || section.title);
    const description = String(
      section.content.description || section.subtitle || settings.summary,
    );

    return (
      <section id={section.key} className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="glass-card bento-spotlight grid gap-10 p-7 sm:p-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-cyan-400">
                [ 09 // DIRECT CHANNEL ]
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
                {headline}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {description}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <ObfuscatedEmail email={settings.email} />

              {settings.showPhonePublicly && settings.phone ? (
                <div className="flex items-center gap-2 text-sm font-mono text-[var(--text-secondary)]">
                  <Phone className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                  <span>{settings.phone}</span>
                </div>
              ) : null}

              <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  Spam-protected inbox
                </span>
                <span aria-hidden="true">•</span>
                <LiveLocalClock />
              </div>
            </div>
          </div>

          <ContactForm
            turnstileEnabled={settings.turnstileEnabled}
            turnstileSiteKey={turnstileSiteKey}
          />
        </div>
      </section>
    );
  }

  // RESUME VIEWER SECTION
  if (section.key === "resume") {
    return (
      <section id={section.key} className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeader
          eyebrow="[ CV // DOCUMENT ]"
          title={section.title}
          subtitle={section.subtitle}
        />
        <div className="glass-card p-6">
          {resumeAsset ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-sm text-[var(--text-secondary)]">
                  {resumeAsset.originalName}
                </span>
                <a
                  href={`/media/${resumeAsset.filename}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button size="sm">
                    <FileDown className="h-4 w-4" />
                    <span>Download PDF</span>
                  </Button>
                </a>
              </div>
              <iframe
                title="Resume PDF preview"
                src={`/media/${resumeAsset.filename}`}
                className="h-[520px] w-full rounded-xl border border-[var(--border-subtle)]"
              />
            </div>
          ) : (
            <p className="text-sm text-[var(--text-muted)]">
              Resume PDF has not been uploaded yet.
            </p>
          )}
        </div>
      </section>
    );
  }

  // GENERIC / OPTIONAL / CUSTOM SECTIONS
  const markdownContent =
    typeof section.content.markdown === "string" ? section.content.markdown : "";

  return (
    <section id={section.key} className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <SectionHeader
        eyebrow={section.sectionType === "custom" ? "[ CUSTOM MODULE ]" : `[ ${section.key.toUpperCase()} ]`}
        title={section.title}
        subtitle={section.subtitle}
      />

      {markdownContent ? (
        <div className="glass-card bento-spotlight mb-6 p-6 sm:p-8">
          <SafeMarkdown content={markdownContent} />
        </div>
      ) : null}

      {visibleItems.length > 0 ? (
        <div
          className={
            section.customBlockType === "timeline" || section.layoutVariant === "timeline"
              ? "space-y-4 border-l border-[var(--border-strong)] pl-6"
              : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {visibleItems.map((item) => {
            const linkUrl =
              typeof item.metadata.url === "string"
                ? sanitizeExternalUrl(item.metadata.url)
                : "";
            const mediaId =
              typeof item.metadata.mediaId === "string" ? item.metadata.mediaId : "";
            const mediaAsset = mediaId ? mediaMap[mediaId] : null;
            return (
              <div
                key={item.id}
                className="glass-card bento-spotlight flex flex-col justify-between p-6"
              >
                <div>
                  {mediaAsset ? (
                    <img
                      src={`/media/${mediaAsset.filename}`}
                      alt={mediaAsset.altText || item.title}
                      className="mb-4 h-44 w-full rounded-xl object-cover border border-[var(--border-subtle)]"
                    />
                  ) : null}
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  {item.subtitle ? (
                    <p className="mt-1 text-xs font-mono text-cyan-400">{item.subtitle}</p>
                  ) : null}
                  {item.description ? (
                    <div className="mt-3 text-sm text-[var(--text-secondary)]">
                      <SafeMarkdown content={item.description} />
                    </div>
                  ) : null}
                </div>
                {linkUrl ? (
                  <a
                    href={linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:underline"
                  >
                    <span>Open link</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
