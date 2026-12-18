"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import {
  createSubjectAction,
  deleteSubjectAction,
  toggleSubjectPublicationAction,
  updateSubjectAction,
} from "@/app/admin/(protected)/subjects/actions";
import { Badge, EmptyState, Toast } from "@/components/ui";
import type { AdminSubjectItem } from "@/lib/admin/subjects";

interface AdminSubjectManagerProps {
  subjects: AdminSubjectItem[];
}

export function AdminSubjectManager({ subjects }: AdminSubjectManagerProps) {
  const router = useRouter();
  const pendingRef = useRef(false);

  // Create form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("");
  const [semester, setSemester] = useState("3");
  const [academicYear, setAcademicYear] = useState("2026–27");
  const [description, setDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editSemester, setEditSemester] = useState("3");
  const [editAcademicYear, setEditAcademicYear] = useState("2026–27");
  const [editDescription, setEditDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "published" | "draft"
  >("all");

  // Publish & Delete state
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleteSlugInput, setDeleteSlugInput] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  // Shared feedback
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredSubjects = subjects.filter((item) => {
    if (statusFilter === "published" && !item.isPublished) return false;
    if (statusFilter === "draft" && item.isPublished) return false;
    if (
      normalizedSearch &&
      !`${item.name} ${item.slug} ${item.category}`
        .toLowerCase()
        .includes(normalizedSearch)
    ) {
      return false;
    }
    return true;
  });

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingRef.current || isCreating) return;

    pendingRef.current = true;
    setIsCreating(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await createSubjectAction({
        name,
        slug,
        category,
        semester: Number(semester),
        academicYear,
        description,
      });

      if (!result.ok) {
        setErrorMessage(result.error ?? "Unable to create subject.");
        return;
      }

      setSuccessMessage(result.message ?? "Subject created.");
      setName("");
      setSlug("");
      setCategory("");
      setSemester("3");
      setAcademicYear("2026–27");
      setDescription("");
      router.refresh();
    } catch {
      setErrorMessage("Unexpected error while creating subject.");
    } finally {
      pendingRef.current = false;
      setIsCreating(false);
    }
  }

  function startEditing(item: AdminSubjectItem) {
    setConfirmDeleteId(null);
    setDeleteSlugInput("");
    setEditingId(item.id);
    setEditName(item.name);
    setEditCategory(item.category);
    setEditSemester(String(item.semester));
    setEditAcademicYear(item.academicYear);
    setEditDescription(item.description);
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  async function handleUpdate(
    event: FormEvent<HTMLFormElement>,
    item: AdminSubjectItem,
  ) {
    event.preventDefault();
    if (pendingRef.current || isSaving) return;

    pendingRef.current = true;
    setIsSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await updateSubjectAction(item.id, {
        name: editName,
        category: editCategory,
        semester: Number(editSemester),
        academicYear: editAcademicYear,
        description: editDescription,
      });

      if (!result.ok) {
        setErrorMessage(result.error ?? "Unable to update subject.");
        return;
      }

      setSuccessMessage(result.message ?? "Subject updated.");
      setEditingId(null);
      router.refresh();
    } catch {
      setErrorMessage("Unexpected error while updating subject.");
    } finally {
      pendingRef.current = false;
      setIsSaving(false);
    }
  }

  async function handleTogglePublication(item: AdminSubjectItem) {
    if (pendingRef.current || togglingId) return;

    pendingRef.current = true;
    setTogglingId(item.id);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await toggleSubjectPublicationAction(
        item.id,
        !item.isPublished,
      );

      if (!result.ok) {
        setErrorMessage(result.error ?? "Unable to update publication status.");
        return;
      }

      setSuccessMessage(result.message ?? "Publication status updated.");
      router.refresh();
    } catch {
      setErrorMessage("Unexpected error while updating publication status.");
    } finally {
      pendingRef.current = false;
      setTogglingId(null);
    }
  }

  async function handleConfirmDelete(item: AdminSubjectItem) {
    if (pendingRef.current || isDeleting) return;

    if (deleteSlugInput.trim() !== item.slug) {
      setErrorMessage(`Type "${item.slug}" exactly to confirm deletion.`);
      return;
    }

    pendingRef.current = true;
    setIsDeleting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await deleteSubjectAction(item.id);

      if (!result.ok) {
        setErrorMessage(result.error ?? "Unable to delete subject.");
        return;
      }

      setSuccessMessage(result.message ?? "Subject deleted.");
      setConfirmDeleteId(null);
      setDeleteSlugInput("");
      router.refresh();
    } catch {
      setErrorMessage("Unexpected error while deleting subject.");
    } finally {
      pendingRef.current = false;
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-8">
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

      {/* Create Subject Form */}
      <form
        onSubmit={handleCreate}
        noValidate
        className="space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
      >
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Create Subject
          </h2>
          <p className="mt-1 text-sm text-muted">
            New subjects are created as unpublished (draft) until you publish
            them.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="create-subject-name"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Name
            </label>
            <input
              id="create-subject-name"
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g., Operating Systems"
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div>
            <label
              htmlFor="create-subject-slug"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Slug
            </label>
            <input
              id="create-subject-slug"
              type="text"
              required
              maxLength={60}
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="e.g., operating-systems"
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="create-subject-category"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Category
            </label>
            <input
              id="create-subject-category"
              type="text"
              required
              maxLength={100}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="e.g., Core Subject"
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div>
            <label
              htmlFor="create-subject-semester"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Semester (1–8)
            </label>
            <select
              id="create-subject-semester"
              value={semester}
              onChange={(event) => setSemester(event.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={String(sem)}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="create-subject-year"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Academic Year
            </label>
            <input
              id="create-subject-year"
              type="text"
              required
              value={academicYear}
              onChange={(event) => setAcademicYear(event.target.value)}
              placeholder="2026–27"
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="create-subject-description"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Description
          </label>
          <textarea
            id="create-subject-description"
            rows={2}
            maxLength={1000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Brief subject overview for students."
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div className="flex justify-end border-t border-border pt-4">
          <button
            type="submit"
            disabled={isCreating}
            className="inline-flex items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCreating ? "Creating..." : "Create Subject"}
          </button>
        </div>
      </form>

      {/* Subjects List */}
      <section
        aria-labelledby="manage-subjects-heading"
        className="space-y-4 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="manage-subjects-heading"
              className="text-xl font-bold tracking-tight text-foreground"
            >
              All Subjects ({filteredSubjects.length})
            </h2>
            <p className="mt-1 text-sm text-muted">
              Manage published and unpublished subjects. Slugs cannot be changed
              after creation.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="search"
              aria-label="Search subjects by name or slug"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search subjects..."
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
            <div
              role="group"
              aria-label="Filter subjects by status"
              className="flex flex-wrap gap-1.5"
            >
              {(
                [
                  { value: "all", label: "All" },
                  { value: "published", label: "Published" },
                  { value: "draft", label: "Draft" },
                ] as const
              ).map((chip) => {
                const active = statusFilter === chip.value;
                return (
                  <button
                    key={chip.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(chip.value)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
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
          </div>
        </div>

        {filteredSubjects.length > 0 ? (
          <div className="space-y-4">
            {filteredSubjects.map((item) => {
              const isEditing = editingId === item.id;
              const hasRelated =
                item.unitCount > 0 ||
                item.materialCount > 0 ||
                item.youtubeCount > 0;
              const canDelete = !item.isPublished && !hasRelated;

              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-border bg-background p-5"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={item.isPublished ? "success" : "neutral"}
                        >
                          {item.isPublished ? "Published" : "Unpublished"}
                        </Badge>
                        <Badge variant="accent">
                          Semester {item.semester}
                        </Badge>
                        <span className="text-xs font-medium text-muted">
                          {item.category} · {item.academicYear}
                        </span>
                      </div>

                      <h3 className="text-base font-semibold text-foreground">
                        {item.name}{" "}
                        <span className="font-mono text-xs font-normal text-muted">
                          /{item.slug}
                        </span>
                      </h3>

                      {item.description && !isEditing && (
                        <p className="text-sm text-muted">{item.description}</p>
                      )}

                      <p className="text-xs text-muted">
                        Units: {item.unitCount} · Materials:{" "}
                        {item.materialCount} · YouTube: {item.youtubeCount}
                      </p>
                    </div>

                    {!isEditing && confirmDeleteId !== item.id && (
                      <div className="flex shrink-0 flex-wrap items-center gap-2 self-start">
                        <Link
                          href={`/admin/subjects/${item.slug}/units`}
                          className="rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-primary transition hover:border-border-hover hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                          Manage units
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleTogglePublication(item)}
                          disabled={togglingId === item.id}
                          className={
                            item.isPublished
                              ? "rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:border-border-hover hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
                              : "rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
                          }
                        >
                          {togglingId === item.id
                            ? "Updating..."
                            : item.isPublished
                              ? "Unpublish"
                              : "Publish"}
                        </button>

                        <button
                          type="button"
                          onClick={() => startEditing(item)}
                          className="rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-primary transition hover:border-border-hover hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setConfirmDeleteId(item.id);
                            setDeleteSlugInput("");
                            setErrorMessage(null);
                          }}
                          disabled={!canDelete}
                          title={
                            item.isPublished
                              ? "Unpublish before deleting"
                              : hasRelated
                                ? "Remove related units, materials, and YouTube resources first"
                                : undefined
                          }
                          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

                  {isEditing && (
                    <form
                      onSubmit={(event) => handleUpdate(event, item)}
                      noValidate
                      className="mt-5 space-y-4 border-t border-border pt-5"
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`edit-name-${item.id}`}
                            className="mb-1 block text-xs font-medium text-foreground"
                          >
                            Name
                          </label>
                          <input
                            id={`edit-name-${item.id}`}
                            type="text"
                            required
                            maxLength={100}
                            value={editName}
                            onChange={(event) =>
                              setEditName(event.target.value)
                            }
                            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-slug-${item.id}`}
                            className="mb-1 block text-xs font-medium text-foreground"
                          >
                            Slug (read-only)
                          </label>
                          <input
                            id={`edit-slug-${item.id}`}
                            type="text"
                            value={item.slug}
                            readOnly
                            disabled
                            className="w-full cursor-not-allowed rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-muted"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                          <label
                            htmlFor={`edit-category-${item.id}`}
                            className="mb-1 block text-xs font-medium text-foreground"
                          >
                            Category
                          </label>
                          <input
                            id={`edit-category-${item.id}`}
                            type="text"
                            required
                            maxLength={100}
                            value={editCategory}
                            onChange={(event) =>
                              setEditCategory(event.target.value)
                            }
                            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-semester-${item.id}`}
                            className="mb-1 block text-xs font-medium text-foreground"
                          >
                            Semester
                          </label>
                          <select
                            id={`edit-semester-${item.id}`}
                            value={editSemester}
                            onChange={(event) =>
                              setEditSemester(event.target.value)
                            }
                            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                              <option key={sem} value={String(sem)}>
                                Semester {sem}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-year-${item.id}`}
                            className="mb-1 block text-xs font-medium text-foreground"
                          >
                            Academic Year
                          </label>
                          <input
                            id={`edit-year-${item.id}`}
                            type="text"
                            required
                            value={editAcademicYear}
                            onChange={(event) =>
                              setEditAcademicYear(event.target.value)
                            }
                            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                          />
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
                          maxLength={1000}
                          value={editDescription}
                          onChange={(event) =>
                            setEditDescription(event.target.value)
                          }
                          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                        />
                      </div>

                      <div className="flex flex-wrap justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          disabled={isSaving}
                          className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-muted transition hover:text-foreground"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
                        >
                          {isSaving ? "Saving..." : "Save changes"}
                        </button>
                      </div>
                    </form>
                  )}

                  {confirmDeleteId === item.id && (
                    <div
                      role="alertdialog"
                      aria-labelledby={`delete-subject-${item.id}`}
                      className="mt-5 space-y-3 rounded-lg border border-red-200 bg-red-50 p-4"
                    >
                      <p
                        id={`delete-subject-${item.id}`}
                        className="text-xs font-semibold text-red-900"
                      >
                        Type{" "}
                        <span className="font-mono">{item.slug}</span> to
                        permanently delete &ldquo;{item.name}&rdquo;:
                      </p>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <input
                          type="text"
                          value={deleteSlugInput}
                          onChange={(event) =>
                            setDeleteSlugInput(event.target.value)
                          }
                          placeholder={item.slug}
                          aria-label={`Confirm slug ${item.slug}`}
                          className="w-full rounded-lg border border-red-300 bg-surface px-3 py-1.5 font-mono text-xs text-foreground outline-none focus:border-red-600 sm:max-w-xs"
                        />

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              setDeleteSlugInput("");
                            }}
                            disabled={isDeleting}
                            className="rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(item)}
                            disabled={
                              isDeleting || deleteSlugInput.trim() !== item.slug
                            }
                            className="rounded-lg bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isDeleting ? "Deleting..." : "Confirm delete"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No subjects found."
            description="Create a subject above to start organizing units and study materials."
          />
        )}
      </section>
      <Toast
        message={errorMessage ?? successMessage}
        variant={errorMessage ? "error" : "success"}
        onDismiss={() => {
          setErrorMessage(null);
          setSuccessMessage(null);
        }}
      />
    </div>
  );
}
