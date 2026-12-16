import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { MediaWarContent } from "./MediaWarContent";

export const metadata: Metadata = {
  title: "Part III — The Media Battlefield | ZIOPSYOP",
  description:
    "More than 1.47 million messages across 20 multilingual sources. Forensic comparison of Israeli right-wing, centrist, Lebanese, and regional news channels — what each amplified, omitted, or framed in the Israel-Lebanon conflict.",
};

export default function MediaWarPage() {
  return (
    <PageShell>
      <MediaWarContent />
    </PageShell>
  );
}
