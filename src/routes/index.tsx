import { createFileRoute } from "@tanstack/react-router";
import { Anthozoa } from "@/components/game/anthozoa";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: 'Anthozoa — The Reef Restoration Expedition' },
    { name: 'description', content: 'Explore American Samoa, learn SQL, and restore simulated coral reefs in a single-player marine expedition.' },
    { property: 'og:title', content: 'Anthozoa — The Reef Restoration Expedition' },
    { property: 'og:description', content: 'Dive into a retro marine puzzle game. Survey coral with SQL and bring the reef back to life.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  return <Anthozoa />;
}
