import type { Metadata } from "next";
import { Suspense } from "react";
import { LeadDetailView } from "@/components/leads/lead-detail-view";
import { DetailSkeleton } from "@/components/ui/skeleton";
import { SEED_LEAD_IDS } from "@/lib/data";

export const metadata: Metadata = { title: "Lead" };

// The sample leads are prerendered; simulated ones render on first visit.
export function generateStaticParams() {
  return SEED_LEAD_IDS.map((id) => ({ id }));
}

export default function LeadPage({ params }: PageProps<"/leads/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      {params.then(({ id }) => (
        <LeadDetailView key={id} id={id} />
      ))}
    </Suspense>
  );
}
