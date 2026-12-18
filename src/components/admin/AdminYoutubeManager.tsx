"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import {
  createYoutubeResourceAction,
  deleteYoutubeResourceAction,
  toggleYoutubePublicationAction,
  updateYoutubeResourceAction,
} from "@/app/admin/(protected)/youtube/actions";
import { Badge, Button, EmptyState, Toast } from "@/components/ui";
import type { AdminSubjectOption } from "@/lib/admin/materials";
import type { AdminYoutubeResourceItem } from "@/lib/admin/youtube";
import type { DbExamCategory, DbPublicationStatus } from "@/types/database";

interface AdminYoutubeManagerProps {
  resources: AdminYoutubeResourceItem[];
  subjects: AdminSubjectOption[];
}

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

export function AdminYoutubeManager({
  resources,
  subjects,
}: AdminYoutubeManagerProps) {
  const router = useRouter();
  const pendingRef = useRef(false);

  // Create form state
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "");
  const [unitId, setUnitId] = useState("");
  const [title, setTitle] = useState("");
  const [channel, setChannel] = useState("");
  const [href, setHref] = useState("");
  const [examCategory, setExamCategory] = useState<string>("");
  const [description, setDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "published" | "draft"
  >("all");

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSubjectId, setEditSubjectId] = useState("");
  const [editUnitId, setEditUnitId] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editChannel, setEditChannel] = useState("");
  const [editHref, setEditHref] = useState("");
  const [editExamCategory, setEditExamCategory] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Publish & delete state
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Feedback
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const selectedCreateUnits =
    subjects.find((s) => s.id === subjectId)?.units ?? [];
  const selectedEditUnits =
    subjects.find((s) => s.id === editSubjectId)?.units ?? [];

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredResources = resources.filter((item) => {
    if (statusFilter === "published" && item.publicationStatus !== "published") {
      return false;
    }
    if (statusFilter === "draft" && item.publicationStatus === "published") {
      return false;
    }
    if (
      normalizedSearch &&
      !`${item.title} ${item.channel ?? ""}`
        .toLowerCase()
        .includes(normalizedSearch)
    ) {
      return false;
    }
    if (subjectFilter !== "all" && item.subjectId !== subjectFilter) {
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
      const result = await createYoutubeResourceAction({
        subjectId,
        unitId: unitId || null,
        title,
        channel,
        description,
        examCategory: (examCategory || null) as DbExamCategory | null,
        href,
      });

      if (!result.ok) {
        setErrorMessage(result.error ?? "Unable to add YouTube resource.");
        return;
      }

      setSuccessMessage(result.message ?? "YouTube resource added.");
      setTitle("");
      setChannel("");
      setHref("");
      setUnitId("");
      setExamCategory("");
      setDescription("");
      router.refresh();
    } catch {
      setErrorMessage("Unexpected error while adding YouTube resource.");
    } finally {
      pendingRef.current = false;
      setIsCreating(false);
    }
  }

  function startEditing(item: AdminYoutubeResourceItem) {
    setConfirmDeleteId(null);
    setEditingId(item.id);
    setEditSubjectId(item.subjectId);
    setEditUnitId(item.unitId ?? "");
    setEditTitle(item.title);
    setEditChannel(item.channel ?? "");
    setEditHref(item.href);
    setEditExamCategory(item.examCategory ?? "");
    setEditDescription(item.description);
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  async function handleUpdate(
    event: FormEvent<HTMLFormElement>,
    item: AdminYoutubeResourceItem,
  ) {
    event.preventDefault();
    if (pendingRef.current || isSaving) return;

    pendingRef.current = true;
    setIsSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await updateYoutubeResourceAction(item.id, {
        subjectId: editSubjectId,
        unitId: editUnitId || null,
        title: editTitle,
        channel: editChannel,
        description: editDescription,
        examCategory: (editExamCategory || null) as DbExamCategory | null,
        href: editHref,
      });

      if (!result.ok) {
        setErrorMessage(result.error ?? "Unable to update YouTube resource.");
        return;
      }

      setSuccessMessage(result.message ?? "YouTube resource updated.");
      setEditingId(null);
      router.refresh();
    } catch {
      setErrorMessage("Unexpected error while updating YouTube resource.");
    } finally {
      pendingRef.current = false;
      setIsSaving(false);
    }
  }

  async function handleTogglePublication(item: AdminYoutubeResourceItem) {
    if (pendingRef.current || togglingId) return;

    pendingRef.current = true;
    setTogglingId(item.id);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await toggleYoutubePublicationAction(
        item.id,
        item.publicationStatus !== "published",
      );

      if (!result.ok) {
        setErrorMessage(
          result.error ?? "Unable to update publication status.",
        );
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

  async function handleDelete(item: AdminYoutubeResourceItem) {
    if (pendingRef.current || isDeleting) return;

    pendingRef.current = true;
    setIsDeleting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await deleteYoutubeResourceAction(item.id);

      if (!result.ok) {
        setErrorMessage(result.error ?? "Unable to delete YouTube resource.");
        return;
      }

      setSuccessMessage(result.message ?? "YouTube resource deleted.");
      setConfirmDeleteId(null);
      router.refresh();
    } catch {
      setErrorMessage("Unexpected error while deleting YouTube resource.");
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

      {/* Add YouTube Resource Form */}
      {subjects.length === 0 ? (
        <EmptyState
          title="No subjects found."
          description="Create a subject before adding YouTube resources."
        />
      ) : (
        <form
          onSubmit={handleCreate}
          noValidate
          className="space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
        >
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Add YouTube Resource
            </h2>
            <p className="mt-1 text-sm text-muted">
              Supports YouTube video links and playlist URLs. New resources
              start as draft until published.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="yt-subject"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Subject
              </label>
              <select
                id="yt-subject"
                value={subjectId}
                onChange={(event) => {
                  setSubjectId(event.target.value);
                  setUnitId("");
                }}
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              >
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name} (Sem {subject.semester})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="yt-unit"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Unit (optional)
              </label>
              <select
                id="yt-unit"
                value={unitId}
                onChange={(event) => setUnitId(event.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              >
                <option value="">Subject-wide</option>
                {selectedCreateUnits.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    Unit {unit.unitNumber}: {unit.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="yt-title"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Title
              </label>
              <input
                id="yt-title"
                type="text"
                required
                maxLength={200}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g., Normalization Complete Playlist"
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <div>
              <label
                htmlFor="yt-channel"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Channel (optional)
              </label>
              <input
                id="yt-channel"
                type="text"
                maxLength={120}
                value={channel}
                onChange={(event) => setChannel(event.target.value)}
                placeholder="e.g., Gate Smashers"
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="yt-url"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                YouTube URL (video or playlist)
              </label>
              <input
                id="yt-url"
                type="url"
                required
                value={href}
                onChange={(event) => setHref(event.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or /playlist?list=..."
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <div>
              <label
                htmlFor="yt-exam"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                Exam Category (optional)
              </label>
              <select
                id="yt-exam"
                value={examCategory}
                onChange={(event) => setExamCategory(event.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              >
                <option value="">General / Unspecified</option>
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

          <div>
            <label
              htmlFor="yt-description"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Description (optional)
            </label>
            <textarea
              id="yt-description"
              rows={2}
              maxLength={1000}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Brief note on what this video or playlist covers."
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={isCreating}
            >
              {isCreating ? "Adding..." : "Add YouTube Resource"}
            </Button>
          </div>
        </form>
      )}

      {/* Existing Resources List */}
      <section
        aria-labelledby="manage-youtube-heading"
        className="space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="manage-youtube-heading"
              className="text-xl font-bold tracking-tight text-foreground"
            >
              YouTube Resources ({filteredResources.length})
            </h2>
            <p className="mt-1 text-sm text-muted">
              Only published resources appear on public subject and unit pages.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="search"
              aria-label="Search YouTube resources"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search title or channel..."
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
            <select
              aria-label="Filter YouTube resources by subject"
              value={subjectFilter}
              onChange={(event) => setSubjectFilter(event.target.value)}
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              <option value="all">All subjects</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
            <div
              role="group"
              aria-label="Filter YouTube resources by status"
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

        {filteredResources.length > 0 ? (
          <div className="space-y-4">
            {filteredResources.map((item) => {
              const isEditing = editingId === item.id;

              return (
                <article
                  key={item.id}
                  className="rounded-xl border border-border bg-background p-5"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            PUBLICATION_BADGE_VARIANTS[item.publicationStatus]
                          }
                        >
                          {PUBLICATION_LABELS[item.publicationStatus]}
                        </Badge>
                        <Badge variant="accent">YouTube</Badge>
                        {item.examCategory && (
                          <Badge variant="neutral">
                            {EXAM_CATEGORY_LABELS[item.examCategory]}
                          </Badge>
                        )}
                      </div>

                      <h3 className="text-base font-semibold text-foreground">
                        {item.title}
                      </h3>

                      <p className="text-xs text-muted">
                        {item.subjectName} (Sem {item.subjectSemester})
                        {item.unitNumber !== null
                          ? ` · Unit ${item.unitNumber}`
                          : " · Subject-wide"}
                        {item.channel ? ` · ${item.channel}` : ""}
                      </p>

                      {item.description && !isEditing && (
                        <p className="text-sm text-muted">{item.description}</p>
                      )}

                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary underline decoration-border underline-offset-4 hover:text-primary-hover"
                      >
                        <span>{item.href}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>

                    {!isEditing && confirmDeleteId !== item.id && (
                      <div className="flex shrink-0 flex-wrap items-center gap-2 self-start">
                        <button
                          type="button"
                          onClick={() => handleTogglePublication(item)}
                          disabled={togglingId === item.id}
                          className={
                            item.publicationStatus === "published"
                              ? "rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:border-border-hover hover:bg-accent hover:text-primary disabled:opacity-50"
                              : "rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:opacity-50"
                          }
                        >
                          {togglingId === item.id
                            ? "Updating..."
                            : item.publicationStatus === "published"
                              ? "Unpublish"
                              : "Publish"}
                        </button>

                        <button
                          type="button"
                          onClick={() => startEditing(item)}
                          className="rounded-lg border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-primary transition hover:border-border-hover hover:bg-accent"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setConfirmDeleteId(item.id);
                            setErrorMessage(null);
                          }}
                          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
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
                            htmlFor={`edit-yt-subject-${item.id}`}
                            className="mb-1 block text-xs font-medium text-foreground"
                          >
                            Subject
                          </label>
                          <select
                            id={`edit-yt-subject-${item.id}`}
                            value={editSubjectId}
                            onChange={(event) => {
                              setEditSubjectId(event.target.value);
                              setEditUnitId("");
                            }}
                            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground"
                          >
                            {subjects.map((subject) => (
                              <option key={subject.id} value={subject.id}>
                                {subject.name} (Sem {subject.semester})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-yt-unit-${item.id}`}
                            className="mb-1 block text-xs font-medium text-foreground"
                          >
                            Unit
                          </label>
                          <select
                            id={`edit-yt-unit-${item.id}`}
                            value={editUnitId}
                            onChange={(event) =>
                              setEditUnitId(event.target.value)
                            }
                            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground"
                          >
                            <option value="">Subject-wide</option>
                            {selectedEditUnits.map((unit) => (
                              <option key={unit.id} value={unit.id}>
                                Unit {unit.unitNumber}: {unit.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`edit-yt-title-${item.id}`}
                            className="mb-1 block text-xs font-medium text-foreground"
                          >
                            Title
                          </label>
                          <input
                            id={`edit-yt-title-${item.id}`}
                            type="text"
                            required
                            maxLength={200}
                            value={editTitle}
                            onChange={(event) =>
                              setEditTitle(event.target.value)
                            }
                            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-yt-channel-${item.id}`}
                            className="mb-1 block text-xs font-medium text-foreground"
                          >
                            Channel
                          </label>
                          <input
                            id={`edit-yt-channel-${item.id}`}
                            type="text"
                            maxLength={120}
                            value={editChannel}
                            onChange={(event) =>
                              setEditChannel(event.target.value)
                            }
                            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`edit-yt-url-${item.id}`}
                            className="mb-1 block text-xs font-medium text-foreground"
                          >
                            YouTube URL
                          </label>
                          <input
                            id={`edit-yt-url-${item.id}`}
                            type="url"
                            required
                            value={editHref}
                            onChange={(event) =>
                              setEditHref(event.target.value)
                            }
                            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`edit-yt-exam-${item.id}`}
                            className="mb-1 block text-xs font-medium text-foreground"
                          >
                            Exam Category
                          </label>
                          <select
                            id={`edit-yt-exam-${item.id}`}
                            value={editExamCategory}
                            onChange={(event) =>
                              setEditExamCategory(event.target.value)
                            }
                            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground"
                          >
                            <option value="">General / Unspecified</option>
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
                          htmlFor={`edit-yt-desc-${item.id}`}
                          className="mb-1 block text-xs font-medium text-foreground"
                        >
                          Description
                        </label>
                        <textarea
                          id={`edit-yt-desc-${item.id}`}
                          rows={2}
                          maxLength={1000}
                          value={editDescription}
                          onChange={(event) =>
                            setEditDescription(event.target.value)
                          }
                          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground"
                        />
                      </div>

                      <div className="flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          disabled={isSaving}
                          className="rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-muted"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                        >
                          {isSaving ? "Saving..." : "Save changes"}
                        </button>
                      </div>
                    </form>
                  )}

                  {confirmDeleteId === item.id && (
                    <div
                      role="alertdialog"
                      aria-labelledby={`delete-yt-${item.id}`}
                      className="mt-4 flex flex-col justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center"
                    >
                      <p
                        id={`delete-yt-${item.id}`}
                        className="text-xs font-semibold text-red-900"
                      >
                        Delete &ldquo;{item.title}&rdquo;?
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={isDeleting}
                          className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          disabled={isDeleting}
                          className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                        >
                          {isDeleting ? "Deleting..." : "Confirm delete"}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title={
              resources.length === 0
                ? "No YouTube resources added yet."
                : "No YouTube resources match your filter."
            }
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
