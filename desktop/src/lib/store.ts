import type { Project } from "./types";

/**
 * Projetos ficam no próprio computador (IndexedDB do WebView2/navegador), com fotos e vistas
 * como Blob. Nada vai para a internet: o pacote .hubscan é que leva o projeto para o site.
 */
const DB = "archray-campo"; // nome antigo de propósito: quem já usava não perde os projetos
const STORE = "projetos";

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error ?? new Error("Não foi possível abrir o armazenamento local."));
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((res, rej) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => {
      db.close();
      res(req.result);
    };
    t.onerror = () => {
      db.close();
      rej(t.error ?? new Error("Falha ao gravar no computador."));
    };
  });
}

export async function listProjects(): Promise<Project[]> {
  const all = await tx<Project[]>("readonly", (s) => s.getAll() as IDBRequest<Project[]>);
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export const getProject = (id: string) => tx<Project | undefined>("readonly", (s) => s.get(id) as IDBRequest<Project | undefined>);

export async function saveProject(p: Project): Promise<Project> {
  const next = { ...p, updatedAt: Date.now() };
  await tx("readwrite", (s) => s.put(next));
  return next;
}

export const deleteProject = (id: string) => tx("readwrite", (s) => s.delete(id));

/** Pede ao navegador para não apagar os dados quando o disco enche (o WebView2 já é persistente). */
export async function persist() {
  try {
    if (navigator.storage?.persist) await navigator.storage.persist();
  } catch {
    /* sem suporte: segue */
  }
}
