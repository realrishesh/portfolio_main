"use client";

import { useState } from "react";
import { Plus, Save, Star, Trash2 } from "lucide-react";
import type { PublicMediaAsset, PublicSection, PublicSectionItem } from "@/lib/portfolio-data";
import { slugify } from "@/lib/utils";
import { Badge, Button, Card, Input, Switch, Textarea } from "@/components/ui/primitives";

interface ProjectsManagerProps {
  projectsSection: PublicSection | undefined;
  mediaMap: Record<string, PublicMediaAsset>;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: "success" | "error") => void;
}

export function ProjectsManager({
  projectsSection,
  mediaMap,
  onRefresh,
  onToast,
}: ProjectsManagerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(
    projectsSection?.items[0]?.id ?? null,
  );

  const items = projectsSection?.items ?? [];
  const active = items.find((i) => i.id === selectedId) ?? items[0] ?? null;

  const [title, setTitle] = useState(active?.title ?? "");
  const [slug, setSlug] = useState(active?.slug ?? "");
  const [subtitle, setSubtitle] = useState(active?.subtitle ?? "");
  const [description, setDescription] = useState(active?.description ?? "");
  const [category, setCategory] = useState(
    String(active?.metadata.category ?? "AI/ML"),
  );
  const [tagsCsv, setTagsCsv] = useState(
    Array.isArray(active?.metadata.tags)
      ? (active.metadata.tags as string[]).join(", ")
      : "",
  );
  const [metricsCsv, setMetricsCsv] = useState(
    Array.isArray(active?.metadata.metrics)
      ? (active.metadata.metrics as string[]).join(", ")
      : "",
  );
  const [githubUrl, setGithubUrl] = useState(
    String(active?.metadata.githubUrl ?? ""),
  );
  const [liveUrl, setLiveUrl] = useState(String(active?.metadata.liveUrl ?? ""));
  const [coverMediaId, setCoverMediaId] = useState(
    String(active?.metadata.coverMediaId ?? ""),
  );
  const [featured, setFeatured] = useState(Boolean(active?.metadata.featured));
  const [visible, setVisible] = useState(active?.visible ?? true);

  const loadProject = (p: PublicSectionItem) => {
    setSelectedId(p.id);
    setTitle(p.title);
    setSlug(p.slug);
    setSubtitle(p.subtitle);
    setDescription(p.description);
    setCategory(String(p.metadata.category ?? "AI/ML"));
    setTagsCsv(
      Array.isArray(p.metadata.tags) ? (p.metadata.tags as string[]).join(", ") : "",
    );
    setMetricsCsv(
      Array.isArray(p.metadata.metrics)
        ? (p.metadata.metrics as string[]).join(", ")
        : "",
    );
    setGithubUrl(String(p.metadata.githubUrl ?? ""));
    setLiveUrl(String(p.metadata.liveUrl ?? ""));
    setCoverMediaId(String(p.metadata.coverMediaId ?? ""));
    setFeatured(Boolean(p.metadata.featured));
    setVisible(p.visible);
  };

  const saveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active) return;

    const tags = tagsCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const metrics = metricsCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch(`/api/admin/items/${active.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title,
        slug: slug || slugify(title),
        subtitle,
        description,
        visible,
        metadata: {
          category,
          tags,
          metrics,
          githubUrl: githubUrl.trim(),
          liveUrl: liveUrl.trim(),
          coverMediaId: coverMediaId.trim(),
          featured,
        },
      }),
    });

    if (res.ok) {
      onToast(`Project "${title}" saved to draft.`);
      await onRefresh();
    } else {
      onToast("Failed to save project.", "error");
    }
  };

  const createProject = async () => {
    if (!projectsSection) return;
    const res = await fetch("/api/admin/items", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        sectionId: projectsSection.id,
        title: "New Project",
        slug: `new-project-${Date.now().toString().slice(-4)}`,
        subtitle: "Short project summary",
        description: "Describe the problem, architecture, and measurable outcomes.",
        visible: true,
        metadata: {
          category: "AI/ML",
          tags: ["Python"],
          metrics: [],
          githubUrl: "",
          liveUrl: "",
          coverMediaId: "",
          featured: false,
        },
      }),
    });
    if (res.ok) {
      onToast("Created new project in draft.");
      await onRefresh();
    }
  };

  const deleteProject = async (id: string) => {
    const res = await fetch(`/api/admin/items/${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast("Project deleted from draft.");
      setSelectedId(null);
      await onRefresh();
    }
  };

  const imageAssets = Object.values(mediaMap).filter((m) =>
    m.mimeType.startsWith("image/"),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[0.85fr_1.4fr]">
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-[var(--text-primary)]">
            Projects ({items.length})
          </h3>
          <Button size="sm" onClick={createProject}>
            <Plus className="h-3.5 w-3.5" />
            <span>New</span>
          </Button>
        </div>

        <div className="space-y-2">
          {items.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => loadProject(p)}
              className={`w-full rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                active?.id === p.id
                  ? "border-cyan-400 bg-cyan-400/10"
                  : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-sm text-[var(--text-primary)]">
                  {p.title}
                </span>
                {p.metadata.featured ? (
                  <Star className="h-3.5 w-3.5 text-amber-400" />
                ) : null}
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <span>/{p.slug}</span>
                {!p.visible ? <Badge>Hidden</Badge> : null}
              </div>
            </button>
          ))}
        </div>
      </Card>

      {active ? (
        <Card>
          <form onSubmit={saveProject} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Edit Project
              </h3>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span>Featured</span>
                  <Switch checked={featured} onCheckedChange={setFeatured} />
                </label>
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span>Visible</span>
                  <Switch checked={visible} onCheckedChange={setVisible} />
                </label>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">
                  Title
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">
                  URL Slug
                </label>
                <Input
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">
                  Subtitle
                </label>
                <Input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">
                  Category
                </label>
                <Input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-[var(--text-muted)]">
                Description (Markdown supported)
              </label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[120px]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">
                  Tech Tags (comma-separated)
                </label>
                <Input
                  value={tagsCsv}
                  onChange={(e) => setTagsCsv(e.target.value)}
                  placeholder="FastAPI, Kafka, Redis"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">
                  Key Metrics (comma-separated)
                </label>
                <Input
                  value={metricsCsv}
                  onChange={(e) => setMetricsCsv(e.target.value)}
                  placeholder="Precision 1.00, ~3ms latency"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">
                  GitHub URL (optional)
                </label>
                <Input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--text-muted)]">
                  Live Demo URL (optional)
                </label>
                <Input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-[var(--text-muted)]">
                Cover Image (from Media Library)
              </label>
              <select
                value={coverMediaId}
                onChange={(e) => setCoverMediaId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm text-[var(--text-primary)]"
              >
                <option value="">No cover image</option>
                {imageAssets.map((img) => (
                  <option key={img.id} value={img.id}>
                    {img.originalName} ({img.filename})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between pt-2">
              <Button type="submit">
                <Save className="h-4 w-4" />
                <span>Save Project Draft</span>
              </Button>
              <Button
                type="button"
                variant="danger"
                onClick={() => deleteProject(active.id)}
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </Button>
            </div>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
