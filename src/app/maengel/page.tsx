"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { useStore } from "@/lib/store";
import { can } from "@/lib/logic";
import { Button, Card, PageHeader } from "@/components/ui";
import { DefectList, DefectModal } from "@/components/Defects";

export default function DefectsPage() {
  const { defects, role } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <>
      <PageHeader title="Technische Mängel" sub={can.seeReporterName(role!) ? "Alle gemeldeten Mängel" : "Alle gemeldeten Mängel – ohne Namen der Meldenden"} actions={<Button variant="accent" onClick={() => setOpen(true)}><TriangleAlert size={16} /> Mangel melden</Button>} />
      <Card><DefectList items={defects} showAircraft /></Card>
      <DefectModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
