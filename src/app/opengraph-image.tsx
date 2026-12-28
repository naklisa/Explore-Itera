import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt =
  "ITERA Goes to School 2027 — 41 Prodi, Kuis Minat & Peta 3D Kampus";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background:
            "linear-gradient(135deg, #020617 0%, #0F172A 55%, #172554 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top Accent Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "10px 22px",
              borderRadius: "999px",
              background: "rgba(245, 158, 11, 0.16)",
              border: "2px solid rgba(212, 175, 55, 0.55)",
              color: "#FDE68A",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "1.5px",
            }}
          >
            EXPO KAMPUS 2027 • INSTITUT TEKNOLOGI SUMATERA
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 18px",
              borderRadius: "14px",
              background: "#F59E0B",
              color: "#0F172A",
              fontSize: "20px",
              fontWeight: 800,
            }}
          >
            ITERA
          </div>
        </div>

        {/* Center Main Title */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            maxWidth: "1040px",
          }}
        >
          <div
            style={{
              fontSize: "68px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-1.5px",
              color: "#FFFFFF",
            }}
          >
            ITERA Goes to School 2027
          </div>
          <div
            style={{
              fontSize: "34px",
              fontWeight: 700,
              lineHeight: 1.3,
              color: "#F59E0B",
            }}
          >
            41 Prodi, Kuis Minat &amp; Peta 3D Kampus
          </div>
          <div
            style={{
              fontSize: "24px",
              fontWeight: 400,
              lineHeight: 1.45,
              color: "#CBD5E1",
              maxWidth: "920px",
            }}
          >
            Panduan interaktif siswa SMA Kurikulum Merdeka: akreditasi terbaru,
            jadwal SNPMB 2027, sebaran UKT, direktori kating, dan 5 mini-game 3D.
          </div>
        </div>

        {/* Bottom Feature Pills & Brand URL */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.14)",
            paddingTop: "24px",
          }}
        >
          <div style={{ display: "flex", gap: "14px" }}>
            {[
              "41 Prodi S1 (FTI • FTIK • FS)",
              "Kuis Minat 18 Soal",
              "Peta 3D & 5 Mini-Game",
            ].map((pill) => (
              <div
                key={pill}
                style={{
                  display: "flex",
                  padding: "10px 18px",
                  borderRadius: "12px",
                  background: "rgba(255, 255, 255, 0.08)",
                  border: "1px solid rgba(255, 255, 255, 0.16)",
                  color: "#F8FAFC",
                  fontSize: "18px",
                  fontWeight: 600,
                }}
              >
                {pill}
              </div>
            ))}
          </div>

          <div
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color: "#FDE68A",
            }}
          >
            explore-itera.vercel.app
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
