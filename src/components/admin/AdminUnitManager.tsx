"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import {
  createUnitAction,
  deleteUnitAction,
  updateUnitAction,
  type UnitFieldName,
} from "@/app/admin/(protected)/subjects/[slug]/units/actions";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FieldError,
  Input,
  Label,
  Toast,
} from "@/components/ui";
import { EXAM_COVERAGE } from "@/data/subjects";
import type { AdminSubjectSummary, AdminUnitItem } from "@/lib/admin/units";

interface AdminUnitManagerProps {
  subject: AdminSubjectSummary;
  units: AdminUnitItem[];
}

const ALL_UNIT_NUMBERS = [1, 2, 3, 4, 5] as const;

function getUnitCoverageLabels(unitNumber: number): string[] {
  const labels: string[] = [];
  if (EXAM_COVERAGE.cat1.units.some((u) => u.unitNumber === unitNumber)) {
    labels.push(
      unitNumber === 3
        ? `${EXAM_COVERAGE.cat1.label} (1st half)`
        : EXAM_COVERAGE.cat1.label,
    );
  }
  if (EXAM_COVERAGE.cat2.units.some((u) => u.unitNumber === unitNumber)) {
    labels.push(
      unitNumber === 3
        ? `${EXAM_COVERAGE.cat2.label} (2nd half)`
        : EXAM_COVERAGE.cat2.label,
    );
  }
  return labels;
}

function validateLinesClient(
  raw: string,
  label: string,
): string | undefined {
  const seen = new Set<string>();
  let count = 0;

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.length > 120) {
      return `Each ${label} item must be 120 characters or fewer.`;
    }
    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      count += 1;
    }
  }

  if (count > 20) {
    return `You can add at most 20 ${label} items.`;
  }

  return undefined;
}

export function AdminUnitManager({ subject, units }: AdminUnitManagerProps) {
  const router = useRouter();
  const pendingRef = useRef(false);

  const usedNumbers = new Set(units.map((u) => u.unitNumber));
  const availableNumbers = ALL_UNIT_NUMBERS.filter((n) => !usedNumbers.has(n));
  const defaultUnitNumber =
    availableNumbers.length > 0 ? String(availableNumbers[0]) : "";

  // Add form state
  const [unitNumber, setUnitNumber] = useState(defaultUnitNumber);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [importantTopicsText, setImportantTopicsText] = useState("");
  const [diagramNotesText, setDiagramNotesText] = useState("");
  const [createFieldErrors, setCreateFieldErrors] = useState<
    Partial<Record<UnitFieldName, string>>
  >({});
  const [isCreating, setIsCreating] = useState(false);

  // Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSummary, setEditSummary] = useState("");
  const [editTopicsText, setEditTopicsText] = useState("");
  const [editDiagramsText, setEditDiagramsText] = useState("");
  const [editFieldErrors, setEditFieldErrors] = useState<
    Partial<Record<UnitFieldName, string>>
  >({});
  const [isSaving, setIsSaving] = useState(false);

  // Delete state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Shared feedback
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const selectedCreateUnit = availableNumbers.includes(
    Number(unitNumber) as (typeof ALL_UNIT_NUMBERS)[number],
  )
    ? unitNumber
    : defaultUnitNumber;

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingRef.current || isCreating) return;

    const clientErrors: Partial<Record<UnitFieldName, string>> = {};
    const parsedNumber = Number(selectedCreateUnit);
    if (!Number.isInteger(parsedNumber) || parsedNumber < 1 || parsedNumber > 5) {
      clientErrors.unitNumber = "Please select an available unit number (1–5).";
    }
    const trimmedTitle = title.trim();
    if (trimmedTitle.length === 0 || trimmedTitle.length > 120) {
      clientErrors.title = "Title must be between 1 and 120 characters.";
    }
    if (summary.trim().length > 1000) {
      clientErrors.summary = "Summary must be 1000 characters or fewer.";
    }
    const topicsErr = validateLinesClient(
      importantTopicsText,
      "important topic",
    );
    if (topicsErr) clientErrors.importantTopics = topicsErr;
    const diagramErr = validateLinesClient(diagramNotesText, "diagram note");
    if (diagramErr) clientErrors.diagramNotes = diagramErr;

    if (Object.keys(clientErrors).length > 0) {
      setCreateFieldErrors(clientErrors);
      setErrorMessage("Please fix the highlighted fields.");
      setSuccessMessage(null);
      return;
    }

    pendingRef.current = true;
    setIsCreating(true);
    setCreateFieldErrors({});
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await createUnitAction(subject.slug, {
        unitNumber: parsedNumber,
        title,
        summary,
        importantTopicsText,
        diagramNotesText,
      });

      if (!result.ok) {
        if (result.fieldErrors) {
          setCreateFieldErrors(result.fieldErrors);
        }
        setErrorMessage(result.error ?? "Unable to create unit.");
        return;
      }

      setSuccessMessage(result.message ?? "Unit added.");
      setTitle("");
      setSummary("");
      setImportantTopicsText("");
      setDiagramNotesText("");
      setCreateFieldErrors({});
      const remaining = availableNumbers.filter((n) => n !== parsedNumber);
      setUnitNumber(remaining.length > 0 ? String(remaining[0]) : "");
      router.refresh();
    } catch {
      setErrorMessage("Unexpected error while creating unit.");
    } finally {
      pendingRef.current = false;
      setIsCreating(false);
    }
  }

  function startEditing(unit: AdminUnitItem) {
    setConfirmDeleteId(null);
    setEditingId(unit.id);
    setEditTitle(unit.title);
    setEditSummary(unit.summary);
    setEditTopicsText(unit.importantTopics.join("\n"));
    setEditDiagramsText(unit.diagramNotes.join("\n"));
    setEditFieldErrors({});
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  async function handleUpdate(
    event: FormEvent<HTMLFormElement>,
    unit: AdminUnitItem,
  ) {
    event.preventDefault();
    if (pendingRef.current || isSaving) return;

    const clientErrors: Partial<Record<UnitFieldName, string>> = {};
    const trimmedTitle = editTitle.trim();
    if (trimmedTitle.length === 0 || trimmedTitle.length > 120) {
      clientErrors.title = "Title must be between 1 and 120 characters.";
    }
    if (editSummary.trim().length > 1000) {
      clientErrors.summary = "Summary must be 1000 characters or fewer.";
    }
    const topicsErr = validateLinesClient(editTopicsText, "important topic");
    if (topicsErr) clientErrors.importantTopics = topicsErr;
    const diagramErr = validateLinesClient(editDiagramsText, "diagram note");
    if (diagramErr) clientErrors.diagramNotes = diagramErr;

    if (Object.keys(clientErrors).length > 0) {
      setEditFieldErrors(clientErrors);
      setErrorMessage("Please fix the highlighted fields.");
      setSuccessMessage(null);
      return;
    }

    pendingRef.current = true;
    setIsSaving(true);
    setEditFieldErrors({});
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await updateUnitAction(subject.slug, unit.id, {
        title: editTitle,
        summary: editSummary,
        importantTopicsText: editTopicsText,
        diagramNotesText: editDiagramsText,
      });

      if (!result.ok) {
        if (result.fieldErrors) {
          setEditFieldErrors(result.fieldErrors);
        }
        setErrorMessage(result.error ?? "Unable to update unit.");
        return;
      }

      setSuccessMessage(result.message ?? "Unit updated.");
      setEditingId(null);
      router.refresh();
    } catch {
      setErrorMessage("Unexpected error while updating unit.");
    } finally {
      pendingRef.current = false;
      setIsSaving(false);
    }
  }

  async function handleConfirmDelete(unit: AdminUnitItem) {
    if (pendingRef.current || isDeleting) return;

    pendingRef.current = true;
    setIsDeleting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await deleteUnitAction(subject.slug, unit.id);
      if (!result.ok) {
        setErrorMessage(result.error ?? "Unable to delete unit.");
        return;
      }

      setConfirmDeleteId(null);
      setSuccessMessage(result.message ?? "Unit deleted.");
      router.refresh();
    } catch {
      setErrorMessage("Unexpected error while deleting unit.");
    } finally {
      pendingRef.current = false;
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-border bg-accent/50 px-4 py-3 text-sm text-foreground">
        <span className="font-semibold text-primary">Exam coverage:</span>{" "}
        {EXAM_COVERAGE.cat1.label} = {EXAM_COVERAGE.cat1.summary};{" "}
        {EXAM_COVERAGE.cat2.label} = {EXAM_COVERAGE.cat2.summary}.
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          {successMessage}
        </div>
      )}

      <Card className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Add Unit</h2>
          <p className="mt-1 text-sm text-muted">
            Add syllabus units 1–5 for {subject.name}. Once added, units appear
            in the material and YouTube unit dropdowns.
          </p>
        </div>

        {availableNumbers.length === 0 ? (
          <div className="rounded-lg border border-border bg-background px-4 py-3 text-sm text-muted">
            All 5 units (Units 1–5) have already been added for this subject.
            Edit an existing unit below to update its syllabus details.
          </div>
        ) : (
          <form onSubmit={handleCreate} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="create-unit-number">
                  Unit Number <span className="text-red-700">*</span>
                </Label>
                <select
                  id="create-unit-number"
                  value={selectedCreateUnit}
                  onChange={(event) => {
                    setUnitNumber(event.target.value);
                    setCreateFieldErrors((prev) => ({
                      ...prev,
                      unitNumber: undefined,
                    }));
                  }}
                  aria-invalid={Boolean(createFieldErrors.unitNumber)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                >
                  {availableNumbers.map((num) => (
                    <option key={num} value={String(num)}>
                      Unit {num}
                    </option>
                  ))}
                </select>
                <FieldError>{createFieldErrors.unitNumber}</FieldError>
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="create-unit-title">
                  Unit Title <span className="text-red-700">*</span>
                </Label>
                <Input
                  id="create-unit-title"
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    setCreateFieldErrors((prev) => ({
                      ...prev,
                      title: undefined,
                    }));
                  }}
                  placeholder="e.g. Process Management and Scheduling"
                  hasError={Boolean(createFieldErrors.title)}
                />
                <FieldError>{createFieldErrors.title}</FieldError>
              </div>
            </div>

            <div>
              <Label htmlFor="create-unit-summary">Summary (optional)</Label>
              <textarea
                id="create-unit-summary"
                rows={2}
                maxLength={1000}
                value={summary}
                onChange={(event) => {
                  setSummary(event.target.value);
                  setCreateFieldErrors((prev) => ({
                    ...prev,
                    summary: undefined,
                  }));
                }}
                placeholder="Brief overview of what this unit covers."
                aria-invalid={Boolean(createFieldErrors.summary)}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
              <FieldError>{createFieldErrors.summary}</FieldError>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="create-unit-topics">
                  Important Topics (one per line)
                </Label>
                <textarea
                  id="create-unit-topics"
                  rows={4}
                  value={importantTopicsText}
                  onChange={(event) => {
                    setImportantTopicsText(event.target.value);
                    setCreateFieldErrors((prev) => ({
                      ...prev,
                      importantTopics: undefined,
                    }));
                  }}
                  placeholder={"One topic per line\nMax 20 items, 120 chars each"}
                  aria-invalid={Boolean(createFieldErrors.importantTopics)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                />
                <FieldError>{createFieldErrors.importantTopics}</FieldError>
              </div>

              <div>
                <Label htmlFor="create-unit-diagrams">
                  Diagram / Flow Notes (one per line)
                </Label>
                <textarea
                  id="create-unit-diagrams"
                  rows={4}
                  value={diagramNotesText}
                  onChange={(event) => {
                    setDiagramNotesText(event.target.value);
                    setCreateFieldErrors((prev) => ({
                      ...prev,
                      diagramNotes: undefined,
                    }));
                  }}
                  placeholder={"One diagram note per line\nMax 20 items, 120 chars each"}
                  aria-invalid={Boolean(createFieldErrors.diagramNotes)}
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                />
                <FieldError>{createFieldErrors.diagramNotes}</FieldError>
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" loading={isCreating} disabled={isCreating}>
                {isCreating ? "Adding Unit..." : "Add Unit"}
              </Button>
            </div>
          </form>
        )}
      </Card>

      <section aria-label="Configured units" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-foreground">
            Subject Units ({units.length}/5)
          </h2>
        </div>

        {units.length === 0 ? (
          <EmptyState
            title="No units yet, add Unit 1"
            description="Use the Add Unit form above to create the first syllabus unit for this subject."
          />
        ) : (
          <div className="space-y-4">
            {units.map((unit) => {
              const isEditing = editingId === unit.id;
              const totalRefs = unit.materialCount + unit.youtubeCount;
              const canDelete = totalRefs === 0;
              const coverageLabels = getUnitCoverageLabels(unit.unitNumber);

              return (
                <Card key={unit.id}>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="accent">Unit {unit.unitNumber}</Badge>
                        {coverageLabels.map((label) => (
                          <Badge key={label} variant="accent">
                            {label}
                          </Badge>
                        ))}
                        <Badge variant="neutral">
                          {unit.materialCount} material
                          {unit.materialCount === 1 ? "" : "s"}
                        </Badge>
                        <Badge variant="neutral">
                          {unit.youtubeCount} YouTube
                        </Badge>
                      </div>

                      <h3 className="text-base font-semibold text-foreground">
                        {unit.title}
                      </h3>

                      {unit.summary ? (
                        <p className="text-sm leading-relaxed text-muted">
                          {unit.summary}
                        </p>
                      ) : null}

                      {(unit.importantTopics.length > 0 ||
                        unit.diagramNotes.length > 0) && (
                        <div className="grid gap-4 pt-2 sm:grid-cols-2">
                          {unit.importantTopics.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                                Important Topics ({unit.importantTopics.length})
                              </p>
                              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-foreground">
                                {unit.importantTopics.map((topic) => (
                                  <li key={topic}>{topic}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {unit.diagramNotes.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                                Diagram Notes ({unit.diagramNotes.length})
                              </p>
                              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-foreground">
                                {unit.diagramNotes.map((note) => (
                                  <li key={note}>{note}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {!isEditing && (
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => startEditing(unit)}
                        >
                          Edit
                        </Button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setConfirmDeleteId(unit.id);
                            setErrorMessage(null);
                            setSuccessMessage(null);
                          }}
                          disabled={!canDelete}
                          title={
                            canDelete
                              ? undefined
                              : "Remove or reassign linked materials and YouTube resources first"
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
                      onSubmit={(event) => handleUpdate(event, unit)}
                      noValidate
                      className="mt-5 space-y-4 border-t border-border pt-5"
                    >
                      <div>
                        <Label htmlFor={`edit-unit-title-${unit.id}`}>
                          Unit {unit.unitNumber} Title{" "}
                          <span className="text-red-700">*</span>
                        </Label>
                        <Input
                          id={`edit-unit-title-${unit.id}`}
                          type="text"
                          required
                          maxLength={120}
                          value={editTitle}
                          onChange={(event) => {
                            setEditTitle(event.target.value);
                            setEditFieldErrors((prev) => ({
                              ...prev,
                              title: undefined,
                            }));
                          }}
                          hasError={Boolean(editFieldErrors.title)}
                        />
                        <FieldError>{editFieldErrors.title}</FieldError>
                      </div>

                      <div>
                        <Label htmlFor={`edit-unit-summary-${unit.id}`}>
                          Summary (optional)
                        </Label>
                        <textarea
                          id={`edit-unit-summary-${unit.id}`}
                          rows={2}
                          maxLength={1000}
                          value={editSummary}
                          onChange={(event) => {
                            setEditSummary(event.target.value);
                            setEditFieldErrors((prev) => ({
                              ...prev,
                              summary: undefined,
                            }));
                          }}
                          aria-invalid={Boolean(editFieldErrors.summary)}
                          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                        />
                        <FieldError>{editFieldErrors.summary}</FieldError>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <Label htmlFor={`edit-unit-topics-${unit.id}`}>
                            Important Topics (one per line)
                          </Label>
                          <textarea
                            id={`edit-unit-topics-${unit.id}`}
                            rows={4}
                            value={editTopicsText}
                            onChange={(event) => {
                              setEditTopicsText(event.target.value);
                              setEditFieldErrors((prev) => ({
                                ...prev,
                                importantTopics: undefined,
                              }));
                            }}
                            aria-invalid={Boolean(
                              editFieldErrors.importantTopics,
                            )}
                            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                          />
                          <FieldError>{editFieldErrors.importantTopics}</FieldError>
                        </div>

                        <div>
                          <Label htmlFor={`edit-unit-diagrams-${unit.id}`}>
                            Diagram / Flow Notes (one per line)
                          </Label>
                          <textarea
                            id={`edit-unit-diagrams-${unit.id}`}
                            rows={4}
                            value={editDiagramsText}
                            onChange={(event) => {
                              setEditDiagramsText(event.target.value);
                              setEditFieldErrors((prev) => ({
                                ...prev,
                                diagramNotes: undefined,
                              }));
                            }}
                            aria-invalid={Boolean(editFieldErrors.diagramNotes)}
                            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                          />
                          <FieldError>{editFieldErrors.diagramNotes}</FieldError>
                        </div>
                      </div>

                      <div className="flex flex-wrap justify-end gap-3">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setEditingId(null);
                            setEditFieldErrors({});
                          }}
                          disabled={isSaving}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          size="sm"
                          loading={isSaving}
                          disabled={isSaving}
                        >
                          {isSaving ? "Saving..." : "Save changes"}
                        </Button>
                      </div>
                    </form>
                  )}

                  {confirmDeleteId === unit.id && (
                    <div
                      role="alertdialog"
                      aria-labelledby={`delete-unit-${unit.id}`}
                      className="mt-5 flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <p
                        id={`delete-unit-${unit.id}`}
                        className="text-xs font-semibold text-red-900"
                      >
                        Permanently delete Unit {unit.unitNumber}: &ldquo;
                        {unit.title}&rdquo;?
                      </p>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={isDeleting}
                        >
                          Cancel
                        </Button>
                        <button
                          type="button"
                          onClick={() => handleConfirmDelete(unit)}
                          disabled={isDeleting}
                          className="rounded-lg bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isDeleting ? "Deleting..." : "Confirm delete"}
                        </button>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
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
