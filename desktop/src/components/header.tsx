import { ArrowLeft, WifiOff } from "lucide-react";
import type { ReactNode } from "react";

export function Header({ back, title, children }: { back?: { label: string; onClick: () => void }; title?: string; children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6">
      {back ? (
        <button onClick={back.onClick} className="flex items-center gap-1.5 rounded-full px-2 py-1 text-[14px] text-muted-foreground hover:bg-muted hover:text-foreground">
          <ArrowLeft className="size-4" /> {back.label}
        </button>
      ) : (
        <span className="flex items-center gap-2">
          <img src="/icone.png" alt="" className="size-7 rounded-md" />
          <span className="text-[15px] font-semibold tracking-tight">ArchRay Campo</span>
        </span>
      )}
      {title && <span className="truncate text-[15px] font-medium">{title}</span>}
      <span className="ml-auto flex items-center gap-2">
        {children}
        <span className="chip hidden bg-muted text-muted-foreground sm:inline-flex" title="Tudo roda neste computador, sem internet">
          <WifiOff className="size-3" /> Offline
        </span>
      </span>
    </header>
  );
}
