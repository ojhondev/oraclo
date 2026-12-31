import Link from "next/link";
import { Fragment } from "react";
import { AlertTriangle, ExternalLink, Lightbulb } from "lucide-react";
import { GLOSSARY, imageSrc, type AcademyBlock, type AcademyImage } from "@/lib/academy";

const termById = new Map(GLOSSARY.map((t) => [t.id, t]));

/** Texto com **negrito** e [[termo]] / [[termo|texto]] (link para o glossário). */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
        if (part.startsWith("[[") && part.endsWith("]]")) {
          const [id, label] = part.slice(2, -2).split("|") as [string, string | undefined];
          const term = termById.get(id);
          return (
            <Link key={i} href={`/academy/glossario#${id}`} title={term?.definition} className="underline decoration-dotted underline-offset-4 hover:text-foreground">
              {label ?? term?.term ?? id}
            </Link>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

/** Número das marcas dos prints (mesma cor do print). */
export function MarkBadge({ n }: { n: number }) {
  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-md bg-brand text-[13px] font-bold text-white tabular-nums">{n}</span>
  );
}

function Figure({ img }: { img: AcademyImage }) {
  const src = imageSrc(img.src);
  return (
    <figure className="grid gap-4">
      <a href={src} target="_blank" rel="noreferrer" className="group relative block overflow-hidden rounded-2xl border bg-muted" title="Abrir a imagem em tamanho real">
        {/* eslint-disable-next-line @next/next/no-img-element -- prints já otimizados (JPG), servidos como arquivo estático */}
        <img src={src} alt={img.alt} loading="lazy" className="block h-auto w-full" />
        <span className="absolute top-2 right-2 grid size-10 lg:size-8 place-items-center rounded-md bg-background opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <ExternalLink className="size-4" />
        </span>
      </a>
      {(img.caption || img.marks?.length) && (
        <figcaption className="grid gap-2">
          {img.caption && <p className="text-[14px] text-muted-foreground">{img.caption}</p>}
          {img.marks?.length ? (
            <ol className="grid gap-1.5 sm:grid-cols-2">
              {img.marks.map((m, i) => (
                <li key={m} className="flex items-start gap-2.5 text-[14px] leading-snug">
                  <MarkBadge n={i + 1} />
                  <span className="pt-px">{m}</span>
                </li>
              ))}
            </ol>
          ) : null}
        </figcaption>
      )}
    </figure>
  );
}

export function Block({ block }: { block: AcademyBlock }) {
  if ("h" in block) return <h2 className="h-display pt-6 text-[24px]">{block.h}</h2>;
  if ("p" in block)
    return (
      <p className="max-w-[72ch] text-[15px] leading-[1.65] text-foreground/85">
        <Rich text={block.p} />
      </p>
    );
  if ("list" in block)
    return (
      <ul className="grid max-w-[72ch] list-disc gap-2 pl-5 text-[15px] leading-[1.6] text-foreground/85 marker:text-muted-foreground">
        {block.list.map((t) => (
          <li key={t}>
            <Rich text={t} />
          </li>
        ))}
      </ul>
    );
  if ("steps" in block)
    return (
      <ol className="grid gap-3">
        {block.steps.map((t, i) => (
          <li key={t} className="flex gap-4 rounded-2xl border bg-card px-5 py-4">
            <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary text-[14px] font-semibold text-primary-foreground tabular-nums">{i + 1}</span>
            <span className="self-center text-[14px] leading-relaxed text-foreground/85">
              <Rich text={t} />
            </span>
          </li>
        ))}
      </ol>
    );
  if ("img" in block) return <Figure img={block.img} />;
  if ("tip" in block)
    return (
      <div className="flex gap-3.5 rounded-2xl bg-sand px-5 py-4">
        <Lightbulb className="mt-1 size-5 shrink-0" />
        <p className="text-[14px] leading-relaxed">
          <Rich text={block.tip} />
        </p>
      </div>
    );
  if ("warn" in block)
    return (
      <div className="flex gap-3.5 rounded-2xl border border-peach bg-peach/25 px-5 py-4">
        <AlertTriangle className="mt-1 size-5 shrink-0" />
        <p className="text-[14px] leading-relaxed">
          <Rich text={block.warn} />
        </p>
      </div>
    );
  if ("keys" in block)
    return (
      <div className="overflow-hidden rounded-2xl border bg-card">
        <p className="border-b px-5 py-3 text-[15px] font-semibold">Atalhos</p>
        <dl className="divide-y">
          {block.keys.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 px-5 py-3 text-[14px]">
              <dt>
                <kbd className="rounded-md border bg-muted px-1.5 py-0.5 font-mono text-[13px]">{k}</kbd>
              </dt>
              <dd className="text-foreground/85">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  if ("table" in block)
    return (
      <div className="thin-scroll overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full min-w-[520px] text-left text-[14px]">
          <thead className="bg-muted/50">
            <tr>
              {block.table.head.map((h) => (
                <th key={h} className="px-5 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {block.table.rows.map((r) => (
              <tr key={r.join("|")}>
                {r.map((c, i) => (
                  <td key={i} className="px-5 py-3 align-top text-foreground/85">
                    <Rich text={c} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  return null;
}

/** Barra de progresso fina. */
export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-muted ${className ?? ""}`} role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-foreground transition-all" style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}
