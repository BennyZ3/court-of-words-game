import { createFileRoute } from "@tanstack/react-router";
import { CourtPreview } from "@/components/court/CourtPreview";
import { views, type PreviewView } from "@/lib/court/sample";
export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { view?: PreviewView } => ({
    ...(typeof s["view"] === "string" &&
    (import.meta.env.DEV || s["view"] === "welcome" || s["view"] === "lobby") &&
    views.some((v) => v === s["view"])
      ? { view: s["view"] as PreviewView }
      : {}),
  }),
  head: () => ({
    meta: [
      { title: "Court of Words · May the cleverest reign" },
      {
        name: "description",
        content:
          "A playful royal word game for four to ten friends. Solve first to seize the crown.",
      },
      { property: "og:title", content: "Court of Words" },
      { property: "og:description", content: "May the cleverest reign." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});
function Index() {
  const { view = "welcome" } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <CourtPreview
      view={view}
      onView={(next) => {
        void navigate({ to: "/", search: { view: next } });
      }}
    />
  );
}
