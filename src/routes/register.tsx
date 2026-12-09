import { createFileRoute, Link } from "@tanstack/react-router";
import { Home } from "lucide-react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNavbar } from "@/components/site/SiteNavbar";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "MILAAP 2026 has ended | UX 36गढ़" },
      {
        name: "description",
        content:
          "Thank you to everyone who joined us. Registrations are now closed. Stay tuned for MILAAP 2027, coming soon.",
      },
      {
        property: "og:title",
        content: "MILAAP 2026 has ended | UX 36गढ़",
      },
      {
        property: "og:description",
        content:
          "Thank you to everyone who joined us. Registrations are now closed. Stay tuned for MILAAP 2027, coming soon.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <SiteNavbar ctaLabel="Event ended" ctaShortLabel="Event ended" />
      <main className="flex flex-1 flex-col">
        <section className="relative flex flex-1 items-center overflow-hidden border-b-[3px] border-ink bg-primary">
          <div
            aria-hidden="true"
            className="halftone pointer-events-none absolute inset-x-0 top-0 h-8 opacity-15"
          />

          <div className="mx-auto w-full max-w-3xl px-5 py-16 text-center md:py-24">
            <h1 className="mx-auto max-w-4xl font-display text-4xl leading-[1.08] text-cream retro-3d-cream sm:text-5xl md:text-6xl">
              MILAAP 2026 has ended
            </h1>

            <div className="pop-card-static mx-auto mt-8 max-w-xl bg-cream px-6 py-8 text-ink sm:px-10 sm:py-10">
              <p className="text-base font-semibold leading-relaxed sm:text-lg">
                Thank you to everyone who joined us.
                <br />
                Registrations are now closed.
              </p>
              <p className="mt-6 text-balance rounded-sm border-[3px] border-ink bg-sand px-4 py-3.5 font-display text-sm leading-snug tracking-wide text-ink sm:text-base">
                Stay tuned for MILAAP 2027, coming soon.
              </p>
              <div className="mt-8">
                <Link
                  to="/"
                  className="pop-btn justify-center bg-primary px-6 py-3.5 text-sm text-ink sm:text-base"
                >
                  <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Back to Homepage</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter showRegistrationCta={false} />
    </div>
  );
}
