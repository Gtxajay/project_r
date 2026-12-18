"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Badge, Button, EmptyState } from "@/components/ui";
import type {
  AdminMaterialItem,
  AdminSubjectOption,
} from "@/lib/admin/materials";
import type {
  DbExamCategory,
  DbMaterialType,
  DbPublicationStatus,
  DbReviewStatus,
} from "@/types/database";

interface AdminMaterialManagerProps {
  materials: AdminMaterialItem[];
  subjects: AdminSubjectOption[];
}

const MATERIAL_TYPE_LABELS: Record<DbMaterialType, string> = {
  pdf: "PDF",
  notes: "Notes",
  questions: "Important Questions",
  video: "Video",
  other: "Other Resource",
};

const EXAM_CATEGORY_LABELS: Record<DbExamCategory, string> = {
  cat1: "CAT 1",
  cat2: "CAT 2",
  semester: "Semester Exam",
  unit: "Unit Material",
  preparation: "Preparation Notes",
};

const PUBLICATION_LABELS: Record<DbPublicationStatus, string> = {
  draft: "Draft",
  pending_review: "Pending Review",
  published: "Published",
};

const PUBLICATION_BADGE_VARIANTS: Record<
  DbPublicationStatus,
  "neutral" | "warning" | "success"
> = {
  draft: "neutral",
  pending_review: "warning",
  published: "success",
};

export function AdminMaterialManager({
  materials,
  subjects,
}: AdminMaterialManagerProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [examFilter, setExamFilter] = useState("all");
  const [publicationFilter, setPublicationFilter] = useState("all");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editType, setEditType] = useState<DbMaterialType>("pdf");
  const [editExamCategory, setEditExamCategory] =
    useState<DbExamCategory>("unit");
  const [editReviewStatus, setEditReviewStatus] =
    useState<DbReviewStatus>("unreviewed");

  const [isSaving, setIsSaving] = useState(false);
  const [updatingPublicationId, setUpdatingPublicationId] = useState<
    string | null
  >(null);
  const [confirmUnpublishId, setConfirmUnpublishId] = useState<string | null>(
    null,
  );
  const [replacingId, setReplacingId] = useState<string | null>(null);
  const [replacementFile, setReplacementFile] = useState<File | null>(null);
  const [isReplacingPdf, setIsReplacingPdf] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const pendingRef = useRef(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredMaterials = materials.filter((item) => {
    if (
      normalizedSearch &&
      !item.title.toLowerCase().includes(normalizedSearch)
    ) {
      return false;
    }
    if (subjectFilter !== "all" && item.subjectId !== subjectFilter) {
      return false;
    }
    if (examFilter !== "all" && item.examCategory !== examFilter) {
      return false;
    }
    if (
      publicationFilter !== "all" &&
      item.publicationStatus !== publicationFilter
    ) {
      return false;
    }
    return true;
  });

  function startEditing(item: AdminMaterialItem) {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditDescription(item.description);
    setEditType(item.type);
    setEditExamCategory(item.examCategory);
    setEditReviewStatus(item.reviewStatus);
    setFeedbackError(null);
    setFeedbackSuccess(null);
  }

  function cancelEditing() {
    setEditingId(null);
    setFeedbackError(null);
  }

  function clearFilters() {
    setSearchQuery("");
    setSubjectFilter("all");
    setExamFilter("all");
    setPublicationFilter("all");
  }

  async function handleSave(
    event: FormEvent<HTMLFormElement>,
    item: AdminMaterialItem,
  ) {
    event.preventDefault();
    if (pendingRef.current || isSaving) return;

    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle || trimmedTitle.length > 200) {
      setFeedbackError("Title must be between 1 and 200 characters.");
      return;
    }

    if (
      item.publicationStatus === "published" &&
      editReviewStatus === "unreviewed"
    ) {
      setFeedbackError(
        "Published materials must remain reviewed until unpublished.",
      );
      return;
    }

    pendingRef.current = true;
    setIsSaving(true);
    setFeedbackError(null);
    setFeedbackSuccess(null);

    try {
      const response = await fetch(`/api/admin/materials/${item.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: trimmedTitle,
          description: editDescription.trim(),
          type: editType,
          examCategory: editExamCategory,
          reviewStatus: editReviewStatus,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        material?: { title: string };
      } | null;

      if (!response.ok) {
        setFeedbackError(
          payload?.error ?? "Unable to update material metadata.",
        );
        return;
      }

      setFeedbackSuccess(
        `Updated "${payload?.material?.title ?? trimmedTitle}".`,
      );
      setEditingId(null);
      router.refresh();
    } catch {
      setFeedbackError("Network error while saving material changes.");
    } finally {
      pendingRef.current = false;
      setIsSaving(false);
    }
  }

  async function handlePublicationToggle(item: AdminMaterialItem) {
    if (pendingRef.current || isSaving || updatingPublicationId) return;

    const action =
      item.publicationStatus === "published" ? "unpublish" : "publish";

    if (action === "publish" && item.reviewStatus !== "reviewed") {
      setFeedbackError("Only reviewed materials can be published.");
      return;
    }

    pendingRef.current = true;
    setUpdatingPublicationId(item.id);
    setFeedbackError(null);
    setFeedbackSuccess(null);

    try {
      const response = await fetch(
        `/api/admin/materials/${item.id}/publication`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ action }),
        },
      );

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        material?: { title: string };
      } | null;

      if (!response.ok) {
        setFeedbackError(
          payload?.error ?? `Unable to ${action} material. Please try again.`,
        );
        return;
      }

      setFeedbackSuccess(
        action === "publish"
          ? `Published "${payload?.material?.title ?? item.title}".`
          : `Unpublished "${payload?.material?.title ?? item.title}" to draft.`,
      );
      setConfirmUnpublishId(null);
      router.refresh();
    } catch {
      setFeedbackError(`Network error while trying to ${action} material.`);
    } finally {
      pendingRef.current = false;
      setUpdatingPublicationId(null);
    }
  }

  function startReplacingPdf(item: AdminMaterialItem) {
    setEditingId(null);
    setConfirmDeleteId(null);
    setReplacingId(item.id);
    setReplacementFile(null);
    setFeedbackError(null);
    setFeedbackSuccess(null);
  }

  function cancelReplacingPdf() {
    setReplacingId(null);
    setReplacementFile(null);
    setFeedbackError(null);
  }

  async function handleReplacePdf(
    event: FormEvent<HTMLFormElement>,
    item: AdminMaterialItem,
  ) {
    event.preventDefault();
    if (
      pendingRef.current ||
      isSaving ||
      updatingPublicationId ||
      isReplacingPdf ||
      isDeleting
    ) {
      return;
    }

    if (!replacementFile) {
      setFeedbackError("Please select a replacement PDF file.");
      return;
    }

    if (replacementFile.size <= 0) {
      setFeedbackError("The selected PDF file cannot be empty.");
      return;
    }

    if (replacementFile.size > 49 * 1024 * 1024) {
      setFeedbackError("The selected PDF exceeds the 49 MB limit.");
      return;
    }

    if (
      replacementFile.type !== "application/pdf" ||
      !replacementFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setFeedbackError("Only .pdf files (application/pdf) are allowed.");
      return;
    }

    pendingRef.current = true;
    setIsReplacingPdf(true);
    setFeedbackError(null);
    setFeedbackSuccess(null);

    try {
      const formData = new FormData();
      formData.append("file", replacementFile);

      const response = await fetch(`/api/admin/materials/${item.id}/file`, {
        method: "PUT",
        body: formData,
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        warning?: string;
      } | null;

      if (!response.ok) {
        setFeedbackError(
          payload?.error ?? "Unable to replace PDF file. Please try again.",
        );
        return;
      }

      setFeedbackSuccess(
        payload?.warning
          ? `Replaced PDF for "${item.title}". Note: ${payload.warning}`
          : `Replaced PDF for "${item.title}".`,
      );
      setReplacingId(null);
      setReplacementFile(null);
      router.refresh();
    } catch {
      setFeedbackError("Network error while replacing PDF file.");
    } finally {
      pendingRef.current = false;
      setIsReplacingPdf(false);
    }
  }

  async function handleConfirmDelete(item: AdminMaterialItem) {
    if (
      pendingRef.current ||
      isSaving ||
      updatingPublicationId ||
      isReplacingPdf ||
      isDeleting
    ) {
      return;
    }

    pendingRef.current = true;
    setIsDeleting(true);
    setFeedbackError(null);
    setFeedbackSuccess(null);

    try {
      const response = await fetch(`/api/admin/materials/${item.id}`, {
        method: "DELETE",
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        warning?: string;
      } | null;

      if (!response.ok) {
        setFeedbackError(
          payload?.error ?? "Unable to delete material. Please try again.",
        );
        return;
      }

      setFeedbackSuccess(
        payload?.warning
          ? `Deleted "${item.title}". Note: ${payload.warning}`
          : `Deleted "${item.title}".`,
      );
      setConfirmDeleteId(null);
      router.refresh();
    } catch {
      setFeedbackError("Network error while deleting material.");
    } finally {
      pendingRef.current = false;
      setIsDeleting(false);
    }
  }

  return (
    <section
      aria-labelledby="manage-materials-heading"
      className="space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="manage-materials-heading"
            className="text-2xl font-bold tracking-tight text-foreground"
          >
            Manage Materials
          </h2>
          <p className="mt-1 text-sm text-muted">
            Review, search, filter, and edit material metadata across all
            publication states.
          </p>
        </div>

        <span
          title="Review status (Reviewed/Unreviewed) tracks content verification. Publication status (Draft/Pending/Published) controls public visibility. Only Reviewed materials can be Published."
          className="inline-flex h-6 w-6 cursor-help items-center justify-center rounded-full border border-border bg-background text-xs font-bold text-muted"
        >
          ?
        </span>
      </div>

      {/* Status Filter Chips */}
      <div
        role="group"
        aria-label="Filter materials by publication status"
        className="flex flex-wrap items-center gap-2"
      >
        {(
          [
            { value: "all", label: "All" },
            { value: "published", label: "Published" },
            { value: "draft", label: "Draft" },
            { value: "pending_review", label: "Pending" },
          ] as const
        ).map((chip) => {
          const active = publicationFilter === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              aria-pressed={active}
              onClick={() => setPublicationFilter(chip.value)}
              className={`rounded-full border px-3.5 py-1 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                active
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-background text-foreground hover:border-border-hover hover:bg-accent hover:text-primary"
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      {feedbackError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {feedbackError}
        </div>
      )}

      {feedbackSuccess && (
        <div
          role="status"
          className="rounded-lg border border-accent-border bg-accent px-4 py-3 text-sm font-medium text-primary"
        >
          {feedbackSuccess}
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="admin-material-search"
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Search by title
          </label>
          <input
            id="admin-material-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search materials..."
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div>
          <label
            htmlFor="admin-filter-subject"
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Subject
          </label>
          <select
            id="admin-filter-subject"
            value={subjectFilter}
            onChange={(event) => setSubjectFilter(event.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
          >
            <option value="all">All subjects</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name} (Sem {subject.semester})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="admin-filter-exam"
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Exam category
          </label>
          <select
            id="admin-filter-exam"
            value={examFilter}
            onChange={(event) => setExamFilter(event.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
          >
            <option value="all">All exam categories</option>
            {(Object.keys(EXAM_CATEGORY_LABELS) as DbExamCategory[]).map(
              (key) => (
                <option key={key} value={key}>
                  {EXAM_CATEGORY_LABELS[key]}
                </option>
              ),
            )}
          </select>
        </div>

        <div>
          <label
            htmlFor="admin-filter-publication"
            className="mb-1.5 block text-xs font-medium text-foreground"
          >
            Publication status
          </label>
          <select
            id="admin-filter-publication"
            value={publicationFilter}
            onChange={(event) => setPublicationFilter(event.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
          >
            <option value="all">All statuses</option>
            {(
              Object.keys(PUBLICATION_LABELS) as DbPublicationStatus[]
            ).map((status) => (
              <option key={status} value={status}>
                {PUBLICATION_LABELS[status]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p aria-live="polite" className="text-xs font-medium text-muted">
        Showing {filteredMaterials.length} of {materials.length}{" "}
        {materials.length === 1 ? "material" : "materials"}
      </p>

      {filteredMaterials.length > 0 ? (
        <div className="space-y-4">
          {filteredMaterials.map((item) => {
            const isEditing = editingId === item.id;

            return (
              <article
                key={item.id}
                className="rounded-xl border border-border bg-background p-5"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex rounded-md bg-accent px-2 py-0.5 text-xs font-semibold uppercase text-primary">
                        {MATERIAL_TYPE_LABELS[item.type]}
                      </span>
                      <Badge
                        variant={
                          PUBLICATION_BADGE_VARIANTS[item.publicationStatus]
                        }
                      >
                        {PUBLICATION_LABELS[item.publicationStatus]}
                      </Badge>
                      <Badge
                        variant={
                          item.reviewStatus === "reviewed"
                            ? "accent"
                            : "neutral"
                        }
                      >
                        {item.reviewStatus === "reviewed"
                          ? "Reviewed"
                          : "Unreviewed"}
                      </Badge>
                      <Badge variant="neutral">
                        {item.hasPdf ? "PDF attached" : "No PDF"}
                      </Badge>
                    </div>

                    <h3 className="text-base font-semibold text-foreground">
                      {item.title}
                    </h3>

                    <p className="text-xs text-muted">
                      {item.subjectName} (Sem {item.subjectSemester})
                      {item.unitNumber !== null
                        ? ` · Unit ${item.unitNumber}`
                        : " · Subject-wide"}
                      {" · "}
                      {EXAM_CATEGORY_LABELS[item.examCategory]}
                      {item.lastUpdated ? ` · Updated ${item.lastUpdated}` : ""}
                    </p>

                    {item.description && !isEditing && (
                      <p className="pt-1 text-sm text-muted">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {!isEditing &&
                    replacingId !== item.id &&
                    confirmDeleteId !== item.id &&
                    confirmUnpublishId !== item.id && (
                      <div className="flex shrink-0 flex-wrap items-center gap-2 self-start">
                        <button
                          type="button"
                          onClick={() => {
                            if (item.publicationStatus === "published") {
                              setEditingId(null);
                              setReplacingId(null);
                              setConfirmDeleteId(null);
                              setConfirmUnpublishId(item.id);
                            } else {
                              void handlePublicationToggle(item);
                            }
                          }}
                          disabled={
                            updatingPublicationId === item.id ||
                            (item.publicationStatus !== "published" &&
                              item.reviewStatus !== "reviewed")
                          }
                          title={
                            item.publicationStatus !== "published" &&
                            item.reviewStatus !== "reviewed"
                              ? "Mark material as reviewed before publishing"
                              : undefined
                          }
                          className={
                            item.publicationStatus === "published"
                              ? "rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:border-border-hover hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
                              : "rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
                          }
                        >
                          {updatingPublicationId === item.id
                            ? item.publicationStatus === "published"
                              ? "Unpublishing..."
                              : "Publishing..."
                            : item.publicationStatus === "published"
                              ? "Unpublish"
                              : "Publish"}
                        </button>

                        <button
                          type="button"
                          onClick={() => startEditing(item)}
                          className="rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-primary transition hover:border-border-hover hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                          Edit metadata
                        </button>

                        <button
                          type="button"
                          onClick={() => startReplacingPdf(item)}
                          className="rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:border-border-hover hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                          Replace PDF
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setReplacingId(null);
                            setConfirmDeleteId(item.id);
                            setFeedbackError(null);
                          }}
                          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                </div>

                {replacingId === item.id && (
                  <form
                    onSubmit={(event) => handleReplacePdf(event, item)}
                    noValidate
                    className="mt-5 space-y-4 border-t border-border pt-5"
                  >
                    <div>
                      <label
                        htmlFor={`replace-pdf-${item.id}`}
                        className="mb-1.5 block text-xs font-medium text-foreground"
                      >
                        Select replacement PDF (max 49 MB)
                      </label>
                      <input
                        id={`replace-pdf-${item.id}`}
                        type="file"
                        accept=".pdf,application/pdf"
                        required
                        onChange={(event) =>
                          setReplacementFile(event.target.files?.[0] ?? null)
                        }
                        className="block w-full rounded-lg border border-border bg-surface px-3 py-2 text-xs text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary hover:file:bg-accent-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={cancelReplacingPdf}
                        disabled={isReplacingPdf}
                        className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-muted transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isReplacingPdf}
                        className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isReplacingPdf ? "Replacing..." : "Upload replacement"}
                      </button>
                    </div>
                  </form>
                )}

                {confirmUnpublishId === item.id && (
                  <div
                    role="alertdialog"
                    aria-labelledby={`unpublish-confirm-${item.id}`}
                    className="mt-5 flex flex-col justify-between gap-4 rounded-lg border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center"
                  >
                    <p
                      id={`unpublish-confirm-${item.id}`}
                      className="text-xs font-semibold text-amber-900"
                    >
                      Unpublish &ldquo;{item.title}&rdquo; back to Draft? Students
                      will no longer see it on public pages.
                    </p>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmUnpublishId(null)}
                        disabled={updatingPublicationId === item.id}
                        className="rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePublicationToggle(item)}
                        disabled={updatingPublicationId === item.id}
                        className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                      >
                        {updatingPublicationId === item.id
                          ? "Unpublishing..."
                          : "Confirm unpublish"}
                      </button>
                    </div>
                  </div>
                )}

                {confirmDeleteId === item.id && (
                  <div
                    role="alertdialog"
                    aria-labelledby={`delete-confirm-title-${item.id}`}
                    className="mt-5 flex flex-col justify-between gap-4 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p
                        id={`delete-confirm-title-${item.id}`}
                        className="text-xs font-semibold text-red-900"
                      >
                        Delete &ldquo;{item.title}&rdquo;?
                      </p>
                      <p className="mt-0.5 text-xs text-red-800">
                        This permanently removes the material record and any
                        attached PDF from storage.
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={isDeleting}
                        className="rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(item)}
                        disabled={isDeleting}
                        className="rounded-lg bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isDeleting ? "Deleting..." : "Confirm delete"}
                      </button>
                    </div>
                  </div>
                )}

                {isEditing && (
                  <form
                    onSubmit={(event) => handleSave(event, item)}
                    noValidate
                    className="mt-5 space-y-4 border-t border-border pt-5"
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`edit-title-${item.id}`}
                          className="mb-1 block text-xs font-medium text-foreground"
                        >
                          Title
                        </label>
                        <input
                          id={`edit-title-${item.id}`}
                          type="text"
                          required
                          maxLength={200}
                          value={editTitle}
                          onChange={(event) => setEditTitle(event.target.value)}
                          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-review-${item.id}`}
                          className="mb-1 block text-xs font-medium text-foreground"
                        >
                          Review status
                        </label>
                        <select
                          id={`edit-review-${item.id}`}
                          value={editReviewStatus}
                          disabled={item.publicationStatus === "published"}
                          onChange={(event) =>
                            setEditReviewStatus(
                              event.target.value as DbReviewStatus,
                            )
                          }
                          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <option value="unreviewed">Unreviewed</option>
                          <option value="reviewed">Reviewed</option>
                        </select>
                        {item.publicationStatus === "published" && (
                          <p className="mt-1 text-xs text-muted">
                            Published materials must remain reviewed.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`edit-type-${item.id}`}
                          className="mb-1 block text-xs font-medium text-foreground"
                        >
                          Material type
                        </label>
                        <select
                          id={`edit-type-${item.id}`}
                          value={editType}
                          onChange={(event) =>
                            setEditType(event.target.value as DbMaterialType)
                          }
                          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                        >
                          {(
                            Object.keys(
                              MATERIAL_TYPE_LABELS,
                            ) as DbMaterialType[]
                          ).map((key) => (
                            <option key={key} value={key}>
                              {MATERIAL_TYPE_LABELS[key]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`edit-exam-${item.id}`}
                          className="mb-1 block text-xs font-medium text-foreground"
                        >
                          Exam category
                        </label>
                        <select
                          id={`edit-exam-${item.id}`}
                          value={editExamCategory}
                          onChange={(event) =>
                            setEditExamCategory(
                              event.target.value as DbExamCategory,
                            )
                          }
                          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                        >
                          {(
                            Object.keys(
                              EXAM_CATEGORY_LABELS,
                            ) as DbExamCategory[]
                          ).map((key) => (
                            <option key={key} value={key}>
                              {EXAM_CATEGORY_LABELS[key]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`edit-description-${item.id}`}
                        className="mb-1 block text-xs font-medium text-foreground"
                      >
                        Description
                      </label>
                      <textarea
                        id={`edit-description-${item.id}`}
                        rows={2}
                        maxLength={2000}
                        value={editDescription}
                        onChange={(event) =>
                          setEditDescription(event.target.value)
                        }
                        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={cancelEditing}
                        disabled={isSaving}
                        className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-muted transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isSaving ? "Saving..." : "Save changes"}
                      </button>
                    </div>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title={
            materials.length === 0
              ? "No study materials have been uploaded yet."
              : "No materials match the current search or filters."
          }
          action={
            materials.length > 0 ? (
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      )}
    </section>
  );
}
