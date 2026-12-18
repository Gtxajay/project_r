import { ImageResponse } from "next/og";
import { getPublishedSubjectBySlug } from "@/lib/subjects/queries";

export const alt = "Project_R Subject Study Materials";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function SubjectOpenGraphImage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject: slug } = await params;
  const subject = await getPublishedSubjectBySlug(slug).catch(() => null);

  const title = subject ? subject.name : "Academic Subject";
  const category = subject ? subject.category : "CSE Department";
  const semester = subject
    ? `Semester ${subject.semester} · ${subject.academicYear}`
    : "Project_R";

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
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              backgroundColor: "#1E3A5F",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              fontSize: 32,
              fontWeight: 800,
            }}
          >
            R
          </div>
          <div style={{ fontSize: 30, fontWeight: 700, color: "#1E3A5F" }}>
            Project_R
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: "#1E3A5F",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            {category}
          </div>
          <div
            style={{
              fontSize: 58,
              fontWeight: 800,
              color: "#151D2E",
              lineHeight: 1.12,
            }}
          >
            {title}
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
          <span>{semester}</span>
          <span>CAT 1 · CAT 2 · Semester Exam</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
