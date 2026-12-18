"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Badge, Button, EmptyState } from "@/components/ui";
import type { AdminSubjectOption } from "@/lib/admin/materials";
import type { DbExamCategory, DbMaterialType } from "@/types/database";

interface AdminMaterialUploadFormProps {
  subjects: AdminSubjectOption[];
}

const MAX_PDF_BYTES = 49 * 1024 * 1024;

const MATERIAL_TYPE_OPTIONS: { value: DbMaterialType; label: string }[] = [
  { value: "pdf", label: "PDF" },
  { value: "notes", label: "Notes" },
  { value: "questions", label: "Important Questions" },
  { value: "other", label: "Other Resource" },
];

const EXAM_CATEGORY_OPTIONS: { value: DbExamCategory; label: string }[] = [
  { value: "cat1", label: "CAT 1" },
  { value: "cat2", label: "CAT 2" },
  { value: "semester", label: "Semester Exam" },
  { value: "unit", label: "Unit Material" },
  { value: "preparation", label: "Preparation Notes" },
];

export function AdminMaterialUploadForm({
  subjects,
}: AdminMaterialUploadFormProps) {
  const router = useRouter();
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "");
  const [unitId, setUnitId] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<DbMaterialType>("pdf");
  const [examCategory, setExamCategory] = useState<DbExamCategory>("unit");
  const [description, setDescription] = useState("");
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    title: string;
    mode: "draft" | "published";
    subjectSlug?: string;
    subjectName?: string;
  } | null>(null);
  const [submittingMode, setSubmittingMode] = useState<
    "draft" | "publish" | null
  >(null);

  const pendingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedSubject = subjects.find((s) => s.id === subjectId);
  const availableUnits = selectedSubject?.units ?? [];

  function handleSubjectChange(nextSubjectId: string) {
    setSubjectId(nextSubjectId);
    setUnitId("");
  }

  async function submitMaterial(mode: "draft" | "publish") {
    if (pendingRef.current || submittingMode !== null) {
      return;
    }

    setErrorMessage(null);
    setSuccessInfo(null);

    const trimmedTitle = title.trim();
    if (!subjectId) {
      setErrorMessage("Please select a subject.");
      return;
    }

    if (!trimmedTitle || trimmedTitle.length > 200) {
      setErrorMessage("Title must be between 1 and 200 characters.");
      return;
    }

    const activeFile = fileInputRef.current?.files?.[0] ?? null;
    if (!activeFile) {
      setSelectedFileName(null);
      setErrorMessage("Please select a PDF file to upload.");
      return;
    }

    if (activeFile.size <= 0) {
      setErrorMessage("The selected PDF file is empty.");
      return;
    }

    if (activeFile.size > MAX_PDF_BYTES) {
      setErrorMessage("The selected PDF exceeds the 49 MB limit.");
      return;
    }

    if (
      activeFile.type !== "application/pdf" ||
      !activeFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setErrorMessage("Only .pdf files (application/pdf) are allowed.");
      return;
    }

    pendingRef.current = true;
    setSubmittingMode(mode);

    try {
      const formData = new FormData();
      formData.append("subjectId", subjectId);
      if (unitId) {
        formData.append("unitId", unitId);
      }
      formData.append("title", trimmedTitle);
      formData.append("description", description.trim());
      formData.append("type", type);
      formData.append("examCategory", examCategory);
      formData.append("intent", mode);
      formData.append("file", activeFile);

      const response = await fetch("/api/admin/materials", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        material?: {
          title: string;
          subjectSlug?: string;
          subjectName?: string;
        };
      } | null;

      if (!response.ok) {
        if (response.status === 413) {
          setErrorMessage(
            "The uploaded PDF exceeds the server upload size limit.",
          );
          return;
        }
        setErrorMessage(
          payload?.error ??
            `Unable to upload PDF material (HTTP ${response.status}). Please try again.`,
        );
        return;
      }

      if (mode === "publish") {
        setSuccessInfo({
          title: payload?.material?.title ?? trimmedTitle,
          mode: "published",
          subjectSlug: payload?.material?.subjectSlug,
          subjectName: payload?.material?.subjectName,
        });
      } else {
        setSuccessInfo({
          title: payload?.material?.title ?? trimmedTitle,
          mode: "draft",
        });
      }

      // Reset fields and DOM file input ONLY after success.
      setTitle("");
      setDescription("");
      setUnitId("");
      setSelectedFileName(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      router.refresh();
    } catch {
      setErrorMessage(
        "Network error while uploading PDF. Please check your connection and try again.",
      );
    } finally {
      pendingRef.current = false;
      setSubmittingMode(null);
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitMaterial("publish");
  }

  if (subjects.length === 0) {
    return (
      <EmptyState
        title="No subjects available yet."
        description="Create a subject first before uploading PDF study materials."
      />
    );
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <h2 className="text-lg font-bold text-foreground">
            Upload Study Material PDF
          </h2>
          <p className="mt-1 text-xs text-muted">
            PDFs are stored privately. Choose whether to save as Draft or
            publish immediately.
          </p>
        </div>
        <span
          title="Save as draft keeps the file private until published. Upload & publish marks it Reviewed and makes it live immediately."
          className="inline-flex h-6 w-6 cursor-help items-center justify-center rounded-full border border-border bg-background text-xs font-bold text-muted"
        >
          ?
        </span>
      </div>

      {errorMessage && (
        <div
          role="alert"
          aria-live="polite"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {errorMessage}
        </div>
      )}

      {successInfo && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-accent-border bg-accent px-4 py-3 text-sm font-medium text-primary"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span>&ldquo;{successInfo.title}&rdquo;</span>
            <Badge
              variant={
                successInfo.mode === "published" ? "success" : "neutral"
              }
            >
              {successInfo.mode === "published" ? "Published" : "Draft"}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            {successInfo.mode === "published" && successInfo.subjectSlug && (
              <Link
                href={`/subjects/${successInfo.subjectSlug}`}
                className="underline underline-offset-4 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                View on {successInfo.subjectName ?? "subject page"} →
              </Link>
            )}
            <a
              href="#manage-materials-heading"
              className="underline underline-offset-4 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              View in list ↓
            </a>
          </div>
        </div>
      )}

      {/* Section 1: Subject & Classification */}
      <fieldset className="space-y-4">
        <legend className="text-xs font-semibold uppercase tracking-wider text-primary">
          1. Subject &amp; Classification
        </legend>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="material-subject"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Subject
            </label>
            <select
              id="material-subject"
              name="subjectId"
              value={subjectId}
              onChange={(event) => handleSubjectChange(event.target.value)}
              required
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name} (Sem {subject.semester}
                  {subject.isPublished ? "" : " · Draft"})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="material-unit"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Unit (optional)
            </label>
            <select
              id="material-unit"
              name="unitId"
              value={unitId}
              onChange={(event) => setUnitId(event.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              <option value="">Subject-wide</option>
              {availableUnits.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  Unit {unit.unitNumber}: {unit.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="material-type"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Material Type
            </label>
            <select
              id="material-type"
              name="type"
              value={type}
              onChange={(event) => setType(event.target.value as DbMaterialType)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              {MATERIAL_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="material-exam-category"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Exam Category
            </label>
            <select
              id="material-exam-category"
              name="examCategory"
              value={examCategory}
              onChange={(event) =>
                setExamCategory(event.target.value as DbExamCategory)
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              {EXAM_CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </fieldset>

      {/* Section 2: Material Details */}
      <fieldset className="space-y-4 border-t border-border pt-5">
        <legend className="text-xs font-semibold uppercase tracking-wider text-primary">
          2. Material Details
        </legend>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="material-title"
              className="block text-sm font-medium text-foreground"
            >
              Title
            </label>
            <span className="text-xs text-muted">{title.length}/200</span>
          </div>
          <input
            id="material-title"
            name="title"
            type="text"
            required
            maxLength={200}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g., Unit 1 Lecture Notes"
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="material-description"
              className="block text-sm font-medium text-foreground"
            >
              Description (optional)
            </label>
            <span className="text-xs text-muted">
              {description.length}/2000
            </span>
          </div>
          <textarea
            id="material-description"
            name="description"
            rows={2}
            maxLength={2000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Brief summary of what this PDF covers."
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </div>
      </fieldset>

      {/* Section 3: PDF File */}
      <fieldset className="space-y-3 border-t border-border pt-5">
        <legend className="text-xs font-semibold uppercase tracking-wider text-primary">
          3. PDF Attachment
        </legend>

        <label htmlFor="material-pdf-file" className="sr-only">
          PDF File
        </label>
        <div className="rounded-xl border-2 border-dashed border-border bg-background p-5 transition hover:border-border-hover">
          <input
            ref={fileInputRef}
            id="material-pdf-file"
            name="file"
            type="file"
            accept=".pdf,application/pdf"
            required
            onChange={(event) =>
              setSelectedFileName(
                event.currentTarget.files?.[0]?.name ?? null,
              )
            }
            className="block w-full text-sm text-foreground file:mr-4 file:rounded-lg file:border-0 file:bg-accent file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-primary hover:file:bg-accent-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
          <p className="mt-2 text-xs text-muted">
            Accepted: <code>.pdf</code> (<code>application/pdf</code>) · Max
            size: 49 MB
            {selectedFileName ? ` · Selected: ${selectedFileName}` : ""}
          </p>
        </div>
      </fieldset>

      {/* Two Submit Options */}
      <div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
        <div className="flex flex-col justify-between gap-2 rounded-xl border border-border bg-background p-4">
          <p className="text-xs leading-5 text-muted">
            Uploads to private storage and saves as Draft (Unreviewed) for later
            editing.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="md"
            loading={submittingMode === "draft"}
            disabled={submittingMode !== null}
            onClick={() => void submitMaterial("draft")}
            className="w-full"
          >
            {submittingMode === "draft" ? "Saving draft..." : "Save as draft"}
          </Button>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-xl border border-accent-border bg-accent/40 p-4">
          <p className="text-xs leading-5 text-foreground">
            Uploads to private storage, marks Reviewed, and publishes live to
            students immediately.
          </p>
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={submittingMode === "publish"}
            disabled={submittingMode !== null}
            className="w-full"
          >
            {submittingMode === "publish"
              ? "Uploading & publishing..."
              : "Upload & publish"}
          </Button>
        </div>
      </div>
    </form>
  );
}
