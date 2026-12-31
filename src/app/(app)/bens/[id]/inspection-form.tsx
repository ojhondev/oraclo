"use client";

import { useActionState } from "react";
import { CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setNextInspection } from "../actions";

const PERIODS = [
  { months: 6, label: "6 meses" },
  { months: 12, label: "1 ano" },
  { months: 24, label: "2 anos" },
  { months: 60, label: "5 anos" },
];

/** Marcar a próxima vistoria: uma periodicidade (a partir de hoje) ou uma data. */
export function InspectionForm({ siteId, current, interval }: { siteId: string; current: string | null; interval: number | null }) {
  const [state, action, pending] = useActionState(setNextInspection.bind(null, siteId), null);
  return (
    <form action={action} className="grid gap-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[14px] text-muted-foreground">Repetir em</span>
        {PERIODS.map((p) => (
          <Button key={p.months} type="submit" name="months" value={p.months} variant={interval === p.months ? "default" : "outline"} size="sm" disabled={pending}>
            {p.label}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-[14px] text-muted-foreground">
          ou na data
          <input
            type="date"
            name="date"
            defaultValue={current ?? ""}
            className="h-10 lg:h-8 rounded-xl border border-input bg-background px-3 text-[14px] text-foreground"
          />
        </label>
        <Button type="submit" size="sm" variant="outline" disabled={pending}>
          <CalendarClock /> Marcar
        </Button>
        {current && (
          <Button type="submit" name="clear" value="1" size="sm" variant="ghost" disabled={pending}>
            Desmarcar
          </Button>
        )}
      </div>
      {state?.error && <p className="text-[14px] text-destructive">{state.error}</p>}
    </form>
  );
}
