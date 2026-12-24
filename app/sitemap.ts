import type { MetadataRoute } from "next";

const SITE_URL = "https://www.tj-web3.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(); // トップだけ。規約は、変えていないのに「新しくなった」と知らせない

  return [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/privacy-policy`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/tokushoho`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
