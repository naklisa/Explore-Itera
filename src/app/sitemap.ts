import type { MetadataRoute } from "next";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  "https://explore-itera.vercel.app"
).replace(/\/+$/, "");

const PUBLIC_ROUTES: {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}[] = [
  { path: "", priority: 1.0, changeFrequency: "daily" },
  { path: "/prodi", priority: 0.9, changeFrequency: "weekly" },
  { path: "/kuis", priority: 0.9, changeFrequency: "monthly" },
  { path: "/kampus", priority: 0.9, changeFrequency: "weekly" },
  { path: "/jalur-masuk", priority: 0.85, changeFrequency: "weekly" },
  { path: "/passing-grade", priority: 0.85, changeFrequency: "weekly" },
  { path: "/tanya-kating", priority: 0.85, changeFrequency: "daily" },
  { path: "/daftar-kating", priority: 0.6, changeFrequency: "monthly" },
  { path: "/privasi", priority: 0.3, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PUBLIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
