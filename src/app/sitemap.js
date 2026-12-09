import { rooms } from "@/lib/rooms";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap() {
  const now = new Date();
  const pages = [
    ["/", 1, "weekly"],
    ["/room/", 0.9, "monthly"],
    ...rooms.map((r) => [`/room/${r.id}/`, 0.9, "monthly"]),
    ["/gallery/", 0.7, "monthly"],
    ["/about/", 0.7, "monthly"],
    ["/attraction/", 0.6, "monthly"],
    ["/contact/", 0.6, "yearly"],
  ];
  return pages.map(([path, priority, changeFrequency]) => ({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency, priority }));
}
