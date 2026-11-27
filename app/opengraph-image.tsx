import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Orbit Craft — Real estate in Dhaka";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 76, lineHeight: 1.08, maxWidth: 900 }}>
            Your next chapter. A place to call your own.
          </div>
          <div style={{ fontSize: 28, color: "#D9DEE5" }}>
            Flats, plots and property shares in Dhaka
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 2, color: "#C4933F" }}>
          orbitcraft.example
        </div>
      </div>
    ),
    size,
  );
}
