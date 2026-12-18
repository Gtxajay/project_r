"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Badge, Button, EmptyState, Toast } from "@/components/ui";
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

type StatusChipFilter =
  | "all"
  | "needs_review"
  | "published"
  | "draft"
  | "pending_review";

function StatusPipeline({
  publicationStatus,
  reviewStatus,
}: {
  publicationStatus: DbPublicationStatus;
  reviewStatus: DbReviewStatus;
}) {
  const steps: { key: DbPublicationStatus; label: string }[] = [
    { key: "draft", label: "Draft" },
    { key: "pending_review", label: "Pending" },
    { key: "published", label: "Published" },
  ];

  return (
    <div className="space-y-1.5">
      <div className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-[11px]">
        {steps.map((step, index) => {
          const isCurrent = step.key === publicationStatus;
          return (
            <span key={step.key} className="inline-flex items-center gap-1">
              {index > 0 && (
                <span aria-hidden="true" className="text-border-hover">
                  →
                </span>
              )}
              <span
                className={
                  isCurrent
                    ? step.key === "published"
                      ? "font-bold text-emerald-700"
                      : step.key === "pending_review"
                        ? "font-bold text-amber-800"
                        : "font-bold text-foreground"
                    : "text-muted/60"
                }
              >
                {step.label}
              </span>
            </span>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant={reviewStatus === "reviewed" ? "accent" : "neutral"}>
          {reviewStatus === "reviewed" ? "Reviewed" : "Unreviewed"}
        </Badge>
      </div>
    </div>
  );
}

export function AdminMaterialManager({
  materials,
  subjects,
}: AdminMaterialManagerProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [examFilter, setExamFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusChipFilter>("all");

  // Active row menu & dialogs
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<AdminMaterialItem | null>(
    null,
  );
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
  const [confirmUnpublishItem, setConfirmUnpublishItem] =
    useState<AdminMaterialItem | null>(null);
  const [replacingItem, setReplacingItem] = useState<AdminMaterialItem | null>(
    null,
  );
  const [replacementFile, setReplacementFile] = useState<File | null>(null);
  const [isReplacingPdf, setIsReplacingPdf] = useState(false);
  const [confirmDeleteItem, setConfirmDeleteItem] =
    useState<AdminMaterialItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  const pendingRef = useRef(false);
  const modalRef = useRef<HTMLDivElement>(null);

  const needsReviewCount = materials.filter(
    (m) => m.reviewStatus === "unreviewed",
  ).length;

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
    if (statusFilter === "needs_review" && item.reviewStatus !== "unreviewed") {
      return false;
    }
    if (
      statusFilter !== "all" &&
      statusFilter !== "needs_review" &&
      item.publicationStatus !== statusFilter
    ) {
      return false;
    }
    return true;
  });

  const activeDialogOpen = Boolean(
    editingItem || replacingItem || confirmUnpublishItem || confirmDeleteItem,
  );

  // Close row dropdown menu on Escape or outside click
  useEffect(() => {
    if (!openMenuId) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenuId(null);
      }
    }

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      if (!target?.closest("[data-row-menu]")) {
        setOpenMenuId(null);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openMenuId]);

  // Focus trap & Escape for active modal/slide-over
  useEffect(() => {
    if (!activeDialogOpen) return;

    const container = modalRef.current;
    const focusables = container?.querySelectorAll<HTMLElement>(
      'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    );
    focusables?.[0]?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setEditingItem(null);
        setReplacingItem(null);
        setConfirmUnpublishItem(null);
        setConfirmDeleteItem(null);
        return;
      }

      if (event.key === "Tab" && focusables && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeDialogOpen]);

  function startEditing(item: AdminMaterialItem) {
    setOpenMenuId(null);
    setReplacingItem(null);
    setConfirmUnpublishItem(null);
    setConfirmDeleteItem(null);
    setEditingItem(item);
    setEditTitle(item.title);
    setEditDescription(item.description);
    setEditType(item.type);
    setEditExamCategory(item.examCategory);
    setEditReviewStatus(item.reviewStatus);
    setFeedbackError(null);
    setFeedbackSuccess(null);
  }

  function startReplacingPdf(item: AdminMaterialItem) {
    setOpenMenuId(null);
    setEditingItem(null);
    setConfirmUnpublishItem(null);
    setConfirmDeleteItem(null);
    setReplacingItem(item);
    setReplacementFile(null);
    setFeedbackError(null);
    setFeedbackSuccess(null);
  }

  function clearFilters() {
    setSearchQuery("");
    setSubjectFilter("all");
    setExamFilter("all");
    setStatusFilter("all");
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingItem || pendingRef.current || isSaving) return;

    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle || trimmedTitle.length > 200) {
      setFeedbackError("Title must be between 1 and 200 characters.");
      return;
    }

    if (
      editingItem.publicationStatus === "published" &&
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
      const response = await fetch(`/api/admin/materials/${editingItem.id}`, {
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
      setEditingItem(null);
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
      setConfirmUnpublishItem(null);
      router.refresh();
    } catch {
      setFeedbackError(`Network error while trying to ${action} material.`);
    } finally {
      pendingRef.current = false;
      setUpdatingPublicationId(null);
    }
  }

  async function handleReplacePdf(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      !replacingItem ||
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

      const response = await fetch(
        `/api/admin/materials/${replacingItem.id}/file`,
        {
          method: "PUT",
          body: formData,
        },
      );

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
          ? `Replaced PDF for "${replacingItem.title}". Note: ${payload.warning}`
          : `Replaced PDF for "${replacingItem.title}".`,
      );
      setReplacingItem(null);
      setReplacementFile(null);
      router.refresh();
    } catch {
      setFeedbackError("Network error while replacing PDF file.");
    } finally {
      pendingRef.current = false;
      setIsReplacingPdf(false);
    }
  }

  async function handleConfirmDelete() {
    if (
      !confirmDeleteItem ||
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
      const response = await fetch(
        `/api/admin/materials/${confirmDeleteItem.id}`,
        {
          method: "DELETE",
        },
      );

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
          ? `Deleted "${confirmDeleteItem.title}". Note: ${payload.warning}`
          : `Deleted "${confirmDeleteItem.title}".`,
      );
      setConfirmDeleteItem(null);
      router.refresh();
    } catch {
      setFeedbackError("Network error while deleting material.");
    } finally {
      pendingRef.current = false;
      setIsDeleting(false);
    }
  }

  function renderPrimaryAction(item: AdminMaterialItem) {
    if (item.publicationStatus === "published") {
      return (
        <button
          type="button"
          onClick={() => {
            setOpenMenuId(null);
            setConfirmUnpublishItem(item);
          }}
          disabled={updatingPublicationId === item.id}
          className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition hover:border-border-hover hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
        >
          {updatingPublicationId === item.id ? "Updating..." : "Unpublish"}
        </button>
      );
    }

    if (item.reviewStatus === "reviewed") {
      return (
        <button
          type="button"
          onClick={() => void handlePublicationToggle(item)}
          disabled={updatingPublicationId === item.id}
          className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
        >
          {updatingPublicationId === item.id ? "Publishing..." : "Publish"}
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => startEditing(item)}
        className="rounded-lg border border-accent-border bg-accent px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Edit &amp; review
      </button>
    );
  }

  function renderMoreMenu(item: AdminMaterialItem) {
    const isOpen = openMenuId === item.id;
    return (
      <div className="relative" data-row-menu>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-haspopup="menu"
          onClick={() => setOpenMenuId(isOpen ? null : item.id)}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:border-border-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span>More</span>
          <span aria-hidden="true">▾</span>
        </button>

        {isOpen && (
          <div
            role="menu"
            className="absolute right-0 z-30 mt-1.5 w-40 rounded-xl border border-border bg-surface py-1.5 shadow-md"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => startEditing(item)}
              className="block w-full px-3.5 py-2 text-left text-xs font-medium text-foreground transition hover:bg-surface-subtle hover:text-primary"
            >
              Edit metadata
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => startReplacingPdf(item)}
              className="block w-full px-3.5 py-2 text-left text-xs font-medium text-foreground transition hover:bg-surface-subtle hover:text-primary"
            >
              Replace PDF
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenMenuId(null);
                setConfirmDeleteItem(item);
              }}
              className="block w-full px-3.5 py-2 text-left text-xs font-semibold text-red-700 transition hover:bg-red-50"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <section
      aria-labelledby="manage-materials-heading"
      className="space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8"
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
            Review, edit metadata, publish, replace PDFs, or remove materials.
          </p>
        </div>

        <span
          title="Review status (Reviewed/Unreviewed) tracks verification. Publication status (Draft → Pending → Published) controls public visibility. Only Reviewed materials can be Published."
          className="inline-flex h-6 w-6 cursor-help items-center justify-center rounded-full border border-border bg-background text-xs font-bold text-muted"
        >
          ?
        </span>
      </div>

      {/* Status Filter Chips */}
      <div
        role="group"
        aria-label="Filter materials by status"
        className="flex flex-wrap items-center gap-2"
      >
        {(
          [
            { value: "all", label: "All" },
            {
              value: "needs_review",
              label: `Needs review (${needsReviewCount})`,
            },
            { value: "published", label: "Published" },
            { value: "draft", label: "Draft" },
            { value: "pending_review", label: "Pending" },
          ] as const
        ).map((chip) => {
          const active = statusFilter === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              aria-pressed={active}
              onClick={() => setStatusFilter(chip.value)}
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
          aria-live="polite"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {feedbackError}
        </div>
      )}

      {feedbackSuccess && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-accent-border bg-accent px-4 py-3 text-sm font-medium text-primary"
        >
          {feedbackSuccess}
        </div>
      )}

      {/* Search & Dropdown Filters */}
      <div className="grid gap-4 sm:grid-cols-3">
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
      </div>

      <p aria-live="polite" className="text-xs font-medium text-muted">
        Showing {filteredMaterials.length} of {materials.length}{" "}
        {materials.length === 1 ? "material" : "materials"}
      </p>

      {filteredMaterials.length > 0 ? (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-xl border border-border lg:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-border bg-background text-xs font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Subject / Unit</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface">
                {filteredMaterials.map((item) => (
                  <tr key={item.id} className="align-top hover:bg-background/60">
                    <td className="px-4 py-4">
                      <p className="font-semibold text-foreground">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {MATERIAL_TYPE_LABELS[item.type]} ·{" "}
                        {item.hasPdf ? "PDF attached" : "No PDF"}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-xs text-muted">
                      <p className="font-medium text-foreground">
                        {item.subjectName} (Sem {item.subjectSemester})
                      </p>
                      <p className="mt-0.5">
                        {item.unitNumber !== null
                          ? `Unit ${item.unitNumber}`
                          : "Subject-wide"}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-xs font-medium text-foreground">
                      {EXAM_CATEGORY_LABELS[item.examCategory]}
                    </td>

                    <td className="px-4 py-4">
                      <StatusPipeline
                        publicationStatus={item.publicationStatus}
                        reviewStatus={item.reviewStatus}
                      />
                    </td>

                    <td className="px-4 py-4 text-xs text-muted">
                      {item.lastUpdated ?? "—"}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {item.hasPdf && (
                          <a
                            href={`/api/admin/materials/${item.id}/file`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-primary transition hover:border-border-hover hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                          >
                            <span>View PDF</span>
                            <span aria-hidden="true">↗</span>
                          </a>
                        )}
                        {renderPrimaryAction(item)}
                        {renderMoreMenu(item)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile / Tablet Stacked Cards */}
          <div className="space-y-4 lg:hidden">
            {filteredMaterials.map((item) => (
              <article
                key={item.id}
                className="space-y-3 rounded-xl border border-border bg-background p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.subjectName} (Sem {item.subjectSemester}) ·{" "}
                      {item.unitNumber !== null
                        ? `Unit ${item.unitNumber}`
                        : "Subject-wide"}{" "}
                      · {EXAM_CATEGORY_LABELS[item.examCategory]}
                    </p>
                  </div>
                  <Badge variant="neutral">
                    {item.hasPdf ? "PDF" : "No PDF"}
                  </Badge>
                </div>

                <StatusPipeline
                  publicationStatus={item.publicationStatus}
                  reviewStatus={item.reviewStatus}
                />

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="text-xs text-muted">
                    {item.lastUpdated
                      ? `Updated ${item.lastUpdated}`
                      : "No update date"}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.hasPdf && (
                      <a
                        href={`/api/admin/materials/${item.id}/file`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-primary transition hover:border-border-hover hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        <span>View PDF</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                    {renderPrimaryAction(item)}
                    {renderMoreMenu(item)}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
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

      {/* Slide-over / Modal Layer */}
      {activeDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-foreground/40 backdrop-blur-xs">
          <div
            ref={modalRef}
            role={
              confirmUnpublishItem || confirmDeleteItem
                ? "alertdialog"
                : "dialog"
            }
            aria-modal="true"
            aria-labelledby="material-dialog-title"
            className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-border bg-surface p-6 shadow-xl"
          >
            {editingItem && (
              <form onSubmit={handleSave} noValidate className="space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <h3
                      id="material-dialog-title"
                      className="text-lg font-bold text-foreground"
                    >
                      Edit Material Metadata
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      {editingItem.subjectName} ·{" "}
                      {editingItem.hasPdf ? "PDF attached" : "No PDF"}
                    </p>
                    {editingItem.hasPdf && (
                      <a
                        href={`/api/admin/materials/${editingItem.id}/file`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary underline underline-offset-4 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        <span>View attached PDF</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    aria-label="Close modal"
                    className="rounded-lg p-1.5 text-muted hover:bg-surface-subtle hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="modal-edit-title"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Title
                  </label>
                  <input
                    id="modal-edit-title"
                    type="text"
                    required
                    maxLength={200}
                    value={editTitle}
                    onChange={(event) => setEditTitle(event.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="modal-edit-review"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Review status
                  </label>
                  <select
                    id="modal-edit-review"
                    value={editReviewStatus}
                    disabled={editingItem.publicationStatus === "published"}
                    onChange={(event) =>
                      setEditReviewStatus(event.target.value as DbReviewStatus)
                    }
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="unreviewed">Unreviewed</option>
                    <option value="reviewed">Reviewed</option>
                  </select>
                  {editingItem.publicationStatus === "published" && (
                    <p className="mt-1 text-xs text-muted">
                      Published materials must remain reviewed.
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="modal-edit-type"
                      className="mb-1.5 block text-xs font-medium text-foreground"
                    >
                      Material type
                    </label>
                    <select
                      id="modal-edit-type"
                      value={editType}
                      onChange={(event) =>
                        setEditType(event.target.value as DbMaterialType)
                      }
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                    >
                      {(
                        Object.keys(MATERIAL_TYPE_LABELS) as DbMaterialType[]
                      ).map((key) => (
                        <option key={key} value={key}>
                          {MATERIAL_TYPE_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="modal-edit-exam"
                      className="mb-1.5 block text-xs font-medium text-foreground"
                    >
                      Exam category
                    </label>
                    <select
                      id="modal-edit-exam"
                      value={editExamCategory}
                      onChange={(event) =>
                        setEditExamCategory(
                          event.target.value as DbExamCategory,
                        )
                      }
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                    >
                      {(
                        Object.keys(EXAM_CATEGORY_LABELS) as DbExamCategory[]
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
                    htmlFor="modal-edit-description"
                    className="mb-1.5 block text-xs font-medium text-foreground"
                  >
                    Description
                  </label>
                  <textarea
                    id="modal-edit-description"
                    rows={3}
                    maxLength={2000}
                    value={editDescription}
                    onChange={(event) => setEditDescription(event.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-border pt-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setEditingItem(null)}
                    disabled={isSaving}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    loading={isSaving}
                  >
                    {isSaving ? "Saving..." : "Save changes"}
                  </Button>
                </div>
              </form>
            )}

            {replacingItem && (
              <form
                onSubmit={handleReplacePdf}
                noValidate
                className="space-y-5"
              >
                <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <h3
                      id="material-dialog-title"
                      className="text-lg font-bold text-foreground"
                    >
                      Replace PDF File
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      {replacingItem.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplacingItem(null)}
                    aria-label="Close modal"
                    className="rounded-lg p-1.5 text-muted hover:bg-surface-subtle hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>

                <div className="rounded-xl border-2 border-dashed border-border bg-background p-5">
                  <label
                    htmlFor="modal-replace-pdf"
                    className="mb-2 block text-xs font-medium text-foreground"
                  >
                    Select replacement PDF (max 49 MB)
                  </label>
                  <input
                    id="modal-replace-pdf"
                    type="file"
                    accept=".pdf,application/pdf"
                    required
                    onChange={(event) =>
                      setReplacementFile(event.target.files?.[0] ?? null)
                    }
                    className="block w-full text-xs text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary"
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-border pt-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setReplacingItem(null)}
                    disabled={isReplacingPdf}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    loading={isReplacingPdf}
                  >
                    {isReplacingPdf ? "Replacing..." : "Upload replacement"}
                  </Button>
                </div>
              </form>
            )}

            {confirmUnpublishItem && (
              <div className="space-y-5">
                <div className="border-b border-border pb-4">
                  <h3
                    id="material-dialog-title"
                    className="text-lg font-bold text-foreground"
                  >
                    Unpublish Material
                  </h3>
                </div>
                <p className="text-sm leading-6 text-muted">
                  Unpublish &ldquo;{confirmUnpublishItem.title}&rdquo; back to
                  Draft? Students will no longer see it on public pages.
                </p>
                <div className="flex justify-end gap-3 border-t border-border pt-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setConfirmUnpublishItem(null)}
                    disabled={updatingPublicationId === confirmUnpublishItem.id}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    loading={updatingPublicationId === confirmUnpublishItem.id}
                    onClick={() =>
                      void handlePublicationToggle(confirmUnpublishItem)
                    }
                  >
                    Confirm unpublish
                  </Button>
                </div>
              </div>
            )}

            {confirmDeleteItem && (
              <div className="space-y-5">
                <div className="border-b border-border pb-4">
                  <h3
                    id="material-dialog-title"
                    className="text-lg font-bold text-red-800"
                  >
                    Delete Material
                  </h3>
                </div>
                <p className="text-sm leading-6 text-muted">
                  Permanently delete &ldquo;{confirmDeleteItem.title}&rdquo; and
                  any attached PDF from storage? This cannot be undone.
                </p>
                <div className="flex justify-end gap-3 border-t border-border pt-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setConfirmDeleteItem(null)}
                    disabled={isDeleting}
                  >
                    Cancel
                  </Button>
                  <button
                    type="button"
                    onClick={() => void handleConfirmDelete()}
                    disabled={isDeleting}
                    className="rounded-lg bg-red-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-800 disabled:opacity-60"
                  >
                    {isDeleting ? "Deleting..." : "Confirm delete"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      <Toast
        message={feedbackError ?? feedbackSuccess}
        variant={feedbackError ? "error" : "success"}
        onDismiss={() => {
          setFeedbackError(null);
          setFeedbackSuccess(null);
        }}
      />
    </section>
  );
}
