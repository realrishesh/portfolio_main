export type BuiltinSectionKey =
  | "hero"
  | "about"
  | "impact"
  | "skills"
  | "projects"
  | "experience"
  | "positions"
  | "education"
  | "certifications"
  | "contact"
  | "testimonials"
  | "blog"
  | "publications"
  | "awards"
  | "services"
  | "opensource"
  | "gallery"
  | "talks"
  | "resume"
  | "faq"
  | "now";

export type CustomBlockType = "text" | "cards" | "timeline" | "gallery" | "links";

export interface SectionDefinition {
  key: BuiltinSectionKey;
  defaultTitle: string;
  defaultSubtitle: string;
  defaultNavLabel: string;
  defaultEnabled: boolean;
  defaultOrder: number;
  layoutVariants: string[];
  itemSchemaKind:
    | "none"
    | "stat"
    | "skill_group"
    | "project"
    | "timeline"
    | "education"
    | "certification"
    | "card"
    | "qa"
    | "link";
}

export const SECTION_REGISTRY: Record<BuiltinSectionKey, SectionDefinition> = {
  hero: {
    key: "hero",
    defaultTitle: "Hero",
    defaultSubtitle: "",
    defaultNavLabel: "Home",
    defaultEnabled: true,
    defaultOrder: 0,
    layoutVariants: ["constellation", "split", "minimal"],
    itemSchemaKind: "none",
  },
  about: {
    key: "about",
    defaultTitle: "About",
    defaultSubtitle: "Where engineering rigor meets data systems and leadership.",
    defaultNavLabel: "About",
    defaultEnabled: true,
    defaultOrder: 1,
    layoutVariants: ["bento", "editorial"],
    itemSchemaKind: "none",
  },
  impact: {
    key: "impact",
    defaultTitle: "Impact in Numbers",
    defaultSubtitle: "Measured outcomes across technical events and national initiatives.",
    defaultNavLabel: "Impact",
    defaultEnabled: true,
    defaultOrder: 2,
    layoutVariants: ["bento-counters", "strip"],
    itemSchemaKind: "stat",
  },
  skills: {
    key: "skills",
    defaultTitle: "Skills & Tech Stack",
    defaultSubtitle: "Languages, ML frameworks, streaming systems, and developer platforms.",
    defaultNavLabel: "Skills",
    defaultEnabled: true,
    defaultOrder: 3,
    layoutVariants: ["bento-matrix", "marquee-pills"],
    itemSchemaKind: "skill_group",
  },
  projects: {
    key: "projects",
    defaultTitle: "Projects",
    defaultSubtitle: "Production ML pipelines, LLM tooling, and real-time inference systems.",
    defaultNavLabel: "Projects",
    defaultEnabled: true,
    defaultOrder: 4,
    layoutVariants: ["bento-tilt", "grid-2"],
    itemSchemaKind: "project",
  },
  experience: {
    key: "experience",
    defaultTitle: "Experience & Leadership",
    defaultSubtitle: "Orchestrating technical competitions, global education fairs, and national reach.",
    defaultNavLabel: "Experience",
    defaultEnabled: true,
    defaultOrder: 5,
    layoutVariants: ["timeline", "cards"],
    itemSchemaKind: "timeline",
  },
  positions: {
    key: "positions",
    defaultTitle: "Positions of Responsibility",
    defaultSubtitle: "Institutional leadership across PR, international relations, and placement initiatives.",
    defaultNavLabel: "Leadership",
    defaultEnabled: true,
    defaultOrder: 6,
    layoutVariants: ["cards", "compact-list"],
    itemSchemaKind: "timeline",
  },
  education: {
    key: "education",
    defaultTitle: "Education",
    defaultSubtitle: "Dual-degree academic foundation in Computer Science and Data Science.",
    defaultNavLabel: "Education",
    defaultEnabled: true,
    defaultOrder: 7,
    layoutVariants: ["cards", "timeline"],
    itemSchemaKind: "education",
  },
  certifications: {
    key: "certifications",
    defaultTitle: "Certifications & Highlights",
    defaultSubtitle: "Verified credentials and community recognition.",
    defaultNavLabel: "Highlights",
    defaultEnabled: true,
    defaultOrder: 8,
    layoutVariants: ["bento-badges", "list"],
    itemSchemaKind: "certification",
  },
  contact: {
    key: "contact",
    defaultTitle: "Get in Touch",
    defaultSubtitle: "Open to AI/ML engineering roles, research collaborations, and speaking opportunities.",
    defaultNavLabel: "Contact",
    defaultEnabled: true,
    defaultOrder: 9,
    layoutVariants: ["split-form", "centered"],
    itemSchemaKind: "none",
  },
  testimonials: {
    key: "testimonials",
    defaultTitle: "Testimonials",
    defaultSubtitle: "Endorsements from mentors, peers, and collaborators.",
    defaultNavLabel: "Testimonials",
    defaultEnabled: false,
    defaultOrder: 10,
    layoutVariants: ["cards", "carousel"],
    itemSchemaKind: "card",
  },
  blog: {
    key: "blog",
    defaultTitle: "Blog & Writing",
    defaultSubtitle: "Technical essays on AI/ML, systems design, and lessons learned.",
    defaultNavLabel: "Writing",
    defaultEnabled: false,
    defaultOrder: 11,
    layoutVariants: ["cards", "list"],
    itemSchemaKind: "card",
  },
  publications: {
    key: "publications",
    defaultTitle: "Publications & Research",
    defaultSubtitle: "Papers, preprints, and research artifacts.",
    defaultNavLabel: "Research",
    defaultEnabled: false,
    defaultOrder: 12,
    layoutVariants: ["list", "cards"],
    itemSchemaKind: "card",
  },
  awards: {
    key: "awards",
    defaultTitle: "Awards & Recognition",
    defaultSubtitle: "Honors, scholarships, and competition placements.",
    defaultNavLabel: "Awards",
    defaultEnabled: false,
    defaultOrder: 13,
    layoutVariants: ["cards", "list"],
    itemSchemaKind: "card",
  },
  services: {
    key: "services",
    defaultTitle: "Services",
    defaultSubtitle: "Consulting, ML system architecture, and technical workshops.",
    defaultNavLabel: "Services",
    defaultEnabled: false,
    defaultOrder: 14,
    layoutVariants: ["cards", "grid-2"],
    itemSchemaKind: "card",
  },
  opensource: {
    key: "opensource",
    defaultTitle: "Open Source & GitHub Activity",
    defaultSubtitle: "Repositories, pull requests, and community tooling.",
    defaultNavLabel: "Open Source",
    defaultEnabled: false,
    defaultOrder: 15,
    layoutVariants: ["cards", "list"],
    itemSchemaKind: "link",
  },
  gallery: {
    key: "gallery",
    defaultTitle: "Gallery",
    defaultSubtitle: "Moments from conferences, hackathons, and campus events.",
    defaultNavLabel: "Gallery",
    defaultEnabled: false,
    defaultOrder: 16,
    layoutVariants: ["bento-gallery", "grid-3"],
    itemSchemaKind: "card",
  },
  talks: {
    key: "talks",
    defaultTitle: "Talks & Events",
    defaultSubtitle: "Workshops, panels, and community sessions.",
    defaultNavLabel: "Talks",
    defaultEnabled: false,
    defaultOrder: 17,
    layoutVariants: ["timeline", "cards"],
    itemSchemaKind: "timeline",
  },
  resume: {
    key: "resume",
    defaultTitle: "Resume / CV",
    defaultSubtitle: "Interactive CV preview and downloadable PDF.",
    defaultNavLabel: "Resume",
    defaultEnabled: false,
    defaultOrder: 18,
    layoutVariants: ["embedded", "card"],
    itemSchemaKind: "none",
  },
  faq: {
    key: "faq",
    defaultTitle: "FAQ",
    defaultSubtitle: "Quick answers about my work, availability, and background.",
    defaultNavLabel: "FAQ",
    defaultEnabled: false,
    defaultOrder: 19,
    layoutVariants: ["accordion", "two-col"],
    itemSchemaKind: "qa",
  },
  now: {
    key: "now",
    defaultTitle: "Now / Currently",
    defaultSubtitle: "What I am focused on building, learning, and leading right now.",
    defaultNavLabel: "Now",
    defaultEnabled: false,
    defaultOrder: 20,
    layoutVariants: ["editorial", "cards"],
    itemSchemaKind: "card",
  },
};

export const CUSTOM_BLOCK_TYPES: Array<{
  type: CustomBlockType;
  label: string;
  description: string;
}> = [
  { type: "text", label: "Rich Text", description: "Markdown article or manifesto block" },
  { type: "cards", label: "Cards Grid", description: "Flexible bento or 2-3 column cards" },
  { type: "timeline", label: "Timeline", description: "Chronological milestones or roles" },
  { type: "gallery", label: "Media Gallery", description: "Visual showcase with captions" },
  { type: "links", label: "Link Directory", description: "Curated external resources or bookmarks" },
];
