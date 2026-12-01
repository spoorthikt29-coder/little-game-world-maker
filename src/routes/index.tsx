import { createFileRoute } from "@tanstack/react-router";
import Game from "@/game/Game";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Mayor Reboot: Save Ecoville – 3D eco city game" },
      { name: "description", content: "Help Mayor Leafy transform a polluted city through four SDG 12 missions on food waste, recycling and saving water and energy." },
      { property: "og:title", content: "Mayor Reboot: Save Ecoville" },
      { property: "og:description", content: "A playable 3D eco city adventure about responsible consumption and production." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Game,
});
