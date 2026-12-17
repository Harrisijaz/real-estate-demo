import type { Metadata } from "next";
import { VisitsView } from "@/components/visits/visits-view";

export const metadata: Metadata = { title: "Site visits" };

export default function VisitsPage() {
  return <VisitsView />;
}
