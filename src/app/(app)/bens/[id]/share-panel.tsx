"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Copy, ExternalLink, Link2, Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { SimpleSelect } from "@/components/form";
import { fmtDate } from "@/lib/format";
import type { ShareOptions } from "@/lib/report";
import type { Share } from "@/lib/report-share";
import { createShare, removeShare, renewShare, updateShare } from "./share-actions";

const SWITCHES: { key: keyof ShareOptions; label: string; hint: string }[] = [
  { key: "showPrices", label: "Preços", hint: "Orçamento e custo de cada dano" },
  { key: "show3d", label: "Modelo 3D", hint: "Se o projeto tiver um" },
  { key: "showCompare", label: "Antes e depois", hint: "Se houver vistorias alinhadas" },
  { key: "showPdf", label: "Baixar o PDF", hint: "Botão no topo da página" },
];
const PRAZOS = [
  { value: "none", label: "Sem prazo" },
  { value: "30", label: "30 dias" },
  { value: "90", label: "90 dias" },
  { value: "365", label: "1 ano" },
];
const noop = () => () => {};

/** Laudo interativo: criar o link do cliente, escolher o que ele vê, trocar ou desativar. */
export function SharePanel({ siteId, campaignId, campaignName, manyCampaigns, share, canEdit }: { siteId: string; campaignId: string | null; campaignName: string | null; manyCampaigns: boolean; share: Share | null; canEdit: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [options, setOptions] = useState<ShareOptions | null>(share);
  const [copied, setCopied] = useState(false);
  const [ask, setAsk] = useState<"trocar" | "desativar" | null>(null);
  const origin = useSyncExternalStore(noop, () => location.origin, () => "");
  const url = share ? `${origin}/r/${share.token}` : "";

  const run = (job: () => Promise<{ error?: string; ok?: true }>, done?: string, undo?: () => void) =>
    start(async () => {
      const r: { error?: string } = await job().catch(() => ({ error: "Sem conexão. Tente de novo." }));
      if (r.error) {
        undo?.();
        toast.error(r.error);
        return;
      }
      if (done) toast.success(done);
      setAsk(null);
      router.refresh();
    });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não deu para copiar. Selecione o link e copie.");
    }
  };

  if (!share || !options) {
    return (
      <section className="flex flex-wrap items-center gap-x-8 gap-y-5 rounded-2xl border p-5 sm:p-7" style={{ backgroundImage: "var(--promo)" }}>
        <div className="min-w-0 flex-1 basis-80">
          <h2 className="h-display text-[22px] leading-tight">Laudo interativo para o cliente</h2>
          <p className="mt-2 max-w-[62ch] text-[14px] leading-relaxed text-muted-foreground">
            Uma página com a marca do seu escritório: mapa de danos para aproximar, modelo 3D, antes e depois e prioridades. O cliente abre pelo link, sem senha. Os preços começam ocultos.
          </p>
          {manyCampaigns && !campaignName && <p className="mt-2 text-[14px]">Este link reúne todas as vistorias. Para enviar só uma, escolha a vistoria acima.</p>}
        </div>
        {canEdit && (
          <Button disabled={pending} onClick={() => run(() => createShare(siteId, campaignId), "Link criado.")}>
            {pending ? <Loader2 className="animate-spin" /> : <Link2 />} Criar link do cliente
          </Button>
        )}
      </section>
    );
  }

  const set = (key: keyof ShareOptions, v: boolean) => {
    const old = options;
    setOptions({ ...options, [key]: v });
    run(() => updateShare(siteId, campaignId, { [key]: v }), undefined, () => setOptions(old));
  };
  const message = `Olá! Segue o laudo interativo: ${url}`;

  return (
    <section className="rounded-2xl border bg-card">
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="h-display text-[22px] leading-tight">Laudo interativo para o cliente</h2>
          <p className="text-[14px] text-muted-foreground">
            {share.views ? `Aberto ${share.views} ${share.views === 1 ? "vez" : "vezes"}${share.lastViewedAt ? `, a última em ${fmtDate(share.lastViewedAt)}` : ""}` : "Ainda não foi aberto"}
          </p>
        </div>
        <p className="mt-1 text-[14px] text-muted-foreground">
          {campaignName ? `Mostra a vistoria ${campaignName}. ` : manyCampaigns ? "Mostra todas as vistorias. " : ""}
          Quem tem o link abre sem senha.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Input readOnly value={url} aria-label="Link do cliente" onFocus={(e) => e.target.select()} className="min-w-0 flex-1 basis-64" />
          <Button onClick={copy}>
            {copied ? <Check /> : <Copy />} {copied ? "Copiado" : "Copiar link"}
          </Button>
          <Button variant="outline" asChild>
            <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">
              <MessageCircle /> WhatsApp
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a href={url} target="_blank" rel="noreferrer">
              <ExternalLink /> Ver como o cliente
            </a>
          </Button>
        </div>
      </div>
      {canEdit && (
        <>
          <fieldset className="border-t p-5 sm:px-7">
            <legend className="float-left mb-3 w-full text-[14px] font-semibold">O que o cliente vê</legend>
            <div className="clear-both grid gap-x-10 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
              {SWITCHES.map(({ key, label, hint }) => (
                <label key={key} className="flex cursor-pointer items-start gap-3 text-[14px]">
                  <Switch className="mt-0.5" checked={options[key]} onCheckedChange={(v) => set(key, v)} />
                  <span>
                    <span className="font-medium">{label}</span>
                    <span className="block text-[13px] text-muted-foreground">{hint}</span>
                  </span>
                </label>
              ))}
            </div>
            {!options.showPrices && <p className="mt-4 text-[13px] text-muted-foreground">Preços ocultos também no PDF que o cliente baixa. Valores escritos por você nos textos do laudo continuam aparecendo.</p>}
          </fieldset>
          <div className="flex flex-wrap items-center gap-2 border-t p-5 sm:px-7">
            <span className="text-[14px]">Validade</span>
            <SimpleSelect
              className="w-40"
              value={share.expiresAt ? "" : "none"}
              placeholder={share.expiresAt ? `Até ${fmtDate(share.expiresAt)}` : "Sem prazo"}
              options={PRAZOS}
              onValueChange={(v) => v && run(() => updateShare(siteId, campaignId, { days: v === "none" ? null : Number(v) }), "Validade salva.")}
            />
            <div className="flex flex-wrap gap-2 sm:ml-auto">
              <Button variant="ghost" onClick={() => setAsk("trocar")}>
                Trocar link
              </Button>
              <Button variant="destructive" onClick={() => setAsk("desativar")}>
                Desativar
              </Button>
            </div>
          </div>
        </>
      )}
      <Dialog open={!!ask} onOpenChange={(o) => !o && setAsk(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{ask === "trocar" ? "Trocar o link?" : "Desativar o link?"}</DialogTitle>
            <DialogDescription>
              {ask === "trocar" ? "O link atual para de abrir na hora e você recebe um novo para enviar." : "Quem tem o link deixa de ver o laudo. Você pode criar outro quando quiser."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAsk(null)}>
              Cancelar
            </Button>
            <Button
              variant={ask === "trocar" ? "default" : "destructive"}
              disabled={pending}
              onClick={() => (ask === "trocar" ? run(() => renewShare(siteId, campaignId), "Link trocado.") : run(() => removeShare(siteId, campaignId), "Link desativado."))}
            >
              {pending && <Loader2 className="animate-spin" />} {ask === "trocar" ? "Trocar link" : "Desativar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
