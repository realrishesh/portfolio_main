import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { getCachedPublishedPortfolio } from "@/lib/portfolio-data";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getCachedPublishedPortfolio();
  const { settings, mediaMap } = portfolio;
  const appUrl = process.env.APP_URL || "http://localhost:3000";
  const ogAsset = settings.ogImageMediaId ? mediaMap[settings.ogImageMediaId] : null;
  const ogUrl = ogAsset ? `${appUrl}/media/${ogAsset.filename}` : `${appUrl}/opengraph-image`;

  return {
    metadataBase: new URL(appUrl),
    title: {
      default: settings.seoTitle || settings.name,
      template: `%s | ${settings.name}`,
    },
    description: settings.seoDescription || settings.summary,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      url: appUrl,
      title: settings.seoTitle || settings.name,
      description: settings.seoDescription || settings.summary,
      siteName: settings.name,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: settings.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seoTitle || settings.name,
      description: settings.seoDescription || settings.summary,
      images: [ogUrl],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const portfolio = await getCachedPublishedPortfolio();
  const { theme } = portfolio;

  const fontVars = `${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`;

  const headingFontVar =
    theme.fontHeading === "inter"
      ? "var(--font-inter)"
      : theme.fontHeading === "jetbrains-mono"
        ? "var(--font-jetbrains-mono)"
        : "var(--font-space-grotesk)";

  const bodyFontVar =
    theme.fontBody === "space-grotesk"
      ? "var(--font-space-grotesk)"
      : "var(--font-inter)";

  const radiusMap = {
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.35rem",
  } as const;

  return (
    <html
      lang="en"
      data-theme={theme.defaultMode}
      data-animation={theme.animationLevel}
      className={fontVars}
      suppressHydrationWarning
    >
      <body
        style={
          {
            "--font-heading": headingFontVar,
            "--font-body": bodyFontVar,
            "--font-mono": "var(--font-jetbrains-mono)",
            "--brand-primary": theme.primaryColor,
            "--brand-accent": theme.accentColor,
            "--radius-card": radiusMap[theme.borderRadius],
          } as React.CSSProperties
        }
        className="min-h-screen antialiased selection:bg-violet-500/30 selection:text-cyan-200"
      >
        {children}
      </body>
    </html>
  );
}
