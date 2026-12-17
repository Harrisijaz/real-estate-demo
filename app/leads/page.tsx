import type { Metadata } from "next";
import { Suspense } from "react";
import { LeadsView } from "@/components/leads/leads-view";
import { PageHeader } from "@/components/ui/page-header";
import { ListSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Leads" };

export default function LeadsPage() {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Leads" />
          <ListSkeleton />
        </>
      }
    >
      <LeadsView />
    </Suspense>
  );
}
