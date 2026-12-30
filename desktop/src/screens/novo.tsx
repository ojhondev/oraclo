import { useState } from "react";
import type { Route } from "../App";
import { Button, Field, Input, Notice, PageHeader } from "../components/ui";
import { saveProject } from "../lib/store";
import { uid } from "../lib/types";

export function NewProject({ go }: { go: (r: Route) => void }) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function create() {
    if (!name.trim()) return;
    try {
      const now = Date.now();
      const p = await saveProject({ id: uid(), name: name.trim(), address: address.trim(), createdAt: now, updatedAt: now, vistas: [] });
      go({ screen: "project", id: p.id });
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <PageHeader eyebrow="Projetos" title="Novo projeto" description="Só o nome é obrigatório. O resto pode ser completado depois, no escritório." />
      <form
        className="grid max-w-[620px] gap-4 px-8 pb-12 lg:px-10"
        onSubmit={(e) => {
          e.preventDefault();
          void create();
        }}
      >
        <div className="grid gap-5 rounded-3xl bg-sand p-7 [&_input]:bg-card">
          <Field label="Nome do imóvel">
            <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Igreja do Carmo" />
          </Field>
          <Field label="Endereço (opcional)">
            <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Rua, cidade" />
          </Field>
        </div>
        {error && <Notice>{error}</Notice>}
        <div className="flex gap-2">
          <Button type="submit" size="lg" variant="brand" disabled={!name.trim()}>
            Criar e adicionar fotos
          </Button>
          <Button size="lg" variant="ghost" onClick={() => go({ screen: "home" })}>
            Cancelar
          </Button>
        </div>
      </form>
    </>
  );
}
