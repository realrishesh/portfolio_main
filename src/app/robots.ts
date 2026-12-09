import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const adminBase = process.env.ADMIN_BASE_PATH || "/admin";

  const disallow = ["/admin", "/admin/", "/api/admin", "/api/admin/"];
  if (adminBase !== "/admin") {
    disallow.push(adminBase, `${adminBase}/`);
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
