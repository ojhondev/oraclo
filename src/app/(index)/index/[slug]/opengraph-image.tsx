import { ImageResponse } from "next/og";
import { getPost } from "@/lib/updates";

export const alt = "HubScan · Guias";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// cor de fundo por tema, da paleta das ilustrações
const TONE: Record<string, string> = {
  "Mapa de danos": "#ffd5c2",
  "Manifestações patológicas": "#ffd5c2",
  "Inspeção e laudo": "#f4eae0",
  Tecnologia: "#a9cfe6",
  "Restauro e patrimônio": "#e0e5e7",
};

/** Imagem de compartilhamento (Google, WhatsApp, LinkedIn): tema, título e marca. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  const title = post?.seoTitle ?? post?.title ?? "HubScan";
  const category = post?.category ?? "Index";
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: TONE[category] ?? "#f4eae0", padding: 40 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            background: "#ffffff",
            borderRadius: 28,
            border: "2px solid #142127",
            padding: "52px 60px",
            color: "#142127",
          }}
        >
          <div style={{ display: "flex", fontSize: 26, color: "#ff4400", letterSpacing: 2 }}>{category.toUpperCase()}</div>
          <div style={{ display: "flex", fontSize: title.length > 52 ? 60 : 70, lineHeight: 1.06, fontWeight: 700, letterSpacing: -2, maxWidth: 1000 }}>{title}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28 }}>
            <div style={{ width: 26, height: 26, borderRadius: 13, background: "#ff4400" }} />
            <span style={{ fontWeight: 700 }}>HubScan</span>
            <span style={{ color: "#56636a" }}>· Guias técnicos</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
