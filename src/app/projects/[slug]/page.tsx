import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { getCachedPublishedPortfolio } from "@/lib/portfolio-data";
import { Badge, Button } from "@/components/ui/primitives";
import { SafeMarkdown } from "@/components/safe-markdown";
import { sanitizeExternalUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const portfolio = await getCachedPublishedPortfolio();
  const projectsSection = portfolio.sections.find((s) => s.key === "projects");

  if (!projectsSection?.enabled) {
    notFound();
  }

  const project = projectsSection.items.find(
    (item) => item.visible && item.slug === slug,
  );
  if (!project) {
    notFound();
  }

  const tags = Array.isArray(project.metadata.tags)
    ? (project.metadata.tags as string[])
    : [];
  const metrics = Array.isArray(project.metadata.metrics)
    ? (project.metadata.metrics as string[])
    : [];
  const githubUrl =
    typeof project.metadata.githubUrl === "string"
      ? sanitizeExternalUrl(project.metadata.githubUrl)
      : "";
  const liveUrl =
    typeof project.metadata.liveUrl === "string"
      ? sanitizeExternalUrl(project.metadata.liveUrl)
      : "";
  const coverId =
    typeof project.metadata.coverMediaId === "string"
      ? project.metadata.coverMediaId
      : "";
  const cover = coverId ? portfolio.mediaMap[coverId] : null;
  const category =
    typeof project.metadata.category === "string"
      ? project.metadata.category
      : "Project Case Study";

  return (
    <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <Link
        href="/#projects"
        className="mb-8 inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-cyan-400 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Portfolio</span>
      </Link>

      <article className="glass-card space-y-6 p-6 sm:p-10">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-400">
            {category}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-5xl">
            {project.title}
          </h1>
          {project.subtitle ? (
            <p className="mt-3 text-lg text-[var(--text-secondary)]">
              {project.subtitle}
            </p>
          ) : null}
        </div>

        {cover ? (
          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)]">
            <img
              src={`/media/${cover.filename}`}
              alt={cover.altText || project.title}
              className="max-h-[420px] w-full object-cover"
            />
          </div>
        ) : null}

        {metrics.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {metrics.map((m) => (
              <span
                key={m}
                className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300"
              >
                {m}
              </span>
            ))}
          </div>
        ) : null}

        <div className="border-t border-[var(--border-subtle)] pt-6">
          <SafeMarkdown content={project.description} />
        </div>

        {tags.length > 0 ? (
          <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-6">
            {tags.map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
          </div>
        ) : null}

        {githubUrl || liveUrl ? (
          <div className="flex flex-wrap gap-3 pt-2">
            {githubUrl ? (
              <a href={githubUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="secondary">
                  <Github className="h-4 w-4" />
                  <span>Source Code</span>
                </Button>
              </a>
            ) : null}
            {liveUrl ? (
              <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                <Button>
                  <ExternalLink className="h-4 w-4" />
                  <span>Live Deployment</span>
                </Button>
              </a>
            ) : null}
          </div>
        ) : null}
      </article>
    </main>
  );
}
