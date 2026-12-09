import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// Search engines and AI answer engines (ChatGPT, Claude, Perplexity, Gemini) are all welcome.
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Applebot-Extended", "Bingbot"];

export default function robots() {
  const disallow = ["/booking/", "/__forms.html", "/contact.php"];
  return {
    rules: [{ userAgent: "*", allow: "/", disallow }, ...AI_BOTS.map((userAgent) => ({ userAgent, allow: "/", disallow }))],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
