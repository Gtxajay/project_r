"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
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
      <div className="rounded-xl border border-border bg-surface p-6 text-sm text-muted">
        No subjects found in the database. Create a subject before uploading
        study materials.
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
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
        <label
          htmlFor="material-title"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Title
        </label>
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
        <label
          htmlFor="material-description"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Description (optional)
        </label>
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

      <div>
        <label
          htmlFor="material-pdf-file"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          PDF File (max 49 MB)
        </label>
        <input
          ref={fileInputRef}
          id="material-pdf-file"
          type="file"
          accept=".pdf,application/pdf"
          required
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="block w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground file:mr-4 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary hover:file:bg-accent-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
        <p className="mt-1.5 text-xs text-muted">
          New materials are saved as <strong>draft</strong> and{" "}
          <strong>unreviewed</strong>. Publishing is handled separately.
        </p>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Uploading PDF..." : "Upload PDF Material"}
        </button>
      </div>
    </form>
  );
}
