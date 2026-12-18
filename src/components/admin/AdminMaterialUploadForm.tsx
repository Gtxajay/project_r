"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Button, EmptyState } from "@/components/ui";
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
  const [file, setFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pendingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedSubject = subjects.find((s) => s.id === subjectId);
  const availableUnits = selectedSubject?.units ?? [];

  function handleSubjectChange(nextSubjectId: string) {
    setSubjectId(nextSubjectId);
    setUnitId("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pendingRef.current || isSubmitting) {
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedTitle = title.trim();
    if (!subjectId) {
      setErrorMessage("Please select a subject.");
      return;
    }

    if (!trimmedTitle || trimmedTitle.length > 200) {
      setErrorMessage("Title must be between 1 and 200 characters.");
      return;
    }

    if (!file) {
      setErrorMessage("Please select a PDF file to upload.");
      return;
    }

    if (file.size <= 0) {
      setErrorMessage("The selected PDF file is empty.");
      return;
    }

    if (file.size > MAX_PDF_BYTES) {
      setErrorMessage("The selected PDF exceeds the 49 MB limit.");
      return;
    }

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setErrorMessage("Only .pdf files (application/pdf) are allowed.");
      return;
    }

    pendingRef.current = true;
    setIsSubmitting(true);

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
      formData.append("file", file);

      const response = await fetch("/api/admin/materials", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        material?: { title: string };
      } | null;

      if (!response.ok) {
        setErrorMessage(
          payload?.error ?? "Unable to upload PDF material. Please try again.",
        );
        return;
      }

      setSuccessMessage(
        `Uploaded "${payload?.material?.title ?? trimmedTitle}" as draft (unreviewed).`,
      );
      setTitle("");
      setDescription("");
      setUnitId("");
      setFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      router.refresh();
    } catch {
      setErrorMessage("Network error while uploading PDF. Please try again.");
    } finally {
      pendingRef.current = false;
      setIsSubmitting(false);
    }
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
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <h2 className="text-lg font-bold text-foreground">
            Upload New Study Material PDF
          </h2>
          <p className="mt-1 text-xs text-muted">
            PDFs are stored privately and start as <strong>Draft</strong> +{" "}
            <strong>Unreviewed</strong>.
          </p>
        </div>
        <span
          title="New uploads are saved as Draft and Unreviewed. Mark them as Reviewed below before publishing to students."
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

      {successMessage && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-accent-border bg-accent px-4 py-3 text-sm font-medium text-primary"
        >
          {successMessage}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="material-subject"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Subject
          </label>
          <select
            id="material-subject"
            value={subjectId}
            onChange={(event) => handleSubjectChange(event.target.value)}
            required
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
          >
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name} (Sem {subject.semester}
                {subject.isPublished ? "" : " · Unpublished"})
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
            value={unitId}
            onChange={(event) => setUnitId(event.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
          >
            <option value="">Subject-wide (no specific unit)</option>
            {availableUnits.map((unit) => (
              <option key={unit.id} value={unit.id}>
                Unit {unit.unitNumber}: {unit.title}
              </option>
            ))}
          </select>
        </div>
      </div>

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
          type="text"
          required
          maxLength={200}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g., Unit 1 Lecture Notes"
          className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="material-type"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Material Type
          </label>
          <select
            id="material-type"
            value={type}
            onChange={(event) => setType(event.target.value as DbMaterialType)}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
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
            value={examCategory}
            onChange={(event) =>
              setExamCategory(event.target.value as DbExamCategory)
            }
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
          >
            {EXAM_CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="material-description"
            className="block text-sm font-medium text-foreground"
          >
            Description (optional)
          </label>
          <span className="text-xs text-muted">{description.length}/2000</span>
        </div>
        <textarea
          id="material-description"
          rows={3}
          maxLength={2000}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Brief summary of what this PDF covers."
          className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
      </div>

      {/* Drop Zone wrapping the exact same file input */}
      <div>
        <label
          htmlFor="material-pdf-file"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          PDF File
        </label>
        <div className="rounded-xl border-2 border-dashed border-border bg-background p-5 transition hover:border-border-hover">
          <input
            ref={fileInputRef}
            id="material-pdf-file"
            type="file"
            accept=".pdf,application/pdf"
            required
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            className="block w-full text-sm text-foreground file:mr-4 file:rounded-lg file:border-0 file:bg-accent file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-primary hover:file:bg-accent-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
          <p className="mt-2 text-xs text-muted">
            Accepted: <code>.pdf</code> (<code>application/pdf</code>) · Max
            size: 49 MB
            {file ? ` · Selected: ${file.name}` : ""}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={isSubmitting}
        >
          {isSubmitting ? "Uploading PDF..." : "Upload PDF Material"}
        </Button>
      </div>
    </form>
  );
}
