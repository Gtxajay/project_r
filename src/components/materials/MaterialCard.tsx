import { isValidStoragePath } from "@/lib/storage/paths";
import type { ExamCategory, Material, MaterialType, ReviewStatus } from "@/types/subject";

interface MaterialCardProps {
  material: Material;
}

const TYPE_LABELS: Record<MaterialType, string> = {
  pdf: "PDF",
  notes: "Notes",
  questions: "Questions",
  video: "Video",
  other: "Resource",
};

const EXAM_LABELS: Record<ExamCategory, string> = {
  cat1: "CAT 1",
  cat2: "CAT 2",
  semester: "Semester Exam",
  unit: "Unit Material",
  preparation: "Preparation",
};

const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  reviewed: "Reviewed",
  unreviewed: "Unreviewed",
};

const REVIEW_STATUS_STYLES: Record<ReviewStatus, string> = {
  reviewed: "border-accent-border bg-accent text-primary",
  unreviewed: "border-border bg-background text-muted",
};

export function MaterialCard({ material }: MaterialCardProps) {
  const scopeLabel = material.unitNumber
    ? `Unit ${material.unitNumber} · ${EXAM_LABELS[material.examCategory]}`
    : EXAM_LABELS[material.examCategory];
  const hasValidPdf = isValidStoragePath(material.storagePath);
  const hasExternalUrl = Boolean(material.href);

  return (
    <article className="flex flex-col justify-between rounded-xl border border-border bg-surface p-6 transition hover:border-border-hover">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-accent px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
            {TYPE_LABELS[material.type]}
          </span>

          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${REVIEW_STATUS_STYLES[material.reviewStatus]}`}
          >
            {REVIEW_STATUS_LABELS[material.reviewStatus]}
          </span>
        </div>

        <p className="mt-4 text-xs font-medium uppercase tracking-wider text-muted">
          {scopeLabel}
        </p>

        <h3 className="mt-1.5 text-lg font-semibold text-foreground">
          {material.title}
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted">
          {material.description}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted">
        <span>
          {material.lastUpdated
            ? `Updated ${material.lastUpdated}`
            : "Awaiting verified file"}
        </span>

        {hasValidPdf || hasExternalUrl ? (
          <div className="flex flex-wrap items-center gap-3">
            {hasValidPdf && (
              <>
                <a
                  href={`/materials/${material.id}/file`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>View PDF</span>
                  <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={`/materials/${material.id}/file?download=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 font-semibold text-primary transition hover:border-border-hover hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>Download</span>
                  <span aria-hidden="true">↓</span>
                </a>
              </>
            )}

            {hasExternalUrl && (
              <a
                href={material.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md font-semibold text-primary underline decoration-border underline-offset-4 transition hover:text-primary-hover hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>External resource</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        ) : (
          <span className="font-medium text-muted">Not yet linked</span>
        )}
      </div>
    </article>
  );
}
