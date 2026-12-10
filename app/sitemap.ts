import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

// Every public page, built from content: a new project in content/projects.ts shows up here on its own.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/dive/", "/darkroom/", "/game-room/", ...projects.map((p) => `/work/${p.slug}/`)];
  return pages.map((path) => ({ url: new URL(path, site.url).toString() }));
}
