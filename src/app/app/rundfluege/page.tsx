"use client";

import { useState } from "react";
import { MarktplatzVerwaltung } from "@/components/MarktplatzVerwaltung";
import { Segmented } from "@/components/ui";
import { Ansicht } from "@/features/schule/Ansicht";
import { can } from "@/lib/logic";
import { SCHULE } from "@/lib/konstanten";
import { useStore } from "@/lib/store";

export default function Page() {
  const { role, rundflugBookings } = useStore();
  const [tab, setTab] = useState<"fluege" | "marktplatz">("fluege");
  if (!role || !can.manageRundflug(role)) return <Ansicht name="Rundfluege" />;
  const offen = rundflugBookings.filter((b) => b.orgId === SCHULE && b.status === "ANGEFRAGT").length;
  return (
    <>
      <div className="mb-5 max-w-full overflow-x-auto">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: "fluege", label: "Rund- und Schnupperflüge" },
            { value: "marktplatz", label: <>ClearDeck-Marktplatz {offen > 0 && <span className="rounded-full bg-accent px-1.5 font-data text-[10px] leading-4 text-white">{offen}</span>}</> },
          ]}
        />
      </div>
      {tab === "fluege" ? <Ansicht name="Rundfluege" /> : <MarktplatzVerwaltung />}
    </>
  );
}
