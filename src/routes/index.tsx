import { createFileRoute } from "@tanstack/react-router";
import RythuApp from "@/features/marketplace/RythuApp";
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "RythuDirect — Your harvest. Your marketplace." },
    { name: "description", content: "A voice-first agricultural marketplace connecting farmers, rice mills and service centres. List crops, make offers and confirm orders in Telugu, Hindi or English." },
    { property: "og:title", content: "RythuDirect — Direct from the farm" },
    { property: "og:description", content: "Your harvest, your price. A multilingual voice-first agricultural marketplace demo." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: RythuApp,
});
