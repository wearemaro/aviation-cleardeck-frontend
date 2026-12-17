"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { useStore } from "@/lib/store";
import { can } from "@/lib/logic";
import { Button, PageHeader, Segmented, cx } from "@/components/ui";
import { DefectModal, DefectsByAircraft, sevMeta, sevOrder } from "@/components/Defects";

type Filter = "offen" | "behoben" | "alle";

export default function DefectsPage() {
  const { defects, role } = useStore();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("offen");
  const openDefects = defects.filter((d) => !d.resolved);
  const shown = defects.filter((d) => (filter === "alle" ? true : filter === "offen" ? !d.resolved : d.resolved));

  return (
    <>
      <PageHeader
        title="Technische Mängel"
        sub={can.seeReporterName(role!) ? "Alle gemeldeten Mängel" : "Alle gemeldeten Mängel – ohne Namen der Meldenden"}
        actions={<Button variant="accent" onClick={() => setOpen(true)}><TriangleAlert size={16} /> Mangel melden</Button>}
      />

      <div className="grid grid-cols-3 gap-4">
        {sevOrder.map((s) => {
          const m = sevMeta[s];
          const I = m.icon;
          const n = openDefects.filter((d) => d.severity === s).length;
          return (
            <div key={s} className="flex items-center gap-4 rounded-2xl border border-line/80 bg-white p-5 shadow-[0_1px_2px_rgba(11,22,38,0.04)]">
              <span className={cx("grid h-11 w-11 shrink-0 place-items-center rounded-xl", n ? m.tile : "bg-slate-50 text-slate-300")}><I size={22} /></span>
              <div>
                <div className={cx("font-display text-[26px] font-medium leading-none", n ? "text-ink" : "text-slate-300")}>{n}</div>
                <div className="mt-1 text-xs text-mute">{m.long} · offen</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mb-4 mt-8 flex items-center justify-between gap-3">
        <h2 className="text-[13px] font-semibold text-ink">Nach Flugzeug</h2>
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: "offen", label: `Offen (${openDefects.length})` },
            { value: "behoben", label: "Behoben" },
            { value: "alle", label: "Alle" },
          ]}
        />
      </div>

      <DefectsByAircraft items={shown} />
      <DefectModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
