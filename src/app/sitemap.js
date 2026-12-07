import { rooms } from "@/lib/rooms";

export const dynamic = "force-static";

export default function sitemap() {
  const baseUrl = "https://exoticaagonda.com";
  const routes = ["", "/about", "/room", ...rooms.map((r) => `/room/${r.id}`), "/gallery", "/attraction", "/contact", "/booking"];
  return routes.map((route) => ({
    url: `${baseUrl}${route}/`.replace(/\/\/$/, "/"),
    changeFrequency: "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
