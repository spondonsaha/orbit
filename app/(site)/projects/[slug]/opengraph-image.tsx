import { ImageResponse } from "next/og";
import { getProjectBySlug } from "@/lib/projects";

export const alt = "Orbit Craft project in Dhaka";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  const name = project?.name ?? "Orbit Craft";
  const tagline = project?.tagline ?? "REAL ESTATE IN DHAKA";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#082848",
          padding: "72px",
          color: "#FFFFFF",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 18, height: 18, background: "#C4933F", borderRadius: 2 }} />
          <div style={{ fontSize: 26, letterSpacing: 6, color: "#C4933F" }}>ORBIT CRAFT</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 26, letterSpacing: 4, color: "#C4933F" }}>{tagline}</div>
          <div style={{ fontSize: 92, lineHeight: 1.05 }}>{name}</div>
        </div>
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 2, color: "#D9DEE5" }}>
          Ongoing projects in Dhaka, Bangladesh
        </div>
      </div>
    ),
    size,
  );
}
