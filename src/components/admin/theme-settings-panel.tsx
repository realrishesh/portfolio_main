"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Save } from "lucide-react";
import type { PublicMediaAsset, PublicSiteSettings, PublicTheme } from "@/lib/portfolio-data";
import { Button, Card, Input, Switch, Textarea } from "@/components/ui/primitives";

type ThemeFormValues = PublicTheme;

export function ThemePanel({
  theme,
  onRefresh,
  onToast,
}: {
  theme: PublicTheme;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: "success" | "error") => void;
}) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { isDirty, isSubmitting },
    reset,
  } = useForm<ThemeFormValues>({ defaultValues: theme });

  const threeDEnabled = useWatch({ control, name: "threeDEnabled" });
  const cursorEffectEnabled = useWatch({ control, name: "cursorEffectEnabled" });

  useEffect(() => {
    reset(theme);
  }, [theme, reset]);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  const onSubmit = async (values: ThemeFormValues) => {
    const res = await fetch("/api/admin/theme", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...values,
        threeDIntensity: Number(values.threeDIntensity),
        threeDParticleCount: Number(values.threeDParticleCount),
      }),
    });
    if (res.ok) {
      onToast("Theme draft saved.");
      reset(values);
      await onRefresh();
    } else {
      onToast("Failed to save theme.", "error");
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold">Theme & 3D Engine</h3>
            <p className="text-xs text-[var(--text-muted)]">
              Customize colors, typography, radius, 3D neural hero, and motion level.
            </p>
          </div>
          <Button type="submit" disabled={isSubmitting}>
            <Save className="h-4 w-4" />
            <span>{isSubmitting ? "Saving..." : "Save Theme Draft"}</span>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Default Theme Mode
            </label>
            <select
              {...register("defaultMode")}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm"
            >
              <option value="dark">Dark (Default)</option>
              <option value="light">Light</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Primary Color
            </label>
            <Input type="color" {...register("primaryColor")} className="h-10 p-1" />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Accent Color
            </label>
            <Input type="color" {...register("accentColor")} className="h-10 p-1" />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Surface Base
            </label>
            <Input type="color" {...register("surfaceColor")} className="h-10 p-1" />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Heading Font
            </label>
            <select
              {...register("fontHeading")}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm"
            >
              <option value="space-grotesk">Space Grotesk</option>
              <option value="inter">Inter</option>
              <option value="jetbrains-mono">JetBrains Mono</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Body Font
            </label>
            <select
              {...register("fontBody")}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm"
            >
              <option value="inter">Inter</option>
              <option value="space-grotesk">Space Grotesk</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Card Border Radius
            </label>
            <select
              {...register("borderRadius")}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm"
            >
              <option value="sm">Small (0.5rem)</option>
              <option value="md">Medium (0.75rem)</option>
              <option value="lg">Large (1rem)</option>
              <option value="xl">Extra Large (1.35rem)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Background Style
            </label>
            <select
              {...register("backgroundStyle")}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm"
            >
              <option value="aurora">Aurora + Grid</option>
              <option value="particles">Particles Only</option>
              <option value="grid">Architectural Grid</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3.5">
            <div>
              <div className="text-sm font-medium">3D Neural Constellation</div>
              <div className="text-xs text-[var(--text-muted)]">
                Enable R3F hero canvas
              </div>
            </div>
            <Switch
              checked={threeDEnabled}
              onCheckedChange={(v) => setValue("threeDEnabled", v, { shouldDirty: true })}
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3.5">
            <div>
              <div className="text-sm font-medium">Custom Cursor Ring</div>
              <div className="text-xs text-[var(--text-muted)]">
                Desktop pointer highlight
              </div>
            </div>
            <Switch
              checked={cursorEffectEnabled}
              onCheckedChange={(v) =>
                setValue("cursorEffectEnabled", v, { shouldDirty: true })
              }
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Animation Level
            </label>
            <select
              {...register("animationLevel")}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm"
            >
              <option value="full">Full (Lenis + Reveals + 3D)</option>
              <option value="reduced">Reduced</option>
              <option value="off">Off</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              3D Particle Count (12–150)
            </label>
            <Input
              type="number"
              min={12}
              max={150}
              {...register("threeDParticleCount", { valueAsNumber: true })}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              3D Motion Intensity (0.1–2.5)
            </label>
            <Input
              type="number"
              step="0.1"
              min={0.1}
              max={2.5}
              {...register("threeDIntensity", { valueAsNumber: true })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-[var(--text-muted)]">
                Node Color
              </label>
              <Input type="color" {...register("threeDNodeColor")} className="h-10 p-1" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[var(--text-muted)]">
                Line Color
              </label>
              <Input type="color" {...register("threeDLineColor")} className="h-10 p-1" />
            </div>
          </div>
        </div>
      </form>
    </Card>
  );
}

type SettingsFormValues = PublicSiteSettings & { rolesText: string };

export function SettingsPanel({
  settings,
  mediaMap,
  onRefresh,
  onToast,
}: {
  settings: PublicSiteSettings;
  mediaMap: Record<string, PublicMediaAsset>;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: "success" | "error") => void;
}) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { isDirty, isSubmitting },
  } = useForm<SettingsFormValues>({
    defaultValues: {
      ...settings,
      rolesText: settings.rotatingRoles.join(" | "),
    },
  });

  const showPhonePublicly = useWatch({ control, name: "showPhonePublicly" });
  const maintenanceMode = useWatch({ control, name: "maintenanceMode" });
  const turnstileEnabled = useWatch({ control, name: "turnstileEnabled" });

  useEffect(() => {
    reset({
      ...settings,
      rolesText: settings.rotatingRoles.join(" | "),
    });
  }, [settings, reset]);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  const onSubmit = async (values: SettingsFormValues) => {
    const { rolesText, ...rest } = values;
    const rotatingRoles = rolesText
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      ...rest,
      rotatingRoles: rotatingRoles.length > 0 ? rotatingRoles : ["AI/ML"],
      avatarMediaId: rest.avatarMediaId || null,
      resumeMediaId: rest.resumeMediaId || null,
      ogImageMediaId: rest.ogImageMediaId || null,
      faviconMediaId: rest.faviconMediaId || null,
    };

    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      onToast("Site settings saved to draft.");
      reset({
        ...payload,
        rolesText: payload.rotatingRoles.join(" | "),
      });
      await onRefresh();
    } else {
      const err = (await res.json()) as { error?: string };
      onToast(err.error || "Failed to save site settings.", "error");
    }
  };

  const assets = Object.values(mediaMap);
  const images = assets.filter((a) => a.mimeType.startsWith("image/"));
  const pdfs = assets.filter((a) => a.mimeType === "application/pdf");

  return (
    <Card>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold">Site Identity, SEO & Controls</h3>
            <p className="text-xs text-[var(--text-muted)]">
              Changes save to draft first. Click Publish Live when ready.
            </p>
          </div>
          <Button type="submit" disabled={isSubmitting}>
            <Save className="h-4 w-4" />
            <span>{isSubmitting ? "Saving..." : "Save Settings Draft"}</span>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Display Name
            </label>
            <Input {...register("name")} required />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Location
            </label>
            <Input {...register("location")} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Tagline
            </label>
            <Input {...register("tagline")} required />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Rotating Hero Roles (pipe `|` separated)
            </label>
            <Input
              {...register("rolesText")}
              placeholder="AI/ML | Data-Driven Systems | Event Leadership"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Summary
            </label>
            <Textarea {...register("summary")} required />
          </div>
        </div>

        <div className="grid gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Public Email (obfuscated)
            </label>
            <Input type="email" {...register("email")} required />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Phone Number
            </label>
            <Input {...register("phone")} />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3.5">
            <div>
              <div className="text-sm font-medium">Show Phone Publicly</div>
              <div className="text-xs text-[var(--text-muted)]">OFF by default</div>
            </div>
            <Switch
              checked={showPhonePublicly}
              onCheckedChange={(v) =>
                setValue("showPhonePublicly", v, { shouldDirty: true })
              }
            />
          </div>
        </div>

        <div className="grid gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              GitHub URL
            </label>
            <Input {...register("socialLinks.github")} placeholder="https://github.com/..." />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              LinkedIn URL
            </label>
            <Input
              {...register("socialLinks.linkedin")}
              placeholder="https://linkedin.com/in/..."
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Twitter / X URL
            </label>
            <Input {...register("socialLinks.twitter")} placeholder="https://x.com/..." />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Personal Website URL
            </label>
            <Input {...register("socialLinks.website")} placeholder="https://..." />
          </div>
        </div>

        <div className="grid gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Profile Photo (Image)
            </label>
            <select
              {...register("avatarMediaId")}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm"
            >
              <option value="">Initials Avatar (Default)</option>
              {images.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.originalName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Resume / CV PDF
            </label>
            <select
              {...register("resumeMediaId")}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm"
            >
              <option value="">Hidden until uploaded</option>
              {pdfs.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.originalName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Custom OG Image
            </label>
            <select
              {...register("ogImageMediaId")}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm"
            >
              <option value="">Dynamic OG Generator (Default)</option>
              {images.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.originalName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              SEO Title
            </label>
            <Input {...register("seoTitle")} required />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              Footer Text
            </label>
            <Input {...register("footerText")} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-[var(--text-muted)]">
              SEO Meta Description
            </label>
            <Textarea {...register("seoDescription")} required className="min-h-[75px]" />
          </div>
        </div>

        <div className="grid gap-4 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3.5">
            <div>
              <div className="text-sm font-medium">Maintenance Mode</div>
              <div className="text-xs text-[var(--text-muted)]">
                Show maintenance page to public visitors
              </div>
            </div>
            <Switch
              checked={maintenanceMode}
              onCheckedChange={(v) =>
                setValue("maintenanceMode", v, { shouldDirty: true })
              }
            />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] p-3.5">
            <div>
              <div className="text-sm font-medium">Cloudflare Turnstile</div>
              <div className="text-xs text-[var(--text-muted)]">
                Verify contact form submissions when keys are set
              </div>
            </div>
            <Switch
              checked={turnstileEnabled}
              onCheckedChange={(v) =>
                setValue("turnstileEnabled", v, { shouldDirty: true })
              }
            />
          </div>
        </div>
      </form>
    </Card>
  );
}
