"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { GlossaryTerm } from "@/lib/academy";
import { Input } from "@/components/ui/input";

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Lista do glossário com busca (ignora acentos). */
export function GlossaryList({ terms, titles }: { terms: GlossaryTerm[]; titles: Record<string, string> }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const f = fold(q.trim());
    return f ? terms.filter((t) => fold(t.term).includes(f) || fold(t.definition).includes(f)) : terms;
  }, [q, terms]);
  return (
    <div className="grid gap-6">
      <label className="relative max-w-xl">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar termo" className="h-12 pl-12 text-[16px]" aria-label="Buscar termo" />
      </label>
      {list.length === 0 && <p className="text-[16px] text-muted-foreground">Nenhum termo encontrado.</p>}
      <dl className="grid items-start gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {list.map((t) => (
          <div key={t.id} id={t.id} className="grid h-full scroll-mt-24 content-start gap-2 rounded-2xl border bg-card p-5 target:border-foreground target:bg-sand">
            <dt className="text-[19px] font-semibold tracking-[-0.03em]">{t.term}</dt>
            <dd className="text-[15.5px] leading-relaxed text-foreground/85">{t.definition}</dd>
            {t.lessons?.length ? (
              <dd className="flex flex-wrap gap-2 pt-1">
                {t.lessons.map((id) => (
                  <Link key={id} href={`/academy/${id}`} className="inline-flex min-h-9 items-center rounded-full border border-input px-3.5 text-[14px] font-medium hover:border-foreground">
                    {titles[id] ?? id}
                  </Link>
                ))}
              </dd>
            ) : null}
          </div>
        ))}
      </dl>
    </div>
  );
}
