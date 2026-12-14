import { getAdminSession } from "@/lib/auth";
import { getCachedPublishedPortfolio, getDraftPortfolio } from "@/lib/portfolio-data";
import { PortfolioShell } from "@/components/portfolio/portfolio-shell";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const params = await searchParams;
  const wantsPreview = params.preview === "1";

  let snapshot = await getCachedPublishedPortfolio();
  if (wantsPreview) {
    const adminSession = await getAdminSession();
    if (adminSession) {
      snapshot = await getDraftPortfolio(false);
    }
  }

  const { settings } = snapshot;
  const sameAs = [
    settings.socialLinks.github,
    settings.socialLinks.linkedin,
    settings.socialLinks.twitter,
    settings.socialLinks.website,
  ].filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: settings.name,
    description: settings.summary,
    email: settings.email ? `mailto:${settings.email}` : undefined,
    url: process.env.APP_URL || "http://localhost:3000",
    sameAs: sameAs.length > 0 ? sameAs : undefined,
    jobTitle: settings.rotatingRoles.join(" / "),
  };

  const adminBasePath = process.env.ADMIN_BASE_PATH || "/admin";
  const turnstileSiteKey =
    process.env.TURNSTILE_SITE_KEY || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PortfolioShell
        snapshot={snapshot}
        adminBasePath={adminBasePath}
        turnstileSiteKey={turnstileSiteKey}
      />
    </>
  );
}
