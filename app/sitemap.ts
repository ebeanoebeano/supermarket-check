import type { MetadataRoute } from "next";
import { branches } from "./data/branches";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://jovit.com.ng";
  return [{ url: baseUrl, changeFrequency: "weekly", priority: 1 }, ...branches.map((branch) => ({ url: `${baseUrl}/branches/${branch.slug}`, changeFrequency: "monthly" as const, priority: 0.8 }))];
}
