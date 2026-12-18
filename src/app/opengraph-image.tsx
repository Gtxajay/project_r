import { ImageResponse } from "next/og";

export const alt = "Project_R — Academic Study-Material Hub";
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
          backgroundColor: "#FAF9F6",
          padding: "64px 72px",
          fontFamily: "sans-serif",
          borderTop: "12px solid #1E3A5F",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              backgroundColor: "#1E3A5F",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              fontSize: 36,
              fontWeight: 800,
            }}
          >
            R
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 700,
              color: "#1E3A5F",
              display: "flex",
            }}
          >
            <span>Project</span>
            <span style={{ color: "#1D4ED8" }}>_R</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: "#1E3A5F",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            CSE Department · Academic Resource Hub
          </div>
          <div
            style={{
              fontSize: 60,
              fontWeight: 800,
              color: "#151D2E",
              lineHeight: 1.1,
            }}
          >
            Structured notes, exam tracks, and verified PDFs.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            color: "#526074",
            borderTop: "2px solid #E4E2DC",
            paddingTop: "24px",
          }}
        >
          <span>CAT 1 · CAT 2 · Semester Exam</span>
          <span>Units 1–5</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
