import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { ConciergeExperience } from "@/components/concierge/ConciergeExperience";
import { ConciergeHero } from "@/components/concierge/ConciergeHero";
import { ConciergeWizard } from "@/components/concierge/ConciergeWizard";
import {
  conciergeMoodOptions,
  conciergeRadiusOptions,
  conciergeTimeOptions,
  conciergeTravelStyleOptions,
} from "@/lib/concierge/ConciergeService";
import { isFeatureEnabled } from "@/lib/featureFlags";
import { createPageMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = createPageMetadata({
  title: "Maker Finder | Guided Maker Discovery",
  description: "Use Maker Finder to build a guided discovery plan for Vermont makers, studios, collections, and gift ideas.",
  path: "/concierge",
});

export default async function ConciergePage() {
  const aiConciergeEnabled = await isFeatureEnabled("aiConcierge");
  const moodOptions = conciergeMoodOptions.map((option) => ({ value: option.value, label: option.label }));
  const timeOptions = conciergeTimeOptions.map((option) => ({ value: option.value, label: option.label }));
  const styleOptions = conciergeTravelStyleOptions.map((option) => ({ value: option.value, label: option.label }));
  const radiusOptions = conciergeRadiusOptions.map((option) => ({ value: option.value, label: option.label }));

  return (
    <main className="min-h-screen bg-(--color-cream) text-(--color-slate)">
      <Navbar />

      <section className="mx-auto max-w-7xl space-y-6 px-6 py-10 sm:px-8 lg:px-10">
        <ConciergeHero />

        <Suspense
          fallback={
            <section id="concierge-wizard">
              <ConciergeWizard
                moodOptions={moodOptions}
                timeOptions={timeOptions}
                styleOptions={styleOptions}
                radiusOptions={radiusOptions}
                buildHref={(updates) => {
                  const params = new URLSearchParams();
                  Object.entries(updates).forEach(([key, value]) => {
                    if (value) params.set(key, value);
                  });
                  const query = params.toString();
                  return query ? `/concierge?${query}#concierge-wizard` : "/concierge#concierge-wizard";
                }}
                allInputsSelected={false}
              />
            </section>
          }
        >
          <ConciergeExperience
            moodOptions={moodOptions}
            timeOptions={timeOptions}
            styleOptions={styleOptions}
            radiusOptions={radiusOptions}
            aiConciergeEnabled={aiConciergeEnabled}
          />
        </Suspense>
      </section>

      <Footer />
    </main>
  );
}
