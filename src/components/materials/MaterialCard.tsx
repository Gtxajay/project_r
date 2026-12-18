import { Badge, buttonClasses } from "@/components/ui";
import { isValidStoragePath } from "@/lib/storage/paths";
import type { ExamCategory, Material, MaterialType } from "@/types/subject";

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

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function isRecentlyUpdated(lastUpdated?: string): boolean {
  if (!lastUpdated) return false;
  const parsed = Date.parse(lastUpdated);
  if (Number.isNaN(parsed)) return false;
  const diff = Date.now() - parsed;
  return diff >= 0 && diff <= SEVEN_DAYS_MS;
}

export function MaterialCard({ material }: MaterialCardProps) {
  const scopeLabel = material.unitNumber
    ? `Unit ${material.unitNumber} · ${EXAM_LABELS[material.examCategory]}`
    : EXAM_LABELS[material.examCategory];
  const hasValidPdf = isValidStoragePath(material.storagePath);
  const hasExternalUrl = Boolean(material.href);
  const isNew = isRecentlyUpdated(material.lastUpdated);

  return (
    <article className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface p-6 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-border-hover hover:shadow-sm">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[3px] bg-primary/80"
      />

      <div className="pt-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-md bg-accent px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
            {TYPE_LABELS[material.type]}
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            {isNew && <Badge variant="success">New</Badge>}
            {material.reviewStatus === "reviewed" && (
              <Badge variant="accent">Reviewed</Badge>
            )}
          </div>
        </div>

        <p className="mt-4 text-xs font-medium uppercase tracking-wider text-muted">
          {scopeLabel}
        </p>

        <h3 className="mt-1.5 text-lg font-semibold text-foreground">
          {material.title}
        </h3>

        {material.description && (
          <p className="mt-2 text-sm leading-6 text-muted">
            {material.description}
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted">
        <span>
          {material.lastUpdated
            ? `Updated ${material.lastUpdated}`
            : "Awaiting verified file"}
        </span>

        {hasValidPdf || hasExternalUrl ? (
          <div className="flex flex-wrap items-center gap-2.5">
            {hasValidPdf && (
              <>
                <a
                  href={`/materials/${material.id}/file`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses({ variant: "primary", size: "sm" })}
                >
                  <span>View PDF</span>
                  <span aria-hidden="true">↗</span>
                </a>
                <a
                  href={`/materials/${material.id}/file?download=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses({ variant: "secondary", size: "sm" })}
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
