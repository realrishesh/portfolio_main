"use client";

import { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import type { PublicSection, PublicSectionItem } from "@/lib/portfolio-data";
import {
  CUSTOM_BLOCK_TYPES,
  SECTION_REGISTRY,
  type BuiltinSectionKey,
  type CustomBlockType,
} from "@/lib/section-registry";
import { Badge, Button, Card, Input, Switch, Textarea } from "@/components/ui/primitives";

interface SectionsManagerProps {
  sections: PublicSection[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: "success" | "error") => void;
}

function sectionHasNoContent(sec: PublicSection): boolean {
  if (sec.key === "hero" || sec.key === "contact" || sec.key === "resume") {
    return false;
  }
  const hasVisibleItems = sec.items.some((i) => i.visible);
  const hasMarkdown =
    typeof sec.content.markdown === "string" && sec.content.markdown.trim().length > 0;
  return !hasVisibleItems && !hasMarkdown;
}

function SortableSectionRow({
  section,
  expanded,
  onToggleExpand,
  onToggleEnabled,
  onRefresh,
  onToast,
}: {
  section: PublicSection;
  expanded: boolean;
  onToggleExpand: () => void;
  onToggleEnabled: (enabled: boolean) => void;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: "success" | "error") => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: section.id,
  });

  const [title, setTitle] = useState(section.title);
  const [subtitle, setSubtitle] = useState(section.subtitle);
  const [navLabel, setNavLabel] = useState(section.navLabel);
  const [layoutVariant, setLayoutVariant] = useState(section.layoutVariant);
  const [markdown, setMarkdown] = useState(
    typeof section.content.markdown === "string" ? section.content.markdown : "",
  );
  const [saving, setSaving] = useState(false);

  // New item form state
  const [newItemTitle, setNewItemTitle] = useState("");
  const [newItemSubtitle, setNewItemSubtitle] = useState("");
  const [newItemDesc, setNewItemDesc] = useState("");

  // Editing existing item
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSubtitle, setEditSubtitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editMetaJson, setEditMetaJson] = useState("{}");

  const reg =
    section.sectionType === "builtin"
      ? SECTION_REGISTRY[section.key as BuiltinSectionKey]
      : null;
  const variants = reg?.layoutVariants ?? [section.layoutVariant || "cards"];
  const emptyHint = sectionHasNoContent(section);

  const saveSectionMeta = async () => {
    setSaving(true);
    try {
      const nextContent = {
        ...section.content,
        ...(typeof section.content.markdown === "string" ||
        section.key === "about" ||
        section.sectionType === "custom" ||
        section.key === "now" ||
        section.key === "blog"
          ? { markdown }
          : {}),
      };
      const res = await fetch(`/api/admin/sections/${section.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle,
          navLabel,
          enabled: section.enabled,
          layoutVariant,
          content: nextContent,
        }),
      });
      if (!res.ok) throw new Error("Failed to save section");
      onToast(`Saved "${title}" draft.`);
      await onRefresh();
    } catch {
      onToast("Could not update section.", "error");
    } finally {
      setSaving(false);
    }
  };

  const resetSeed = async () => {
    const res = await fetch(`/api/admin/sections/${section.id}?action=reset`, {
      method: "POST",
    });
    if (res.ok) {
      onToast(`Reset "${section.title}" to seed defaults.`);
      await onRefresh();
    } else {
      onToast("Reset failed.", "error");
    }
  };

  const deleteCustomSection = async () => {
    const res = await fetch(`/api/admin/sections/${section.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onToast(`Deleted custom section "${section.title}".`);
      await onRefresh();
    } else {
      onToast("Delete failed.", "error");
    }
  };

  const addItem = async () => {
    if (!newItemTitle.trim()) return;
    const res = await fetch("/api/admin/items", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        sectionId: section.id,
        title: newItemTitle,
        subtitle: newItemSubtitle,
        description: newItemDesc,
        visible: true,
      }),
    });
    if (res.ok) {
      setNewItemTitle("");
      setNewItemSubtitle("");
      setNewItemDesc("");
      onToast("Item added to section.");
      await onRefresh();
    } else {
      onToast("Failed to add item.", "error");
    }
  };

  const toggleItemVisible = async (item: PublicSectionItem) => {
    const res = await fetch(`/api/admin/items/${item.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ visible: !item.visible }),
    });
    if (res.ok) {
      await onRefresh();
    }
  };

  const startEditItem = (item: PublicSectionItem) => {
    setEditingItemId(item.id);
    setEditTitle(item.title);
    setEditSubtitle(item.subtitle);
    setEditDesc(item.description);
    setEditMetaJson(JSON.stringify(item.metadata, null, 2));
  };

  const saveEditItem = async (itemId: string) => {
    let parsedMeta: Record<string, unknown> = {};
    try {
      parsedMeta = JSON.parse(editMetaJson) as Record<string, unknown>;
    } catch {
      onToast("Metadata JSON is invalid.", "error");
      return;
    }

    const res = await fetch(`/api/admin/items/${itemId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: editTitle,
        subtitle: editSubtitle,
        description: editDesc,
        metadata: parsedMeta,
      }),
    });
    if (res.ok) {
      setEditingItemId(null);
      onToast("Item updated.");
      await onRefresh();
    } else {
      onToast("Failed to update item.", "error");
    }
  };

  const deleteItem = async (itemId: string) => {
    const res = await fetch(`/api/admin/items/${itemId}`, { method: "DELETE" });
    if (res.ok) {
      onToast("Item deleted.");
      await onRefresh();
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className="glass-card overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Drag to reorder ${section.title}`}
            className="cursor-grab rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-white/5 hover:text-[var(--text-primary)]"
          >
            <GripVertical className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleExpand}
            className="flex items-center gap-2 text-left cursor-pointer"
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
            ) : (
              <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display font-semibold text-[var(--text-primary)]">
                  {section.title}
                </span>
                <Badge>{section.key}</Badge>
                {section.sectionType === "custom" ? (
                  <Badge className="border-violet-500/40 text-violet-300">
                    custom:{section.customBlockType}
                  </Badge>
                ) : null}
                {emptyHint ? (
                  <Badge className="border-amber-500/40 text-amber-300">
                    No content yet
                  </Badge>
                ) : null}
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                Nav: {section.navLabel} • Items: {section.items.length}
              </div>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-[var(--text-muted)]">
            {section.enabled ? "ON" : "OFF"}
          </span>
          <Switch
            checked={section.enabled}
            onCheckedChange={onToggleEnabled}
            label={`Toggle ${section.title}`}
          />
        </div>
      </div>

      {expanded ? (
        <div className="space-y-5 border-t border-[var(--border-subtle)] bg-black/15 p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs text-[var(--text-muted)]">
                Section Title
              </label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[var(--text-muted)]">
                Nav Label
              </label>
              <Input value={navLabel} onChange={(e) => setNavLabel(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[var(--text-muted)]">
                Layout Variant
              </label>
              <select
                value={layoutVariant}
                onChange={(e) => setLayoutVariant(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm text-[var(--text-primary)]"
              >
                {variants.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-[var(--text-muted)]">
                Subtitle
              </label>
              <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
            </div>
          </div>

          {section.key === "about" ||
          section.sectionType === "custom" ||
          section.key === "now" ||
          section.key === "blog" ? (
            <div>
              <label className="mb-1 block text-xs text-[var(--text-muted)]">
                Markdown Content
              </label>
              <Textarea
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                placeholder="Write Markdown content..."
              />
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={saveSectionMeta} disabled={saving}>
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? "Saving..." : "Save Section"}</span>
              </Button>
              {section.sectionType === "builtin" && section.isSeeded ? (
                <Button variant="secondary" size="sm" onClick={resetSeed}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset section to seed</span>
                </Button>
              ) : null}
            </div>
            {section.sectionType === "custom" ? (
              <Button variant="danger" size="sm" onClick={deleteCustomSection}>
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Custom Section</span>
              </Button>
            ) : null}
          </div>

          {/* Section items */}
          <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
            <h4 className="text-xs font-mono uppercase tracking-wider text-cyan-400">
              Section Items ({section.items.length})
            </h4>

            {section.items.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 p-3.5"
              >
                {editingItemId === item.id ? (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Title"
                      />
                      <Input
                        value={editSubtitle}
                        onChange={(e) => setEditSubtitle(e.target.value)}
                        placeholder="Subtitle"
                      />
                    </div>
                    <Textarea
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      placeholder="Description / Markdown"
                    />
                    <div>
                      <label className="mb-1 block text-xs font-mono text-[var(--text-muted)]">
                        Metadata JSON (tags, metrics, period, links, skills)
                      </label>
                      <Textarea
                        value={editMetaJson}
                        onChange={(e) => setEditMetaJson(e.target.value)}
                        className="font-mono text-xs"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => saveEditItem(item.id)}>
                        Save Item
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingItemId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-[var(--text-primary)]">
                          {item.title}
                        </span>
                        {!item.visible ? (
                          <Badge className="border-slate-600 text-slate-400">Hidden</Badge>
                        ) : null}
                      </div>
                      {item.subtitle ? (
                        <div className="text-xs text-[var(--text-muted)]">
                          {item.subtitle}
                        </div>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => toggleItemVisible(item)}
                        aria-label={item.visible ? "Hide item" : "Show item"}
                      >
                        {item.visible ? (
                          <Eye className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => startEditItem(item)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteItem(item.id)}
                        aria-label="Delete item"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-3.5 space-y-2.5">
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                Add New Item to {section.title}
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Input
                  placeholder="Title"
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                />
                <Input
                  placeholder="Subtitle / Period / Organization"
                  value={newItemSubtitle}
                  onChange={(e) => setNewItemSubtitle(e.target.value)}
                />
              </div>
              <Textarea
                placeholder="Description..."
                value={newItemDesc}
                onChange={(e) => setNewItemDesc(e.target.value)}
                className="min-h-[70px]"
              />
              <Button size="sm" variant="secondary" onClick={addItem}>
                <Plus className="h-3.5 w-3.5" />
                <span>Add Item</span>
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function SectionsManager({
  sections,
  onRefresh,
  onToast,
}: SectionsManagerProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [customTitle, setCustomTitle] = useState("");
  const [customNav, setCustomNav] = useState("");
  const [customType, setCustomType] = useState<CustomBlockType>("cards");
  const [creating, setCreating] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sections.findIndex((s) => s.id === active.id);
    const newIndex = sections.findIndex((s) => s.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const reordered = arrayMove(sections, oldIndex, newIndex);
    const res = await fetch("/api/admin/sections", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ orderedIds: reordered.map((s) => s.id) }),
    });
    if (res.ok) {
      onToast("Section order updated in draft.");
      await onRefresh();
    } else {
      onToast("Failed to reorder sections.", "error");
    }
  };

  const toggleEnabled = async (sec: PublicSection, nextEnabled: boolean) => {
    const res = await fetch(`/api/admin/sections/${sec.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: sec.title,
        subtitle: sec.subtitle,
        navLabel: sec.navLabel,
        enabled: nextEnabled,
        layoutVariant: sec.layoutVariant,
        content: sec.content,
      }),
    });
    if (res.ok) {
      onToast(`${sec.title} switched ${nextEnabled ? "ON" : "OFF"} in draft.`);
      await onRefresh();
    } else {
      onToast("Failed to toggle section.", "error");
    }
  };

  const createCustomSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/admin/sections", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: customTitle.trim(),
          navLabel: customNav.trim() || customTitle.trim().slice(0, 20),
          customBlockType: customType,
          enabled: true,
        }),
      });
      if (!res.ok) throw new Error();
      setCustomTitle("");
      setCustomNav("");
      onToast("Custom section created in draft.");
      await onRefresh();
    } catch {
      onToast("Failed to create custom section.", "error");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
          Create Custom Section
        </h3>
        <form onSubmit={createCustomSection} className="grid gap-3 sm:grid-cols-4">
          <Input
            placeholder="Section Title (e.g. Case Studies)"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            required
          />
          <Input
            placeholder="Navbar Label"
            value={customNav}
            onChange={(e) => setCustomNav(e.target.value)}
          />
          <select
            value={customType}
            onChange={(e) => setCustomType(e.target.value as CustomBlockType)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
          >
            {CUSTOM_BLOCK_TYPES.map((b) => (
              <option key={b.type} value={b.type}>
                {b.label} — {b.description}
              </option>
            ))}
          </select>
          <Button type="submit" disabled={creating}>
            <Plus className="h-4 w-4" />
            <span>{creating ? "Adding..." : "Add Section"}</span>
          </Button>
        </form>
      </Card>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sections.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3">
            {sections.map((sec) => (
              <SortableSectionRow
                key={sec.id}
                section={sec}
                expanded={expandedId === sec.id}
                onToggleExpand={() =>
                  setExpandedId((prev) => (prev === sec.id ? null : sec.id))
                }
                onToggleEnabled={(enabled) => toggleEnabled(sec, enabled)}
                onRefresh={onRefresh}
                onToast={onToast}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
