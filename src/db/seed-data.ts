import { SECTION_REGISTRY, type BuiltinSectionKey } from "@/lib/section-registry";

export interface SeedItemInput {
  id: string;
  sectionKey: BuiltinSectionKey;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  metadata: Record<string, unknown>;
  visible: boolean;
  sortOrder: number;
}

export const SEED_SETTINGS = {
  id: 1,
  name: "Rishesh Shukla",
  tagline: "Leading with Logic | Designing with Data | Building for Impact",
  rotatingRoles: ["AI/ML", "Data-Driven Systems", "Event Leadership"],
  summary:
    "Versatile CS undergraduate with expertise in AI/ML, data-driven systems, and event leadership, combining technical excellence with strategic, creative, and collaborative impact.",
  email: "risheshshukla12@gmail.com",
  phone: "8931993353",
  showPhonePublicly: false,
  location: "Ghaziabad & Chennai, India",
  avatarMediaId: null as string | null,
  resumeMediaId: null as string | null,
  seoTitle: "Rishesh Shukla — AI/ML, Data-Driven Systems & Leadership",
  seoDescription:
    "Portfolio of Rishesh Shukla: CS & Data Science undergraduate building real-time ML systems, LLM tooling, and high-impact technical initiatives.",
  ogImageMediaId: null as string | null,
  faviconMediaId: null as string | null,
  socialLinks: {
    github: "",
    linkedin: "",
    twitter: "",
    website: "",
  },
  navConfig: {
    showCommandPaletteHint: true,
    showThemeToggle: true,
  },
  footerText:
    "Designed & engineered with precision. Built for speed, accessibility, and clarity.",
  maintenanceMode: false,
  turnstileEnabled: false,
};

export const SEED_THEME = {
  id: 1,
  defaultMode: "dark" as const,
  primaryColor: "#7c3aed",
  accentColor: "#06b6d4",
  surfaceColor: "#070913",
  fontHeading: "space-grotesk",
  fontBody: "inter",
  fontMono: "jetbrains-mono",
  borderRadius: "lg",
  backgroundStyle: "aurora",
  threeDEnabled: true,
  threeDIntensity: 1.0,
  threeDParticleCount: 64,
  threeDNodeColor: "#a78bfa",
  threeDLineColor: "#22d3ee",
  animationLevel: "full",
  cursorEffectEnabled: true,
};

export const SEED_SECTION_CONTENT: Partial<Record<BuiltinSectionKey, Record<string, unknown>>> = {
  hero: {
    badge: "B.Tech CSE @ KIET • B.Sc Data Science @ IIT Madras",
    primaryCtaLabel: "Explore Projects",
    primaryCtaHref: "#projects",
    secondaryCtaLabel: "Get in Touch",
    secondaryCtaHref: "#contact",
  },
  about: {
    markdown:
      "Versatile CS undergraduate with expertise in AI/ML, data-driven systems, and event leadership, combining technical excellence with strategic, creative, and collaborative impact.\n\nCurrently pursuing a dual academic path — a **B.Tech in Computer Science and Engineering** at KIET Group of Institutions alongside a **B.Sc in Data Science and Applications** at IIT Madras — while shipping real-time ML pipelines and leading flagship student-run technical initiatives.",
    highlights: [
      { label: "Focus", value: "AI/ML & Real-Time Data Systems" },
      { label: "Degrees", value: "B.Tech CSE (KIET) + B.Sc DS (IITM)" },
      { label: "Leadership", value: "President, PR & IR and CRPC @ KIET" },
    ],
  },
  contact: {
    headline: "Let's build something measurable.",
    description:
      "Reach out for AI/ML engineering roles, collaborative research, or leadership & event inquiries. Messages go directly to my inbox.",
    responseTime: "Usually responds within 24 hours",
  },
};

export const SEED_ITEMS: SeedItemInput[] = [
  // IMPACT IN NUMBERS
  {
    id: "seed-impact-1",
    sectionKey: "impact",
    slug: "recruitment-interviews",
    title: "80+",
    subtitle: "Recruitment Interviews",
    description: "Conducted technical recruitment interviews for Paradox, IITM.",
    metadata: { numericValue: 80, suffix: "+", context: "Paradox, IIT Madras" },
    visible: true,
    sortOrder: 0,
  },
  {
    id: "seed-impact-2",
    sectionKey: "impact",
    slug: "finalist-rounds",
    title: "10+",
    subtitle: "Finalist Rounds",
    description: "Evaluated finalist rounds during the Python Coding Challenge.",
    metadata: { numericValue: 10, suffix: "+", context: "Python Coding Challenge" },
    visible: true,
    sortOrder: 1,
  },
  {
    id: "seed-impact-3",
    sectionKey: "impact",
    slug: "international-universities",
    title: "30+",
    subtitle: "International Universities",
    description: "Coordinated 30+ global universities across 15 IEAW sessions.",
    metadata: { numericValue: 30, suffix: "+", context: "IEAW 2025 & 2026" },
    visible: true,
    sortOrder: 2,
  },
  {
    id: "seed-impact-4",
    sectionKey: "impact",
    slug: "ieaw-participants",
    title: "750+",
    subtitle: "IEAW Participants",
    description: "Directed attendee operations as Education Fair Lead.",
    metadata: { numericValue: 750, suffix: "+", context: "15 Curated Sessions" },
    visible: true,
    sortOrder: 3,
  },
  {
    id: "seed-impact-5",
    sectionKey: "impact",
    slug: "epoque-participants",
    title: "500+",
    subtitle: "Inter-Institute Participants",
    description: "Managed 500+ participants from 40+ colleges across India at Epoque@Prastuti.",
    metadata: { numericValue: 500, suffix: "+", context: "40+ Colleges Nationwide" },
    visible: true,
    sortOrder: 4,
  },
  {
    id: "seed-impact-6",
    sectionKey: "impact",
    slug: "sih-peak-reach",
    title: "100K+",
    subtitle: "Peak Post Reach",
    description: "24/7 live Smart India Hackathon social media coverage (8K–10K avg reach/post).",
    metadata: { numericValue: 100, suffix: "K+", context: "Smart India Hackathon '24 & '25" },
    visible: true,
    sortOrder: 5,
  },

  // SKILLS
  {
    id: "seed-skills-1",
    sectionKey: "skills",
    slug: "programming-languages",
    title: "Programming Languages",
    subtitle: "Core languages & databases",
    description: "",
    metadata: {
      skills: ["Python", "Java", "C", "Bash Scripting", "MySQL"],
    },
    visible: true,
    sortOrder: 0,
  },
  {
    id: "seed-skills-2",
    sectionKey: "skills",
    slug: "frameworks-libraries",
    title: "Frameworks & Libraries",
    subtitle: "Machine learning, data science & web APIs",
    description: "",
    metadata: {
      skills: ["scikit-learn", "Pandas", "NumPy", "Matplotlib", "OpenCV", "Flask"],
    },
    visible: true,
    sortOrder: 1,
  },
  {
    id: "seed-skills-3",
    sectionKey: "skills",
    slug: "tools-platforms",
    title: "Tools & Platforms",
    subtitle: "Environments, collaboration & OS",
    description: "",
    metadata: {
      skills: ["Anaconda", "Jupyter", "Git", "Canva", "Google Workspace", "Linux (Ubuntu)"],
    },
    visible: true,
    sortOrder: 2,
  },
  {
    id: "seed-skills-4",
    sectionKey: "skills",
    slug: "project-stack",
    title: "Project & Production Stack",
    subtitle: "Streaming, caching, ensembles & LLM deployment",
    description: "",
    metadata: {
      skills: [
        "FastAPI",
        "Kafka",
        "Redis",
        "LightGBM",
        "XGBoost",
        "Random Forest",
        "Gemini API",
        "Render",
        "Vercel",
      ],
    },
    visible: true,
    sortOrder: 3,
  },

  // PROJECTS
  {
    id: "seed-project-1",
    sectionKey: "projects",
    slug: "tds-virtual-teaching-assistant",
    title: "Tools in Data Science - Virtual Teaching Assistant",
    subtitle: "LLM-powered query assistant with automated rubric evaluation",
    description:
      "LLM-powered query assistant using FastAPI, Gemini API, and Discourse scraping. Achieved an 87% test pass rate across 10+ queries with strict JSON schema validation, rubric scoring, and real-time deployment on Render and Vercel.",
    metadata: {
      tags: ["FastAPI", "Gemini API", "Discourse Scraping", "JSON Schema", "Render", "Vercel"],
      metrics: ["87% test pass rate", "10+ queries", "Real-time deployment"],
      githubUrl: "",
      liveUrl: "",
      coverMediaId: "",
      featured: true,
      category: "LLM Systems",
    },
    visible: true,
    sortOrder: 0,
  },
  {
    id: "seed-project-2",
    sectionKey: "projects",
    slug: "real-time-fraud-detection-system",
    title: "Real-Time Fraud Detection System",
    subtitle: "Sub-5ms streaming inference pipeline with ensemble ML",
    description:
      "FastAPI API, Kafka streaming, Redis caching, and an ensemble model combining LightGBM, Random Forest, and XGBoost. Delivers Precision 1.00, Recall 0.935, and F1-score 0.966 at ~3ms inference latency.",
    metadata: {
      tags: ["FastAPI", "Kafka", "Redis", "LightGBM", "Random Forest", "XGBoost"],
      metrics: ["Precision 1.00", "Recall 0.935", "F1-score 0.966", "~3ms latency"],
      githubUrl: "",
      liveUrl: "",
      coverMediaId: "",
      featured: true,
      category: "Real-Time ML",
    },
    visible: true,
    sortOrder: 1,
  },
  {
    id: "seed-project-3",
    sectionKey: "projects",
    slug: "nifty-50-stock-predictor",
    title: "NIFTY 50 Stock Predictor",
    subtitle: "Ensemble forecasting with NLP sentiment integration",
    description:
      "Real-time ML model using ensemble methods (Random Forest, XGBoost) achieving MSE 108.66 and variance score 0.98. Currently integrating NLP-based news sentiment analysis.",
    metadata: {
      tags: ["Python", "Random Forest", "XGBoost", "NLP Sentiment"],
      metrics: ["MSE 108.66", "Variance score 0.98", "NLP integration in progress"],
      githubUrl: "",
      liveUrl: "",
      coverMediaId: "",
      featured: true,
      category: "Quantitative ML",
    },
    visible: true,
    sortOrder: 2,
  },

  // LEADERSHIP & EXPERIENCE
  {
    id: "seed-exp-1",
    sectionKey: "experience",
    slug: "python-coding-challenge-paradox-iitm",
    title: "Python Coding Challenge (2.0 Online, 3.0 Offline)",
    subtitle: "Paradox, IIT Madras",
    description:
      "Led PR, question design and documentation; collaborated with CodeChef (2.0) and Coding Ninjas (3.0); took 80+ recruitment interviews and 10+ finalist rounds; recognized as the fest's most elite technical event by IIT Madras.",
    metadata: {
      period: "Paradox 2.0 & 3.0",
      organization: "IIT Madras",
      highlights: ["CodeChef & Coding Ninjas", "80+ interviews", "Most elite technical event"],
    },
    visible: true,
    sortOrder: 0,
  },
  {
    id: "seed-exp-2",
    sectionKey: "experience",
    slug: "smart-india-hackathon-24-25",
    title: "Smart India Hackathon '24 & '25",
    subtitle: "Ministry of Power — Live Media Lead",
    description:
      "Led 24/7 live social media coverage during a 5-day national event under the Ministry of Power; 8K-10K online reach per post on average, 100K+ on some posts.",
    metadata: {
      period: "2024 & 2025",
      organization: "Ministry of Power",
      highlights: ["24/7 5-day coverage", "8K–10K avg reach/post", "100K+ peak reach"],
    },
    visible: true,
    sortOrder: 1,
  },
  {
    id: "seed-exp-3",
    sectionKey: "experience",
    slug: "international-education-awareness-week",
    title: "International Education Awareness Week 2025 & 2026 (IEAW)",
    subtitle: "Education Fair Lead",
    description:
      "Coordinated 30+ international universities, 15 sessions, 750+ participants; served as Education Fair Lead.",
    metadata: {
      period: "2025 & 2026",
      organization: "International Relations",
      highlights: ["30+ universities", "15 sessions", "750+ participants"],
    },
    visible: true,
    sortOrder: 2,
  },
  {
    id: "seed-exp-4",
    sectionKey: "experience",
    slug: "epoque-prastuti-25-26",
    title: "Epoque@Prastuti '25 & '26",
    subtitle: "Inter-Institute Vertical Lead",
    description:
      "Led the inter-institute vertical, managing 500+ participants from 40+ colleges across India; oversaw guests, sponsorships, judge coordination and hospitality.",
    metadata: {
      period: "2025 & 2026",
      organization: "KIET Group of Institutions",
      highlights: ["500+ participants", "40+ colleges", "Sponsorships & Hospitality"],
    },
    visible: true,
    sortOrder: 3,
  },

  // POSITIONS OF RESPONSIBILITY
  {
    id: "seed-pos-1",
    sectionKey: "positions",
    slug: "president-pr-ir-kiet",
    title: "President",
    subtitle: "Department of PR & IR, KIET",
    description: "Leading institutional public relations and international relations initiatives.",
    metadata: { period: "Sep 2025 - Present", organization: "KIET Group of Institutions" },
    visible: true,
    sortOrder: 0,
  },
  {
    id: "seed-pos-2",
    sectionKey: "positions",
    slug: "president-crpc-kiet",
    title: "President",
    subtitle: "CRPC Department, KIET",
    description: "Directing Corporate Relations and Placement Cell student operations and outreach.",
    metadata: { period: "Jan 2026 - Present", organization: "KIET Group of Institutions" },
    visible: true,
    sortOrder: 1,
  },
  {
    id: "seed-pos-3",
    sectionKey: "positions",
    slug: "vice-president-irc-kiet",
    title: "Vice President",
    subtitle: "International Relations Cell, KIET",
    description: "Spearheaded international academic partnerships, delegations, and global fairs.",
    metadata: { period: "Nov 2024 - Nov 2025", organization: "KIET Group of Institutions" },
    visible: true,
    sortOrder: 2,
  },

  // EDUCATION
  {
    id: "seed-edu-1",
    sectionKey: "education",
    slug: "btech-cse-kiet",
    title: "B.Tech, Computer Science and Engineering",
    subtitle: "KIET Group of Institutions, Ghaziabad, India",
    description: "Undergraduate engineering curriculum in computer science, algorithms, and systems.",
    metadata: { period: "2023 - Present", score: "CGPA 8.5" },
    visible: true,
    sortOrder: 0,
  },
  {
    id: "seed-edu-2",
    sectionKey: "education",
    slug: "bsc-data-science-iitm",
    title: "B.Sc, Data Science and Applications",
    subtitle: "IIT Madras, Adyar, Chennai, India",
    description: "Dual-degree program specializing in statistical modeling, ML, and scalable data tools.",
    metadata: { period: "2022 - Present", score: "CGPA 7.55" },
    visible: true,
    sortOrder: 1,
  },
  {
    id: "seed-edu-3",
    sectionKey: "education",
    slug: "intermediate-mv-convent",
    title: "Intermediate",
    subtitle: "MV Convent Inter College, Prayagraj, India",
    description: "Higher secondary academic track.",
    metadata: { period: "2022", score: "Score 93.83%" },
    visible: true,
    sortOrder: 2,
  },

  // CERTIFICATIONS & HIGHLIGHTS
  {
    id: "seed-cert-1",
    sectionKey: "certifications",
    slug: "ml-with-python-ibm",
    title: "Machine Learning with Python",
    subtitle: "IBM",
    description: "Supervised and unsupervised machine learning foundations in Python.",
    metadata: { issuer: "IBM", kind: "Certification" },
    visible: true,
    sortOrder: 0,
  },
  {
    id: "seed-cert-2",
    sectionKey: "certifications",
    slug: "data-science-foundation-iitm",
    title: "Data Science Foundation",
    subtitle: "IITM",
    description: "Foundational data science, probability, statistics, and computational thinking.",
    metadata: { issuer: "IIT Madras", kind: "Certification" },
    visible: true,
    sortOrder: 1,
  },
  {
    id: "seed-cert-3",
    sectionKey: "certifications",
    slug: "advanced-cert-ml-ds-iitm",
    title: "Advanced Certificate on Machine Learning and Data Science",
    subtitle: "IIT Madras",
    description: "Applied machine learning, modeling, and production data science workflows.",
    metadata: { issuer: "IIT Madras", kind: "Certification" },
    visible: true,
    sortOrder: 2,
  },
  {
    id: "seed-cert-4",
    sectionKey: "certifications",
    slug: "microsoft-learn-student-ambassador",
    title: "Microsoft Learn Student Ambassador",
    subtitle: "Data Analysis Track",
    description: "Selected student ambassador focused on data analytics and developer community impact.",
    metadata: { issuer: "Microsoft", kind: "Highlight" },
    visible: true,
    sortOrder: 3,
  },
];

export function getAllSectionRegistryEntries() {
  return Object.values(SECTION_REGISTRY).sort((a, b) => a.defaultOrder - b.defaultOrder);
}
