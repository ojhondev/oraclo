"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Check, CircleAlert, FileText, Loader2, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { CONSERVATION, inkOn, isHex, laudoPending } from "@/lib/laudo-doc";
import { MAX_EXTRAS, toDraft, TEXT_FIELDS, type LaudoText, type TextField } from "@/lib/laudo-text";
import { cn } from "@/lib/utils";
import { saveLaudoDraft } from "./laudo-actions";

type FieldDef = { key: TextField; label: string; hint?: string; rows?: number; placeholder?: string; type?: "date"; wide?: boolean };
type Group = { title: string; hint: string; fields: FieldDef[] };

/** Campos do laudo na ordem em que saem no documento. Vazio = a parte não aparece. */
const GROUPS: Group[] = [
  {
    title: "Documento",
    hint: "Identifica o laudo na capa e no topo de cada página.",
    fields: [
      { key: "title", label: "Título", wide: true },
      { key: "docNumber", label: "Número do laudo", placeholder: "Ex.: 2027-014" },
      { key: "revision", label: "Revisão" },
      { key: "issueDate", label: "Data de emissão", type: "date" },
      { key: "revisions", label: "Histórico de revisões", hint: "Uma por linha.", rows: 3, placeholder: "Rev. 00, 10/01/2027: emissão inicial", wide: true },
    ],
  },
  {
    title: "Contratante",
    hint: "Quem pediu o laudo.",
    fields: [
      { key: "clientName", label: "Nome ou razão social", wide: true },
      { key: "clientDocument", label: "CNPJ ou CPF" },
      { key: "clientContact", label: "Contato", placeholder: "Telefone, e-mail ou endereço" },
    ],
  },
  {
    title: "Imóvel",
    hint: "O endereço e a proteção vêm do projeto.",
    fields: [
      { key: "scope", label: "Objeto e finalidade", hint: "Para que serve o laudo e o que foi avaliado.", rows: 4 },
      { key: "building", label: "Descrição técnica do imóvel", hint: "Sistema construtivo, materiais, pavimentos, uso.", rows: 4 },
      { key: "history", label: "Histórico de obras, reformas e manutenção", hint: "O que foi informado e por quem.", rows: 4 },
      { key: "documents", label: "Documentos analisados", hint: "Um por linha.", rows: 3 },
    ],
  },
  {
    title: "Vistoria",
    hint: "Como o trabalho foi feito em campo.",
    fields: [
      { key: "conditions", label: "Condições da vistoria", hint: "Horário, clima, acesso, o que foi visto de perto ou de longe.", rows: 3 },
      { key: "companions", label: "Quem acompanhou" },
      { key: "equipment", label: "Equipamentos e recursos", hint: "Um por linha.", rows: 3 },
      { key: "methodology", label: "Metodologia", hint: "Já vem com o texto padrão. Uma linha em branco separa os parágrafos.", rows: 10 },
      { key: "references", label: "Normas e referências adotadas", hint: "Uma por linha. Cite só as que você de fato usou: o HubScan não verifica o atendimento a normas.", rows: 3 },
    ],
  },
  {
    title: "Prazos por prioridade",
    hint: "Troque pelos prazos que você adota, como “até 30 dias”.",
    fields: [
      { key: "deadline1", label: "Prioridade 1" },
      { key: "deadline2", label: "Prioridade 2" },
      { key: "deadline3", label: "Prioridade 3" },
      { key: "deadline4", label: "Prioridade 4" },
    ],
  },
  {
    title: "Parecer",
    hint: "A avaliação de quem assina.",
    fields: [
      { key: "summary", label: "Resumo do diagnóstico", hint: "Gerado dos números do projeto. Se você editar, eles deixam de se atualizar sozinhos.", rows: 5 },
      { key: "maintenance", label: "Uso e manutenção", hint: "Avaliação do uso e da manutenção atual, e a rotina recomendada.", rows: 4 },
      { key: "conclusion", label: "Conclusão", rows: 6 },
      { key: "limitations", label: "Ressalvas e limitações", hint: "O que não pôde ser verificado: áreas sem acesso, ensaios não feitos.", rows: 4 },
    ],
  },
  {
    title: "Responsabilidade técnica",
    hint: "Sai na capa e na assinatura. O logo, o CNPJ e o registro da empresa vêm de Configurações.",
    fields: [
      { key: "signerName", label: "Nome" },
      { key: "signerRole", label: "Função" },
      { key: "signerRegistry", label: "Registro no CREA ou CAU", placeholder: "CAU A123456-7" },
      { key: "artRrt", label: "Número da ART ou RRT" },
      { key: "team", label: "Equipe técnica", hint: "Uma pessoa por linha, com a função.", rows: 3, wide: true },
    ],
  },
];
const COLORS = ["#201515", "#1f4e5f", "#1d3b72", "#2f5d3a", "#7a2e1d", "#5b2a55"];

/** Editor do laudo: só o que muda em relação ao padrão fica salvo no rascunho. "Salvar e gerar PDF" salva e abre o PDF. */
export function LaudoEditor({
  siteId,
  campaignId,
  defaults,
  initial,
  previous,
  damages,
  pdfHref,
  canEdit,
}: {
  siteId: string;
  campaignId: string | null;
  defaults: Record<TextField, string>;
  initial: LaudoText;
  /** Textos do último laudo do escritório, para não digitar de novo. */
  previous: Partial<Record<TextField, string>> | null;
  damages: { cause: string | null; recommendation: string | null }[];
  pdfHref: string;
  canEdit: boolean;
}) {
  const [values, setValues] = useState<LaudoText>(initial);
  const [pending, start] = useTransition();
  const set = <K extends keyof LaudoText>(k: K, v: LaudoText[K]) => setValues((s) => ({ ...s, [k]: v }));
  const changed = (k: TextField) => values[k].trim() !== defaults[k].trim();
  const missing = laudoPending(values, damages);
  const reuse = previous ? (Object.entries(previous) as [TextField, string][]).filter(([k, v]) => v && !changed(k)) : [];

  const save = async (open: boolean): Promise<void> => {
    if (!isHex(values.accent)) {
      toast.error("A cor do laudo precisa ter seis dígitos, como #1f4e5f.");
      return;
    }
    if (values.extras.some((e) => !e.title.trim() !== !e.body.trim())) {
      toast.error("Toda seção extra precisa de título e texto.");
      return;
    }
    const res = await saveLaudoDraft(siteId, campaignId, toDraft(values, defaults));
    if ("error" in res && res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(open ? "Laudo salvo. Gerando o PDF…" : "Laudo salvo.");
    if (open) window.open(pdfHref, "_blank", "noopener");
  };

  const field = ({ key: k, label, hint, rows = 1, placeholder, type, wide }: FieldDef) => (
    <div key={k} className={cn("grid content-start gap-1.5", (rows > 1 || wide) && "sm:col-span-2")}>
      <span className="flex flex-wrap items-baseline gap-x-3">
        <label htmlFor={`laudo-${k}`} className="text-[15px] font-semibold">{label}</label>
        {canEdit && changed(k) && defaults[k] && (
          <button type="button" onClick={() => set(k, defaults[k])} className="ml-auto inline-flex min-h-8 items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
            <RotateCcw className="size-3" /> Restaurar padrão
          </button>
        )}
      </span>
      {hint && <span className="text-[13px] text-muted-foreground">{hint}</span>}
      {rows === 1 ? (
        <Input id={`laudo-${k}`} type={type ?? "text"} value={values[k]} maxLength={type ? undefined : TEXT_FIELDS[k]} placeholder={placeholder} disabled={!canEdit} onChange={(e) => set(k, e.target.value)} />
      ) : (
        <Textarea id={`laudo-${k}`} value={values[k]} maxLength={TEXT_FIELDS[k]} rows={rows} placeholder={placeholder} disabled={!canEdit} onChange={(e) => set(k, e.target.value)} className="min-h-0 text-[15px] leading-relaxed" />
      )}
    </div>
  );
  const card = "rounded-xl border bg-card p-5 sm:p-7";
  const head = (title: string, hint: string) => (
    <div className="mb-5">
      <h3 className="text-[20px] font-semibold">{title}</h3>
      <p className="mt-1 text-[14px] text-muted-foreground">{hint}</p>
    </div>
  );
  const focus = (id: string) => {
    const el = document.getElementById(`laudo-${id}`);
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    el?.focus({ preventScroll: true });
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <aside className="xl:order-2">
        <div className="rounded-xl border bg-card p-5 xl:sticky xl:top-20">
          <h3 className="flex items-center gap-2 text-[17px] font-semibold">
            {missing.length ? <CircleAlert className="size-5 text-brand-ink" /> : <Check className="size-5" />}
            {missing.length ? `Falta conferir ${missing.length} ${missing.length === 1 ? "item" : "itens"}` : "Laudo completo"}
          </h3>
          <p className="mt-1 text-[14px] text-muted-foreground">{missing.length ? "O PDF sai mesmo assim. Confira antes de assinar." : "Todos os campos recomendados estão preenchidos."}</p>
          {missing.length > 0 && (
            <ul className="mt-3 border-t max-xl:grid max-xl:sm:grid-cols-2 max-xl:sm:gap-x-6">
              {missing.map((m) => (
                <li key={m.id} className="border-b">
                  {m.id.startsWith("danos-") ? (
                    <span className="flex min-h-10 items-center text-[14px]">{m.label}</span>
                  ) : (
                    <button type="button" onClick={() => focus(m.id)} className="flex min-h-10 w-full items-center text-left text-[14px] underline-offset-4 hover:underline">{m.label}</button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      <div className="grid min-w-0 gap-5">
        {canEdit && reuse.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-column p-5">
            <p className="min-w-0 flex-1 basis-64 text-[15px]">Você já tem textos prontos do último laudo: método, normas, prazos e cor.</p>
            <Button variant="outline" onClick={() => setValues((s) => ({ ...s, ...Object.fromEntries(reuse) }))}>Usar os mesmos textos</Button>
          </div>
        )}

        <section className={card}>
          {head("Aparência", "A cor do escritório na capa, nos títulos e nos botões do laudo.")}
          <div className="flex flex-wrap items-center gap-2">
            {COLORS.map((c) => (
              <button key={c} type="button" disabled={!canEdit} aria-label={`Usar a cor ${c}`} aria-pressed={values.accent.toLowerCase() === c} onClick={() => set("accent", c)} className="grid size-11 place-items-center rounded-md border" style={{ background: c, color: inkOn(c) }}>
                {values.accent.toLowerCase() === c && <Check className="size-5" />}
              </button>
            ))}
            <label className="flex items-center gap-2 text-[14px]">
              <input type="color" disabled={!canEdit} value={isHex(values.accent) ? values.accent : "#201515"} onChange={(e) => set("accent", e.target.value)} className="size-11 cursor-pointer rounded-md border bg-background p-1" />
              Outra cor
            </label>
            <Input id="laudo-accent" aria-label="Código da cor" value={values.accent} maxLength={7} disabled={!canEdit} onChange={(e) => set("accent", e.target.value.trim())} className="w-28 tabular-nums" />
          </div>
        </section>

        {GROUPS.map((g) => (
          <section key={g.title} className={card}>
            {head(g.title, g.hint)}
            {g.title === "Parecer" && (
              <fieldset id="laudo-conservation" tabIndex={-1} className="mb-6 outline-none">
                <legend className="text-[15px] font-semibold">Estado geral de conservação</legend>
                <p className="mt-1 text-[13px] text-muted-foreground">É você quem decide. O HubScan não calcula esta avaliação.</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {Object.entries(CONSERVATION).map(([k, c]) => (
                    <button key={k} type="button" disabled={!canEdit} aria-pressed={values.conservation === k} onClick={() => set("conservation", values.conservation === k ? "" : k)} className={cn("rounded-lg border-2 p-4 text-left", values.conservation === k ? "bg-muted" : "border-border hover:bg-muted")} style={values.conservation === k ? { borderColor: c.color } : undefined}>
                      <span className="flex items-center gap-2 text-[16px] font-semibold"><span className="size-3 rounded-sm" style={{ background: c.color }} />{c.name}</span>
                      <span className="mt-1 block text-[14px] text-muted-foreground">{c.hint}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
            <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">{g.fields.map(field)}</div>
          </section>
        ))}

        <section className={card}>
          {head("Seções extras", "Acrescente o que o seu laudo precisa: respostas a quesitos, ensaios, orientações para a obra.")}
          <div className="grid gap-5">
            {values.extras.map((e, i) => {
              const edit = (p: Partial<typeof e>) => set("extras", values.extras.map((x, j) => (j === i ? { ...x, ...p } : x)));
              return (
                <div key={i} className="grid gap-2 border-t pt-5">
                  <div className="flex gap-2">
                    <Input aria-label={`Título da seção extra ${i + 1}`} placeholder="Título da seção" value={e.title} maxLength={100} disabled={!canEdit} onChange={(ev) => edit({ title: ev.target.value })} />
                    {canEdit && (
                      <Button type="button" variant="outline" size="icon" aria-label={`Remover a seção extra ${i + 1}`} onClick={() => set("extras", values.extras.filter((_, j) => j !== i))}><Trash2 /></Button>
                    )}
                  </div>
                  <Textarea aria-label={`Texto da seção extra ${i + 1}`} placeholder="Texto da seção" value={e.body} maxLength={6000} rows={4} disabled={!canEdit} onChange={(ev) => edit({ body: ev.target.value })} className="min-h-0 text-[15px] leading-relaxed" />
                </div>
              );
            })}
            {canEdit && values.extras.length < MAX_EXTRAS && (
              <Button type="button" variant="outline" className="w-fit" onClick={() => set("extras", [...values.extras, { title: "", body: "" }])}><Plus /> Acrescentar seção</Button>
            )}
          </div>
        </section>

        <label className={cn(card, "flex items-center gap-3 text-[15px]")}>
          <Switch checked={values.includeBudget} disabled={!canEdit} onCheckedChange={(v) => set("includeBudget", v)} />
          Incluir os custos estimados no PDF
        </label>

        <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-2 border-t bg-background px-4 py-3 max-sm:[&>button]:flex-1 max-sm:[&>button]:px-2 sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10 xl:mx-0 xl:px-0">
          {canEdit ? (
            <>
              <Button variant="outline" disabled={pending} onClick={() => start(() => save(false))}>
                {pending ? <Loader2 className="animate-spin" /> : <Save />} Salvar
              </Button>
              <Button variant="brand" disabled={pending} onClick={() => start(() => save(true))}>
                <FileText /> Salvar e gerar PDF
              </Button>
            </>
          ) : (
            <Button asChild>
              <a href={pdfHref} target="_blank" rel="noreferrer">
                <FileText /> Gerar PDF
              </a>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
