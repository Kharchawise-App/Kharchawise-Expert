import { ImageResponse } from "next/og";

export const alt = "KharchaWise Experts — book a verified Chartered Accountant";
export const size = { width: 1200, height: 630 };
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
          background: "#f4f0e7",
          color: "#17211c",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "#1c4536",
              color: "#f4f0e7",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            K
          </div>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 600 }}>KharchaWise Experts</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 900 }}>
          <div style={{ display: "flex", fontSize: 68, lineHeight: 1.05, fontWeight: 560 }}>
            Book an accountant whose documents have been reviewed.
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#4e5752" }}>
            CAs, tax consultants, auditors, and bookkeepers. Fees shown before you request a time.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
