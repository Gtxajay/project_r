import type {
  MaterialRow,
  SubjectRow,
  UnitRow,
  YoutubeResourceRow,
} from "@/types/database";
import type {
  Material,
  Subject,
  Unit,
  UnitNumber,
  YoutubeResource,
} from "@/types/subject";

function toUnitNumber(
  value: number,
  table: "units",
  rowId: string,
): UnitNumber {
  if (!Number.isInteger(value) || value < 1 || value > 5) {
    throw new Error(
      `Invalid unit_number (${value}) in "${table}" row "${rowId}": expected an integer between 1 and 5.`,
    );
  }

  return value as UnitNumber;
}

function toHttpUrl(rawUrl: string | null | undefined): string | undefined {
  if (!rawUrl) {
    return undefined;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return undefined;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return trimmed;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function mapUnit(row: UnitRow): Unit {
  return {
    number: toUnitNumber(row.unit_number, "units", row.id),
    title: row.title,
    summary: row.summary,
    importantTopics: [...row.important_topics],
    diagramNotes: [...row.diagram_notes],
    isSample: false,
  };
}

export function mapMaterial(
  row: MaterialRow,
  unitNumberById: ReadonlyMap<string, UnitNumber>,
): Material {

  const unitNumber =
    row.unit_id !== null ? unitNumberById.get(row.unit_id) : undefined;

  return {
    id: row.id,
    title: row.title,
    type: row.type,
    description: row.description,
    examCategory: row.exam_category,
    unitNumber,
    reviewStatus: row.review_status,
    lastUpdated: row.last_updated ?? undefined,
    storagePath: row.storage_path ?? undefined,
    href: toHttpUrl(row.external_url),
  };
}

export function mapYoutubeResource(
  row: YoutubeResourceRow,
  unitNumberById: ReadonlyMap<string, UnitNumber>,
): YoutubeResource {
  const unitNumber =
    row.unit_id !== null ? unitNumberById.get(row.unit_id) : undefined;

  return {
    id: row.id,
    title: row.title,
    channel: row.channel ?? undefined,
    description: row.description,
    examCategory: row.exam_category ?? undefined,
    unitNumber,
    isSample: false,
    href: toHttpUrl(row.href),
  };
}

export function mapSubject(
  row: SubjectRow,
  units: readonly UnitRow[],
  materials: readonly MaterialRow[],
  youtubeResources: readonly YoutubeResourceRow[],
): Subject {
  const unitNumberById = new Map<string, UnitNumber>();
  const mappedUnits = units
    .map((unitRow) => {
      const mapped = mapUnit(unitRow);
      unitNumberById.set(unitRow.id, mapped.number);
      return mapped;
    })
    .sort((a, b) => a.number - b.number);

  const mappedMaterials = materials.map((materialRow) =>
    mapMaterial(materialRow, unitNumberById),
  );
  const mappedYoutubeResources = youtubeResources.map((resourceRow) =>
    mapYoutubeResource(resourceRow, unitNumberById),
  );

  return {
    slug: row.slug,
    name: row.name,
    category: row.category,
    semester: row.semester,
    academicYear: row.academic_year,
    description: row.description,
    units: mappedUnits,
    materials: mappedMaterials,
    youtubeResources: mappedYoutubeResources,
  };
}
